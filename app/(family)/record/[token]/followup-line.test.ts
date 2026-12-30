import { describe, expect, it } from "vitest";
import { PHRASES } from "@/lib/interview/engine";
import { stripServiceNotes } from "@/lib/interview/phrases/meta";
import { SAVED_TOAST_MS, rootQuestion, savedFull, savedShort } from "./followup-line";

describe("#851 п. 3 → З1: над уточнением — без служебной связки; плашка", () => {
  it("З1 (#4): при возврате к записи остаётся «Продолжим с того места…», служебная связка снимается", () => {
    const q = "А каким был ваш папа? Что вы о нём помните?";
    expect(stripServiceNotes(PHRASES.resumeFollowup(q))).toBe("Продолжим с того места, где остановились.");
  });

  it("вопрос-углубление — без цитаты и бережной приписки; пусто — вопрос банка", () => {
    expect(rootQuestion("Вы рассказывали: «Омани шила на всю улицу». Вы называли её омани, а как её звали по имени?", "Расскажите о маме")).toBe(
      "Вы называли её омани, а как её звали по имени?",
    );
    expect(rootQuestion("Какой была ваша мама? Если не хочется — можно пропустить.", "x")).toBe("Какой была ваша мама?");
    expect(rootQuestion("  ", "Расскажите о маме")).toBe("Расскажите о маме");
  });

  it("плашки; «Записали.» исчезает через 2,5 с", () => {
    expect(savedShort()).toBe("Записали.");
    expect(savedFull("question")).toBe("Спасибо! Рассказ сохранён.");
    expect(savedFull("followup")).toBe("Спасибо! Дополнение сохранено.");
    expect(SAVED_TOAST_MS).toBe(2_500);
  });
});
