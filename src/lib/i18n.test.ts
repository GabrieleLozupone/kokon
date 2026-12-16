import { describe, expect, it } from "vitest";
import { dictionaries, fill, LANGUAGES, lang, langChoice, message, setLangChoice, systemLang, t } from "./i18n";
import { renderTags } from "../components/Trans";

const en = dictionaries.en;
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const tags = (s: string) => [...s.matchAll(/<(\w+)>/g)].map((m) => m[1]).sort();
const pluralBase = (k: string) => k.replace(/_(one|few|other|many)$/, "");

describe("i18n", () => {
  it("picks the system language when Kokon has it", () => {
    expect(systemLang(["it-IT", "en-US"])).toBe("it");
    expect(systemLang(["de-DE", "es-MX"])).toBe("es");
    expect(systemLang(["fr_CA"])).toBe("fr");
    expect(systemLang(["ru-RU", "en-US"])).toBe("ru");
    expect(systemLang(["ja-JP"])).toBe("en");
    expect(systemLang([])).toBe("en");
  });

  it("fills variables and keeps unknown ones visible", () => {
    expect(fill("{n} of {total}", { n: 2, total: 5 })).toBe("2 of 5");
    expect(fill("{n} left", {})).toBe("{n} left");
  });

  it("matches Chinese scripts and regions in preference order", () => {
    expect(systemLang(["zh"])).toBe("zh-Hans");
    expect(systemLang(["zh-CN"])).toBe("zh-Hans");
    expect(systemLang(["zh_SG"])).toBe("zh-Hans");
    expect(systemLang(["zh-Hans-HK"])).toBe("zh-Hans");
    expect(systemLang(["zh-Hant-CN", "fr"])).toBe("zh-Hant");
    expect(systemLang(["zh-TW"])).toBe("zh-Hant");
    expect(systemLang(["zh_hk", "zh-CN"])).toBe("zh-Hant");
    expect(systemLang(["zh-MO"])).toBe("zh-Hant");
    expect(systemLang(["fr", "zh-TW"])).toBe("fr");
  });

  it("persists each Chinese selection and updates the page language", () => {
    const previous = langChoice();
    try {
      for (const [code, label] of [["zh-Hans", "语言"], ["zh-Hant", "語言"]] as const) {
        setLangChoice(code);
        expect(langChoice()).toBe(code);
        expect(lang()).toBe(code);
        expect(document.documentElement.lang).toBe(code);
        expect(t("settings.language")).toBe(label);
      }
    } finally {
      setLangChoice(previous);
    }
  });

  it("uses one plural form in both Chinese locales", () => {
    const key = "layerDoc.layersCount";
    for (const count of [0, 1, 2]) {
      expect(fill(message(key, { count }, "zh-Hans"), { count })).toBe(`${count} 个图层`);
      expect(fill(message(key, { count }, "zh-Hant"), { count })).toBe(`${count} 個圖層`);
    }
  });

  it("picks the Russian plural form by count", () => {
    const key = "layerDoc.layersCount";
    expect(fill(message(key, { count: 1 }, "ru"), { count: 1 })).toBe("1 слой");
    expect(fill(message(key, { count: 2 }, "ru"), { count: 2 })).toBe("2 слоя");
    expect(fill(message(key, { count: 5 }, "ru"), { count: 5 })).toBe("5 слоёв");
    expect(fill(message(key, { count: 11 }, "ru"), { count: 11 })).toBe("11 слоёв");
    expect(fill(message(key, { count: 21 }, "ru"), { count: 21 })).toBe("21 слой");
    expect(fill(message(key, { count: 22 }, "ru"), { count: 22 })).toBe("22 слоя");
    expect(fill(message(key, { count: 25 }, "ru"), { count: 25 })).toBe("25 слоёв");
    expect(fill(message(key, { count: 111 }, "ru"), { count: 111 })).toBe("111 слоёв");
  });

  it("falls back to English, then to the key", () => {
    expect(message("__missing__", undefined, "it")).toBe("__missing__");
    const k = Object.keys(en)[0];
    expect(message(k, undefined, "en")).toBe(en[k as keyof typeof en]);
  });

  it("splits tagged text", () => {
    const parts = renderTags("Press <kbd>Enter</kbd> now", { kbd: (s) => `[${s}]` });
    expect(parts.length).toBe(3);
    expect(parts[0]).toBe("Press ");
    expect(parts[2]).toBe(" now");
  });

  for (const { code } of LANGUAGES.filter((l) => l.code !== "en")) {
    const dict = dictionaries[code];
    describe(code, () => {
      it("has only keys that English has", () => {
        const enBases = new Set(Object.keys(en).map(pluralBase));
        const extra = Object.keys(dict).filter((k) => !(k in en) && !enBases.has(pluralBase(k)));
        expect(extra).toEqual([]);
      });

      it("keeps every {variable} and <tag> of the English text", () => {
        const bad: string[] = [];
        for (const [k, s] of Object.entries(dict)) {
          const src = en[k as keyof typeof en] ?? en[`${pluralBase(k)}_other` as keyof typeof en];
          if (src === undefined) continue;
          // A plural form may drop {count} ("one image"), but must not invent variables.
          const want = placeholders(src).filter((p) => !(p === "count" && /_(one|many)$/.test(k)));
          const got = placeholders(s);
          if (!want.every((p) => got.includes(p)) || !got.every((p) => placeholders(src).includes(p))) bad.push(`${k}: vars`);
          if (tags(s).join() !== tags(src).join()) bad.push(`${k}: tags`);
        }
        expect(bad).toEqual([]);
      });

      it("translates every English key", () => {
        const missing = Object.keys(en).filter((k) => {
          if (k in dict) return false;
          // a plural key is covered if the language has the same base with any form
          return !Object.keys(dict).some((d) => pluralBase(d) === pluralBase(k) && pluralBase(k) !== k);
        });
        expect(missing).toEqual([]);
      });
    });
  }
});
