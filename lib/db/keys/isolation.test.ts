// А4-3 (#1044): проверка полной изоляции keystore для /api/health — шаги ADR 0002 §2.1 на PGlite (миграции, роль keystore_app).
import type { PGlite } from "@electric-sql/pglite";
import { sql } from "kysely";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { withTx } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { appCannotReachKeys, isolationVerdict, keystoreIsolation, loginRoleIsKeystore } from "./isolation";

let pg: PGlite;
beforeAll(async () => {
  pg = await migratedPglite();
}, 120_000);
afterAll(async () => {
  await pg?.close();
});

describe("#1044 изоляция keystore", () => {
  it("роль данных приложения (владелец, член keystore_app) — не изолирована; отдельная роль без членства — изолирована", async () => {
    const db = pgliteDb(pg).db;
    expect(await appCannotReachKeys(db)).toBe(false);
    await pg.exec("do $$ begin if not exists (select 1 from pg_roles where rolname = 'app_isolated_test') then create role app_isolated_test nologin; end if; end $$;");
    const ok = await withTx(db, async (tx) => {
      await sql`set local role app_isolated_test`.execute(tx);
      return appCannotReachKeys(tx as never);
    });
    expect(ok).toBe(true);
  });

  it("вход именно под keystore_app — да; под ролью приложения — нет", async () => {
    const db = pgliteDb(pg).db;
    expect(await loginRoleIsKeystore(db)).toBe(false);
    const as = await withTx(db, async (tx) => {
      await sql`set local session authorization keystore_app`.execute(tx);
      return loginRoleIsKeystore(tx as never);
    });
    expect(as).toBe(true);
  });

  it("вердикт: да — только все три шага; без KEYSTORE_DATABASE_URL — нет, без запросов к базе ключей", async () => {
    expect(isolationVerdict({ own_url: true, login_role: true, app_revoked: true })).toBe("yes");
    expect(isolationVerdict({ own_url: true, login_role: true, app_revoked: null })).toBe("no");
    expect(isolationVerdict({ own_url: true, login_role: false, app_revoked: true })).toBe("no");
    expect(await keystoreIsolation({}, { fresh: true })).toEqual({ isolated: "no", steps: { own_url: false, login_role: false, app_revoked: null } });
  });
});
