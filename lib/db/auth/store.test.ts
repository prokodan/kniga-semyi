// S1б: порт входа на Kysely над PGlite со всеми миграциями — те же сценарии, что на памяти (lib/auth/testing/contract.ts):
// транзакции (новый код гасит прежние, привязка + access_log), уникальный владелец, гонка создания аккаунта.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { authServiceContract } from "@/lib/auth/testing/contract";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlAuthStore } from "./sql";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const TABLES = ["auth_rate", "auth_codes", "email_changes", "auth_sessions", "family_members", "family_invites", "accounts"] as const;

authServiceContract("Kysely (PGlite)", async () => {
  // каждый сценарий — с чистых таблиц входа (семьи и журнал копятся: у каждого сценария свои id)
  for (const t of ["family_invites", "family_members", "email_changes", "auth_sessions", "auth_codes", "auth_rate", "accounts"] as const) await db.deleteFrom(t).execute();
  return {
    store: new SqlAuthStore(db),
    async addFamily(f = {}) {
      const r = await db
        .insertInto("families")
        .values({ name: "Тестовая книга", contact: f.contact ?? null, ...(f.created_at ? { created_at: f.created_at } : {}) })
        .returning("id")
        .executeTakeFirstOrThrow();
      return r.id;
    },
    async claimLogs(familyId) {
      const rows = await db.selectFrom("access_log").select("id").where("family_id", "=", familyId).where("action", "=", "claim").execute();
      return rows.length;
    },
    async memberLogs(familyId) {
      const rows = await db.selectFrom("access_log").select(["actor_id", "action", "resource"]).where("family_id", "=", familyId).where("action", "<>", "claim").orderBy("id").execute();
      return rows.map((r) => ({ actor: r.actor_id, action: r.action, resource: r.resource }));
    },
    async loginLogs(accountId) {
      const rows = await db.selectFrom("access_log").select(["action", "family_id", "ip_hash"]).where("actor_id", "=", accountId).where("action", "like", "login_%").orderBy("id").execute();
      return rows.map((r) => ({ action: r.action, family: r.family_id, ipHash: r.ip_hash }));
    },
    async dump() {
      const out: unknown[] = [];
      for (const t of TABLES) out.push(await db.selectFrom(t).selectAll().execute());
      return JSON.stringify(out);
    },
  };
});

describe("SqlAuthStore: мелочи Kysely", () => {
  it("createAccount: повтор той же почты — тот же аккаунт, без ошибки", async () => {
    const s = new SqlAuthStore(db);
    const h = "a".repeat(64);
    const a = await s.createAccount(h, "v1.1.AAAAAAAAAAAAAAAA.BBBB", "2027-01-01T00:00:00.000Z");
    const b = await s.createAccount(h, "v1.1.CCCCCCCCCCCCCCCC.DDDD", "2027-01-01T00:00:01.000Z");
    expect(a.created).toBe(true);
    expect(b).toEqual({ account: a.account, created: false });
  });

  it("миграция: только HMAC — открытый текст в email_hmac база не примет", async () => {
    await expect(db.insertInto("accounts").values({ email_hmac: "anna@mail.ru", email_enc: "v1.1.x.y" }).execute()).rejects.toThrow();
    await expect(db.insertInto("accounts").values({ email_hmac: "b".repeat(64), email_enc: "anna@mail.ru" }).execute()).rejects.toThrow();
  });
});
