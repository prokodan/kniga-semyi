// #2012: страница «Пересборка книг по списку» — просмотр ничего не меняет, тексты видны только у раскрытых семей,
// запуск — только с галочкой и только у рассказчика этой семьи.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.stubEnv("FLAGS_ON", "none");
const h = vi.hoisted(() => ({ repo: null as unknown, revealed: new Set<string>(), lab: true, fire: vi.fn(async () => undefined) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("../../ai/_lib/session", () => ({ isAdminConfigured: () => true, isLab: async () => h.lab }));
vi.mock("../../_lib/reads", () => ({ LOG_FAILED_NOTE: "", adminPrivacyFor: async () => ({ revealed: h.revealed, salt: "s", logFailed: false }) }));
vi.mock("@/lib/book/chapter", () => ({ requestOrigin: async () => "https://x.test" }));
vi.mock("@/lib/book/assemble/fire", () => ({ fireChapter: h.fire }));
vi.mock("@/lib/db/book", () => ({ bookRepoOrNull: () => h.repo, bookRepoFor: () => h.repo }));
const F = "d2b1c47f-e5af-40de-97ca-1fa3db27ccb2";
const T = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
vi.mock("@/lib/db/admin", () => ({
  adminChapters: () => ({
    readyStories: async () => [{ family_id: F, storyteller_id: T, block: "roots", updated_at: "2026-12-01" }],
    familyRefs: async (ids: string[]) => ids.map((id) => ({ id, name: "Вымышленные", labs: [], book_langs: ["ru"] })),
    readyChapterFamilies: async () => [{ family_id: F }],
    tellerNames: async () => [{ id: T, name: "Вера" }],
  }),
}));

import { loadSource } from "@/lib/book/assemble/job";
import { sourceHash } from "@/lib/book/assemble/source";
import { VERA } from "@/lib/book/assemble/standalone.fixture";
import { MemoryBookRepo } from "@/lib/db/book/memory";
import { LIFE_BLOCKS } from "@/lib/types";
import { relayoutAction } from "./actions";
import { pickFamilies, PLAN_FAMILIES } from "./_lib/plans";
import RelayoutPage from "./page";

const render = async (q: Record<string, string | string[]>) => renderToStaticMarkup(createElement("div", null, await RelayoutPage({ searchParams: Promise.resolve(q) })));
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};

let repo: MemoryBookRepo;
beforeEach(async () => {
  vi.stubEnv("CRON_SECRET", "test-secret");
  h.fire.mockClear();
  h.revealed = new Set();
  h.lab = true;
  h.repo = repo = new MemoryBookRepo();
  repo.t.families.push({ id: F, labs: [], source: "family", book_langs: ["ru"], culture_packs: [] });
  repo.t.storytellers.push({ id: T, family_id: F, name: "Вера", gender: "f", birth_year: VERA.birthYear });
  for (const s of VERA.stories)
    repo.addStory({ id: s.id, family_id: F, storyteller_id: T, block: s.block, question_id: s.questionId, status: "ready", transcript: s.text, text_ru: s.text, touched: [...s.touched], created_at: s.createdAt } as never);
  for (const block of LIFE_BLOCKS) {
    const l = (await loadSource(repo, { familyId: F, storytellerId: T, block }, { placed: "all" }))!;
    if (!l.src.stories.length) continue;
    const f = l.fragments;
    await repo.upsertChapter({ familyId: F, storytellerId: T, block }, "ru", { status: "ready", text: "Текст главы", source_hash: sourceHash(l.src), scores: f ? { fragments: { in: f.in, out: f.out, kept: f.kept } } : {} });
  }
});

describe("/admin/chapters/relayout (#2012)", () => {
  it("без выбора — только список; с выбором закрытой семьи — числа без текстов и имён; просмотр ничего не пишет", async () => {
    const before = JSON.stringify(repo.t);
    expect(await render({})).not.toContain("изменится глав");
    const html = await render({ family: F });
    expect(html).toMatch(/изменится глав: \d+ из \d+/);
    expect(html).toContain("Пересобрать");
    expect(html).not.toMatch(/Аиша|землянк|Вера|Вымышленные|Текст главы/);
    expect(JSON.stringify(repo.t)).toBe(before);
    expect(h.fire).not.toHaveBeenCalled();
  });

  it("раскрытая семья — «было» и «стало» с текстами", async () => {
    h.revealed = new Set([F]);
    const html = await render({ family: [F] });
    expect(html).toMatch(/Уйдёт в «[^»]+»: И вот приходит женщина-казашка/);
    expect(html).toContain("Было: текст главы сейчас");
    expect(html).toContain("Стало: рассказы, из которых соберётся глава");
  });

  it("кнопка: без входа и без галочки ничего не запускает; с галочкой — собирает; чужой рассказчик — отказ", async () => {
    h.lab = false;
    await expect(relayoutAction(form({ family: F, teller: T, sure: "on" }))).rejects.toThrow("redirect /admin");
    h.lab = true;
    await expect(relayoutAction(form({ family: F, teller: T }))).rejects.toThrow(/err=/);
    await expect(relayoutAction(form({ family: F, teller: F, sure: "on" }))).rejects.toThrow(/err=/);
    expect(h.fire).not.toHaveBeenCalled();
    await expect(relayoutAction(form({ family: F, teller: T, sure: "on" }))).rejects.toThrow(/ok=/);
    expect(h.fire.mock.calls.length).toBeGreaterThan(0);
    // сразу второй раз — главы собираются
    await expect(relayoutAction(form({ family: F, teller: T, sure: "on" }))).rejects.toThrow(/err=/);
  });

  it("список из адреса: только id, без повторов, не больше предела", () => {
    const ids = Array.from({ length: 9 }, (_, i) => `d2b1c47f-e5af-40de-97ca-1fa3db27cc0${i}`);
    expect(pickFamilies([...ids, ids[0]!, "'; drop"])).toEqual(ids.slice(0, PLAN_FAMILIES));
    expect(pickFamilies(undefined)).toEqual([]);
  });
});
