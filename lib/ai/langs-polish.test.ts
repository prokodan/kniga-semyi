// Полировка языков (флаг book_assembler): новые поля входа шагов меняют промпт и ключ кэша, только если заданы.
// #495 — assemble с `lang: "kk"` (prompts/assemble.kk.md дописывается к assemble.md); #494 — back_translate с
// `lang: "kk"` (eval/back_translate.kk.md). Без полей — промпт, версия и ключ ai_cache прежние.
import { describe, expect, it } from "vitest";
import { loadPrompt, promptAddenda, promptPath, promptVariant } from "./prompts";
import { mockProvider } from "./providers/mock";
import { ASSEMBLE_LANGS } from "@/lib/book/assemble/lang-rules";
import { inputSchemas, outputSchemas } from "./types";

const chapter = { storytellerName: "Күлжамал", gender: "f" as const, block: "roots" as const, chapterTitle: "Корни", stories: [{ id: "s1", question: "", title: "", text: "Мен Жуалыда тудым.", quote: "" }] };

describe("#495: сборка главы из казахского оригинала", () => {
  it("без lang — как раньше; lang kk — дополнение assemble.kk.md к тому же промпту", async () => {
    expect(promptAddenda("assemble", chapter)).toEqual([]);
    expect(promptVariant("assemble", chapter)).toBeUndefined();
    expect(promptAddenda("assemble", { ...chapter, lang: "kk" })).toEqual(["kk"]);
    const main = await loadPrompt("assemble");
    const kk = await loadPrompt("assemble", undefined, ["kk"]);
    expect(kk.version).not.toBe(main.version);
    expect(kk.text.startsWith(main.text.trimEnd().slice(0, 200))).toBe(true);
    expect(kk.text).toContain("Глава — тоже на казахском");
  });

  it("схема: lang необязателен и не появляется у старого входа", () => {
    expect("lang" in inputSchemas.assemble.parse(chapter)).toBe(false);
    expect(inputSchemas.assemble.parse({ ...chapter, lang: "kk" })).toMatchObject({ lang: "kk" });
    // Л2b-1: любой язык рассказа, кроме ru (глава на русском — без поля, вход прежний)
    expect(inputSchemas.assemble.parse({ ...chapter, lang: "en" })).toMatchObject({ lang: "en" });
    expect(() => inputSchemas.assemble.parse({ ...chapter, lang: "ru" })).toThrow();
    expect(() => inputSchemas.assemble.parse({ ...chapter, lang: "xx" })).toThrow();
  });
});

describe("Л2b-2 (#1305, флаг book_any_lang): сборка главы из корейского, английского и украинского оригинала", () => {
  it("у каждого языка ASSEMBLE_LANGS есть дополнение prompts/assemble.<lang>.md — и оно пишет главу на этом языке", async () => {
    const main = await loadPrompt("assemble");
    const marks: Record<(typeof ASSEMBLE_LANGS)[number], string> = { kk: "тоже на казахском", ko: "тоже на корейском", en: "тоже на английском", uk: "тоже на украинском", tr: "тоже на турецком" };
    const versions = new Set([main.version]);
    for (const lang of ASSEMBLE_LANGS) {
      expect(inputSchemas.assemble.parse({ ...chapter, lang })).toMatchObject({ lang });
      expect(promptAddenda("assemble", { ...chapter, lang })).toEqual([lang]);
      const p = await loadPrompt("assemble", undefined, [lang]);
      expect(p.text.startsWith(main.text.trimEnd().slice(0, 200)), lang).toBe(true);
      expect(p.text, lang).toContain(marks[lang]);
      // общие правила дополнений: связка 1–6 служебных слов от первого лица, без новых фактов, чувств и выводов
      expect(p.text, lang).toMatch(/1–6 служебных слов в начале фразы самого рассказчика, от первого лица/);
      expect(p.text, lang).toMatch(/Новых фактов, чувств и выводов связка не добавляет/);
      expect(p.text, lang).toMatch(/Годы и числа — ровно как в историях/);
      versions.add(p.version);
    }
    expect(versions.size).toBe(ASSEMBLE_LANGS.length + 1);
  });

  it("корейский: повествование 한다체, к внукам 해라체 (решение 25.11)", async () => {
    const ko = (await loadPrompt("assemble", undefined, ["ko"])).text;
    expect(ko).toMatch(/повествование — 한다체/);
    expect(ko).toMatch(/к внукам и детям — 해라체/);
  });

  it("связка между главами на языке рассказа: assemble.link.md + дополнение языка; без lang — как раньше", async () => {
    const link = { ...chapter, link: { previousTitle: "Корни", previousEnd: "Мен Жуалыда тудым." } };
    expect(promptVariant("assemble", { ...link, lang: "uk" })).toBe("link");
    expect(promptAddenda("assemble", link)).toEqual([]);
    expect(promptAddenda("assemble", { ...link, lang: "uk" })).toEqual(["uk"]);
    const plain = await loadPrompt("assemble", "link");
    const uk = await loadPrompt("assemble", "link", ["uk"]);
    expect(uk.text.startsWith(plain.text.trimEnd().slice(0, 200))).toBe(true);
    expect(uk.version).not.toBe(plain.version);
  });

  it("рецепт: язык рассказа — любой из ASSEMBLE_LANGS", () => {
    const answers = [{ item: "dish" as const, question: "", text: "국시. 어머니가 하셨다." }];
    for (const lang of ["ru", ...ASSEMBLE_LANGS] as const) expect(inputSchemas.recipe_extract.parse({ answers, lang })).toMatchObject({ lang });
    expect("lang" in inputSchemas.recipe_extract.parse({ answers })).toBe(false);
    expect(() => inputSchemas.recipe_extract.parse({ answers, lang: "de" })).toThrow();
  });
});

describe("#494: обратный перевод казахской главы", () => {
  const ko = { chapters: [{ id: "a", text_ru: "Я родилась", text_ko: "나는 태어났다" }] };
  const kk = { lang: "kk" as const, chapters: [{ id: "a", text_ru: "Я родилась", text_ko: "Мен тудым" }] };

  it("без lang — eval/back_translate.md (как раньше); lang kk — eval/back_translate.kk.md", async () => {
    expect(promptVariant("back_translate", ko)).toBeUndefined();
    expect(promptVariant("back_translate", kk)).toBe("kk");
    expect(promptPath("back_translate", process.cwd(), "kk")).toMatch(/eval\/back_translate\.kk\.md$/);
    const main = await loadPrompt("back_translate");
    const k = await loadPrompt("back_translate", "kk");
    expect(k.version).not.toBe(main.version);
    expect(k.text).toContain("казахского перевода");
    expect("lang" in inputSchemas.back_translate.parse(ko)).toBe(false);
  });

  it("заглушка: казахские буквы есть — смысл 5; нет — major", async () => {
    const ok = outputSchemas.back_translate.parse((await mockProvider.call({ step: "back_translate", input: inputSchemas.back_translate.parse({ lang: "kk", chapters: [{ id: "a", text_ru: "т", text_ko: "Мен ауылда дүниеге келдім" }] }) } as never)).output);
    expect(ok.chapters[0]).toMatchObject({ meaning: 5, flags: [] });
    const bad = outputSchemas.back_translate.parse((await mockProvider.call({ step: "back_translate", input: inputSchemas.back_translate.parse({ lang: "kk", chapters: [{ id: "a", text_ru: "т", text_ko: "Я родилась" }] }) } as never)).output);
    expect(bad.chapters[0]!.flags[0]).toMatchObject({ severity: "major" });
  });
});
