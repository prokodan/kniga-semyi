// П3 № 10: сколько разделов в час запускает таймер сборки и не теряет ли он старые, когда отстаёт. Настоящий обработчик
// chapters.due и настоящий отбор (job.ts), база — двойник в памяти, тик раз в 5 минут. ИИ здесь нет: меряем запуск, не сборку.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.stubEnv("FLAGS_ON", "none");
const holder = vi.hoisted(() => ({ repo: null as unknown }));
vi.mock("@/lib/db", async (orig) => ({ ...(await orig<typeof import("@/lib/db")>()), getDb: () => ({}) }));
vi.mock("@/lib/db/book", async (orig) => ({ ...(await orig<typeof import("@/lib/db/book")>()), bookRepoFor: () => holder.repo }));

import { MemoryBookRepo } from "@/lib/db/book/memory";
import type { JobCtx } from "@/lib/jobs/types";
import { NO_LINK } from "@/lib/book/level/link";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { dueOrder } from "./job";
import { chapterJobs } from "./refresh-jobs";

const T0 = Date.parse("2026-12-25T10:00:00Z");
const MIN = 60_000;
const iso = (t: number) => new Date(t).toISOString();
const uuid = (p: string, n: number) => `${p}0000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const id = (k: { family: string; block: string }) => `${k.family}/${k.block}`;

let repo: MemoryBookRepo;
beforeEach(() => {
  repo = new MemoryBookRepo();
  holder.repo = repo;
});

/** Раздел с одним готовым рассказом, который готов в момент at. n — номер семьи. */
function section(n: number, block: LifeBlock, at: number) {
  const fam = uuid("f", n);
  if (!repo.t.families.some((f) => f.id === fam)) {
    repo.t.families.push({ id: fam, source: "family", labs: [], book_langs: ["ru"] });
    repo.t.storytellers.push({ id: uuid("a", n), family_id: fam });
  }
  repo.t.stories.push({ id: uuid("5", repo.t.stories.length), family_id: fam, storyteller_id: uuid("a", n), block, status: "ready", parent_story_id: null, touched: null, updated_at: iso(at) });
  return id({ family: fam, block });
}
function chapter(key: { family: string; storyteller: string; block: string }, status: string, at: number) {
  const row = repo.t.book_chapters.find((c) => c.family_id === key.family && c.block === key.block);
  const next = { family_id: key.family, storyteller_id: key.storyteller, block: key.block, lang: "ru", status, scores: {}, source_hash: "h", link: null, link_hash: NO_LINK, review: null, updated_at: iso(at) };
  if (row) Object.assign(row, next);
  else repo.t.book_chapters.push(next);
}

const due = () => chapterJobs().find((j) => j.name === "chapters.due")!;
/** Таймер раз в 5 минут: очередь держит ключи (keepKey), onStart — что стало с запущенным разделом. */
async function ticks(from: number, minutes: number, onStart: (key: { family: string; storyteller: string; block: string }, at: number) => void) {
  const keys = new Set<string>();
  const started: { key: string; at: number }[] = [];
  for (let t = from; t < from + minutes * MIN; t += 5 * MIN) {
    const batch: { family: string; storyteller: string; block: string }[] = [];
    await due().run({}, {
      origin: "https://x.example",
      deadline: t + 25_000,
      attempt: 1,
      now: () => t,
      enqueue: async (spec) => {
        if (keys.has(spec.key!)) return "duplicate";
        keys.add(spec.key!);
        batch.push(spec.payload as never);
        return "queued";
      },
    } satisfies JobCtx);
    for (const k of batch) {
      started.push({ key: id(k), at: t });
      onStart(k, t);
    }
  }
  return started;
}

describe("П3 № 10: таймер глав", () => {
  it("пик 400–600 книг в месяц нужно 80–120 разделов в час: при полной очереди таймер запускает 144 (было 48), каждый — один раз", async () => {
    for (let n = 0; n < 200; n++) section(n, "roots", T0 - 60 * MIN);
    const started = await ticks(T0, 60, (k, at) => chapter(k, "ready", at + MIN));
    expect(started).toHaveLength(144);
    expect(new Set(started.map((s) => s.key)).size).toBe(144);
  });

  it("dueOrder: в любом начале очереди есть и зависшие, и старые, и свежие; никто не потерян", () => {
    const k = (n: number, h: number) => ({ familyId: uuid("f", n), storytellerId: uuid("a", n), block: "roots" as LifeBlock, since: iso(T0 - h * 60 * MIN) });
    const stuck = [k(1, 1), k(2, 3), k(3, 2)];
    const fresh = [k(11, 5), k(12, 40), k(13, 1), k(14, 20)];
    const hours = dueOrder(stuck, fresh).map((d) => (T0 - Date.parse(d.since!)) / (60 * MIN));
    expect(hours).toEqual([3, 2, 40, 1, 1, 20, 5]);
    expect(dueOrder([], [])).toEqual([]);
  });

  it("таймер отстал, готово больше 300 рассказов — самые старые разделы тоже собираются, окно 48 часов они не проскакивают", async () => {
    const old = [section(900, "roots", T0 - 47 * 60 * MIN), section(901, "roots", T0 - 47 * 60 * MIN)];
    // 40 семей наговорили 400 рассказов позже — прежняя выборка «300 последних» старых уже не видела
    for (let i = 0; i < 400; i++) section(i % 40, LIFE_BLOCKS[i % 8]!, T0 - (30 + (i % 300)) * MIN);
    const started = await ticks(T0, 15, (k, at) => chapter(k, "ready", at + MIN));
    for (const k of old) expect(started.map((s) => s.key)).toContain(k);
  });

  it("свежий раздел не ждёт, пока разберут весь хвост: место есть и старым, и новым", async () => {
    for (let n = 0; n < 40; n++) section(n, "roots", T0 - 20 * 60 * MIN);
    const fresh = section(500, "childhood", T0 - 11 * MIN);
    const first = await ticks(T0, 5, () => undefined);
    expect(first.map((s) => s.key)).toContain(fresh);
  });

  it("разделы, которые уже в очереди и не двигаются, место других не занимают", async () => {
    // ИИ недоступен: 12 разделов запущены, главы у них так и нет
    const stuck = Array.from({ length: 12 }, (_, n) => section(n, "roots", T0 - 60 * MIN));
    const others = Array.from({ length: 12 }, (_, n) => section(100 + n, "roots", T0 - 30 * MIN));
    const started = (await ticks(T0, 15, (k, at) => void (stuck.includes(id(k)) ? 0 : chapter(k, "ready", at + MIN)))).map((s) => s.key);
    for (const k of others) expect(started).toContain(k);
  });

  it("сборка не успевает — таймер не подкидывает сверх меры, но и не останавливается: не меньше 4 за заход", async () => {
    for (let n = 0; n < 60; n++) section(n, "roots", T0 - 60 * MIN);
    // 30 глав прямо сейчас в работе
    for (let n = 200; n < 230; n++) {
      section(n, "roots", T0 - 60 * MIN);
      chapter({ family: uuid("f", n), storyteller: uuid("a", n), block: "roots" }, "checking", T0 - MIN);
    }
    const first = await ticks(T0, 5, () => undefined);
    expect(first).toHaveLength(4);
  });

  it("готовые книги таймер не трогает: глава новее рассказов — ничего не запускаем", async () => {
    for (let n = 0; n < 30; n++) {
      section(n, "roots", T0 - 60 * MIN);
      chapter({ family: uuid("f", n), storyteller: uuid("a", n), block: "roots" }, "ready", T0 - 30 * MIN);
    }
    expect(await ticks(T0, 60, () => undefined)).toEqual([]);
  });
});
