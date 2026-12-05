// Чат D (#850, флаг chapter_polish): проверки литературной записи кодом, разметка главы, строка обложки. Без ИИ и сети.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { literaryLine, nameGenitive } from "@/lib/book/literary";
import { readerText } from "./checks";
import { checkPolish, numbersIn, parseBody, polishChapter, polishInput, sameName, type ChapterBody } from "./polish";

const body = (text: string, captions: ChapterBody["captions"] = []) => parseBody(text, captions);

const ORIGINAL = [
  "А родился я в Уштобе, в сорок первом году. Ну, мама моя, Анна Петровна, в колхозе работала. А отец, значит, шофёром был.",
  "Ким Ир Сен — мой дед\nЕн Хо — его отец",
  "А брат мой Коля, он старше меня на два года. Коля в Ташкент уехал. Мама говорила: «Учитесь, дети, чтобы жить лучше нас».",
].join("\n\n");

const POLISHED = [
  "Родился я в Уштобе, в сорок первом году. Мама моя, Анна Петровна, работала в колхозе, а отец был шофёром.",
  "Ким Ир Сен — мой дед\nЕн Хо — его отец",
  "Брат мой Коля старше меня на два года, он уехал в Ташкент. Мама говорила: «Учитесь, дети, чтобы жить лучше нас».",
].join("\n\n");

describe("литературная запись: разметка главы", () => {
  it("readerText ↔ parseBody: абзацы, подзаголовки (с пунктом костяка), лесенка", () => {
    const orig = { paragraphs: [{ text: "Один.", ladder: false, stories: [] }, { text: "А\nБ", ladder: true, stories: [] }], captions: [{ paragraph: 1, text: "Род", item: "R3" }] };
    const back = parseBody(readerText(orig), orig.captions);
    expect(back.paragraphs.map((p) => [p.text, p.ladder])).toEqual([["Один.", false], ["А\nБ", true]]);
    expect(back.captions).toEqual([{ paragraph: 1, text: "Род", item: "R3" }]);
  });

  it("вход шага — глава так, как её читает читатель, и слова семьи", () => {
    const i = polishInput({ block: "roots", storytellerName: "Ким Николай", gender: "m", entities: [{ kind: "place", name_ru: "Уштобе", description: "" }, { kind: "word", name_ru: "колхоз", description: "" }] }, body(ORIGINAL));
    expect(i).toMatchObject({ block: "roots", chapterTitle: "Корни", gender: "m", spellings: ["Уштобе"] });
    expect(i.text).toContain("Ким Ир Сен — мой дед\nЕн Хо — его отец");
    expect(i.familyWords).toContain("колхозе");
  });
});

