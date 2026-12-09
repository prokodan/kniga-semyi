// #414 п. 5: «Посмотреть главу» — глава = раздел (сборщик #407).
import { describe, expect, it } from "vitest";
import { finishedChapter, SECTION_NOTE, sectionChapterHref } from "./chapter-unit";

const token = "a".repeat(64);

describe("finishedChapter — глава = раздел (сборщик #407)", () => {
  it("раздел пройден → «Посмотреть главу «Корни»» на странице семьи", () => {
    const u = finishedChapter({ type: "blockDone", block: "roots", blockTitle: { ru: "Корни" } }, { token })!;
    expect(u.label).toBe("Посмотреть главу «Корни»");
    expect(u.href).toBe(sectionChapterHref(token, "roots"));
    expect(u.href).toBe(`/f/${token}#chapter-roots`);
    // #436 / чат T: глава-раздел собирается не сразу — экран честно говорит, что будет по ссылке
    expect(u.lead).toBe("Глава «Корни» записана.");
    expect(u.note).toBe(SECTION_NOTE);
  });

  it("история закончена, а раздел ещё нет — без кнопки; ещё уточняем или трудная тема — сразу дальше", () => {
    expect(finishedChapter({ type: "nextQuestion" }, { token })).toBeNull();
    expect(finishedChapter({ type: "finished" }, { token })).toBeNull();
    expect(finishedChapter({ type: "followup" }, { token })).toBeNull();
    expect(finishedChapter({ type: "blockDone", block: "roots", pause: true }, { token })).toBeNull();
  });
});
