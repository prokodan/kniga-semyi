// П2 (#1604, решение Данила по #1537 — версия покупается на книгу): после смены версии на пересборку идут главы ВСЕХ
// рассказчиков семьи, а не только первого. Версия — настоящая: флаг book_editions и право в памяти оплаты.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { memoryPaymentsStore } from "@/lib/db/payments";
import type { BookRepo } from "@/lib/db/book";
import type { LifeBlock } from "@/lib/types";
import { regroupKeys } from "./edition-db";

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "payments_v2,book_editions");
});

type Row = { family_id: string; storyteller_id: string; block: LifeBlock; scores: unknown };

function repo(familyId: string, tellers: string[], rows: Row[]): Pick<BookRepo, "assembleFamily" | "storytellerIds" | "tellerChapterScores"> {
  return {
    assembleFamily: async (id) => (id === familyId ? { id, source: "family" as const, labs: [] } : null),
    storytellerIds: async (id) => (id === familyId ? tellers : []),
    tellerChapterScores: async (ids) => rows.filter((r) => ids.includes(r.storyteller_id)),
  };
}

// главы собраны по 8 разделам (до версии): у Короткой объединённые главы «Детство и юность», «Работа и семья», «Что пережили…»
const legacyRows = (familyId: string, st: string): Row[] =>
  (["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"] as LifeBlock[]).map((block) => ({ family_id: familyId, storyteller_id: st, block, scores: null }));

describe("regroupKeys (#1604): все рассказчики книги", () => {
  it("Короткая: главы второго рассказчика тоже на пересборку", async () => {
    const familyId = crypto.randomUUID();
    const [a, b] = [crypto.randomUUID(), crypto.randomUUID()];
    await memoryPaymentsStore().grant([{ family_id: familyId, sku: "book.short", source: "order", order_id: crypto.randomUUID() }]);
    const keys = await regroupKeys(repo(familyId, [a, b], [...legacyRows(familyId, a), ...legacyRows(familyId, b)]), familyId);
    const heads = ["childhood", "work", "hardship"];
    expect(keys.filter((k) => k.storytellerId === a).map((k) => k.block)).toEqual(heads);
    expect(keys.filter((k) => k.storytellerId === b).map((k) => k.block)).toEqual(heads);
    expect(keys.every((k) => k.familyId === familyId)).toBe(true);
  });

  it("у второго рассказчика глав ещё нет — пересобирать нечего, у первого — как раньше", async () => {
    const familyId = crypto.randomUUID();
    const [a, b] = [crypto.randomUUID(), crypto.randomUUID()];
    await memoryPaymentsStore().grant([{ family_id: familyId, sku: "book.short", source: "order", order_id: crypto.randomUUID() }]);
    const keys = await regroupKeys(repo(familyId, [a, b], legacyRows(familyId, a)), familyId);
    expect(new Set(keys.map((k) => k.storytellerId))).toEqual(new Set([a]));
  });

  it("без версии (флаг выключен) и без рассказчиков — пусто", async () => {
    const familyId = crypto.randomUUID();
    const a = crypto.randomUUID();
    await memoryPaymentsStore().grant([{ family_id: familyId, sku: "book.short", source: "order", order_id: crypto.randomUUID() }]);
    expect(await regroupKeys(repo(familyId, [], []), familyId)).toEqual([]);
    vi.stubEnv("FLAGS_ON", "payments_v2");
    expect(await regroupKeys(repo(familyId, [a], legacyRows(familyId, a)), familyId)).toEqual([]);
  });
});
