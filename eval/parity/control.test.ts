// [Л10-контроль] Контрольный аудит паритета после волн Л8–Л9 (docs/audit/2026-12-18-control.md, сводная issue #1457).
// Только тесты: кода продукта этот файл не меняет. Три вида проверок:
//   • регрессии — ru-путь и старые семьи (ru | ko, ru | kk) с флагом и без;
//   • новые гипотезы аудита, которые подтвердились, — известные провалы `it.fails(«… · #N»)` (метка audit-l10): тест зелёный, пока
//     дефект есть, и краснеет, когда его починили, — тогда `it.fails` меняют на `it`;
//   • сторожа того, что оказалось чисто (корейские частицы, полнота словарей, один счёт коэффициента слов), — чтобы не разошлось.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { listenAnyLangs } from "@/app/listen/[storyId]/langs";
import { thinChapter } from "@/lib/book/assemble/source";
import { anyView, bookDisplay } from "@/lib/book/display";
import { showLangFlags } from "@/lib/book/show-langs";
import { nativeOriginal, storyTextFor } from "@/lib/book/texts";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { bookLangFlags } from "@/lib/pipeline/book-langs";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { flagFor } from "@/lib/source-flag";
import { isShortText } from "@/lib/book/layout";
import { en } from "@/lib/i18n/dict/en";
import { kk } from "@/lib/i18n/dict/kk";
import { ko } from "@/lib/i18n/dict/ko";
import { ru } from "@/lib/i18n/dict/ru";
import { tr } from "@/lib/i18n/dict/tr";
import { uk } from "@/lib/i18n/dict/uk";
import { JOSA_PAIRS } from "@/lib/i18n/ko-josa";
import { textLang } from "@/lib/interview/lang-words";
import { answerWords, detectSignal, wordCount } from "@/lib/interview/policy";
import type { BookLang } from "@/lib/types";
import { BOOK_SETS, SAMPLES, STORY_LANGS, bookLabel, looksRussian } from "./dims";
import { run } from "./pipeline";
import { count } from "./screens";

const ROOT = process.cwd();
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");

/** Issues находок контрольного аудита (метка audit-l10). */
const L10 = {
  C01: "#1458",
  C02: "#1459",
  C03: "#1460",
  C04: "#1461",
  C05: "#1462",
  C06: "#1463",
  C07: "#1464",
  C08: "#1465",
  C10: "#1467",
} as const;

beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {})); // служебный вывод движка — не в отчёт CI

// ── 1. Регрессии: ru-путь и старые семьи ───────────────────────────────────────────────────────────────────────────

/** Русская речь с казахскими словами родства и быта (смешанная речь семей ru | kk) — образец без имён и мест семей. */
const RU_WITH_KK = "Апа пекла бауырсақ, а көке привозил қымыз из аула каждую пятницу летом. Мы жили все вместе в большом доме, и бабушка учила нас своим песням.";

describe("Л10 · старые семьи (ru | ko, ru | kk): русский рассказ — вызовы ИИ и тексты те же с book_any_lang и без", () => {
  const OLD: { langs: BookLang[]; spoken: string[] }[] = [
    { langs: ["ru"], spoken: ["ru"] },
    { langs: ["ru", "ko"], spoken: ["ru"] },
    { langs: ["ru", "ko"], spoken: ["ru", "koryo"] },
    { langs: ["ru", "kk"], spoken: ["ru"] },
    { langs: ["ru", "kk"], spoken: ["ru", "kk"] },
  ];
  for (const { langs, spoken } of OLD) {
    for (const [what, transcript] of [["русская речь", SAMPLES.ru.text], ["русская речь с казахскими словами", RU_WITH_KK]] as const) {
      it(`книга ${bookLabel(langs)}, рассказ «${spoken.join(" + ")}», ${what}`, async () => {
        const off = await run({ told: "ru", langs, any: false, spoken, transcript });
        const on = await run({ told: "ru", langs, any: true, spoken, transcript });
        const onDefault = await run({ told: "ru", langs, any: true, spoken, transcript, stages: {} });
        for (const r of [on, onDefault]) {
          expect(r.calls).toEqual(off.calls);
          expect([r.s.text_ru, r.s.text_ko, r.s.title, r.s.title_ko]).toEqual([off.s.text_ru, off.s.text_ko, off.s.title, off.s.title_ko]);
          expect(r.rows.some((x) => x.is_original)).toBe(false); // оригинал — колонка text_ru, строк-оригиналов нет
        }
        // один редактор по-русски и по одному переводу на язык книги — лишних платных вызовов нет
        expect(off.calls.filter((c) => c.step === "edit").map((c) => c.lang)).toEqual(["ru"]);
        expect(off.translatedTo).toEqual(langs.filter((l) => l !== "ru"));
      });
    }
  }
});

