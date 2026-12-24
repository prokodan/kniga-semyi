// С2 (#1093): копия глобальных индексов в базе региона — на двух PGlite («глобальная» eu и «kz1»).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { setRegionSqlForTests, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { jobRegistry } from "@/lib/jobs/registry";
import { regionsHealth } from "@/lib/regions/server";
import {
  CopiedRegionIndex,
  COPY_STALE_MS,
  FULL_COPY_EVERY_MS,
  INDEX_COPY_JOB,
  indexCopyHealth,
  indexCopyOn,
  indexTokenHash,
  payerIndex,
  refreshIndexCopy,
  regionIndexStore,
  runIndexCopy,
  setGlobalIndexDbForTests,
  SqlRegionIndex,
} from "./index";

const hex = (n: number) => n.toString(16).padStart(64, "0");
const id = () => crypto.randomUUID();
let pgEu: PGlite;
let pgKz: PGlite;
let eu: Db;
let kz: Db;
const saved = { ...process.env };

beforeAll(async () => {
  [pgEu, pgKz] = await Promise.all([migratedPglite(), migratedPglite()]);
  eu = pgliteDb(pgEu).db;
  kz = pgliteDb(pgKz).db;
}, 120_000);
afterAll(async () => {
  await Promise.all([pgEu.close(), pgKz.close()]);
});
beforeEach(async () => {
  for (const pg of [pgEu, pgKz])
    await pg.exec("truncate public.family_index, public.token_index, public.account_index, public.payer_index; delete from public.app_settings where key = 'region_index.copy'");
  process.env.DATA_REGION = "kz1";
  process.env.DATABASE_URL = "postgres://unused.invalid/db"; // адрес подменён PGlite «kz1»
  delete process.env.GLOBAL_ORIGIN;
  delete process.env.REGIONS_SECRET;
  setRegionSqlForTests("eu", kz); // «своя база выкладки» — запрос без региона
  setGlobalIndexDbForTests(eu);
});
afterEach(() => {
  setRegionSqlForTests("eu", null);
  setGlobalIndexDbForTests(null);
  process.env = { ...saved };
});

const rows = async (pg: PGlite, table: string) => (await pg.query(`select * from public.${table} order by 1`)).rows.map((r) => ({ ...(r as object), created_at: null }));

describe("С2 (#1093): копия индекса", () => {
  it("первый проход — целиком (страницами), дальше — только изменённое; переезд виден в копии", async () => {
    const global = new SqlRegionIndex(eu);
    const fams = Array.from({ length: 7 }, id);
    for (const f of fams) await global.putFamily(f, "eu");
    await global.putTokens(Array.from({ length: 5 }, (_, i) => hex(i + 1)), "eu");
    await global.putAccount(hex(100), "eu");
    await pgEu.query("insert into public.payer_index (family_id, payer_hmac, region) values ($1, $2, 'eu')", [fams[0], hex(9)]);

    const t0 = Date.now();
    expect(await refreshIndexCopy(eu, kz, { own: "kz1", now: t0, page: 3 })).toEqual({ full: true, rows: 14, removed: 0 });
    for (const t of ["family_index", "token_index", "account_index", "payer_index"]) expect(await rows(pgKz, t)).toEqual(await rows(pgEu, t));

    await pgEu.exec("update public.family_index set updated_at = updated_at - interval '1 hour'; update public.token_index set updated_at = updated_at - interval '1 hour'");
    await global.move({ familyId: fams[2]!, from: "eu", to: "kz1", epoch: 0, tokenHmacs: [hex(1)] });
    const r = await refreshIndexCopy(eu, kz, { own: "kz1", now: t0 + 60_000 });
    expect(r.full).toBe(false);
    expect(r.rows).toBe(4); // семья и ссылка переезда + аккаунт и плательщик в нахлёсте 5 мин; старые строки не читаются
    const copy = regionIndexStore();
    expect(copy).toBeInstanceOf(CopiedRegionIndex);
    expect(await copy.family(fams[2]!)).toEqual({ region: "kz1", epoch: 1, state: "active" });
    expect(await copy.token(hex(1))).toBe("kz1");
  });

  it("полный проход раз в час убирает исчезнувшее, но не строки своего региона (запись могла ещё не дойти)", async () => {
    const global = new SqlRegionIndex(eu);
    const [gone, stays, own] = [id(), id(), id()];
    await global.putFamily(gone, "eu");
    await global.putFamily(stays, "eu");
    const t0 = Date.now();
    await runIndexCopy(t0);
    await new SqlRegionIndex(kz).putFamily(own, "kz1");
    await pgEu.query("delete from public.family_index where family_id = $1", [gone]);
    expect((await runIndexCopy(t0 + 60_000))!.removed).toBe(0);
    expect(await runIndexCopy(t0 + FULL_COPY_EVERY_MS)).toMatchObject({ full: true, removed: 1 });
    const copy = regionIndexStore();
    expect(await copy.family(gone)).toBeNull();
    expect((await copy.family(stays))?.region).toBe("eu");
    expect((await copy.family(own))?.region).toBe("kz1");
  });

  it("запрос не читает глобальную базу: она недоступна — копия отвечает, новая ссылка региона открывается сразу", async () => {
    const f = id();
    await new SqlRegionIndex(eu).putFamily(f, "eu");
    await runIndexCopy();
    const dead = new Proxy({} as Db, {
      get() {
        throw new Error("глобальная база недоступна");
      },
    });
    setGlobalIndexDbForTests(dead);
    const s = regionIndexStore();
    expect((await s.family(f))?.region).toBe("eu");
    expect(await payerIndex()!.group(f)).toEqual([]);
    const mine = id();
    expect(await indexTokenHash(hex(77), mine, "kz1")).toBe(false); // глобальный хост не принял — дошлёт region_index.write
    expect((await s.family(mine))?.region).toBe("kz1");
    await expect(runIndexCopy()).rejects.toThrow(/недоступна/);
    expect((await s.family(f))?.region).toBe("eu"); // сбой прохода копию не портит
    await expect(s.move({ familyId: f, from: "eu", to: "kz1", epoch: 0, tokenHmacs: [] })).rejects.toThrow(/только глобальная часть/);
  });

  it("health: copy и возраст; не заполнена или старше 10 мин — stale", async () => {
    expect(regionsHealth({ DATA_REGION: "kz1", GLOBAL_INDEX_DATABASE_URL: "postgres://x", DATABASE_URL: "postgres://y" }).index).toBe("copy");
    expect(await indexCopyHealth()).toEqual({ age_s: null, stale: true });
    const t0 = Date.now();
    await runIndexCopy(t0);
    expect(await indexCopyHealth(t0 + 42_000)).toEqual({ age_s: 42, stale: false });
    expect(await indexCopyHealth(t0 + COPY_STALE_MS + 1_000)).toMatchObject({ stale: true });
  });

  it("eu: копии нет, задание не планируется", async () => {
    const def = jobRegistry(() => memoryJobStore()).get(INDEX_COPY_JOB)!;
    expect(indexCopyOn()).toBe(true);
    expect(def.enabled!()).toBe(true);
    delete process.env.DATA_REGION;
    expect(def.enabled!()).toBe(false);
    expect(await runIndexCopy()).toBeNull();
    expect(await indexCopyHealth()).toBeNull();
  });
});
