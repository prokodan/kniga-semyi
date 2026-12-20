// Ф2 (#1649): вопросы «Ответить на пропущенное» — на языке интервью рассказчика (ru — без изменений).
import { describe, expect, it } from "vitest";
import { bankForPacks } from "@/lib/interview/bank";
import { PHRASE_LANGS } from "@/lib/interview/phrases";
import { allowedQuestionLangs, questionLangOf } from "@/lib/interview/phrases/lang";
import { loopQuestionText } from "./loop-lang";

describe("Ф2 (#1649): loopQuestionText", () => {
  const packs = ["general", "koryo"];
  const bank = bankForPacks(packs, "ru", { bookAssembler: true });
  const q = bank.get("hardship-04") ?? bank.all()[0]!;

  it("ru — null (экран берёт русский текст как раньше); остальные языки — свой текст вопроса банка, не русский", () => {
    expect(loopQuestionText("ru", packs, q)).toBeNull();
    for (const lang of PHRASE_LANGS.filter((l) => l !== "ru")) {
      const t = loopQuestionText(lang, packs, q);
      expect(t, lang).toBeTruthy();
      expect(t, lang).not.toBe(q.ru);
      if (lang !== "kk" && lang !== "uk") expect(t, `${lang}: не русский`).not.toMatch(/[а-яё]/i);
    }
  });

  it("нет текста на языке — null, не пустая строка", () => {
    expect(loopQuestionText("kk", packs, { id: "x", kk: "  " })).toBeNull();
    expect(loopQuestionText("ko", packs, { id: "x" })).toBeNull();
    expect(loopQuestionText("en", packs, { id: "нет-такого" })).toBeNull();
  });

  it("язык интервью — по языкам рассказа и флагам, как у движка: флаг выключен — ru", () => {
    const on = (names: string[]) => allowedQuestionLangs((f) => names.includes(f));
    expect(questionLangOf(["kk"], on(["spoken_kk"]))).toBe("kk");
    expect(questionLangOf(["kk"], on([]))).toBe("ru");
    expect(questionLangOf(["en"], on(["spoken_en"]))).toBe("en");
    expect(questionLangOf(["uk"], on(["spoken_en"]))).toBe("ru");
    expect(questionLangOf(["tr"], on(["spoken_tr"]))).toBe("tr");
    expect(questionLangOf(["koryo"], allowedQuestionLangs(() => false, true))).toBe("ko"); // корё мар целиком — ko без флага
    expect(questionLangOf(["ko"], on([]))).toBe("ru");
    expect(questionLangOf(["ru", "kk"], on(["spoken_kk"]))).toBe("ru");
  });
});
