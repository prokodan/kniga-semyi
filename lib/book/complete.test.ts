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
    // #1902: ничего не рассказано — все темы костяка, в том числе новые вопросы v2 (R2, L2, G1)
    expect(c.left).toBe(must().length);
    expect(c.sections.map((s) => s.block)).toEqual(["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"]);
    expect(c.sections[0]).toEqual({ block: "roots", ru: "Корни", left: 5 });
  });

  it("#1902: после первого рассказа «осталось» не растёт; книга банка v1 с рассказами и без костяка — без новых вопросов", () => {
    const before = bookCompletion({ packs: PACKS, stories: [] }).left;
    const first = [told(must().filter((i) => !i.newQuestion)[0]!.questions[0]!)];
    expect(bookCompletion({ packs: PACKS, stories: first, spine: { packs: PACKS } }).left).toBe(before - 1);
    expect(bookCompletion({ packs: PACKS, stories: first }).left).toBe(before - 4);
  });

  it("все must рассказаны — завершена; уточнения и чужие пункты не мешают", () => {
    const stories = must().map((i) => told(i.questions[0]!));
    expect(bookCompletion({ packs: PACKS, stories })).toMatchObject({ complete: true, left: 0, sections: [] });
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
    expect(noKids).toMatchObject({ complete: true, left: 0, sections: [] });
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

// #894 (флаг record_loop): гипотеза «complete.ts не видит covered» — must-пункт, закрытый монологом (разметка multi_topic,
// covered_question_ids), без своего рассказа и без слотов считался пробелом: книга «не записана», хотя интервью сказало
// «Все вопросы позади». Подтверждено этим тестом: без covered — пробел, с covered — закрыт.
describe("#894 covered и «Пропущено рассказчиком»", () => {
  const spine = { packs: PACKS };
  const all = must();
  const byMonologue = all.filter((i) => i.block === "youth").map((i) => i.questions[0]!); // «Юность» закрыта монологом
  const own = all.filter((i) => i.block !== "youth").map((i) => told(i.questions[0]!));

  it("гипотеза подтверждена: без covered пункты, закрытые монологом, — пробелы; с covered — книга записана", () => {
    const before = bookCompletion({ packs: PACKS, spine, stories: own });
    expect(before.complete).toBe(false);
    expect(before.sections.map((s) => s.block)).toEqual(["youth"]);
    const after = bookCompletion({ packs: PACKS, spine, stories: own, covered: byMonologue });
    expect(after).toMatchObject({ complete: true, left: 0, sections: [] });
  });

  it("книга с пропусками: complete = true, «Трудные времена» — пропущено рассказчиком, пропущенные вопросы — списком", () => {
    const hardship = all.filter((i) => i.block === "hardship").map((i) => i.questions[0]!);
    const rest = all.filter((i) => i.block !== "hardship").map((i) => told(i.questions[0]!));
    const c = bookCompletion({ packs: PACKS, spine, stories: rest, skipped: [...hardship, "hardship-01"] });
    expect(c.complete).toBe(true);
    expect(c.skippedBlocks).toEqual(["hardship"]);
    expect(c.skippedQuestions).toEqual([...hardship, "hardship-01"]);
  });

  it("раздел с одним рассказом и одним пропуском — не «пропущено»; пропуск, о котором потом рассказали, — не в списке", () => {
    const hardship = all.filter((i) => i.block === "hardship").map((i) => i.questions[0]!);
    const rest = all.filter((i) => i.block !== "hardship").map((i) => told(i.questions[0]!));
    const c = bookCompletion({ packs: PACKS, spine, stories: [...rest, told("hardship-01")], skipped: hardship });
    expect(c.skippedBlocks).toEqual([]);
    const later = bookCompletion({ packs: PACKS, spine, stories: [...rest, ...hardship.map((q) => told(q))], skipped: hardship });
    expect(later.skippedQuestions).toEqual([]);
    expect(later.skippedBlocks).toEqual([]);
  });
});
