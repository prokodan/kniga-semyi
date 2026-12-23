// Ц1 (docs/v3/CENTERS.md §5.6): книгу, которая ещё у центра, ссылка семьи не открывает — ни одной функцией lib/db/access.ts,
// принимающей токен. Оба хранилища: память и Kysely. Открывает дверь (планшет или сотрудник), владелец, link_open. Флаг выключен — как было.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import * as access from "@/lib/db/access";
import { centerStore, MemoryCenterStore } from "@/lib/db/centers";
import { A, seedCenters, testAccount } from "@/lib/db/centers/testing/world";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { systemToken } from "@/lib/db/token-core";
import { createBookIn } from "./create";
import { linkOpens, registerCenterDoor, withoutCenterBooks } from "./lock";

const URL = "postgres://unused.invalid/db";
const g = globalThis as { __ksSql?: { db: Db; url: string }; __centerMemory?: MemoryCenterStore };
let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  await seedCenters(pg);
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "centers_v1");
  vi.stubEnv("CRON_SECRET", "test-cron-secret-0123456789");
});
afterEach(() => {
  registerCenterDoor(null);
  delete g.__ksSql;
  vi.unstubAllEnvs();
});

const elder = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: null, birth_place: null } };

/** Функция, которая открывает книгу по ссылке: открыла ли. familyLinkRevoked книгу не открывает — см. ниже. */
const OPENS: Record<string, (token: string, id: string) => Promise<boolean>> = {
  getFamilyByToken: async (t) => Boolean(await access.getFamilyByToken(t)),
  "getFamilyStore().getFamilyByToken": async (t) => Boolean(await access.getFamilyStore().getFamilyByToken(t)),
  familyIdByToken: async (t) => Boolean(await access.familyIdByToken(t)),
  familyRefByToken: async (t) => Boolean(await access.familyRefByToken(t)),
  familyMatchesToken: (t, id) => access.familyMatchesToken(id, t),
  linkByToken: async (t) => Boolean(await access.linkByToken(t)),
};
const opened = async (token: string, id: string) => Object.fromEntries(await Promise.all(Object.entries(OPENS).map(async ([k, f]) => [k, await f(token, id)] as const)));
const every = (v: boolean) => Object.fromEntries(Object.keys(OPENS).map((k) => [k, v]));

it("сторож: каждая функция access.ts, которая берёт токен, — в таблице", () => {
  const src = readFileSync(path.join(process.cwd(), "lib/db/access.ts"), "utf8");
  const takes = [...src.matchAll(/export async function (\w+)\(([^)]*)\)/g)].filter((m) => /\btoken\??:/.test(m[2]!)).map((m) => m[1]!);
  // familyDeletionByToken — ниже отдельно (нужен accounts_v1); familyLinkRevoked отвечает только «ссылку перевыпустили»
  expect(takes.sort()).toEqual([...Object.keys(OPENS).filter((k) => !k.includes("(")), "familyDeletionByToken", "familyLinkRevoked"].sort());
});

describe.each([
  ["память", () => {}],
  ["Kysely, ссылка в колонке", () => sql()],
  ["Kysely, ссылка только хэшем", () => (sql(), vi.stubEnv("TOKEN_PEPPER", "lock-test-pepper-0123456789abcdef-01"))],
])("замок ссылки: %s", (kind, setup) => {
  const book = async (o: { linkOpen?: boolean } = {}) => {
    setup();
    const store = centerStore()!;
    if (store instanceof MemoryCenterStore) store.addOrg({ id: A, name: "Центр А", billing: "free" });
    const made = await createBookIn(store, A, { family: elder, origin: "kiosk", actor: { kind: "pin" }, ...o });
    if (made.repeated) throw new Error("повтор");
    return { id: made.family.id, token: made.family.access_token, store };
  };

  it("без двери ссылка не открывает ничего; служебный токен работает", async () => {
    const b = await book();
    expect(b.token).toMatch(/^[0-9a-f]{64}$/);
    expect(await opened(b.token, b.id)).toEqual(every(false));
    expect(await access.familyLinkRevoked(b.token)).toBe(false); // «не открылась», а не «устарела»
    if (kind !== "память") expect(await access.familyMatchesToken(b.id, systemToken(process.env.CRON_SECRET!, b.id))).toBe(true);
    expect((await access.familyViewForService(b.id))?.family.id).toBe(b.id); // конвейер читает по id
  });

  it("дверь спрашивают про этот центр и эту книгу; упала — закрыто", async () => {
    const b = await book();
    registerCenterDoor(async (org, id) => org === A && id === b.id);
    expect(await opened(b.token, b.id)).toEqual(every(true));
    const other = await book();
    expect(await opened(other.token, other.id)).toEqual(every(false));
    registerCenterDoor(async () => {
      throw new Error("нет базы");
    });
    expect(await opened(b.token, b.id)).toEqual(every(false));
  });

  it("link_open (вход по общему PIN) — открыта и без двери", async () => {
    const b = await book({ linkOpen: true });
    expect(await opened(b.token, b.id)).toEqual(every(true));
  });

  it("флаг выключен — замка нет, таблицы не читаются", async () => {
    const b = await book();
    vi.stubEnv("FLAGS_ON", "none");
    expect(await opened(b.token, b.id)).toEqual(every(true));
  });

  it("удаление запланировано: под замком не говорим и этого", async () => {
    const b = await book();
    vi.stubEnv("FLAGS_ON", "centers_v1,accounts_v1");
    expect(await access.familyDeletionByToken(b.token)).toBeNull();
  });
});

function sql() {
  vi.stubEnv("DATABASE_URL", URL);
  g.__ksSql = { db, url: URL };
}

describe("замок и владелец (Kysely)", () => {
  it("закрытую книгу не открывает и дверь; появился владелец — открыта; обычная книга — без замка", async () => {
    sql();
    const store = centerStore()!;
    const made = await store.createBook(A, { family: elder, origin: "kiosk", actor: { kind: "pin" } });
    const id = made.book.family_id!;
    registerCenterDoor(async () => true);
    await pg.query("update org_books set custody = 'closed' where family_id = $1", [id]);
    expect(await linkOpens(id)).toBe(false);
    await pg.query("insert into family_members (family_id, account_id, role) values ($1, $2, 'owner')", [id, await testAccount(pg)]);
    expect(await linkOpens(id)).toBe(true);
    const plain = (await access.getFamilyStore().createFamily(elder)).family;
    expect(await opened(plain.access_token, plain.id)).toEqual(every(true));
  });

  it("книги под замком не считаются книгами плательщика; порядок остальных прежний", async () => {
    sql();
    const store = centerStore()!;
    const [x, y] = [await store.createBook(A, { family: elder, origin: "kiosk", actor: { kind: "pin" } }), await store.createBook(A, { family: elder, origin: "kiosk", linkOpen: true, actor: { kind: "pin" } })];
    const plain = (await access.getFamilyStore().createFamily(elder)).family.id;
    expect(await withoutCenterBooks([plain, x.book.family_id!, y.book.family_id!])).toEqual([plain, y.book.family_id]);
    vi.stubEnv("FLAGS_ON", "none");
    expect(await withoutCenterBooks([plain, x.book.family_id!])).toEqual([plain, x.book.family_id]);
  });
});
