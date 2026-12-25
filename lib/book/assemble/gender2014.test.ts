// #2014: пол рассказчика теперь считаем по всем рассказам. Он входит в хэш главы, а готовая книга сама не пересобирается.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.stubEnv("FLAGS_ON", "none");

import { MemoryBookRepo } from "@/lib/db/book/memory";
import { loadSource } from "./job";
import { sourceHash } from "./source";

const F = "0b8f6a5e-41ce-4a0f-9f0c-5d1f6f2a2014";
const T = "7c1d2e3f-8a9b-4c5d-9e6f-1a2b3c4d2014";
const key = (block: "roots" | "work") => ({ familyId: F, storytellerId: T, block });

let repo: MemoryBookRepo;
const story = (id: string, block: string, text: string, day: string) =>
  repo.addStory({ id, family_id: F, storyteller_id: T, block, question_id: `${block}-01`, status: "ready", transcript: text, text_ru: text, touched: [], created_at: `2026-12-${day}T10:00:00Z` } as never);
const src = async (block: "roots" | "work") => (await loadSource(repo, key(block)))!.src;
/** Глава, собранная раньше: пол тогда был другим */
async function builtAs(block: "roots" | "work", gender: "f" | "m" | null) {
  await repo.upsertChapter(key(block), "ru", { status: "ready", text: "Готовая глава.", source_hash: sourceHash({ ...(await src(block)), gender }) });
}
const same = async (block: "roots" | "work") => sourceHash(await src(block)) === (await repo.blockChapters(key(block)))[0]!.source_hash;

beforeEach(() => {
  repo = new MemoryBookRepo();
  repo.t.families.push({ id: F, labs: [], source: "family", book_langs: ["ru"], culture_packs: [] });
  repo.t.storytellers.push({ id: T, family_id: F, name: "Женя", gender: null, birth_year: 1948 });
  story("s1", "roots", "Дом стоял у канала. Летом мы спали во дворе.", "01");
  story("s2", "work", "Я работала на ферме. Я приехала туда в 1966 году, я доила коров.", "02");
});

describe("#2014: пол рассказчика и готовые главы", () => {
  it("новая глава берёт пол из всех рассказов", async () => {
    expect((await src("roots")).gender).toBe("f");
  });
  for (const was of ["m", null] as const)
    it(`глава собрана с полом «${was}» — стоит как была: сама не пересобирается`, async () => {
      await builtAs("roots", was);
      expect(await same("roots")).toBe(true);
    });
  it("в главу пришёл новый рассказ — собирается уже с верным полом", async () => {
    await builtAs("roots", "m");
    story("s3", "roots", "Мама пекла лепёшки, запах стоял на всю улицу.", "03");
    expect(await same("roots")).toBe(false);
    expect((await src("roots")).gender).toBe("f");
  });
  it("семья выбрала пол сама — глава обновляется, как раньше", async () => {
    await builtAs("roots", "m");
    repo.t.storytellers[0]!.gender = "f";
    expect(await same("roots")).toBe(false);
  });
});
