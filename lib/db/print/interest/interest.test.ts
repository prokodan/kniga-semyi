// П4 (docs/v3/PRINT.md §7): «Сообщить мне» — один контракт на память и на Kysely: повтор не плодит строк, наружу — только числа по странам.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { newPrintMemory } from "../memory";
import type { PrintInterestStore } from "./index";
import { MemoryPrintInterest } from "./memory";
import { SqlPrintInterest } from "./sql";

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const kits: [string, () => { s: PrintInterestStore; family(): Promise<string> }][] = [
  ["память", () => ({ s: new MemoryPrintInterest(newPrintMemory()), family: async () => crypto.randomUUID() })],
  [
    "Kysely",
    () => ({
      s: new SqlPrintInterest(db),
      async family() {
        const id = crypto.randomUUID();
        await db.insertInto("families").values({ id, name: "Тест" }).execute();
        return id;
      },
    }),
  ],
];

describe.each(kits)("«Сообщить мне»: %s", (_, kit) => {
  it("повтор — та же строка; считаем семьи по странам, больше — выше", async () => {
    const { s, family } = kit();
    const [a, b] = [await family(), await family()];
    expect(await s.has("DE", a)).toBe(false);
    expect(await s.add("DE", a)).toBe(true);
    expect(await s.add("DE", a)).toBe(false);
    expect(await s.add("KR", a)).toBe(true);
    expect(await s.add("KR", b)).toBe(true);
    expect(await s.has("DE", a)).toBe(true);
    expect(await s.has("DE", b)).toBe(false);
    expect(await s.counts()).toEqual([
      { country: "KR", families: 2 },
      { country: "DE", families: 1 },
    ]);
  });
});
