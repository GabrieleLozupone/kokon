// Builds the translated home pages of kokon.app (site/it/, site/es/, …) from the English one (site/index.html).
//
//   node scripts/site-i18n/build.mjs extract   writes en.json: every text of the English home, keyed by a hash
//   node scripts/site-i18n/build.mjs           writes site/<folder>/index.html for every language below
//   node scripts/site-i18n/build.mjs --only it   the same, for one language
//
// <lang>.json maps the same hashes to the translation. When an English text changes, its hash changes: the build
// stops and lists the texts that have no translation yet (and the translations nothing uses any more).
// Product and model names, numbers, sizes, licences and requirements stay exactly as in English.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = join(HERE, "..", "..", "site");
const ORIGIN = "https://kokon.app";

export const LANGS = [
  { code: "it", folder: "it", locale: "it_IT" },
  { code: "es", folder: "es", locale: "es_ES" },
  { code: "fr", folder: "fr", locale: "fr_FR" },
  { code: "zh-Hans", folder: "zh-hans", locale: "zh_CN" },
  { code: "zh-Hant", folder: "zh-hant", locale: "zh_TW" },
];
const NATIVE = ["English", "Italiano", "Español", "Français", "简体中文", "繁體中文"];

// Texts that stay as they are: names, commands and the mock terminal's tool output.
const KEEP = new Set(["Kokon", "NVIDIA", "AMD", "Intel Arc", "Apple Silicon", "Windows", "Linux", "macOS", "GitHub",
  "BETA", "Beta", "my-website", "● kokon", "· generate_image", 'aspect_ratio: "16:9" · quality: "quality"',
  "Saved public/hero.png · 2752×1536 · 39 s", "Kokon vs ComfyUI with --listen", "FAQ", "Gabriele Lozupone", "Ko-fi",
  "Prompt+", "LoRA", "Adobe", "Creative Cloud", "seasonedcurlies", "Vast_Description_206", "ComfortableTomato807",
  "jucabala457", "Sdesser", "electric-dragon-80000v"]);
// Code that is translated anyway: the idea typed into Prompt+, in the reader's language.
const CODE_TRANSLATE = new Set(["sunny italian street, café, red scooter"]);

const INLINE = new Set(["a", "b", "i", "em", "strong", "code", "span", "small", "br", "kbd", "sup", "img", "abbr"]);
const VOID = new Set(["img", "br", "meta", "link", "input", "source", "hr", "wbr"]);
const META_TEXT = /^(description|keywords|twitter:title|twitter:description|og:title|og:description|og:image:alt)$/;
const ATTR = /(\s)(alt|aria-label|title|placeholder|data-t-[\w-]+)="([^"]*)"/g;
const TOKEN = /<!--[\s\S]*?-->|<![^>]*>|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<svg\b[\s\S]*?<\/svg>|<\/?[a-zA-Z][^>]*>|[^<]+|</g;

const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const hasWords = (s) => /[A-Za-z一-鿿]{2,}/.test(s.replace(/<[^>]*>/g, "").replace(/&\w+;/g, ""));

// One pass over the page. `tr(text)` returns the text to write (the translation, or the text itself).
function walk(html, tr) {
  const out = [];
  let buf = [], bufText = false, skipDepth = 0;
  const stack = []; // [name, included in the current segment]
  const flush = () => {
    const raw = buf.join("");
    buf = [];
    if (!bufText) return out.push(raw);
    bufText = false;
    const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const core = m[2];
    const keep = skipDepth > 0 && !CODE_TRANSLATE.has(core);
    out.push(m[1], keep || KEEP.has(core) || NATIVE.includes(core) || !hasWords(core) ? core : tr(core), m[3]);
  };
  const attrs = (tag) => {
    let t = tag.replace(ATTR, (all, sp, name, val) => (hasWords(val) && !NATIVE.includes(val) && !KEEP.has(val) ? `${sp}${name}="${tr(val)}"` : all));
    const meta = /^<meta\b/.test(t) && t.match(/\b(?:name|property)="([^"]+)"/);
    if (meta && META_TEXT.test(meta[1])) t = t.replace(/\bcontent="([^"]*)"/, (all, v) => `content="${tr(v)}"`);
    return t;
  };
  for (const [tok] of html.matchAll(TOKEN)) {
    if (tok[0] !== "<") { buf.push(tok); if (/\S/.test(tok)) bufText = true; continue; }
    const m = tok.match(/^<(\/?)([a-zA-Z][\w-]*)/);
    if (!m || /^<(script|style|!)/.test(tok)) { flush(); out.push(tok); continue; }
    const [, close, nameRaw] = m;
    const name = nameRaw.toLowerCase();
    if (name === "svg") { flush(); out.push(tok); continue; } // icons sit outside the texts
    if (!INLINE.has(name)) {
      flush();
      if (name === "blockquote") skipDepth += close ? -1 : 1;
      out.push(close ? tok : attrs(tok));
      continue;
    }
    if (close) {
      const i = stack.map((s) => s[0]).lastIndexOf(name);
      const [, included] = i >= 0 ? stack.splice(i, 1)[0] : [name, false];
      if (included) buf.push(tok);
      else { flush(); out.push(tok); if (name === "code" || name === "kbd") skipDepth--; }
      continue;
    }
    if (bufText) { buf.push(tok); if (!VOID.has(name) && !tok.endsWith("/>")) stack.push([name, true]); continue; }
    flush();
    out.push(attrs(tok));
    if (!VOID.has(name) && !tok.endsWith("/>")) { stack.push([name, false]); if (name === "code" || name === "kbd") skipDepth++; }
  }
  flush();
  return out.join("");
}

