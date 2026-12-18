// [Л7-аудит] Матрица паритета, шаг «история на языке рассказа»: язык рассказа × языки книги × book_any_lang.
// Настоящий конвейер истории (lib/pipeline/engine.ts) на хранилище в памяти; ИИ — заглушка, которая отвечает на том
// языке, о котором её просят (редактор — на языке рассказа, переводчик — тот же рассказ на языке назначения): так проверяется маршрут
// текстов в коде продукта, а не качество модели. Ступени языков — «on» у всех (сборка на языке рассказа разрешена).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nativeStageDef } from "@/lib/i18n/languages";
import { LEGACY_BOOK_LANGS } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { BOOK_SETS, ISSUES, SAMPLES, STORY_LANGS, TR_EXTRA_SETS, TR_LETTERS, bookLabel, hasNewLang, type StoryLang } from "./dims";
import { run } from "./pipeline";

beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {})); // служебный вывод движка — не в отчёт CI

/**
 * Язык, на котором конвейер должен оставить оригинал: язык рассказа (Л8d, A-09: ko тоже — свой оригинал, не через русский).
 * ТР2 (#1540): язык, у которого лестница book_native в реестре ещё не дотягивает до on (tr до ТР3), идёт прежним путём через
 * русский — ступени «on» в матрице не выше потолка реестра.
 */
const originOf = (told: StoryLang): BookLang => (nativeStageDef(told).ceiling === "on" ? told : "ru");

describe("матрица · история: book_any_lang включён (у книги с tr — и lang_tr), ступени языков on", () => {
  for (const told of STORY_LANGS) {
    // ТР4 (#1547): + пары tr | ko и uk | tr (были в book-tr.test.ts, ТР3)
    for (const langs of [...BOOK_SETS, ...TR_EXTRA_SETS]) {
      const origin = originOf(told);
      // История «через русский» в книге с en / uk: план перевода не видел флага (A-01, починено Л8a)
      const knownA01 = origin === "ru" && hasNewLang(langs);
      const name = `рассказ ${told}, книга ${bookLabel(langs)}: текст на каждом языке книги, чужих переводов нет, год цел`;
      const body = async () => {
        const r = await run({ told, langs, any: true });
        expect(r.status).toBe("ready");
        expect(r.original).toBe(origin);
        // 1) у каждого языка книги есть текст истории (оригинал или один перевод с оригинала)
        for (const l of langs) expect(r.textIn(l), `нет текста на ${l}`).toBeTruthy();
        // 2) переводы — только на языки книги, по одному на язык, без повторных платных вызовов
        const wanted = langs.filter((l) => l !== origin);
        expect([...r.translatedTo].sort()).toEqual([...wanted].sort());
        // 3) русский текст — только если русский в книге или это язык рассказа
        if (!langs.includes("ru") && origin !== "ru") expect(r.textIn("ru")).toBeNull();
        // 4) факты: год рассказа дошёл до каждого текста четырьмя цифрами
        for (const l of langs) expect(r.textIn(l)).toContain(SAMPLES[told].year);
        // 5) редактор — один вызов, на языке оригинала
        expect(r.calls.filter((c) => c.step === "edit").map((c) => c.lang)).toEqual([origin]);
        // 6) ТР3: турецкий текст — по-турецки (свои буквы), а не пометка или латиница «как по-английски»
        if (langs.includes("tr")) expect(r.textIn("tr")).toMatch(TR_LETTERS);
      };
      it(knownA01 ? `${name} · ${ISSUES.A01}` : name, body);
    }
  }
});

describe("матрица · история: book_any_lang выключен — как до Л2b-1", () => {
  const legacy = (langs: readonly BookLang[]) => langs.every((l) => (LEGACY_BOOK_LANGS as readonly string[]).includes(l));
  for (const told of STORY_LANGS) {
    for (const langs of BOOK_SETS) {
      const name = legacy(langs)
        ? `рассказ ${told}, книга ${bookLabel(langs)}: история пишется по-русски, перевод — только на ko / kk из книги`
        : `рассказ ${told}, книга ${bookLabel(langs)} (откат флага): история пишется по-русски, перевод — на языки книги, корейского сверх них нет · ${ISSUES.A10}`;
      it(name, async () => {
        const r = await run({ told, langs, any: false });
        expect(r.status).toBe("ready");
        expect(r.calls.filter((c) => c.step === "edit").map((c) => c.lang)).toEqual(["ru"]);
        expect(r.s.text_ru).toBeTruthy();
        expect(r.rows.some((x) => x.is_original)).toBe(false);
        // Л8a (A-10): книга с en / uk после отката флага — её языки как есть (раньше — «ru, ko»: перевод на корейский,
        // которого семья не выбирала); языки старого набора — как до Л2b-1
        expect([...new Set(r.translatedTo)].sort()).toEqual(langs.filter((l) => l !== "ru").sort());
      });
    }
  }
});