describe("Л10 · рассказ по-корейски: «По-корейски» (spoken_ko) и корё мар — пути не смешаны", () => {
  const KO_BOOKS: BookLang[][] = [["ru", "ko"], ["ko"], ["ko", "ru"], ["uk", "ko"], ["en"], ["kk", "en"]];
  for (const spoken of [["ko"], ["koryo"], ["ru", "koryo"]]) {
    for (const langs of KO_BOOKS) {
      it(`рассказ «${spoken.join(" + ")}», книга ${bookLabel(langs)}, ступени по умолчанию (ko — off): через русский, текст на каждом языке книги, чужих переводов нет`, async () => {
        const r = await run({ told: "ko", langs, any: true, stages: {}, spoken });
        expect(r.status).toBe("ready");
        expect(r.original).toBe("ru");
        expect(r.calls.filter((c) => c.step === "edit").map((c) => c.lang)).toEqual(["ru"]);
        for (const l of langs) expect(r.textIn(l), `нет текста на ${l}`).toBeTruthy();
        expect([...r.translatedTo].sort()).toEqual(langs.filter((l) => l !== "ru").sort());
      });
    }
  }

  it("ступень ko поднята до on: «По-корейски» и корё мар целиком дают корейский оригинал; «по-русски, иногда на корё мар» с русской речью — русский", async () => {
    for (const spoken of [["ko"], ["koryo"]]) {
      const r = await run({ told: "ko", langs: ["ko", "ru"], any: true, spoken });
      expect(r.original, spoken.join()).toBe("ko");
      expect(r.translatedTo).toEqual(["ru"]);
    }
    const mixed = await run({ told: "ru", langs: ["ru", "ko"], any: true, spoken: ["ru", "koryo"] });
    expect(mixed.original).toBe("ru");
    expect(mixed.translatedTo).toEqual(["ko"]);
  });
});

// ── 2. Смешанные места после перевода интерфейса ───────────────────────────────────────────────────────────────────

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(n) && !/\.(test|spec)\./.test(n)) out.push(p);
  }
  return out;
}

/** Файлы, которые напрямую импортируют файлы папок `dirs` (алиас `@/…`), — общие компоненты с остальным продуктом. */
function importedBy(dirs: string[]): string[] {
  const own = dirs.flatMap((d) => walk(path.join(ROOT, d)));
  const out = new Set<string>();
  for (const f of own) {
    for (const m of readFileSync(f, "utf8").matchAll(/from\s+"@\/([^"]+)"/g)) {
      const base = path.join(ROOT, m[1]!);
      const hit = [`${base}.tsx`, `${base}.ts`, path.join(base, "index.tsx"), path.join(base, "index.ts")].find((p) => existsSync(p));
      if (!hit) continue;
      out.add(hit);
      // индекс папки (components/recorder) — вместе с модулями, которые он реэкспортирует
      if (/index\.tsx?$/.test(hit)) for (const sib of walk(path.dirname(hit))) out.add(sib);
    }
  }
  return [...out].filter((f) => !dirs.some((d) => f.startsWith(path.join(ROOT, d) + path.sep))).map((f) => path.relative(ROOT, f));
}

