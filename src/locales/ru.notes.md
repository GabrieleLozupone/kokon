# Russian translation notes (ru.json)

en.json has 1620 keys. ru.json has 1673: every plural base is expanded to the four Russian forms `_one` / `_few` / `_many` / `_other` (English only defines `_one` / `_other`), e.g. `layerDoc.layersCount` fills as «1 слой / 2 слоя / 5 слоёв / 11 слоёв»; the single exception is `composer.advancedOverridesLabel`, which keeps one `_other` form (see below). Formal «вы» throughout; buttons and menu labels use infinitives («Сгенерировать», «Открыть», «Удалить», «Отмена»). «Ёлочки» for quotes and UI names, … for ellipsis, – (en dash) for ranges.

## Glossary
| English | Русский |
|---|---|
| edit (noun / verb) | правка / править |
| image | изображение |
| project | проект |
| gallery / All images | галерея / Все изображения |
| brush / mask / eraser / pencil | кисть / маска / ластик / карандаш |
| Paint area | Закрасить область |
| expand (outpaint) | Расширить / расширение |
| upscale (action) / upscaler (model) | Увеличить, увеличение / апскейлер |
| layers / Layers lab | слои / Лаборатория слоёв |
| Fast / Balanced / Quality | Быстро / Баланс / Качество |
| Settings / Performance | Настройки / Производительность |
| Generate | Сгенерировать |
| cut-out / Quick cut-out / Clean edges | вырезание / Быстрое вырезание / Очистить края |
| Fill the holes | Заполнить пустоты |
| hole margin (layers lab) | Расширение краёв (Photoshop's «Расширить») |
| Blend into scene | Смешать со сценой |
| Edit together | Править вместе |
| Remove (from a list/project) / Delete (from disk) | Убрать / Удалить |
| seed / sampler | seed / sampler (kept) |
| graphics card / GPU / VRAM | видеокарта / GPU / VRAM (память GPU) |
| engine / service / inference server | движок / сервис / сервер инференса |
| Private mode | Приватный режим |
| strength (edit) / intensity (LUT) | сила / интенсивность |
| prompt / preset | промпт / пресет (common transliterations) |
| LoRA, VAE, GGUF, MCP, LUT, CFG, Metal, Vulkan, CUDA, Prompt+, Qwen-Image, ComfyUI, GitHub, Hugging Face, SHA-256 | kept in Latin script |

## Non-literal or doubtful choices
- **Plurals**: every `_one` base is expanded to `_one/_few/_many/_other`. An `_one` form may drop `{count}` where Russian reads better with a demonstrative (i18n.test.ts allows this): `stage.removeVersionsConfirm_one` → «Убрать эту версию…». `gallery.deleteManyConfirm_one` and `phoneApp.removeProjectsConfirm_one` keep `{count}`.
- **Stage → «Сцена»** (`stage.layersFrameTooltip`: «…открыть его слои можно на Сцене»). *Doubtful — please confirm the Russian UI name for the Stage screen.*
- **ownModels.searchFolder** "Search a folder…" → «Выбрать папку…» (reviewed; «Найти папку…» rejected as wording).
- **percentAria** "{pct} percent" → «{pct} процентов» (`layerDoc.percentAria`, `stage.percentAria`); a single aria string cannot agree with the number.
- **composer.advancedOverridesLabel**: one form only, «Расширенные настройки: активно {count}», kept in `_other` alone — the single-form pattern the Chinese locales use (i18n.test.ts "uses one plural form"): the neuter predicate «активно» needs no agreement with the count, so the noun agreement was dropped.
- **layerDoc.cleanEdges** "Clean edges" → «Очистить края» (infinitive button style); sentences that quote the tool name use «Очистить края» too.
- **Colour names** (`inpaint.colour*`, `layerDoc.colour*`) are lowercase adjectives («красный», «синий», «зелёный», «жёлтый») placed in colon/parenthetical frames («Новый объект (красный)», `aiCheck.markedAs` → «Помечено как: {what}») so they need no agreement. `lab.what*` is nominative.
- **Progress labels** are verbal nouns: «Работа», «Создание», «Правка», «Инпейнт», «Расширение», «Увеличение»; "Working {name}" → «Работа над {name}». **Pipeline** → «Пайплайн».
- **prompt enhancer → «Prompt+»** (product name kept, not translated).
- **Text drawn inside example images stays English** ("NIGHT JAZZ", "24 OCTOBER", "Friday 24 October · Teatro Verdi · 21:00", 'KOKON CAFÉ'): those showcase images were generated with English text, so the picture matches the English prompt, not the Russian one. The surrounding prompt sentence is translated.
- **gallery / phoneStage favorite** → «В избранное» (add) / «Убрать из избранного» (remove).
- **phoneStage.holdToSave**: the iOS menu item is rendered as «Сохранить в фото» inside `<b>`.
- **`lut.preset*`**: Kokon's built-in LUT presets are named through the locale files (`lutLabel` in `src/lib/logic.ts`; the Rust `title` stays as fallback for an unknown preset key), so all locales translate them: «Нейтральный (меньше желтизны)», «Тёплый», «Холодный», «Бирюза и оранжевый», «Насыщенный», «Плёночный», «Матовый», «Чёрно-белый».
- **layerSplit.holeMargin** "Hole margin" → «Расширение краёв» (Photoshop's «Расширить/Сжать», mask «расширение маски»); literal «Запас дырок» rejected as unclear.