describe("матрица · история: ступени языков по умолчанию (как в проде 18.12)", () => {
  it("kk — на казахском (ступень on по умолчанию); en / uk — через русский, пока Данил не поднял ступень", async () => {
    const kk = await run({ told: "kk", langs: ["kk"], any: true, stages: {} });
    expect(kk.original).toBe("kk");
    for (const told of ["en", "uk"] as const) {
      const r = await run({ told, langs: ["ru", told], any: true, stages: {} });
      expect(r.original).toBe("ru");
      expect(r.calls.filter((c) => c.step === "edit").map((c) => c.lang)).toEqual(["ru"]);
    }
  });

  it("ТР4: tr — по умолчанию реестра (ступень book_native из lib/i18n/languages.ts): on — на турецком, ниже — через русский", async () => {
    const origin = nativeStageDef("tr").default === "on" ? "tr" : "ru";
    for (const langs of [["tr"], ["tr", "ru"], ["ru", "tr"]] as BookLang[][]) {
      const r = await run({ told: "tr", langs, any: true, stages: {} });
      expect(r.status, bookLabel(langs)).toBe("ready");
      expect(r.original, bookLabel(langs)).toBe(origin);
      expect(r.calls.filter((c) => c.step === "edit").map((c) => c.lang)).toEqual([origin]);
      expect(r.textIn("tr"), bookLabel(langs)).toMatch(TR_LETTERS);
      expect(r.translatedTo).not.toContain("ko");
    }
  });

  it(`en / uk через русский, книга «только en» / «только uk»: у истории есть текст на языке книги · ${ISSUES.A01}`, async () => {
    for (const told of ["en", "uk"] as const) {
      const r = await run({ told, langs: [told], any: true, stages: {} });
      expect(r.textIn(told)).toBeTruthy();
      expect(r.translatedTo).not.toContain("ko");
    }
  });
});

describe("ТР3 · история: флаг lang_tr сторожит докупленный турецкий", () => {
  it("lang_tr выключен: докупленный турецкий (третьим языком) не переводится; включён — один перевод на tr", async () => {
    // база книги с tr при откате флага остаётся как есть (как en / uk, Л8a A-10) — флаг сторожит докупленный язык (#1529)
    const off = await run({ told: "ru", langs: ["ru", "kk", "tr"], any: true, tr: false });
    expect(off.status).toBe("ready");
    expect(off.translatedTo).toEqual(["kk"]);
    expect(off.textIn("tr")).toBeNull();
    const on = await run({ told: "ru", langs: ["ru", "kk", "tr"], any: true, tr: true });
    expect([...on.translatedTo].sort()).toEqual(["kk", "tr"]);
    expect(on.textIn("tr")).toContain("1941");
  });

  it("база книги с tr при выключенном lang_tr — языки как есть: перевод на tr один, корейского сверх книги нет", async () => {
    const r = await run({ told: "ru", langs: ["ru", "tr"], any: true, tr: false });
    expect(r.status).toBe("ready");
    expect(r.translatedTo).toEqual(["tr"]);
  });
});

describe("старые семьи (до 16.12): ru | ko и русский рассказ — вызовы ИИ те же с флагом и без", () => {
  it("те же шаги, те же входы перевода, колонки вместо строк-оригиналов", async () => {
    const off = await run({ told: "ru", langs: ["ru", "ko"], any: false });
    const on = await run({ told: "ru", langs: ["ru", "ko"], any: true });
    expect(on.calls).toEqual(off.calls);
    expect([on.s.text_ru, on.s.text_ko, on.s.title, on.s.title_ko]).toEqual([off.s.text_ru, off.s.text_ko, off.s.title, off.s.title_ko]);
    expect(on.rows.some((x) => x.is_original)).toBe(false);
  });
});
