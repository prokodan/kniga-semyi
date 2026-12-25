// #2012: готовая книга сама не меняется; пересборка — по списку, с планом «было — стало», и её можно вернуть.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.stubEnv("FLAGS_ON", "none");

import { MemoryBookRepo } from "@/lib/db/book/memory";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { sentencesOf } from "./fragments";
import { loadSource } from "./job";
import { LAYOUT_RULE, placedStories, storedFragments } from "./layout";
import { applyRelayout, planRelayout } from "./relayout";
import { orderStories, sourceHash } from "./source";
import { VERA } from "./standalone.fixture";

const F = "d2b1c47f-e5af-40de-97ca-1fa3db27ccb2";
const T = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
const key = (block: LifeBlock) => ({ familyId: F, storytellerId: T, block });
const fire = vi.fn(async () => undefined);
const run = { origin: "https://x.test", secret: "s", fire };

let repo: MemoryBookRepo;

/** Собрать главы так, как их записал бы шаг сборки: legacy — до #2012 (без rule, прежняя раскладка). */
async function build(o: { placed?: "all"; legacy?: boolean; only?: readonly LifeBlock[] } = {}) {
  const laid = [];
  for (const block of o.only ?? LIFE_BLOCKS) laid.push({ block, l: await loadSource(repo, key(block), o.placed ? { placed: o.placed } : {}) });
  for (const { block, l } of laid) {
    if (!l?.src.stories.length) {
      if ((await repo.blockChapters(key(block))).length) await repo.upsertChapter(key(block), "ru", { status: "rejected", text: null, source_hash: l ? sourceHash(l.src) : "", scores: l?.fragments ? { fragments: l.fragments } : {} });
      continue;
    }
    const f = l.fragments && (o.legacy ? { in: l.fragments.in, out: l.fragments.out, kept: l.fragments.kept } : l.fragments);
    await repo.upsertChapter(key(block), "ru", { status: "ready", source_hash: sourceHash(l.src), text: orderStories(l.src.stories, l.src.birthYear).map((s) => s.text).join("\n\n"), scores: f ? { fragments: f } : {} });
  }
}
const rows = () => repo.chapterRows(F);
const text = async (b: LifeBlock) => (await repo.blockChapters(key(b)))[0]?.text ?? "";
const shownSentences = async () => (await rows()).filter((r) => r.status === "ready").flatMap((r) => sentencesOf(r.text ?? "")).sort();
const told = () => VERA.stories.flatMap((s) => sentencesOf(s.text)).sort();

beforeEach(() => {
  fire.mockClear();
  repo = new MemoryBookRepo();
  repo.t.families.push({ id: F, labs: [], source: "family", book_langs: ["ru"], culture_packs: [] });
  repo.t.storytellers.push({ id: T, family_id: F, name: "Вера", gender: "f", birth_year: VERA.birthYear });
  for (const s of VERA.stories)
    repo.addStory({ id: s.id, family_id: F, storyteller_id: T, block: s.block, question_id: s.questionId, status: "ready", transcript: s.text, text_ru: s.text, touched: [...s.touched], created_at: s.createdAt } as never);
});

