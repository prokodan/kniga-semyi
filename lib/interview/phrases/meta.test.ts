// З1 (#4): над уточнением — только цитата рассказчика или ничего. Служебные пояснения «это уточнение к вопросу …» снимаются
// на всех 6 языках каталога; вопросы, углубления и обычные уточнения остаются как были.
import { describe, expect, it } from "vitest";
import { translate } from "@/lib/i18n/translate";
import { deepenPrefixIn } from "./recall";
import { isServiceNote, sentences, stripServiceNotes } from "./meta";
import { PHRASE_LANGS, type PhraseLang } from "./types";

/** Вопрос банка и уточнение — на языке. */
const Q: Record<PhraseLang, { bank: string; ask: string }> = {
  ru: { bank: "Где вы родились?", ask: "А кто жил с вами в том доме?" },
  kk: { bank: "Қай жерде тудыңыз?", ask: "Ол үйде сізбен бірге кім тұрды?" },
  ko: { bank: "어디에서 태어나셨어요?", ask: "그 집에서 누구와 함께 사셨어요?" },
  en: { bank: "Where were you born?", ask: "Who lived with you in that house?" },
  uk: { bank: "Де ви народилися?", ask: "А хто жив із вами в тому домі?" },
  tr: { bank: "Nerede doğdunuz?", ask: "O evde sizinle kimler yaşıyordu?" },
};

/** Как пишет модель (Л2a, мостик и уточнение на языке рассказа) — по одному варианту на язык. */
const MODEL: Record<PhraseLang, string> = {
  ru: "Это дополнительный вопрос к вашему рассказу.",
  kk: "Бұл қосымша сұрақ.",
  ko: "추가 질문입니다.",
  en: "This is a follow-up question to your story.",
  uk: "Це додаткове запитання до вашої розповіді.",
  tr: "Bu bir takip sorusudur.",
};

describe("З1 (#4): служебные пояснения над уточнением — на 6 языках", () => {
  for (const lang of PHRASE_LANGS) {
    const { bank, ask } = Q[lang];
    const note = translate(lang, "iv.fu.bridge", { q: bank }); // прежняя связка экрана (её и увидел Данил: «Bu, “…” sorusuna bir ek sorudur.»)

    it(`${lang}: связка «уточнение к вопросу …» — служебная; уточнение после неё остаётся`, () => {
      expect(isServiceNote(note)).toBe(true);
      expect(stripServiceNotes(note)).toBe("");
      expect(stripServiceNotes(`${note} ${ask}`)).toBe(ask);
    });

    it(`${lang}: пояснение модели снимается, вопрос — нет`, () => {
      expect(stripServiceNotes(`${MODEL[lang]} ${ask}`)).toBe(ask);
      expect(stripServiceNotes(ask)).toBe(ask);
    });

    it(`${lang}: углубление «Вы рассказывали: «…».» — цитата рассказчика остаётся слово в слово`, () => {
      const deep = `${deepenPrefixIn("отец шил на всю улицу", lang)} ${ask}`;
      expect(stripServiceNotes(deep)).toBe(deep);
    });
  }

  it("короткий или пустой ответ — без строки", () => {
    expect(stripServiceNotes("")).toBe("");
    expect(stripServiceNotes("   ")).toBe("   ");
    expect(stripServiceNotes("Это уточнение.")).toBe("");
  });

  it("знаки внутри кавычек — не конец предложения", () => {
    expect(sentences("Bu, “Nerede doğdunuz?” sorusuna bir ek sorudur. Kimler vardı?")).toEqual(["Bu, “Nerede doğdunuz?” sorusuna bir ek sorudur.", "Kimler vardı?"]);
    expect(sentences("Это уточнение к вопросу «Где вы родились?». А дом помните?")).toEqual(["Это уточнение к вопросу «Где вы родились?».", "А дом помните?"]);
  });

  it("вопрос со словом «уточнение» — вопрос, его не трогаем", () => {
    const q = "Это уточнение важно: а в каком году это было?";
    expect(stripServiceNotes(q)).toBe(q);
  });
});
