// З1: язык экранов рассказчика = язык рассказа; без флага interview_lang_full — null (язык интерфейса, как раньше).
import { describe, expect, it } from "vitest";
import { questionLangOf } from "@/lib/interview/phrases/lang";
import { storyLocale } from "./story-locale";

describe("З1: storyLocale", () => {
  it("флаг выключен — null для любого языка", () => {
    for (const l of ["ru", "kk", "ko", "en", "uk", "tr"]) expect(storyLocale(l, false)).toBeNull();
  });
  it("ru, «ru,kk», «ru,koryo» — русский, как сейчас", () => {
    for (const spoken of [["ru"], ["ru", "kk"], ["ru", "koryo"], []]) expect(storyLocale(questionLangOf(spoken), true)).toBe("ru");
  });
  it("kk / ko / en / uk / tr — словарь этого языка; корё мар целиком — ko", () => {
    for (const l of ["kk", "ko", "en", "uk", "tr"] as const) expect(storyLocale(questionLangOf([l]), true)).toBe(l);
    expect(storyLocale(questionLangOf(["koryo"]), true)).toBe("ko");
  });
  it("язык без словаря — ru", () => expect(storyLocale("xx", true)).toBe("ru"));
});
