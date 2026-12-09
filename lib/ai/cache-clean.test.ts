// А1в: очистка истёкшего кэша порциями — файлы до строк, ошибки не теряют строки.
import { describe, expect, it, vi } from "vitest";
import { purgeExpiredCache } from "./cache-clean";

vi.mock("server-only", () => ({}));

type Row = { input_hash: string; bucket: string | null; path: string | null };

function fake(expired: Row[], opts: { removeFails?: boolean; noFunction?: boolean } = {}) {
  const queue = [...expired];
  const calls: string[] = [];
  const db = {
    rpc: async (fn: string, args: { batch?: number; hashes?: string[] }) => {
      if (opts.noFunction) return { data: null, error: { code: "PGRST202" } };
      if (fn === "ai_cache_expired") {
        calls.push(`expired`);
        return { data: queue.slice(0, args.batch), error: null };
      }
      calls.push(`drop:${args.hashes!.length}`);
      queue.splice(0, args.hashes!.length);
      return { data: args.hashes!.length, error: null };
    },
    storage: {
      from: (bucket: string) => ({
        remove: async (paths: string[]) => {
          calls.push(`remove:${bucket}:${paths.length}`);
          return opts.removeFails ? { data: null, error: { message: "x" } } : { data: paths.map((name) => ({ name })), error: null };
        },
      }),
    },
  };
  return { db, calls, queue };
}

const rows = (n: number): Row[] => Array.from({ length: n }, (_, i) => ({ input_hash: `h${i}`, bucket: i % 2 ? null : "illustrations", path: i % 2 ? null : `f/cache/h${i}.png` }));

describe("purgeExpiredCache", () => {
  it("порциями: файлы удаляются раньше строк, неполная порция — конец", async () => {
    const { db, calls, queue } = fake(rows(5));
    const r = await purgeExpiredCache(db as never, { batch: 4, maxBatches: 5 });
    expect(r).toEqual({ rows: 5, files: 3, batches: 2 });
    expect(calls).toEqual(["expired", "remove:illustrations:2", "drop:4", "expired", "remove:illustrations:1", "drop:1"]);
    expect(queue).toHaveLength(0);
  });

  it("за заход — не больше maxBatches порций (остальное на следующем тике)", async () => {
    const { db, queue } = fake(rows(10));
    const r = await purgeExpiredCache(db as never, { batch: 2, maxBatches: 2 });
    expect(r.rows).toBe(4);
    expect(queue).toHaveLength(6);
  });

  it("не удалился файл — строки этой порции остаются (следующий тик повторит), ошибка в отчёте без путей", async () => {
    const { db, calls, queue } = fake(rows(2), { removeFails: true });
    const r = await purgeExpiredCache(db as never);
    expect(r).toMatchObject({ rows: 0, batches: 0, error: "storage.remove: illustrations" });
    expect(calls).not.toContain("drop:2");
    expect(queue).toHaveLength(2);
  });

  it("функций ещё нет (migrate не дошёл) — не падает", async () => {
    const r = await purgeExpiredCache(fake([], { noFunction: true }).db as never);
    expect(r).toEqual({ rows: 0, files: 0, batches: 0, error: "ai_cache_expired: PGRST202" });
  });
});
