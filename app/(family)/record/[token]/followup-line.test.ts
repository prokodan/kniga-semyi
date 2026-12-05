import { describe, expect, it } from "vitest";
import { PHRASES } from "@/lib/interview/engine";
import { SAVED_SHORT, followupBridge, rootQuestion, savedFull } from "./followup-line";

describe("#851 п. 3: связка над уточнением и плашка", () => {
  it("связка — как resumeFollowup, без «Продолжим с того места…»", () => {
    const q = "А каким был ваш папа? Что вы о нём помните?";
    expect(followupBridge(q)).toBe("Это уточнение к вопросу «А каким был ваш папа? Что вы о нём помните?».");
    expect(PHRASES.resumeFollowup(q)).toBe(`Продолжим с того места, где остановились. ${followupBridge(q)}`);
  });

  it("вопрос-углубление — без цитаты и бережной приписки; пусто — вопрос банка", () => {
    expect(rootQuestion("Вы рассказывали: «Омани шила на всю улицу». Вы называли её омани, а как её звали по имени?", "Расскажите о маме")).toBe(
      "Вы называли её омани, а как её звали по имени?",
    );
    expect(rootQuestion("Какой была ваша мама? Если не хочется — можно пропустить.", "x")).toBe("Какой была ваша мама?");
    expect(rootQuestion("  ", "Расскажите о маме")).toBe("Расскажите о маме");
    expect(followupBridge("Про «Зингер»?")).toBe("Это уточнение к вопросу «Про Зингер?».");
  });

  it("плашки", () => {
    expect(SAVED_SHORT).toBe("Записали.");
    expect(savedFull("question")).toBe("Спасибо! Рассказ сохранён.");
    expect(savedFull("followup")).toBe("Спасибо! Дополнение сохранено.");
  });
});
