// П3, № 9: общее чтение действительно включено у базы, которую получают области (sqlFor), — и только внутри показа страницы.
// React cache() вне сервера страниц ничего не помнит, поэтому здесь он подменён: `page` — память текущего показа.
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ page: null as Map<unknown, unknown> | null, seen: [] as string[] }));
vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  cache: (fn: () => unknown) => () => {
    if (!h.page) return fn();
    if (!h.page.has(fn)) h.page.set(fn, fn());
    return h.page.get(fn);
  },
}));
vi.mock("pg", () => {
  class Pool {
    on() {}
    async connect() {
      return {
        release() {},
        async query(text: string) {
          h.seen.push(text);
          return { command: "SELECT", rowCount: 1, rows: [{ id: "f1" }] };
        },
      };
    }
  }
  return { default: { Pool, types: { getTypeParser: () => String } }, Pool };
});

const g = globalThis as { __ksSql?: unknown; __ksSqlAt?: unknown };
beforeEach(() => {
  delete g.__ksSql;
  delete g.__ksSqlAt;
  h.page = null;
  h.seen.length = 0;
  vi.resetModules();
  vi.stubEnv("DATABASE_URL", "postgres://u:p@localhost:5432/x");
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});
afterEach(() => vi.unstubAllEnvs());

it("разные области одной страницы читают одно и то же одним запросом; ручка API — каждый раз", async () => {
  const { sqlFor, sqlAt } = await import("./index");
  const read = (db: ReturnType<typeof sqlFor>) => db!.selectFrom("families").select("id").where("id", "=", "f1").execute();
  h.page = new Map();
  await Promise.all([read(sqlFor("family")), read(sqlFor("book")), read(sqlFor("payments"))]);
  expect(h.seen).toHaveLength(1);
  await read(sqlAt("postgres://u:p@localhost:5432/kz")); // база другого региона — своё чтение
  expect(h.seen).toHaveLength(2);
  h.page = new Map(); // следующий показ
  await read(sqlFor("family"));
  expect(h.seen).toHaveLength(3);
  h.page = null; // ручка API, действие формы, задание
  await read(sqlFor("family"));
  await read(sqlFor("family"));
  expect(h.seen).toHaveLength(5);
});
