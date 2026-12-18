// [Л7-аудит] Матрица паритета, шаг «история на языке рассказа»: язык рассказа × языки книги × book_any_lang.
// Настоящий конвейер истории (lib/pipeline/engine.ts) на хранилище в памяти; ИИ — заглушка, которая отвечает на том
// языке, о котором её просят (редактор — на языке рассказа, переводчик — тот же рассказ на языке назначения): так проверяется маршрут
// текстов в коде продукта, а не качество модели. Ступени языков — «on» у всех (сборка на языке рассказа разрешена).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nativeStageDef } from "@/lib/i18n/languages";
import { LEGACY_BOOK_LANGS } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { BOOK_SETS, ISSUES, SAMPLES, STORY_LANGS, bookLabel, hasNewLang, type StoryLang } from "./dims";
import { run } from "./pipeline";

beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {})); // служебный вывод движка — не в отчёт CI

/**
 * Язык, на котором конвейер должен оставить оригинал: язык рассказа (Л8d, A-09: ko тоже — свой оригинал, не через русский).
 * ТР2 (#1540): язык, у которого лестница book_native в реестре ещё не дотягивает до on (tr до ТР3), идёт прежним путём через
 * русский — ступени «on» в матрице не выше потолка реестра.
 */
const originOf = (told: StoryLang): BookLang => (nativeStageDef(told).ceiling === "on" ? told : "ru");

describe("матрица · история: book_any_lang включён, ступени языков on", () => {
  for (const told of STORY_LANGS) {
    for (const langs of BOOK_SETS) {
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

  it(`en / uk через русский, книга «только en» / «только uk»: у истории есть текст на языке книги · ${ISSUES.A01}`, async () => {
    for (const told of ["en", "uk"] as const) {
      const r = await run({ told, langs: [told], any: true, stages: {} });
      expect(r.textIn(told)).toBeTruthy();
      expect(r.translatedTo).not.toContain("ko");
    }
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
