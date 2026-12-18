// В2a (#1487): фильтр вопросов родных — форма, трудные темы, окна лет и отказы рассказчика.
import { describe, expect, it } from "vitest";
import { kinAskable, kinCheckInput, kinQid, kinRowId, kinTopics, kinVerdict, isKinAnswer } from "./kin";

const ctx = (o: Partial<{ birthYear: number | null; packs: string[]; heard: string[]; skipped: string[] }> = {}) => ({
  birthYear: o.birthYear ?? null,
  packs: o.packs ?? [],
  heard: (t: string) => (o.heard ?? []).includes(t),
  skipped: o.skipped ?? [],
});

describe("форма вопроса", () => {
  it("нормальный вопрос проходит, имя и возраст чистятся", () => {
    expect(kinCheckInput({ text: "  Во что вы играли в детстве?  ", name: " Аня ", age: "9" })).toEqual({ ok: true, value: { text: "Во что вы играли в детстве?", name: "Аня", age: 9 } });
    expect(kinCheckInput({ text: "Как вы познакомились с дедушкой?", name: "Тимур", age: null })).toMatchObject({ ok: true, value: { age: null } });
  });
  it.each([
    [{ text: "Как?", name: "Аня" }, "short"],
    [{ text: "а".repeat(301), name: "Аня" }, "long"],
    [{ text: "Во что вы играли?", name: "" }, "name"],
    [{ text: "Во что вы играли?", name: "Аня", age: 0 }, "age"],
    [{ text: "Во что вы играли?", name: "Аня", age: 300 }, "age"],
    [{ text: "Посмотрите https://example.com и ответьте", name: "Аня" }, "link"],
    [{ text: "Напишите мне на a@b.kz пожалуйста", name: "Аня" }, "link"],
    [{ text: "Позвоните мне +7 701 123 45 67 вечером", name: "Аня" }, "link"],
  ])("%j → %s", (raw, error) => expect(kinCheckInput(raw)).toEqual({ ok: false, error }));
});

describe("трудные темы и окна лет", () => {
  it("смерть и горе — hard, сам не звучит", () => {
    expect(kinVerdict("Как умер прадедушка?")).toBe("hard");
    expect(kinAskable("Как умер прадедушка?", "ok", ctx())).toBe(false);
    expect(kinVerdict("Во что вы играли в детстве?")).toBe("ok");
    expect(kinAskable("Во что вы играли в детстве?", "ok", ctx())).toBe(true);
  });
  it("владелец / база отметили hard или отказ — не звучит", () => {
    expect(kinAskable("Во что вы играли?", "hard", ctx())).toBe(false);
    expect(kinAskable("Во что вы играли?", "declined", ctx())).toBe(false);
  });
  it("темы узнаются на разных языках", () => {
    expect(kinTopics("Что вы помните о войне?")).toContain("war");
    expect(kinTopics("What do you remember about the war?")).toContain("war");
    expect(kinTopics("전쟁 때 기억나세요?")).toContain("war");
    expect(kinTopics("Что вы помните о переселении 1937 года?")).toContain("deportation_1937");
    expect(kinTopics("Какой ваш любимый суп?")).toEqual([]);
  });
  it("окно лет: переселение 1937 у семьи без пакета корё-сарам — не звучит; с пакетом и годом — звучит", () => {
    const q = "Что вы помните о переселении 1937 года?";
    expect(kinAskable(q, "ok", ctx({ birthYear: 1930 }))).toBe(false);
    expect(kinAskable(q, "ok", ctx({ birthYear: 1930, packs: ["koryo"] }))).toBe(true);
  });
  it("рассказчик отказался от вопроса банка по этой теме — вопрос родных о ней тоже не звучит", () => {
    const q = "Что вы помните о войне?";
    expect(kinAskable(q, "ok", ctx({ birthYear: 1930 }))).toBe(true);
    expect(kinAskable(q, "ok", ctx({ birthYear: 1930, skipped: ["hardship-02"] }))).toBe(false);
  });
});

describe("id вопроса родных в интервью", () => {
  it("kin-<uuid> ↔ id строки", () => {
    const id = "11111111-2222-4333-8444-555555555555";
    expect(kinQid(id)).toBe(`kin-${id}`);
    expect(isKinAnswer(kinQid(id))).toBe(true);
    expect(kinRowId(kinQid(id))).toBe(id);
    expect(isKinAnswer("roots-01")).toBe(false);
    expect(isKinAnswer(null)).toBe(false);
  });
});
