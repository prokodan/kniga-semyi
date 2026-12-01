// «Книга записана целиком» (#532): одна функция от костяка — must-пункты всех разделов рассказаны или осознанно пропущены.
import { describe, expect, it } from "vitest";
import { spineFor } from "@/content/questions/spine";
import { bookCompletion, completionLeftText, type CompletionStory } from "./complete";

const PACKS = ["general", "koryo"];
const must = (packs = PACKS) => spineFor(packs).filter((i) => i.level === "must");
const told = (q: string, status: CompletionStory["status"] = "ready"): CompletionStory => ({ question_id: q, status, parent_story_id: null });

describe("bookCompletion", () => {
  it("пустая книга — не завершена: сколько тем и в каких разделах (в порядке книги)", () => {
    const c = bookCompletion({ packs: PACKS, stories: [] });
    expect(c.complete).toBe(false);
    // без костяка (банк v1) пункты новых вопросов v2 (R2, L2, G1) не считаются — их такой семье не задавали
    expect(c.left).toBe(must().length - 3);
    expect(c.sections.map((s) => s.block)).toEqual(["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"]);
    expect(c.sections[0]).toEqual({ block: "roots", ru: "Корни", left: 4 });
  });

  it("все must рассказаны — завершена; уточнения и чужие пункты не мешают", () => {
    const stories = must().map((i) => told(i.questions[0]!));
    expect(bookCompletion({ packs: PACKS, stories })).toEqual({ complete: true, left: 0, sections: [] });
    // рассказ, который ещё готовится (не ready), тема тоже закрыта: рассказ записан
    expect(bookCompletion({ packs: PACKS, stories: stories.map((s, i) => (i === 0 ? { ...s, status: "editing" } : s)) }).complete).toBe(true);
    // уточнение (parent_story_id) пункт не закрывает
    const [first, ...rest] = stories;
    expect(bookCompletion({ packs: PACKS, stories: [{ ...first!, parent_story_id: "x" }, ...rest] }).left).toBe(1);
  });

  it("осознанно пропущено — тема закрыта: и ответ-отказ (skipped), и кнопка «Пропустить» (skipped_question_ids)", () => {
    const [a, b, ...rest] = must().filter((i) => !i.newQuestion);
    const stories = [told(a!.questions[0]!, "skipped"), ...rest.map((i) => told(i.questions[0]!))];
    expect(bookCompletion({ packs: PACKS, stories, skipped: [b!.questions[0]!] }).complete).toBe(true);
    expect(bookCompletion({ packs: PACKS, stories }).left).toBe(1);
  });

  it("костяк сессии: новые вопросы v2 считаются; детей нет — «Дети» и «Внуки» не нужны; слот имени закрывает пункт", () => {
    const v1 = must().filter((i) => !i.newQuestion).map((i) => told(i.questions[0]!));
    const withSpine = bookCompletion({ packs: PACKS, stories: v1, spine: { packs: PACKS } });
    expect(withSpine.complete).toBe(false);
    expect(withSpine.left).toBe(3); // R2, L2, G1
    // «кто жил с вами» прозвучало в другом рассказе (слот R2) — пункт закрыт
    const slot = bookCompletion({ packs: PACKS, stories: v1, spine: { packs: PACKS, slots: { "R2.household": { value: "мама, папа и брат", sure: true } } } });
    expect(slot.left).toBe(2);
    const noKids = bookCompletion({ packs: PACKS, stories: v1, spine: { packs: PACKS, children: "none", slots: { "R2.household": { value: "мама, папа и брат", sure: true } } } });
    expect(noKids).toEqual({ complete: true, left: 0, sections: [] });
  });

  it("пакет kz — свои обязательные пункты (род, слова семьи)", () => {
    const general = must(["general"]).map((i) => told(i.questions[0]!));
    expect(bookCompletion({ packs: ["general"], stories: general }).complete).toBe(true);
    expect(bookCompletion({ packs: ["general", "kz"], stories: general }).left).toBe(2);
  });

  it("«сколько осталось» — по-русски, без давления", () => {
    expect(completionLeftText({ left: 1, sections: [{ block: "roots", ru: "Корни", left: 1 }] })).toBe("осталась 1 тема в разделе «Корни»");
    expect(completionLeftText({ left: 3, sections: [{ block: "roots", ru: "Корни", left: 2 }, { block: "love", ru: "Любовь и семья", left: 1 }] })).toBe("остались 3 темы в 2 разделах");
    expect(completionLeftText({ left: 16, sections: Array.from({ length: 8 }, () => ({ block: "roots" as const, ru: "x", left: 2 })) })).toBe("осталось 16 тем в 8 разделах");
  });
});