describe("литературная запись: проверки кодом", () => {
  const ok = () => checkPolish(body(ORIGINAL), body(POLISHED), { familyWords: ["мама", "брат"] });

  it("чистая запись проходит: длина 70–105 %", () => {
    const r = ok();
    expect(r.issues).toEqual([]);
    expect(r.lengthRatio).toBeGreaterThan(0.7);
    expect(r.lengthRatio).toBeLessThanOrEqual(1.05);
  });

  it("новое число, год, числительное — отказ", () => {
    for (const bad of [POLISHED.replace("в сорок первом году", "в 1941 году"), POLISHED.replace("на два года", "на три года"), POLISHED.replace("Родился я", "Родился я пятым ребёнком")]) {
      expect(checkPolish(body(ORIGINAL), body(bad)).issues.map((i) => i.rule)).toContain("numbers");
    }
    // падеж числительного — не новое число
    expect(numbersIn("на два года")).toEqual(numbersIn("двух лет"));
  });

  it("новое имя или место внутри фразы — отказ; падеж и написание из словаря — нет", () => {
    expect(checkPolish(body(ORIGINAL), body(POLISHED.replace("в Ташкент", "в Самарканд"))).issues.map((i) => i.rule)).toContain("names");
    expect(checkPolish(body(ORIGINAL), body(POLISHED.replace("Анна Петровна", "Анна Петровна Ли"))).issues.map((i) => i.rule)).toContain("names");
    expect(checkPolish(body(ORIGINAL), body(POLISHED.replace("он уехал в Ташкент", "уехал Коля в Ташкенте"))).issues.map((i) => i.rule)).not.toContain("names");
    expect(checkPolish(body(ORIGINAL), body(POLISHED.replace("в Уштобе", "в Үштөбе")), { extraNames: ["Үштөбе"] }).issues.map((i) => i.rule)).not.toContain("names");
    expect(sameName("Колей", "Коля")).toBe(true);
    expect(sameName("Ташкент", "Самарканд")).toBe(false);
  });

  it("«цитата» не дословно — отказ", () => {
    const bad = POLISHED.replace("«Учитесь, дети, чтобы жить лучше нас»", "«Учитесь, дети мои, чтобы жить лучше»");
    expect(checkPolish(body(ORIGINAL), body(bad)).issues.map((i) => i.rule)).toContain("quotes");
  });

  it("длина вне 70–105 % — отказ", () => {
    expect(checkPolish(body(ORIGINAL), body(POLISHED.split("\n\n")[0]!)).issues.map((i) => i.rule)).toContain("length");
    expect(checkPolish(body(ORIGINAL), body(`${POLISHED}\n\n${POLISHED.split("\n\n")[2]}`)).issues.map((i) => i.rule)).toContain("length");
  });

  it("лесенка предков, подзаголовки, слова семьи, первое лицо — как в исходной", () => {
    expect(checkPolish(body(ORIGINAL), body(POLISHED.replace("Ен Хо — его отец", "Ен Хо — отец деда"))).issues.map((i) => i.rule)).toContain("ladder");
    expect(checkPolish(body(ORIGINAL), body(`## Детство\n\n${POLISHED}`)).issues.map((i) => i.rule)).toContain("captions");
    expect(checkPolish(body(ORIGINAL), body(POLISHED.replace(/Мама/g, "Мать").replace(/мама/g, "мать")), { familyWords: ["мама"] }).issues.map((i) => i.rule)).toContain("words");
    const third = POLISHED.replace("Родился я", "Родился он").replace(/мой|моя/g, "его").replace("меня", "его").replace("лучше нас", "лучше");
    expect(checkPolish(body(ORIGINAL), body(third)).issues.map((i) => i.rule)).toContain("person");
  });

  it("заглушка ИИ: запись прошла код и судью — применена", async () => {
    const ai = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const r = await polishChapter(ai, ai, { block: "roots", storytellerName: "Ким Николай", gender: "m", entities: [] }, body(ORIGINAL));
    expect(r.issues).toEqual([]);
    expect(r.applied).toBe(true);
    expect(r.polished!.text).not.toMatch(/(^|\. )А родился/);
  });
});

describe("литературная запись: строка обложки", () => {
  it("имя и отчество в родительном падеже", () => {
    expect(literaryLine("Ким Николай Петрович", "m")).toBe("Литературная запись по рассказам Николая Петровича");
    expect(literaryLine("Анна Петровна Ли")).toBe("Литературная запись по рассказам Анны Петровны");
    expect(nameGenitive("Иванова Ольга Ивановна")).toBe("Ольги Ивановны");
    expect(nameGenitive("Мария Ильинична")).toBe("Марии Ильиничны");
    expect(nameGenitive("Игорь Сергеевич")).toBe("Игоря Сергеевича");
    expect(nameGenitive("Никита Ильич")).toBe("Никиты Ильича");
  });

  it("нет отчества — имя как есть, без склонения", () => {
    expect(literaryLine("Ким Чер Су")).toBe("Литературная запись по рассказам: Ким Чер Су");
    expect(literaryLine("Сәуле")).toBe("Литературная запись по рассказам: Сәуле");
  });
});
