// П3 № 10: PostgREST отдаёт не больше 1 000 строк за запрос. Таймер глав читает рассказы и главы за 48 часов страницами:
// обрезанная выборка молча теряла бы самые старые разделы.
import type { SupabaseClient } from "@supabase/supabase-js";
vi.mock("server-only", () => ({}));
import { describe, expect, it, vi } from "vitest";
import { SupabaseBookRepo } from "./supabase";
import { RECENT_MAX } from "./types";

/** База с total строками, которая, как PostgREST, больше 1 000 за раз не отдаёт. */
function db(total: number, failAt = Infinity) {
  const asked: [number, number][] = [];
  const from = () => {
    let range: [number, number] = [0, 999];
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "is", "not", "gt", "order"]) q[m] = () => q;
    q.limit = (n: number) => ((range = [0, n - 1]), q);
    q.range = (a: number, b: number) => ((range = [a, b]), q);
    q.then = (ok: (v: unknown) => unknown) => {
      asked.push(range);
      if (asked.length >= failAt) return Promise.resolve({ data: null, error: { message: "timeout" } }).then(ok);
      const size = Math.max(0, Math.min(range[1] - range[0] + 1, 1000, total - range[0]));
      return Promise.resolve({ data: Array.from({ length: size }, (_, i) => ({ n: range[0] + i })), error: null }).then(ok);
    };
    return q;
  };
  return { repo: new SupabaseBookRepo({ from } as unknown as SupabaseClient), asked };
}

describe("таймер глав: выборки за 48 часов читаются целиком", () => {
  it("рассказов 2 300 — три страницы, ни один не потерян и не повторён", async () => {
    const { repo, asked } = db(2300);
    const rows = (await repo.recentReadyStories("2026-12-23T00:00:00Z")) as unknown as { n: number }[];
    expect(rows.map((r) => r.n)).toEqual(Array.from({ length: 2300 }, (_, i) => i));
    expect(asked).toHaveLength(3);
  });
  it("как сейчас, рассказов мало — один запрос; больше RECENT_MAX не читаем", async () => {
    const few = db(40);
    expect(await few.repo.recentChapters("2026-12-23T00:00:00Z")).toHaveLength(40);
    expect(few.asked).toHaveLength(1);
    const many = db(9000);
    expect(await many.repo.recentReadyStories("2026-12-23T00:00:00Z")).toHaveLength(RECENT_MAX);
  });
  it("страница не прочиталась — ошибка, а не половина списка", async () => {
    await expect(db(2300, 2).repo.recentChapters("2026-12-23T00:00:00Z")).rejects.toThrow("book_chapters: timeout");
  });
});
