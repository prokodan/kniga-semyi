// Волна 3a: связка между главами идёт существующим шагом assemble — своим промптом по полю `link` во входе.
// Без поля — промпт, его версия и ключ ai_cache сборки главы прежние.
import { describe, expect, it } from "vitest";
import { checkLink, linkInput, linkText } from "@/lib/book/level/link";
import { loadPrompt, promptPath, promptVariant } from "./prompts";
import { mockProvider } from "./providers/mock";
import { inputSchemas, outputSchemas } from "./types";

const chapter = { storytellerName: "Сәуле", gender: "f" as const, block: "roots" as const, chapterTitle: "Корни", stories: [{ id: "s1", question: "", title: "", text: "Родилась я в Үштөбе.", quote: "" }] };

describe("assemble: связка между главами (поле link)", () => {
  it("без link — prompts/assemble.md, как раньше; с link — prompts/assemble.link.md", async () => {
    expect(promptVariant("assemble", chapter)).toBeUndefined();
    expect(promptVariant("assemble", { ...chapter, link: { previousTitle: "Корни", previousEnd: "…" } })).toBe("link");
    expect(promptPath("assemble", process.cwd(), "link")).toMatch(/prompts\/assemble\.link\.md$/);
    const main = await loadPrompt("assemble");
    const link = await loadPrompt("assemble", "link");
    expect(link.version).not.toBe(main.version);
    expect(link.text).toContain("СВЯЗКУ");
    expect(link.text).toContain("НИЧЕГО НЕ ПРИДУМЫВАТЬ");
    // ответ — той же формы, что у сборки главы: схема шага не менялась
    expect(link.text).toContain('"parts"');
  });

  it("вход со связкой проходит схему; вход главы без неё — тот же объект, что раньше", () => {
    const input = linkInput({ src: { block: "childhood", storytellerName: "Сәуле", gender: "f" }, chapterText: "В школу я пошла рано.", previousBlock: "roots", previousText: "Жили мы в саман үй." });
    expect(inputSchemas.assemble.parse(input)).toEqual(input);
    expect(inputSchemas.assemble.parse(chapter)).toEqual(chapter);
    expect("link" in inputSchemas.assemble.parse(chapter)).toBe(false);
  });

  it("заглушка: одна фраза от первого лица из служебных слов — проходит проверку кодом", async () => {
    const input = linkInput({ src: { block: "childhood", storytellerName: "Сәуле", gender: "f" }, chapterText: "В школу я пошла рано.", previousBlock: "roots", previousText: "Жили мы в саман үй." });
    const res = await mockProvider.call({ step: "assemble", input } as never);
    const out = outputSchemas.assemble.parse(res.output);
    expect(out.parts).toHaveLength(1);
    expect(checkLink(linkText(out.parts), { sources: "Жили мы в саман үй. В школу я пошла рано.", chapterText: "В школу я пошла рано.", titles: ["Детство", "Корни"], gender: "f" })).toMatchObject({ ok: true, link: "А дальше в моей жизни было так." });
  });
});
