// #414 п. 5: «Посмотреть главу» — для главы-истории (сейчас) и главы-раздела (сборщик #407).
import { describe, expect, it } from "vitest";
import { finishedChapter, SECTION_NOTE, sectionChapterHref, storyChapterLabel } from "./chapter-unit";

const token = "a".repeat(64);
const story = (extra: Partial<Parameters<typeof finishedChapter>[1]> = {}) => ({ mode: "story" as const, token, storyId: "st-1", number: 1, ...extra });

describe("finishedChapter — глава = история", () => {
  it("ушли с вопроса с рассказом → «Посмотреть первую главу» на /chapter", () => {
    const u = finishedChapter({ type: "nextQuestion", storyId: "st-1" }, story())!;
    expect(u.label).toBe("Посмотреть первую главу");
    expect(u.href).toBe(`/chapter/st-1?token=${token}`);
    expect(u.lead).toBe("Первая глава записана!");
    expect(finishedChapter({ type: "blockDone", storyId: "st-9" }, story({ number: 3 }))!.label).toBe("Посмотреть третью главу");
    expect(finishedChapter({ type: "finished", storyId: null }, story({ number: 14 }))!.href).toBe(`/chapter/st-1?token=${token}`);
  });

  it("сервер не вернул историю (ещё расшифровывается) — берём записанную; нет рассказа — нет кнопки", () => {
    expect(finishedChapter({ type: "nextQuestion", storyId: null }, story({ storyId: "rec-1" }))!.href).toContain("/chapter/rec-1");
    expect(finishedChapter({ type: "nextQuestion", storyId: null }, story({ storyId: null }))).toBeNull();
  });

  it("ещё уточняем или трудная тема — сразу дальше", () => {
    expect(finishedChapter({ type: "followup", storyId: "st-1" }, story())).toBeNull();
    expect(finishedChapter({ type: "nextQuestion", storyId: "st-1", pause: true }, story())).toBeNull();
  });

  it("подписи: номер неизвестен — без номера, больше десяти — цифрой", () => {
    expect(storyChapterLabel(null)).toBe("Посмотреть главу");
    expect(storyChapterLabel(2)).toBe("Посмотреть вторую главу");
    expect(storyChapterLabel(12)).toBe("Посмотреть главу 12");
  });
});

describe("finishedChapter — глава = раздел (сборщик #407)", () => {
  const section = { mode: "section" as const, token, storyId: "st-1", number: 1 };
  it("раздел пройден → «Посмотреть главу «Корни»» на странице семьи", () => {
    const u = finishedChapter({ type: "blockDone", storyId: "st-1", block: "roots", blockTitle: { ru: "Корни" } }, section)!;
    expect(u.label).toBe("Посмотреть главу «Корни»");
    expect(u.href).toBe(sectionChapterHref(token, "roots"));
    expect(u.href).toBe(`/f/${token}#chapter-roots`);
    // #436: глава-раздел собирается не сразу — экран честно говорит, что будет по ссылке
    expect(u.note).toBe(SECTION_NOTE);
    expect(finishedChapter({ type: "nextQuestion", storyId: "st-1" }, { mode: "story", token, storyId: "st-1", number: 1 })!.note).toBeUndefined();
  });
  it("история закончена, а раздел ещё нет — без кнопки", () => {
    expect(finishedChapter({ type: "nextQuestion", storyId: "st-1" }, section)).toBeNull();
  });
});
