// А6-1: переезд семьи eu → kz1 на двух базах PGlite («eu» — она же глобальная часть: family_moves, индексы, и «kz1») и
// хранилищах в памяти с шифрованием файлов семьи (у каждого региона свой KEK и свой keystore в своей базе). Задание
// family.move гоняет настоящий тик очереди (память) с подменённым временем: 14 дней — сдвигом часов.
// Флаги в тестах включены все (FLAGS_ON не задан) — regions_v1 и repo_sql тоже.
import { randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock("@/lib/auth/server", () => ({ currentAccount: async () => null, accountsOn: () => false, authService: () => ({ ok: false }) }));
vi.mock("@/lib/regions/registry", async (orig) => {
  const a = await orig<typeof import("@/lib/regions/registry")>();
  const REGIONS = a.REGIONS.map((r) => (r.id === "kz1" ? { ...r, status: "active" as const } : r));
  return {
    ...a,
    REGIONS,
    regionInfo: (id: string) => REGIONS.find((r) => r.id === id) ?? null,
    activeRegions: () => REGIONS.filter((r) => r.status === "active"),
    isRegionId: (v: unknown) => typeof v === "string" && REGIONS.some((r) => r.id === v),
  };
});

import { getFamilyStore, type NewFamily } from "@/lib/db/access";
import { EnvKms, FamilyKeys } from "@/lib/db/keys";
import { SqlKeyStore } from "@/lib/db/keys/sql";
import { countRows } from "@/lib/db/move/rows";
import { SqlMoveStore } from "@/lib/db/move/store";
import { MOVE_TABLES } from "@/lib/db/move/tables";
import { SqlRegionIndex, setRegionIndexForTests } from "@/lib/db/region-index";
import { outsideRegionScopeForTests } from "@/lib/db/region-scope";
import { setRegionSqlForTests, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { getBytes, listTree } from "@/lib/db/storage/types";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { enqueueWith, JobRegistry, runTick } from "@/lib/jobs/queue";
import type { Actor } from "@/lib/authz";
import { familyMoveStatus, moveJobDef, MOVE_JOB, requestFamilyMove, requestRollback, type MoveStep, type RegionSide, type StartDeps } from "./index";
import { toFamilyRegion } from "../redirect";
import { assertFamilyWritable, FamilyMovingError } from "./lock";

const PEPPER = "test-pepper-0123456789abcdef-0123456789";
const MEDIA = "media-secret-0123456789abcdef-0123456789abcdef";
const SYSTEM: Actor = { kind: "system", job: "test" };
const DAY = 24 * 3600_000;

let pgEu: PGlite;
let pgKz: PGlite;
let eu: Db;
let kz: Db;
let T = Date.parse("2026-12-12T10:00:00Z");
const clock = () => T;

interface Region {
  pg: () => PGlite;
  db: () => Db;
  raw: MemoryObjectStore;
  store: EncryptedObjectStore;
  ks: SqlKeyStore;
  kms: EnvKms;
  keys: FamilyKeys;
}
const regions: Record<string, Region> = {};

function makeRegion(pg: () => PGlite, db: () => Db, kekId: string, id: string): Region {
  const raw = new MemoryObjectStore();
  const ks = new SqlKeyStore(db());
  const kms = new EnvKms(new Uint8Array(randomBytes(32)), kekId);
  const keys = new FamilyKeys(ks, kms);
  const store = new EncryptedObjectStore(raw, { keys, mediaSecret: MEDIA, active: true, ...(id !== "eu" ? { region: id } : {}) });
  return { pg, db, raw, store, ks, kms, keys };
}

const saved = { ...process.env };

beforeAll(async () => {
  [pgEu, pgKz] = await Promise.all([migratedPglite(), migratedPglite()]);
  eu = pgliteDb(pgEu).db;
  kz = pgliteDb(pgKz).db;
  regions.eu = makeRegion(() => pgEu, () => eu, "eu-1", "eu");
  regions.kz1 = makeRegion(() => pgKz, () => kz, "kz1-1", "kz1");
}, 120_000);

afterAll(async () => {
  await Promise.all([pgEu.close(), pgKz.close()]);
});

beforeEach(() => {
  process.env.TOKEN_PEPPER = PEPPER;
  delete process.env.FLAGS_ON;
  delete process.env.DATA_REGION;
  delete process.env.REGION_HOSTS;
  setRegionSqlForTests("eu", eu);
  setRegionSqlForTests("kz1", kz);
  setRegionIndexForTests(null); // область regionIndex → Kysely на «eu» (глобальная часть)
});

afterEach(() => {
  setRegionSqlForTests("eu", null);
  setRegionSqlForTests("kz1", null);
  setRegionIndexForTests(null);
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
});

// ---------------------------------------------------------------- порты, очередь, часы

const logs: string[] = [];
let hook: ((step: MoveStep) => void | Promise<void>) | null = null;
let indexMove: ((m: Parameters<SqlRegionIndex["move"]>[0]) => Promise<boolean>) | null = null;

function deps(): StartDeps {
  const index = new SqlRegionIndex(eu);
  return {
    moves: new SqlMoveStore(eu),
    index: { family: (id) => index.family(id), putFamily: (id, r) => index.putFamily(id, r), move: (m) => (indexMove ? indexMove(m) : index.move(m)) },
    region: (id): RegionSide => {
      const r = regions[id];
      if (!r) throw new Error(`нет региона ${id}`);
      return { db: r.db(), store: r.store, keys: { store: r.ks, kms: r.kms, keys: r.keys } };
    },
    now: clock,
    log: (l) => logs.push(l),
    beforeStep: (step) => hook?.(step),
    enqueue: (spec) => enqueueWith(queue, registry, spec, clock()),
    routing: () => true,
    regionStatus: (id) => (id === "eu" || id === "kz1" ? "active" : id === "ru1" ? "planned" : null),
  };
}

const queue = memoryJobStore();
const registry = new JobRegistry([moveJobDef({ deps, timeoutMs: 50_000, enabled: () => true })]);

/** Гонять тик, пока задания есть и их срок не позже until (часы прыгают к ближайшему заданию). */
async function drive(until = T + DAY): Promise<void> {
  for (let i = 0; i < 400; i++) {
    await runTick({ store: queue, registry, origin: "https://site.test", budgetMs: 600_000, now: clock, sleep: async (ms) => void (T += ms), schedule: false, waitMs: 0 });
    const next = await queue.nextAt([MOVE_JOB], T);
    if (next === null || next > until) return;
    if (next > T) T = next;
  }
  throw new Error("drive: очередь не кончилась");
}

// ---------------------------------------------------------------- семья

const input: NewFamily = {
  name: "Семья П.",
  gift_date: null,
  contact: null,
  storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1950, birth_place: null },
  photo: null,
  region: "KZ",
};

const hex = () => randomBytes(32).toString("hex");

interface Seeded {
  id: string;
  token: string;
  soleAccount: string;
  soleHmac: string;
  sharedAccount: string;
  other: string;
  files: { bucket: string; path: string; body: Uint8Array }[];
}

/** Семья в eu: строки во всех таблицах переезда, файлы (зашифрованы ключом eu), аккаунты — свой и общий с другой семьёй. */
async function seed(): Promise<Seeded> {
  const created = await outsideRegionScopeForTests(() => getFamilyStore().createFamily(input));
  const F = created.family.id;
  const token = created.family.access_token as string;
  const [S] = (await pgEu.query<{ id: string }>("select id from storytellers where family_id = $1", [F])).rows;
  const other = randomUUID();
  const vol = randomUUID();
  const [a1, a2] = [randomUUID(), randomUUID()];
  const [h1, h2] = [hex(), hex()];
  const [e1, e2, ss, st1, st2, o] = [randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  await pgEu.exec(`
    insert into kiosk_volunteers (id, name) values ('${vol}', 'Волонтёр');
    insert into families (id, name) values ('${other}', 'Другая семья');
    insert into accounts (id, email_hmac, email_enc) values ('${a1}', '${h1}', 'v1.a'), ('${a2}', '${h2}', 'v1.b');
    insert into family_members (family_id, account_id, role) values ('${F}', '${a1}', 'owner'), ('${F}', '${a2}', 'editor'), ('${other}', '${a2}', 'owner');
    insert into family_entities (id, family_id, kind, name_ru) values ('${e1}', '${F}', 'person', 'Бабушка');
    insert into family_entities (id, family_id, kind, name_ru, same_as) values ('${e2}', '${F}', 'person', 'Баба', '${e1}');
    update storytellers set entity_id = '${e1}' where id = '${S!.id}';
    insert into sessions (id, family_id, storyteller_id, volunteer_id) values ('${ss}', '${F}', '${S!.id}', '${vol}');
    insert into stories (id, family_id, storyteller_id, session_id, status, title, text_ru, audio_url)
      values ('${st1}', '${F}', '${S!.id}', '${ss}', 'ready', 'Заголовок', 'Текст рассказа', '${F}/a1.webm');
    insert into stories (id, family_id, storyteller_id, parent_story_id, status, text_ru) values ('${st2}', '${F}', '${S!.id}', '${st1}', 'ready', 'Добавка');
    insert into story_texts (story_id, lang, text, origin) values ('${st1}', 'kk', 'мәтін', 'ai');
    insert into books (family_id) values ('${F}');
    insert into book_chapters (family_id, storyteller_id, block, source_hash) values ('${F}', '${S!.id}', 'roots', 'h1');
    insert into family_tokens (family_id, token_hash, kind, account_id) values ('${F}', '${hex()}', 'member', '${a1}');
    insert into orders (id, family_id, account_id, amount_kzt, price_version, provider, idempotency_key) values ('${o}', '${F}', '${a1}', 14900, 'v1', 'demo', 'idem-${o}');
    insert into entitlements (family_id, sku, source, order_id) values ('${F}', 'book', 'order', '${o}');
    insert into payment_events (provider, event_id, order_id, kind, body_hash) values ('demo', 'ev-${o}', '${o}', 'paid', 'x');
    insert into ai_usage (step, provider, model, status, family_id, story_id) values ('edit', 'mock', 'm', 'ok', '${F}', '${st1}');
    insert into access_log (actor_kind, actor_id, family_id, action) values ('family', 'link', '${F}', 'read_book');
    insert into product_events (family_id, kind) values ('${F}', 'opened');
    insert into voice_clips (hash, kind, text, synth_text, voice, model, family_id, path, public)
      values ('live-${F}', 'live', 'т', 'т', 'v', 'm', '${F}', '${F}/c1.mp3', false), ('pub-${F}', 'library', 'т', 'т', 'v', 'm', '${F}', 'pub/${F}.mp3', true);
    insert into ai_cache (input_hash, step, provider, model, output, family_id) values ('cache-${F}', 'edit', 'mock', 'm', '{}', '${F}');
  `);
  const files = [
    { bucket: "audio", path: `${F}/a1.webm`, body: new Uint8Array(randomBytes(200_000)) },
    { bucket: "photos", path: `${F}/p.jpg`, body: new Uint8Array(randomBytes(3_000)) },
    { bucket: "books", path: `${F}/book.pdf`, body: new Uint8Array(randomBytes(5_000)) },
    { bucket: "voice", path: `${F}/c1.mp3`, body: new Uint8Array(randomBytes(1_000)) },
    { bucket: "voice-public", path: `pub/${F}.mp3`, body: new Uint8Array(randomBytes(500)) },
  ];
  for (const f of files) await regions.eu!.store.put(f.bucket, f.path, f.body, { contentType: "application/octet-stream" });
  return { id: F, token, soleAccount: a1, soleHmac: h1, sharedAccount: a2, other, files };
}

const q1 = async (pg: PGlite, sql: string, params: unknown[] = []) => (await pg.query<Record<string, unknown>>(sql, params)).rows[0] ?? null;

async function familyRowCount(db: Db, F: string): Promise<number> {
  let n = 0;
  for (const t of MOVE_TABLES) if (t.select.kind !== "accounts") n += await countRows(db, t, F);
  return n;
}

async function rawFiles(r: Region, F: string): Promise<number> {
  let n = 0;
  for (const b of ["audio", "photos", "books", "illustrations", "voice"]) n += (await listTree(r.raw, b, `${F}/`, 10)).length;
  return n;
}

const status = async (F: string) => (await familyMoveStatus(deps(), F))!;

/** Переезд до «старая копия только для чтения». */
async function moveToKz(s: Seeded): Promise<void> {
  const r = await requestFamilyMove(deps(), s.id, "kz1", SYSTEM, "test");
  expect(r.ok).toBe(true);
  await drive();
  expect((await status(s.id)).state).toBe("old_readonly");
}

// ---------------------------------------------------------------- тесты

describe("переезд семьи eu → kz1 (А6-1)", () => {
  it("полный переезд: копия, сверка, указатель, старая копия только для чтения, через 14 дней — ни данных, ни ключа в eu", async () => {
    const s = await seed();
    const F = s.id;
    const before: Record<string, number> = {};
    for (const t of MOVE_TABLES) before[t.name] = await countRows(eu, t, F);
    let lockedDuringCopy: boolean | null = null;
    hook = async (step) => {
      if (step === "rows" && lockedDuringCopy === null) lockedDuringCopy = (await q1(pgEu, "select write_locked_at as at from families where id = $1", [F]))!.at != null;
    };
    const r = await requestFamilyMove(deps(), F, "kz1", SYSTEM, "test");
    expect(r.ok && r.created && r.status.state).toBe("planned");
    await drive();
    hook = null;
    expect(lockedDuringCopy).toBe(true);

    const st = await status(F);
    expect(st.state).toBe("old_readonly");
    expect(st.canRollback).toBe(true);
    expect(Date.parse(st.purgeAfter!) - T).toBeGreaterThan(13 * DAY);
    expect(st.message).toContain("Прежняя копия только для чтения");

    // строки — в kz1, те же числа; зеркало триггера stories → story_texts не размножило тексты
    for (const t of MOVE_TABLES) expect(await countRows(kz, t, F), t.name).toBe(before[t.name]);
    expect(before.story_texts).toBeGreaterThanOrEqual(3); // ru ×2 (зеркало) + kk
    expect(before.accounts).toBe(2);
    // волонтёр центра в kz1 не переехал — ссылка обнулена
    expect((await q1(pgKz, "select volunteer_id from sessions where family_id = $1", [F]))!.volunteer_id).toBeNull();
    // копия — основная: регион данных kz1, запись открыта; старая — «переехала», запись закрыта
    expect(await q1(pgKz, "select data_region, write_locked_at, moved_to from families where id = $1", [F])).toMatchObject({ data_region: "kz1", write_locked_at: null, moved_to: null });
    const old = await q1(pgEu, "select write_locked_at, moved_to from families where id = $1", [F]);
    expect(old!.moved_to).toBe("kz1");
    expect(old!.write_locked_at).not.toBeNull();

    // файлы: в kz1 читаются те же байты, но лежат шифртекстом ключа kz1 (перешифровка: другие nonce — другие байты)
    for (const f of s.files) {
      expect((await getBytes(regions.kz1!.store, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);
      if (f.bucket !== "voice-public") {
        const rawKz = (await getBytes(regions.kz1!.raw, f.bucket, f.path))!.bytes;
        const rawEu = (await getBytes(regions.eu!.raw, f.bucket, f.path))!.bytes;
        expect(Buffer.from(rawKz.subarray(0, 4)).toString()).toBe("KSEF");
        expect(Buffer.compare(Buffer.from(rawKz), Buffer.from(rawEu))).not.toBe(0);
      }
    }
    // ключ семьи — в keystore kz1, обёрнут KEK kz1
    expect((await regions.kz1!.ks.current(F))!.kekId).toBe("kz1-1");

    // указатель: семья, ссылка и вход — kz1; общий аккаунт (есть другая семья в eu) остался в eu
    const idx = new SqlRegionIndex(eu);
    expect(await idx.family(F)).toMatchObject({ region: "kz1", epoch: 1 });
    const th = (await q1(pgKz, "select token_hash from family_tokens where family_id = $1 and kind <> 'member'", [F]))!.token_hash as string;
    expect(await idx.token(th)).toBe("kz1");
    expect(await idx.account(s.soleHmac)).toBe("kz1");
    // вход по ссылке читает базу kz1 (страница семьи после 307 на хост региона)
    const view = await outsideRegionScopeForTests(() => getFamilyStore().getFamilyByToken(s.token));
    expect(view?.family.id).toBe(F);

    // через 14 дней: ключ, файлы и строки eu уничтожены; kz1 — на месте
    T += 14 * DAY + 60_000;
    await drive(T + DAY);
    const done = await status(F);
    expect(done.state).toBe("destroyed");
    expect(done.canRollback).toBe(false);
    expect(await regions.eu!.ks.current(F)).toBeNull();
    expect(await familyRowCount(eu, F)).toBe(0);
    expect(Number((await q1(pgEu, "select count(*)::int n from ai_cache where family_id = $1", [F]))!.n)).toBe(0);
    expect(await rawFiles(regions.eu!, F)).toBe(0);
    expect(await getBytes(regions.eu!.raw, "voice-public", `pub/${F}.mp3`)).toBeNull();
    expect(await q1(pgEu, "select id from accounts where id = $1", [s.soleAccount])).toBeNull();
    expect(await q1(pgEu, "select id from accounts where id = $1", [s.sharedAccount])).not.toBeNull(); // у неё другая семья
    expect(await q1(pgEu, "select id from families where id = $1", [s.other])).not.toBeNull();
    expect(await familyRowCount(kz, F)).toBeGreaterThan(10);
    expect((await getBytes(regions.kz1!.store, "audio", `${F}/a1.webm`))!.bytes).toEqual(s.files[0]!.body);
    const view2 = await outsideRegionScopeForTests(() => getFamilyStore().getFamilyByToken(s.token));
    expect(view2?.family.id).toBe(F);

    // журнал — только состояния и коды
    const ev = await new SqlMoveStore(eu).events((await new SqlMoveStore(eu).latest(F))!.id);
    expect(ev.map((e) => e.toState)).toEqual(expect.arrayContaining(["planned", "copying", "verifying", "switched", "old_readonly", "destroyed"]));
    expect(JSON.stringify(ev)).not.toContain("Семья");
    expect(logs.join("\n")).not.toContain(F); // в логе — только короткий id
  }, 60_000);

  it("запись закрыта на время копии: действие ≠ read → «Книга переезжает» (423), чтение открыто", async () => {
    const s = await seed();
    hook = (step) => {
      if (step === "rows") throw new Error("стоп на копии");
    };
    await requestFamilyMove(deps(), s.id, "kz1", SYSTEM, "test");
    await drive(T + 10_000); // до первого сбоя: preflight закрыл запись
    hook = null;
    const check = (action: string) =>
      outsideRegionScopeForTests(async () => {
        await getFamilyStore().getFamilyByToken(s.token); // вход по ссылке ставит регион запроса
        await assertFamilyWritable(s.id, action);
      });
    await expect(check("record")).rejects.toBeInstanceOf(FamilyMovingError);
    await expect(check("read")).resolves.toBeUndefined();
    // страница записи — экран «Книга переезжает» (путь назад во фрагменте), страница книги — как обычно
    await expect(outsideRegionScopeForTests(() => toFamilyRegion(s.token, `/record/${s.token}`))).rejects.toThrow(`REDIRECT /moving#/record/${s.token}`);
    await expect(outsideRegionScopeForTests(() => toFamilyRegion(s.token, `/f/${s.token}`))).resolves.toBeUndefined();
    await drive(); // повтор доделал
    expect((await status(s.id)).state).toBe("old_readonly");
  }, 60_000);

  const STEPS: MoveStep[] = [
    "preflight",
    "drain",
    "clean_target",
    "keys",
    "rows",
    "files",
    "verify_rows",
    "verify_files",
    "switch",
    "mark_old",
    "wait_purge",
    "purge_key",
    "purge_files",
    "purge_rows",
  ];
  for (const step of STEPS) {
    it(`сбой на шаге ${step} — повтор задания доделывает переезд`, async () => {
      const s = await seed();
      let failed = 0;
      hook = (st) => {
        if (st === step && failed === 0) {
          failed++;
          throw new Error(`сбой ${st}`);
        }
      };
      await requestFamilyMove(deps(), s.id, "kz1", SYSTEM, "test");
      await drive();
      T += 15 * DAY;
      await drive(T + DAY);
      hook = null;
      expect(failed).toBe(1);
      expect((await status(s.id)).state).toBe("destroyed");
      expect(await familyRowCount(eu, s.id)).toBe(0);
      for (const f of s.files) expect((await getBytes(regions.kz1!.store, f.bucket, f.path))!.bytes).toEqual(f.body);
      expect(await new SqlRegionIndex(eu).family(s.id)).toMatchObject({ region: "kz1", epoch: 1 });
    }, 60_000);
  }

  it("сбой сразу после указателя (процесс убит до записи прогресса) — повтор не двигает указатель второй раз", async () => {
    const s = await seed();
    let crashed = false;
    indexMove = async (m) => {
      const ok = await new SqlRegionIndex(eu).move(m);
      if (!crashed) {
        crashed = true;
        throw new Error("убит после указателя");
      }
      return ok;
    };
    await moveToKz(s);
    indexMove = null;
    expect(crashed).toBe(true);
    expect(await new SqlRegionIndex(eu).family(s.id)).toMatchObject({ region: "kz1", epoch: 1 });
  }, 60_000);

  it("сверка не сошлась — копия заново; три раза — failed: запись в eu открыта, в kz1 ничего", async () => {
    const s = await seed();
    // испортить копию один раз — сверка находит, копия заново, переезд идёт дальше
    let spoiled = 0;
    hook = async (step) => {
      if (step === "verify_rows" && spoiled === 0) {
        spoiled++;
        await pgKz.query("update stories set text_ru = 'подмена' where family_id = $1 and parent_story_id is null", [s.id]);
      }
    };
    await moveToKz(s);
    hook = null;
    expect(spoiled).toBe(1);
    expect((await q1(pgKz, "select text_ru from stories where family_id = $1 and parent_story_id is null", [s.id]))!.text_ru).toBe("Текст рассказа");

    // портить каждый раз — три попытки, затем failed с причиной, уборка
    const s2 = await seed();
    hook = async (step) => {
      if (step === "verify_rows") await pgKz.query("update stories set text_ru = 'подмена' where family_id = $1 and parent_story_id is null", [s2.id]);
    };
    await requestFamilyMove(deps(), s2.id, "kz1", SYSTEM, "test");
    await drive();
    hook = null;
    const st = await status(s2.id);
    expect(st.state).toBe("failed");
    expect(st.reason).toBe("verify:stories");
    expect(st.message).toContain("книга осталась на месте");
    expect((await q1(pgEu, "select write_locked_at from families where id = $1", [s2.id]))!.write_locked_at).toBeNull();
    expect(await familyRowCount(kz, s2.id)).toBe(0);
    expect(await rawFiles(regions.kz1!, s2.id)).toBe(0);
    expect(await regions.kz1!.ks.current(s2.id)).toBeNull();
    expect((await new SqlRegionIndex(eu).family(s2.id))!.region).toBe("eu");
  }, 90_000);

  it("конфликт в приёмнике (аккаунт с той же почтой) — failed с понятной причиной, приёмник очищен", async () => {
    const s = await seed();
    const sole = (await q1(pgEu, "select email_hmac from accounts where id = $1", [s.soleAccount]))!.email_hmac as string;
    await pgKz.query("insert into accounts (id, email_hmac, email_enc) values ($1, $2, 'v1.z')", [randomUUID(), sole]);
    await requestFamilyMove(deps(), s.id, "kz1", SYSTEM, "test");
    await drive();
    const st = await status(s.id);
    expect(st).toMatchObject({ state: "failed", reason: "conflict:accounts" });
    expect(await familyRowCount(kz, s.id)).toBe(0);
    expect((await q1(pgEu, "select write_locked_at from families where id = $1", [s.id]))!.write_locked_at).toBeNull();
    await pgKz.query("delete from accounts where email_hmac = $1", [sole]);
  }, 60_000);

  it("откат до уничтожения ключа: книга возвращается в eu со всем, что записали в kz1; копия kz1 уничтожена", async () => {
    const s = await seed();
    await moveToKz(s);
    // после переезда семья записала новый рассказ — уже в kz1
    const [S] = (await pgKz.query<{ id: string }>("select id from storytellers where family_id = $1", [s.id])).rows;
    const fresh = randomUUID();
    await pgKz.query("insert into stories (id, family_id, storyteller_id, status, text_ru) values ($1, $2, $3, 'ready', 'Новый рассказ')", [fresh, s.id, S!.id]);
    await regions.kz1!.store.put("audio", `${s.id}/new.webm`, new Uint8Array([1, 2, 3]), { contentType: "audio/webm" });

    const r = await requestRollback(deps(), s.id, SYSTEM, "test");
    expect(r.ok && r.status.state).toBe("copying");
    expect(r.ok && r.status.message).toContain("Возвращаем книгу");
    await drive();
    const st = await status(s.id);
    expect(st.state).toBe("rolled_back");
    expect(st.canRollback).toBe(false);
    // книга снова в eu, со свежим рассказом и файлом; указатель назад (epoch 2); запись открыта
    expect((await new SqlRegionIndex(eu).family(s.id))).toMatchObject({ region: "eu", epoch: 2 });
    expect(await q1(pgEu, "select text_ru from stories where id = $1", [fresh])).toMatchObject({ text_ru: "Новый рассказ" });
    expect((await getBytes(regions.eu!.store, "audio", `${s.id}/new.webm`))!.bytes).toEqual(new Uint8Array([1, 2, 3]));
    expect((await getBytes(regions.eu!.store, "audio", `${s.id}/a1.webm`))!.bytes).toEqual(s.files[0]!.body);
    expect(await q1(pgEu, "select data_region, write_locked_at, moved_to from families where id = $1", [s.id])).toMatchObject({ data_region: "eu", write_locked_at: null, moved_to: null });
    expect(await new SqlRegionIndex(eu).account(s.soleHmac)).toBe("eu");
    // копия kz1 уничтожена: ключ, файлы, строки
    expect(await regions.kz1!.ks.current(s.id)).toBeNull();
    expect(await familyRowCount(kz, s.id)).toBe(0);
    expect(await rawFiles(regions.kz1!, s.id)).toBe(0);
    // отложенное уничтожение старой копии (14 дней) приходит — и ничего не делает: цепочка переезда сменилась откатом
    T += 15 * DAY;
    await drive(T + DAY);
    expect((await status(s.id)).state).toBe("rolled_back");
    expect(await familyRowCount(eu, s.id)).toBeGreaterThan(10);
  }, 90_000);

  it("после уничтожения ключа откат невозможен; повторный запрос пока идёт переезд — тот же переезд", async () => {
    const s = await seed();
    const a = await requestFamilyMove(deps(), s.id, "kz1", SYSTEM, "test");
    const b = await requestFamilyMove(deps(), s.id, "kz1", SYSTEM, "test");
    expect(a.ok && b.ok && !b.created && b.status.id).toBe(a.ok && a.status.id);
    await drive();
    T += 15 * DAY;
    await drive(T + DAY);
    expect(await requestRollback(deps(), s.id, SYSTEM, "test")).toMatchObject({ ok: false, reason: "rollback:not_possible" });
    // новый переезд — не раньше 30 дней
    expect(await requestFamilyMove(deps(), s.id, "eu", SYSTEM, "test")).toMatchObject({ ok: false, reason: "preflight:cooldown" });
  }, 60_000);

  it("отказы: флаг, регион planned, тот же регион, права, связь с семьёй другого региона", async () => {
    const s = await seed();
    const d = deps();
    expect(await requestFamilyMove({ ...d, routing: () => false }, s.id, "kz1", SYSTEM, "test")).toMatchObject({ ok: false, reason: "preflight:flag" });
    expect(await requestFamilyMove(d, s.id, "ru1", SYSTEM, "test")).toMatchObject({ ok: false, reason: "preflight:target_planned" });
    expect(await requestFamilyMove(d, s.id, "eu", SYSTEM, "test")).toMatchObject({ ok: false, reason: "preflight:same_region" });
    const link: Actor = { kind: "link", familyId: s.id };
    expect(await requestFamilyMove(d, s.id, "kz1", link, "test")).toMatchObject({ ok: false, reason: "preflight:actor" });
    expect(await requestFamilyMove(d, s.id, "kz1", SYSTEM, "Текст причины")).toMatchObject({ ok: false, reason: "preflight:request_code" });

    await pgEu.query("insert into family_payers (family_id, payer_family_id) values ($1, $2)", [s.id, s.other]);
    await requestFamilyMove(d, s.id, "kz1", SYSTEM, "test");
    await drive();
    const st = await status(s.id);
    expect(st).toMatchObject({ state: "failed", reason: "preflight:linked_family", step: "done" });
    expect(st.message).toContain("другой семьи");
    expect((await q1(pgEu, "select write_locked_at from families where id = $1", [s.id]))!.write_locked_at).toBeNull();
  }, 60_000);
});