const pinsRussian = (layout: string) => existsSync(path.join(ROOT, layout)) && /<I18nProvider\s+locale="ru"/.test(read(layout));

describe("Л10 · киоск и центр остаются по-русски (решение 18.12): общие компоненты не берут язык браузера", () => {
  it("киоск: язык закреплён в app/kiosk/layout.tsx — общие компоненты с useT() рисуются по-русски, а на планшете центра (centers_v1, Ц4) — на языке, который выбрал старейшина", () => {
    const layout = read("app/kiosk/layout.tsx");
    // язык экрана — только из оформления центра и только с флагом; без него — русский, браузер планшета не спрашиваем
    expect(layout).toContain("const brand = on ? await kioskBrand(orgId) : null;");
    expect(layout).toContain('const locale = brand?.locale ?? "ru";');
    expect(layout.match(/<I18nProvider\s+[^>]*>/g)).toEqual(Array(2).fill("<I18nProvider locale={locale} enabled={false}>"));
    // сторож видит общие компоненты (пустой список — сломан поиск, а не код чистый)
    expect(importedBy(["app/kiosk", "components/kiosk"]).filter((f) => /useT\(\)/.test(read(f))).length).toBeGreaterThan(3);
  });

  it(`центр: общие компоненты с useT() — только под I18nProvider locale="ru" (было: древо центра следовало языку браузера) · ${L10.C01}`, () => {
    const shared = importedBy(["app/center", "components/center"]).filter((f) => /useT\(\)/.test(read(f)));
    expect(shared).toContain(path.join("components", "book", "TreeView.tsx")); // после Л9d — 7 вызовов useT()
    expect(shared.length === 0 || pinsRussian("app/center/layout.tsx"), shared.join(", ")).toBe(true);
  });

  it(`киоск: общие модули не берут язык из <html lang> (browserT) — его I18nProvider киоска не закрепляет · ${L10.C02}`, () => {
    const viaHtml = importedBy(["app/kiosk", "components/kiosk"]).filter((f) => /browserT\(/.test(read(f)));
    expect(viaHtml).toEqual([]);
  });

  it("Л11c (#1459): browserT удалён — язык ошибок загрузки записи идёт из провайдера экрана (usePostJson), в киоске это ru", () => {
    const users = ["app", "components", "lib"].flatMap((d) => walk(path.join(ROOT, d))).filter((f) => /browserT\(/.test(readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f));
    expect(users).toEqual([]);
    expect(existsSync(path.join(ROOT, "lib/i18n/browser.ts"))).toBe(false);
    expect(read("components/recorder/upload.ts")).not.toMatch(/document\.documentElement/);
  });

  it(`/listen главы: useChapterVoices получает язык книги (было: слово «Рассказ» на экране блокировки — всегда по-русски) · ${L10.C03}`, () => {
    for (const file of ["components/ui/v3/ListenChapter.tsx", "components/chapter/ChapterVoices.tsx"]) {
      const call = read(file).match(/useChapterVoices\(([^)]*)\)/)?.[1] ?? "";
      expect(call.split(",").length, file).toBe(4);
    }
  });
});

// ── 3. Словари ─────────────────────────────────────────────────────────────────────────────────────────────────────

// ТР4 (#1547): + tr — словарь турецкого сверяется так же, как en / kk / ko / uk
const DICT_LANGS = ["ru", "en", "kk", "ko", "uk", "tr"] as const;
const DICTS: Record<(typeof DICT_LANGS)[number], Record<string, string | undefined>> = { ru, en, kk, ko, uk, tr };
const dictFiles = (lang: string) => readdirSync(path.join(ROOT, "lib/i18n/dict", lang)).filter((f) => f.endsWith(".ts")).sort();
const dictRows = (lang: string, file: string) => [...read(path.join("lib/i18n/dict", lang, file)).matchAll(/^\s*"([\w.-]+)":\s*(.*)$/gm)].map((m) => ({ key: m[1]!, value: m[2]! }));

describe("Л10 · словари после слияния девяти PR", () => {
  it("у en / kk / ko / uk / tr есть каждый ключ русского словаря (запасного русского на экране нет), лишних ключей нет", () => {
    const keys = Object.keys(ru);
    expect(keys.length).toBeGreaterThan(1400);
    for (const lang of ["en", "kk", "ko", "uk", "tr"] as const) {
      expect(keys.filter((k) => typeof DICTS[lang][k] !== "string"), lang).toEqual([]);
      expect(Object.keys(DICTS[lang]).filter((k) => !(k in ru)), lang).toEqual([]);
    }
  });

  it("английский, корейский и турецкий словари — без кириллицы (кроме образцов текста на главной v3)", () => {
    const SAMPLES_OK = new Set(["v3home.langs.1.text", "v3home.langs.2.text"]);
    for (const lang of ["en", "ko", "tr"] as const) {
      expect(Object.entries(DICTS[lang]).filter(([k, v]) => !SAMPLES_OK.has(k) && /[А-Яа-яЁё]{3,}/.test(v ?? "")).map(([k]) => k), lang).toEqual([]);
    }
  });

  it(`[Л11a] покупка сказки (/extras, TaleBuy) — русский текст ошибок дословно прежний; у книги сказки (TaleBook) — свои ключи · ${L10.C05}`, () => {
    expect(ru["tale.err.net"]).toBe("Нет связи с сервером — проверьте интернет и попробуйте ещё раз.");
    expect(ru["tale.err.buy"]).toBe("Оформить не получилось — попробуйте ещё раз.");
    expect(ru["tale.book.err.net"]).toBe("Нет связи с сервером — проверьте интернет и нажмите «Попробовать ещё раз».");
    expect(ru["tale.book.err.buy"]).toBe("Оформить не получилось");
    expect(read("app/(family)/extras/[token]/TaleBuy.tsx")).toMatch(/t\("tale\.err\.net"\)/);
    expect(read("components/tale/TaleBook.tsx")).not.toMatch(/"tale\.err\.(?:net|buy)"/);
  });

  it(`ключ словаря определён в одном файле — иначе побеждает последний, и текст на экране меняется молча (Л11a: tale.err.* — только plan.ts) · ${L10.C05}`, () => {
    for (const lang of DICT_LANGS) {
      const seen = new Map<string, string>();
      const twice: string[] = [];
      for (const file of dictFiles(lang)) {
        for (const { key } of dictRows(lang, file)) {
          if (seen.has(key)) twice.push(`${key}: ${seen.get(key)} и ${file}`);
          else seen.set(key, file);
        }
      }
      expect(twice, lang).toEqual([]);
    }
  });

  it("корейские частицы после подстановки: либо пара, которую правит fillKo по 받침, либо слово без чередования", () => {
    // Суффиксы, которые не зависят от последнего звука подставленного слова (счётные слова, 님, послелоги без чередования).
    // Новый суффикс здесь не пройдёт — его надо либо добавить сюда осознанно, либо записать парой JOSA_PAIRS.
    const INVARIANT = /^(개|편|권|번|장|분|초|명|쪽|년|년생|번째|님|에|에서|에게|의|도|부터|까지|자까지|일)/; // 일 — «{days}일» в кабинете (Л11c): счётное слово; 권 — счётное слово для книг, «{n}권» (Р5г)
    const pairs = new Set<string>(JOSA_PAIRS.flat());
    const odd: string[] = [];
    let handled = 0;
    for (const file of dictFiles("ko")) {
      for (const { key, value } of dictRows("ko", file)) {
        for (const m of value.matchAll(/\{(\w+)\}[」』”"»)]*([가-힣]+)/gu)) {
          if (pairs.has(m[2]!)) handled += 1;
          else if (!INVARIANT.test(m[2]!)) odd.push(`${file}: ${key} — {${m[1]}}${m[2]}`);
        }
      }
    }
    expect(odd).toEqual([]);
    expect(handled).toBeGreaterThan(20); // пары после подстановки есть — fillKo работает на живых ключах
  });

  it("подписи /listen и QR есть на пяти языках и не русские (A-08: язык — основной язык книги)", () => {
    const keys = Object.keys(ru).filter((k) => k.startsWith("listen.") || k.startsWith("qr."));
    expect(keys.length).toBeGreaterThan(20);
    for (const lang of ["en", "kk", "ko", "uk", "tr"] as const) {
      expect(keys.filter((k) => looksRussian(DICTS[lang][k], lang)), lang).toEqual([]);
    }
  });
});

// ── [Л11a] #1466: откат book_any_lang — показ уже созданного не зависит от флага ─────────────────────────────────────

describe("Л11a · откат book_any_lang: включили → создали книгу kk → выключили → всё видно · #1466", () => {
  const ON = ["book_any_lang"];
  const OFF = ["!book_any_lang"]; // выключить семье поверх окружения (в тестах окружение включает все флаги); lang_kk — v2+, всегда
  const ctx = (labs: string[]) => ({ familyId: "fam-rb", labs, source: "family" as const });

  it("история на языке рассказа, книга kk | en и докупленный третий язык — видны после отката (страница, PDF, /listen)", async () => {
    // включили: рассказ по-казахски в книге kk | en — оригинал строкой story_texts, русской колонки нет
    expect(flagFor("book_any_lang", ctx(ON))).toBe(true);
    const made = await run({ told: "kk", langs: ["kk", "en"], any: true });
    expect(made.original).toBe("kk");
    expect(made.s.text_ru ?? "").toBe("");
    // семья докупила русский третьим
    const family = { id: "fam-rb", source: "family" as const, labs: OFF, book_langs: ["kk", "en", "ru"] };
    (getFamilyStore() as MemoryFamilyStore).families.set("fam-rb", family as never);
    // выключили
    expect(flagFor("book_any_lang", ctx(OFF))).toBe(false);
    const shown = effectiveBookLangs(family, showLangFlags(ctx(OFF)));
    expect(shown).toEqual(["kk", "en", "ru"]); // раньше (bookLangFlags) — ["kk", "en"]: третий язык пропадал
    expect(effectiveBookLangs(family, bookLangFlags(ctx(OFF)))).toEqual(["kk", "en"]); // флаг по-прежнему решает «можно ли новое»
    expect(anyView(bookDisplay(shown, true))).toBe(true); // книга и PDF — моделью «любой язык», не прежней «RU первым»
    // текст истории читается из оригинала без флага: страница истории, куски глав, уровень книги
    const st = { id: "s-1", title: null, quote: null, text_ru: made.s.text_ru ?? null, title_ko: null, quote_ko: null, text_ko: null };
    expect(nativeOriginal(st, made.rows)?.text).toBe(made.textIn("kk"));
    expect(storyTextFor(st, made.rows, shown)?.text?.trim()).toBeTruthy();
    // /listen: языки книги на любом языке — и после отката
    expect(await listenAnyLangs("fam-rb")).toEqual(["kk", "en", "ru"]);
  });

  it("места показа не проверяют book_any_lang (флаг — только для нового: правка абзацев, «Добавить язык», конвейер)", () => {
    for (const f of ["lib/book/chapters-db.ts", "app/listen/[storyId]/langs.ts", "app/book/[token]/page.tsx"]) {
      expect(read(f), f).not.toMatch(/flagFor\("book_any_lang"/);
    }
    const load = read("lib/book/view/load.ts");
    expect(load).toMatch(/const originals = rawRows\.length \? await pieceOriginals/);
    expect(load).toMatch(/const built = sec && anyLang && storyteller \? withSectionEdit/); // правка — по флагу
    const build = read("lib/book/build.ts");
    const anyInput = build.slice(build.indexOf("async function anyBookInput"), build.indexOf("async function anyBookInput") + 600);
    expect(anyInput).not.toMatch(/flagFor\("book_any_lang"/);
  });

  it("старые семьи (ru; ru | ko; ru | kk, докупленный kk / ko) — показ прежний: те же языки, прежняя модель", () => {
    for (const langs of [["ru"], ["ru", "ko"], ["ru", "kk"], ["ru", "ko", "kk"], ["ru", "kk", "ko"]] as BookLang[][]) {
      const fam = { book_langs: langs };
      for (const labs of [OFF, ["book_any_lang"], []]) {
        expect(effectiveBookLangs(fam, showLangFlags(ctx(labs))), `${langs} / ${labs}`).toEqual(effectiveBookLangs(fam, bookLangFlags(ctx(labs))));
      }
      expect(anyView(bookDisplay(effectiveBookLangs(fam, showLangFlags(ctx(OFF))), true)), String(langs)).toBe(false);
    }
  });
});

// ── 4. Сказка на языке книги ───────────────────────────────────────────────────────────────────────────────────────

describe("Л10 · сказка: языки по языкам книги (book_any_lang)", () => {
  const src = (book_langs: readonly string[]) => ({ family: { id: "f-1", name: "x", labs: [], source: "family", book_langs, culture_packs: null }, storyteller: null, stories: [] }) as never;
  const tale = async () => {
    vi.stubEnv("FLAGS_ON", "book_any_lang,lang_kk,lang_tr"); // ТР4: книги матрицы с tr — с lang_tr
    return import("@/lib/tale/index");
  };

  it("сказка на основном языке книги (решение 18.12, #1461), перевод на второй; русский первым — по-русски; прежние пары — как были", async () => {
    const { taleLangs, taleWriteLang } = await tale();
    try {
      for (const langs of BOOK_SETS) {
        const write = taleWriteLang(src(langs));
        expect(write, bookLabel(langs)).toBe(langs[0]);
        expect(taleLangs(src(langs))[0], bookLabel(langs)).toBe(write);
      }
      expect(taleLangs(src(["ru", "ko"]))).toEqual(["ru", "ko"]);
      expect(taleLangs(src(["ru", "kk"]))).toEqual(["ru", "kk"]);
      expect(taleLangs(src(["kk", "ru"]))).toEqual(["kk", "ru"]);
    } finally {
      vi.unstubAllEnvs();
    }
  }, 30_000);

  it(`у сказки есть версия на каждом языке книги (было: у ru | en, en | ru, ru | uk, uk | ru — только русская) · ${L10.C04}`, async () => {
    const { taleLangs } = await tale();
    try {
      for (const langs of BOOK_SETS) expect([...taleLangs(src(langs))].sort(), bookLabel(langs)).toEqual([...langs].sort());
    } finally {
      vi.unstubAllEnvs();
    }
  }, 30_000);
});

// ── 5. Коэффициент слов и пороги ───────────────────────────────────────────────────────────────────────────────────

describe("Л10 · коэффициент слов (wordsFor): считается один раз и только у нерусской речи", () => {
  it("wordsFor зовут три места — интервью (policy, multi) и происхождение главы (origin); дважды к одному числу он не применяется", () => {
    const users = ["app", "components", "lib"].flatMap((d) => walk(path.join(ROOT, d))).filter((f) => /\bwordsFor\(/.test(readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f));
    expect(users.sort()).toEqual(["lib/book/assemble/origin.ts", "lib/interview/lang-words.ts", "lib/interview/multi.ts", "lib/interview/policy.ts"].map((f) => path.normalize(f)).sort());
    for (const f of users) expect(read(f), f).not.toMatch(/wordsFor\(\s*(answerWords|wordsFor)\(/);
  });

  it("русский образец — коэффициент 1; тот же рассказ на шести языках после коэффициента — в пределах 15 %", () => {
    expect(answerWords(SAMPLES.ru.text)).toBe(wordCount(SAMPLES.ru.text));
    const n = STORY_LANGS.map((l) => answerWords(SAMPLES[l].text));
    expect(Math.max(...n) / Math.min(...n)).toBeLessThanOrEqual(1.15);
  });

  it(`русская фраза с казахскими словами — русская: коэффициент 1, пороги уточнения прежние (язык — по доле слов, Л11a) · ${L10.C06}`, () => {
    const mixed = [
      "Апа пекла бауырсақ, а көке привозил қымыз из аула каждую пятницу летом.",
      "Әжем жила в Үштөбе.",
      // [Л11a] образцы смешанной речи семей ru | kk (вымышленные, по шаблонам персоны «Сәуле»): родство, быт, праздники
      "Көке мой шофёром работал, апа в колхозе.",
      "На той приехали все ағалар и апалар, резали қой, было очень весело.",
      "Летом мы уезжали на жайлау, ата пас овец, а әже варила құрт.",
      "Апам на айране и молоке тесто ставила, под текемет.",
      "Ата говорил: балам, учись хорошо.",
    ];
    for (const t of mixed) {
      expect(textLang(t), t).toBe("ru");
      expect(answerWords(t), t).toBe(wordCount(t));
    }
  });

  it("[Л11a] казахская фраза — по-прежнему kk (доля казахских слов ≥ 40 %; имена и места с большой буквы не считаются)", () => {
    const kazakh = [
      SAMPLES.kk.text,
      "Біз тату тұрдық.",
      "Иә, балам.",
      "Анам Алматыда туған.",
      "Әкем колхозда бригадир болды, анам мектепте бала оқытты.",
      "Ол кезде біз ауылда тұрдық, жазда жайлауға шығатынбыз.",
    ];
    for (const t of kazakh) {
      expect(textLang(t), t).toBe("kk");
      expect(answerWords(t), t).toBe(Math.round(wordCount(t) * 1.25));
    }
  });

  it(`пороги сборки и вёрстки одинаково строги на шести языках: «мало слов для главы» и «короткая история» (было: в сырых словах) · ${L10.C08}`, () => {
    const section = (t: string) => ({ stories: [{ answers: [t], text: t }] }) as never;
    const thin = STORY_LANGS.map((l) => Boolean(thinChapter(section(SAMPLES[l].text))));
    const short = STORY_LANGS.map((l) => isShortText(SAMPLES[l].text));
    expect(new Set(thin).size, `глава «тонкая»: ${STORY_LANGS.map((l, i) => `${l}=${thin[i]}`).join(" ")}`).toBe(1);
    expect(new Set(short).size, `история «короткая»: ${STORY_LANGS.map((l, i) => `${l}=${short[i]}`).join(" ")}`).toBe(1);
  });

  it(`ru: «давайте следующий вопрос» внутри рассказа — не отказ (Л11a: только самостоятельной фразой в коротком ответе) · ${L10.C07}`, () => {
    expect(detectSignal("Давайте следующий вопрос обсудим позже, сначала расскажу про маму.")).toBeNull();
  });

  // [Л11a] #1464: «следующий вопрос» на шести языках — отказ только как короткий самостоятельный ответ (≤ 25 «русских слов»)
  const NEXT_Q: Record<(typeof STORY_LANGS)[number], { short: string[]; inside: string[] }> = {
    ru: {
      short: ["Следующий вопрос, пожалуйста.", "Давайте следующий вопрос.", "Нет, следующий вопрос.", "Хорошо. Следующий вопрос, пожалуйста."],
      inside: ["Давайте следующий вопрос обсудим позже, сначала расскажу про маму.", "Учитель задал следующий вопрос, и я растерялась."],
    },
    kk: {
      short: ["Келесі сұрақ, өтінемін.", "Келесі сұрақ.", "Жоқ, келесі сұраққа."],
      inside: ["Келесі сұрақты мұғалім қойды, мен ұялдым.", "Келесі сұрақ туралы кейін сөйлесейік, алдымен анам туралы айтайын."],
    },
    ko: {
      short: ["다음 질문으로 가요.", "다음 질문요.", "아니요, 다음 질문."],
      inside: ["선생님이 다음 질문을 하셨을 때 저는 당황했어요.", "다음 질문은 나중에 하고 먼저 어머니 얘기를 할게요."],
    },
    en: {
      short: ["Next question, please.", "Let's go to the next question.", "OK, next question."],
      inside: ["Let's save the next question for later, first I'll tell you about my mother.", "The teacher asked the next question and I froze."],
    },
    uk: {
      short: ["Наступне питання, будь ласка.", "Давайте наступне питання.", "Ні, наступне питання."],
      inside: ["Давайте наступне питання обговоримо пізніше, спочатку розповім про маму.", "Учитель поставив наступне питання, і я розгубилася."],
    },
    tr: {
      short: ["Sonraki soru, lütfen.", "Tamam. Bir sonraki soru.", "Hayır, sonraki soruya geçelim."],
      inside: ["Sonraki soruyu sonra konuşalım, önce annemi anlatayım.", "Öğretmen sonraki soruyu sordu ve ben şaşırdım."],
    },
  };
  for (const lang of STORY_LANGS) {
    it(`[Л11a] ${lang}: «следующий вопрос» — отказ коротким самостоятельным ответом; внутри рассказа и после длинного рассказа — нет · ${L10.C07}`, () => {
      for (const t of NEXT_Q[lang].short) expect(detectSignal(t), t).toBe("refuses");
      for (const t of NEXT_Q[lang].inside) expect(detectSignal(t), t).toBeNull();
      const long = `${SAMPLES[lang].text} ${SAMPLES[lang].text} ${NEXT_Q[lang].short[0]}`;
      expect(answerWords(long), lang).toBeGreaterThan(25);
      expect(detectSignal(long), `после длинного рассказа: ${lang}`).toBeNull();
    });
  }

  it("ru: «Следующий вопрос, пожалуйста.» — отказ; упоминание следующего вопроса в рассказе — нет", () => {
    expect(detectSignal("Следующий вопрос, пожалуйста.")).toBe("refuses");
    for (const t of ["Следующий вопрос был про школу, я помню.", "А какой следующий вопрос?"]) expect(detectSignal(t), t).toBeNull();
  });
});

// ── 6. Сообщения сервера на пути семьи (шире девяти ручек прошлого отчёта) ─────────────────────────────────────────

describe("Л10 · ручки пути семьи: строки по-русски вне словаря", () => {
  const FAMILY_API = [
    "app/api/extras", "app/api/families", "app/api/stories", "app/api/sessions", "app/api/checkout", "app/api/consent", "app/api/recipe",
    "app/api/books", "app/api/chapter-status", "app/api/welcome", "app/api/upload-url", "app/api/media", "app/api/feedback", "app/api/_family",
    "app/api/_lib", "app/api/auth", "app/api/payments",
  ];
  it("не больше 38 строк в 16 файлах (18.12, после Л9) — потолок: расти не должно; тексты из lib/* счётчик не видит (#1450, #1452–#1454)", () => {
    const c = count(ROOT, FAMILY_API);
    expect(c.total, c.files.slice(0, 8).map(([f, n]) => `${f}: ${n}`).join("\n")).toBeLessThanOrEqual(38);
  });
});

// ── 7. Экраны семьи вне двенадцати шагов матрицы Л7 ────────────────────────────────────────────────────────────────

describe("Л10 · кабинет и служебные страницы семьи (п. 3 #1177, в шаги матрицы Л7 не входили)", () => {
  const PATHS = [
    "app/account", "app/(family)/_ui/LinkNotFound.tsx", "app/(family)/consent/[token]/page.tsx", "app/(family)/consent/[token]/ConsentAgree.tsx",
    "app/(family)/consent/[token]/text.ts", "app/not-found.tsx", "app/error.tsx", "app/global-error.tsx", "app/moving",
  ];
  it("0 строк по-русски вне словаря (Л11c: было 314) — потолок: расти не должно", () => {
    const c = count(ROOT, PATHS);
    expect(c.total, c.files.slice(0, 8).map(([f, n]) => `${f}: ${n}`).join("\n")).toBeLessThanOrEqual(0);
  });
  it(`кабинет, «Ссылка не найдена», согласие по ссылке, 404 и ошибка — переведены целиком · ${L10.C10}`, () => expect(count(ROOT, PATHS).total).toBe(0));
});