// The texts inside the scripts: the FAQ and app description in the structured data, the examples' labels and prompts.
const LD_APP_KEYS = ["alternateName", "description"];
function ldStrings(node, tr, lang) {
  const t = node["@type"];
  if (t === "SoftwareApplication") {
    LD_APP_KEYS.forEach((k) => (node[k] = tr(node[k])));
    node.featureList = node.featureList.map(tr);
  }
  if (t === "WebPage") {
    node.name = tr(node.name);
    if (lang) Object.assign(node, { "@id": `${lang.url}#webpage`, url: lang.url, inLanguage: lang.code });
  }
  if (t === "FAQPage") {
    if (lang) node.inLanguage = lang.code;
    node.mainEntity.forEach((q) => { q.name = tr(q.name); q.acceptedAnswer.text = tr(q.acceptedAnswer.text); });
  }
}
const JS_STRING = /(\b(?:label|mode|prompt): "|\["[\w-]+", "[\w-]+", ")([^"]*)(")|(textContent = ")(Copied|Copy)(")|(replace\(")(Play the video: )(")/g;
function scripts(html, tr, lang) {
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (all, a, body, b) => {
    const data = JSON.parse(body);
    (data["@graph"] || [data]).forEach((n) => ldStrings(n, tr, lang));
    return lang ? `${a}\n${JSON.stringify(data, null, 1)}\n${b}` : all;
  }).replace(/<script>\n\(\(\) => \{[\s\S]*?<\/script>/, (js) => js.replace(JS_STRING, (all, ...g) => {
    const [p, v, s] = g[0] ? g.slice(0, 3) : g[3] ? g.slice(3, 6) : g.slice(6, 9);
    return p + tr(v) + s;
  }));
}

// Relative links and files become root-relative, so they work one folder down.
const rootRelative = (html) =>
  html
    .replace(/(\s(?:href|src|poster)=")(?![a-z]+:|\/|#|\$)([^"]+")/g, "$1/$2")
    .replace(/url\((?![a-z]+:|\/)([^)]+)\)/g, "url(/$1)")
    .replace(/`assets\//g, "`/assets/");

function build(lang, table, used, missing) {
  const tr = (s) => {
    const h = hash(s);
    used.add(h);
    if (table[h] === undefined) { missing.set(h, s); return s; }
    return table[h];
  };
  let html = readFileSync(join(SITE, "index.html"), "utf8");
  html = scripts(walk(html, tr), tr, lang);
  html = rootRelative(html)
    .replace('<html lang="en">', `<html lang="${lang.code}">`)
    .replace(`<link rel="canonical" href="${ORIGIN}/">`, `<link rel="canonical" href="${lang.url}">`)
    .replace(`<meta property="og:url" content="${ORIGIN}/">`, `<meta property="og:url" content="${lang.url}">`)
    .replace(/<meta property="og:locale" content="[^"]+">\n(?:<meta property="og:locale:alternate" content="[^"]+">\n)+/, () =>
      [`<meta property="og:locale" content="${lang.locale}">`, ...["en_US", ...LANGS.map((l) => l.locale)].filter((l) => l !== lang.locale)
        .map((l) => `<meta property="og:locale:alternate" content="${l}">`)].join("\n") + "\n")
    .replace(/ selected>/g, ">").replace(`<option value="/${lang.folder}/" lang="${lang.code}">`, `<option value="/${lang.folder}/" lang="${lang.code}" selected>`)
    .replace(/ aria-current="page">English/g, ">English")
    .replace(new RegExp(`(<a href="/${lang.folder}/" lang="${lang.code}" hreflang="${lang.code}")>`, "g"), '$1 aria-current="page">');
  return html;
}

const english = readFileSync(join(SITE, "index.html"), "utf8");
if (process.argv[2] === "extract") {
  const en = {};
  const tr = (s) => { en[hash(s)] = s; return s; };
  scripts(walk(english, tr), tr, null);
  writeFileSync(join(HERE, "en.json"), JSON.stringify(en, null, 1) + "\n");
  console.log(`en.json: ${Object.keys(en).length} texts`);
} else {
  let failed = false;
  const only = process.argv.indexOf("--only");
  for (const l of LANGS.filter((x) => only < 0 || x.code === process.argv[only + 1])) {
    const lang = { ...l, url: `${ORIGIN}/${l.folder}/` };
    const table = JSON.parse(readFileSync(join(HERE, `${l.code}.json`), "utf8"));
    const used = new Set(), missing = new Map();
    const html = build(lang, table, used, missing);
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
    const unused = Object.keys(table).filter((h) => !used.has(h) && !h.startsWith("_"));
    if (missing.size) {
      failed = true;
      console.error(`${l.code}: ${missing.size} texts without a translation:`);
      for (const [h, s] of missing) console.error(`  "${h}": ${JSON.stringify(s)}`);
    } else {
      mkdirSync(join(SITE, l.folder), { recursive: true });
      writeFileSync(join(SITE, l.folder, "index.html"), html);
      console.log(`site/${l.folder}/index.html${unused.length ? ` (${unused.length} unused translations: ${unused.join(", ")})` : ""}`);
    }
  }
  if (failed) process.exit(1);
}