describe("#2012: готовые книги", () => {
  it("собранная до правила книга стоит как стояла: хэш глав прежний — шаг сборки их не трогает", async () => {
    await build({ placed: "all", legacy: true });
    for (const r of await rows()) expect(sourceHash((await loadSource(repo, key(r.block)))!.src), r.block).toBe(r.source_hash);
    expect(await text("hardship")).toMatch(/женщина-казашка/); // ошибка из задачи — на месте, пока книгу не пересоберут по списку
  });

  it("новый рассказ в такой книге раскладывается уже по новому правилу, прежние — как были", async () => {
    await build({ placed: "all", legacy: true });
    const before = new Map((await rows()).map((r) => [r.block, r.source_hash]));
    const t = "Я пекла хлеб на всю улицу. В том году было тесно, пятеро в одной комнате.";
    repo.addStory({ id: "v-new", family_id: F, storyteller_id: T, block: "work", question_id: "work-02", status: "ready", transcript: t, text_ru: t, touched: [{ item: "C1", level: "partial", missing: [], cue: "", quote: { start: "В том году было тесно", end: "в одной комнате" } }], created_at: "2026-12-02T10:00:00Z" } as never);
    for (const [block, hash] of before) expect(sourceHash((await loadSource(repo, key(block)))!.src), block).toBe(hash);
    expect((await loadSource(repo, key("work")))!.src.stories.map((s) => s.text)).toEqual([t]);
  });

  it("план «было — стало»: что уйдёт, куда вернётся, сколько правок семьи; ничего не пишет и не запускает", async () => {
    await build({ placed: "all", legacy: true });
    await repo.saveChapterManual(key("hardship"), "ru", [{ paragraph: 0, text: "Исправлено семьёй.", origin: "x", at: "2026-12-02" }]);
    const before = JSON.stringify(await rows());
    const plan = await planRelayout(repo, F, T);
    expect(JSON.stringify(await rows())).toBe(before);
    expect(fire).not.toHaveBeenCalled();
    const h = plan.changed.find((c) => c.key.block === "hardship")!;
    expect(h.was).toMatch(/женщина-казашка/);
    expect(h.now).not.toMatch(/женщина-казашка/);
    expect(h.gone.some((g) => /женщина-казашка/.test(g.text) && g.chapter === plan.changed.find((c) => c.key.block === "roots")!.title)).toBe(true);
    expect(h.edits).toBe(1);
    expect(h.shown).toMatch(/Девяностые/);
    expect(plan.changed.find((c) => c.key.block === "roots")!.came.length).toBeGreaterThan(0);
    expect(plan.pinned).toBeGreaterThan(0);
  });

  it("запуск: сборка только изменившихся глав, правки семьи целы; после сборки каждый рассказ в книге ровно один раз", async () => {
    await build({ placed: "all", legacy: true });
    await repo.saveChapterManual(key("hardship"), "ru", [{ paragraph: 0, text: "Исправлено семьёй.", origin: "x", at: "2026-12-02" }]);
    const plan = await planRelayout(repo, F, T);
    const same = (await rows()).filter((r) => !plan.changed.some((c) => c.key.block === r.block));
    expect(await applyRelayout(repo, F, T, run)).toEqual({ fired: plan.changed.length });
    expect(fire.mock.calls.map((c) => (c as unknown as [string, string, { block: string }])[2].block).sort()).toEqual(plan.changed.map((c) => c.key.block).sort());
    for (const r of await rows()) expect(r.status, r.block).toBe(same.some((s) => s.block === r.block) ? "ready" : "assembling");
    expect(Object.values(await repo.chapterManual(key("hardship"))).flat()).toHaveLength(1);
    expect(placedStories(await rows()).size).toBe(0);
    await build();
    expect(await text("hardship")).not.toMatch(/женщина-казашка/);
    expect(await shownSentences()).toEqual(told());
    // второй раз — нечего
    expect((await planRelayout(repo, F, T)).changed).toEqual([]);
    expect(await applyRelayout(repo, F, T, run)).toEqual({ fired: 0 });
  });

  it("пока глава собирается — не запускаем", async () => {
    await build({ placed: "all", legacy: true });
    await repo.upsertChapter(key("love"), "ru", { status: "checking" });
    expect(await applyRelayout(repo, F, T, run)).toEqual({ fired: 0, busy: true });
    expect(fire).not.toHaveBeenCalled();
  });

  it("вернуть прежнюю раскладку: книга снова та же, рассказы не теряются и не двоятся", async () => {
    await build({ placed: "all", legacy: true });
    const old = new Map((await rows()).filter((r) => r.status === "ready").map((r) => [r.block, r.text]));
    await applyRelayout(repo, F, T, run);
    await build();
    const back = await applyRelayout(repo, F, T, { ...run, to: "old" });
    expect(back.fired).toBeGreaterThan(0);
    await build();
    expect(new Map((await rows()).filter((r) => r.status === "ready").map((r) => [r.block, r.text]))).toEqual(old);
    expect(await shownSentences()).toEqual(told());
  });

  it("назад у книги, которой прежняя раскладка не касалась: глава из одних кусков появляется, а не теряется", async () => {
    await build();
    expect((await rows()).map((r) => r.block)).not.toContain("youth");
    await applyRelayout(repo, F, T, { ...run, to: "old" });
    expect((await rows()).find((r) => r.block === "youth")?.status).toBe("assembling");
    await build();
    expect(await shownSentences()).toEqual(told());
  });
});

describe("#2012: закрепление раскладки в scores.fragments", () => {
  it("строка без rule — собрана прежним правилом: закреплены рассказы её кусков; rule 2 — только old", () => {
    const p = (storyId: string) => ({ storyId });
    expect([...placedStories([{ scores: { fragments: { in: [p("a")], out: [p("b")], kept: [] } } }, { scores: null }, {}])]).toEqual(["a", "b"]);
    expect([...placedStories([{ scores: { fragments: { in: [p("a")], out: [p("b")], rule: LAYOUT_RULE, old: ["b"] } } }])]).toEqual(["b"]);
  });

  it("запись: правило и закреплённые; кусков нет — поля нет", () => {
    expect(storedFragments({ in: [], out: [], kept: [] }, new Set(["a"]))).toBeUndefined();
    const piece = { storyId: "a" } as never;
    expect(storedFragments({ in: [piece], out: [], kept: [] }, new Set(["a", "z"]))).toMatchObject({ rule: LAYOUT_RULE, old: ["a"] });
    expect(storedFragments({ in: [piece], out: [], kept: [] }, new Set())).not.toHaveProperty("old");
  });
});
