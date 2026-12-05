// Чат D (#850, флаг chapter_polish): проверки литературной записи кодом, разметка главы, строка обложки. Без ИИ и сети.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { literaryLine, nameGenitive } from "@/lib/book/literary";
import { readerText } from "./checks";
import { checkPolish, numbersIn, parseBody, polishChapter, polishInput, reconcileFacts, sameName, supportedByStory, type ChapterBody } from "./polish";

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

describe("W2: опора фактов записи — исходные рассказы", () => {
  const STORY = "Родилась я в Үштөбе, в сорок девятом году. Папа строгий… Вставал рано, но нас любил. Он бригадиром в колхозе работал, а мама дома с нами была.";
  const CHAPTER = "Ну, значит, родилась я в Үштөбе, в сорок девятом году. А папа ранний был, но нас любил. Он бригадил был в колхозе, а мама дома с нами была.";
  const FIXED = "Родилась я в Үштөбе, в сорок девятом году. Папа был строгий, вставал рано, но нас любил. Он работал бригадиром в колхозе, а мама была дома с нами.";

  it("код: число, имя и цитата из рассказа — не новые, а исправление; новая дата — отказ", () => {
    const told = "Отец мой Пак Иван в пятьдесят четвёртом погиб. Мама говорила: «Живите дружно».";
    const ch = body("Отец мой погиб. Мама говорила, что надо жить дружно.");
    const pol = body("Отец мой, Пак Иван, погиб в пятьдесят четвёртом. Мама говорила: «Живите дружно».");
    expect(checkPolish(ch, pol).issues.map((i) => i.rule)).toEqual(expect.arrayContaining(["numbers", "names", "quotes"]));
    const r = checkPolish(ch, pol, { stories: [told] });
    expect(r.issues.map((i) => i.rule)).not.toEqual(expect.arrayContaining(["numbers"]));
    expect(r.issues.map((i) => i.rule)).not.toContain("names");
    expect(r.issues.map((i) => i.rule)).not.toContain("quotes");
    expect(r.restored.join(" ")).toMatch(/пятьдесят.*Пак|Пак.*пятьдесят|числа из рассказа.*имена из рассказа/s);
    const dated = checkPolish(ch, body("Отец мой, Пак Иван, погиб в 1952 году. Мама говорила: «Живите дружно»."), { stories: [told] });
    expect(dated.issues.find((i) => i.rule === "numbers")?.detail).toMatch(/ни в исходной главе, ни в рассказах: 1952/);
  });

  it("опора — в одном месте рассказа, а не словами из разных фраз", () => {
    expect(supportedByStory("Папа был строгий", [STORY])).toMatch(/Папа строгий/);
    expect(supportedByStory("вставал рано", [STORY])).toMatch(/Вставал рано/);
    expect(supportedByStory("папа был ранний", [STORY])).toBeNull();
    expect(supportedByStory("мама работала бригадиром в колхозе", ["Отец бригадиром в колхозе работал. Потом мы переехали. Мама дома была."])).toBeNull();
    expect(supportedByStory("в пятьдесят втором году", [STORY])).toBeNull();
  });

  it("ответ судьи: «добавлено / изменено» с опорой в рассказе → исправление; без опоры и «потеряно» — расхождение", () => {
    const r = reconcileFacts(
      {
        issues: [
          { kind: "added", original: "", polished: "Папа был строгий", detail: "новый факт" },
          { kind: "changed", original: "А папа ранний был", polished: "вставал рано", detail: "изменено" },
          { kind: "added", original: "", polished: "в пятьдесят втором году переехали", detail: "новая дата" },
          { kind: "lost", original: "мама дома с нами была", polished: "", detail: "пропало" },
        ],
        restored: [{ original: "бригадил был", polished: "работал бригадиром", story: "Он бригадиром в колхозе работал", detail: "оговорка сборщика" }],
        comment: "",
      },
      [STORY],
    );
    expect(r.issues.map((i) => i.kind)).toEqual(["added", "lost"]);
    expect(r.issues[0]!.detail).toBe("новая дата");
    expect(r.restored).toHaveLength(3);
    expect(r.restored!.join(" ")).toMatch(/бригадиром.*строгий.*вставал рано/s);
    // без рассказов — как раньше: всё, что сказал судья
    expect(reconcileFacts({ issues: [{ kind: "added", original: "", polished: "Папа был строгий", detail: "" }], restored: [], comment: "" }, []).issues).toHaveLength(1);
  });

  it("заглушка ИИ, весь путь: глава искажена сборщиком, запись по рассказу — принята; судья получил рассказы", async () => {
    const ai = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const seen: unknown[] = [];
    const judge = { run: async (step: Parameters<typeof ai.run>[0], input: Parameters<typeof ai.run>[1], o?: Parameters<typeof ai.run>[2]) => (seen.push(input), ai.run(step, input, o)) } as unknown as typeof ai;
    const src = { block: "roots" as const, storytellerName: "Сәуле", gender: "f" as const, entities: [], stories: [{ id: "s1", questionId: "roots-01", question: "", title: "", text: STORY, quote: "", facts: [], answers: [STORY], followups: [], createdAt: "" }] };
    const r = await polishChapter(ai, judge, src, body(CHAPTER));
    expect(r.applied).toBe(true);
    expect((seen[0] as { polish: { stories: string[] } }).polish.stories).toEqual([STORY]);
    void FIXED;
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
