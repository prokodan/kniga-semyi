// А6-1: переезд семьи eu → kz1 на двух базах PGlite («eu» — она же глобальная часть: family_moves, индексы, и «kz1») и
// хранилищах в памяти с шифрованием файлов семьи (у каждого региона свой KEK и свой keystore в своей базе). Задание
// family.move гоняет настоящий тик очереди (память) с подменённым временем: 14 дней — сдвигом часов.
// Флаги в тестах включены все (FLAGS_ON не задан) — regions_v1 и repo_sql тоже.
import { generateKeyPairSync, randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
  permanentRedirect: (to: string) => {
    throw new Error(`PERMANENT ${to}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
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

import { emailAad, encryptField, decryptField } from "@/lib/auth/crypto";
import { getFamilyStore, type NewFamily } from "@/lib/db/access";
import { dekAad, EnvKms, FamilyKeys } from "@/lib/db/keys";
import { EnvUnsealer, isSealedId, SealingKms, UnsealingKms } from "@/lib/db/keys/sealed";
import { SqlKeyStore } from "@/lib/db/keys/sql";
import { countRows, deleteFamilyRows } from "@/lib/db/move/rows";
import { crossBorderStates, type CrossBorderState } from "@/lib/db/move/consent";
import { moveCandidates, movesStartedSince } from "@/lib/db/move/queue";
import { SqlMoveStore } from "@/lib/db/move/store";
import { MOVE_TABLES } from "@/lib/db/move/tables";
import { MemoryRegionIndex, payerHmac, SqlPayerIndex, SqlRegionIndex, setRegionIndexForTests, tokenHmac } from "@/lib/db/region-index";
import { hashToken, kinLinkTokenOf, voiceLinkTokenOf } from "@/lib/db/token-core";
import { outsideRegionScopeForTests } from "@/lib/db/region-scope";
import { setRegionSqlForTests, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { getBytes, listTree } from "@/lib/db/storage/types";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { enqueueWith, JobRegistry, runTick } from "@/lib/jobs/queue";
import type { Actor } from "@/lib/authz";
import { familyMoveStatus, moveJobDef, MOVE_JOB, planFamilyMove, requestFamilyMove, requestRollback, type MoveStep, type RegionSide, type StartDeps } from "./index";
import { checkPeerSignature, familyKeyAnswer, familyKeyCheckAnswer, parsePeerOp, PeerClient } from "../peer";
import { INDEX_SIGNATURE_HEADER, INDEX_TIMESTAMP_HEADER } from "@/lib/db/region-index/signing";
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
  /** ACCOUNT_KEY региона (#1105: свой у каждого региона). */
  accountKey: Buffer;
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
  return { pg, db, accountKey: randomBytes(32), raw, store, ks, kms, keys };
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
const alerts: string[] = [];
/** Регион без ACCOUNT_KEY (#1105: переезд не начинается). */
let noAccountKey: string | null = null;
/** #1127: kz1 глазами воркера, у которого нет KEK kz1 (ключ — запечатанный). null — обычный воркер с ключами обоих регионов. */
let sealedKz: (() => Pick<RegionSide, "store" | "keys">) | null = null;

/** #1715: что ответила семья о втором согласии. */
let consent: () => CrossBorderState = () => "given";

function deps(): StartDeps {
  const index = new SqlRegionIndex(eu);
  return {
    moves: new SqlMoveStore(eu),
    index: { family: (id) => index.family(id), putFamily: (id, r) => index.putFamily(id, r), move: (m) => (indexMove ? indexMove(m) : index.move(m)) },
    region: (id): RegionSide => {
      const r = regions[id];
      if (!r) throw new Error(`нет региона ${id}`);
      return { db: r.db(), store: r.store, keys: { store: r.ks, kms: r.kms, keys: r.keys }, accountKey: id === noAccountKey ? null : r.accountKey, ...(id === "kz1" ? sealedKz?.() : {}) };
    },
    now: clock,
    crossBorder: async (_db, ids) => new Map(ids.map((id) => [id, consent()])),
    log: (l) => logs.push(l),
    payers: { hmac: (id) => payerHmac(PEPPER, id), put: (rows) => new SqlPayerIndex(eu).put(rows) },
    alert: async (t) => void alerts.push(t),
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
/** Почта шифртекстом ключа региона (ACCOUNT_KEY свой у региона, AAD — HMAC строки). */
const encIn = (region: string, h: string, email: string) => encryptField(regions[region]!.accountKey, email, emailAad(h));
const encEu = (h: string, email: string) => encIn("eu", h, email);

interface Seeded {
  id: string;
  token: string;
  soleAccount: string;
  soleHmac: string;
  sharedAccount: string;
  other: string;
  files: { bucket: string; path: string; body: Uint8Array }[];
  /** Х3 (#1532): HMAC токенов ссылок родных («Задайте вопрос», «Расскажите о…») — ключи token_index */
  linkHmacs: string[];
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
  const [h1, h2, h3] = [hex(), hex(), hex()];
  const [e1, e2, ss, st1, st2, o] = [randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  await pgEu.exec(`
    insert into kiosk_volunteers (id, name) values ('${vol}', 'Волонтёр');
    insert into families (id, name) values ('${other}', 'Другая семья');
    insert into accounts (id, email_hmac, email_enc) values ('${a1}', '${h1}', '${encEu(h1, "one@example.test")}'), ('${a2}', '${h2}', '${encEu(h2, "two@example.test")}');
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
    insert into family_invites (family_id, email_hmac, email_enc, code_hmac, invited_by, expires_at) values ('${F}', '${h3}', '${encEu(h3, "three@example.test")}', '${hex()}', '${a1}', now() + interval '1 day');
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
  // Х3 (#1532): ссылки родных — строки и индекс по токену, как при выдаче (kinLinkFor / issueVoiceLink)
  const [kl, vl] = [randomUUID(), randomUUID()];
  const kinH = hashToken(kinLinkTokenOf(kl, PEPPER), PEPPER);
  const voiceH = hashToken(voiceLinkTokenOf(vl, PEPPER), PEPPER);
  await pgEu.exec(`
    insert into kin_links (id, family_id, token_hash, scope) values ('${kl}', '${F}', '${hex()}', 'ask');
    insert into voice_links (id, family_id, token_hash) values ('${vl}', '${F}', '${voiceH}');
  `);
  await new SqlRegionIndex(eu).putTokens([kinH, voiceH], "eu");
  return { id: F, token, soleAccount: a1, soleHmac: h1, sharedAccount: a2, other, files, linkHmacs: [kinH, voiceH] };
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
    // Х3 (#1532): ссылки родных тоже ведут в новый регион (раньше — в старый, где строк уже нет)
    for (const h of s.linkHmacs) expect(await idx.token(h)).toBe("kz1");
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

  it("#1105: почта аккаунтов и приглашений в kz1 открывается ключом kz1 и не открывается ключом eu; без ключа приёмника — отказ preflight", async () => {
    const s = await seed();
    await moveToKz(s);
    const acc = await q1(pgKz, "select email_hmac, email_enc from accounts where id = $1", [s.soleAccount]);
    expect(decryptField(regions.kz1!.accountKey, acc!.email_enc as string, emailAad(acc!.email_hmac as string))).toBe("one@example.test");
    expect(decryptField(regions.eu!.accountKey, acc!.email_enc as string, emailAad(acc!.email_hmac as string))).toBeNull();
    const inv = await q1(pgKz, "select email_hmac, email_enc from family_invites where family_id = $1", [s.id]);
    expect(decryptField(regions.kz1!.accountKey, inv!.email_enc as string, emailAad(inv!.email_hmac as string))).toBe("three@example.test");
    expect(JSON.stringify(logs)).not.toContain("example.test");

    const s2 = await seed();
    noAccountKey = "kz1";
    await requestFamilyMove(deps(), s2.id, "kz1", SYSTEM, "test");
    await drive();
    noAccountKey = null;
    expect(await status(s2.id)).toMatchObject({ state: "failed", reason: "preflight:account_key", step: "done" });
    expect((await q1(pgEu, "select write_locked_at from families where id = $1", [s2.id]))!.write_locked_at).toBeNull();
  }, 60_000);

  it("#1114 п. 2: почта уже есть в kz1 — тот же человек: объединение без failed, роль в книге — после кода; уборка аккаунт kz1 не трогает", async () => {
    const s = await seed();
    const sole = (await q1(pgEu, "select email_hmac from accounts where id = $1", [s.soleAccount]))!.email_hmac as string;
    const there = randomUUID();
    await pgKz.query("insert into accounts (id, email_hmac, email_enc) values ($1, $2, $3)", [there, sole, encIn("kz1", sole, "one@example.test")]);
    // испортить копию один раз — уборка приёмника перед повтором не должна удалить аккаунт kz1, который был до переезда
    let spoiled = 0;
    hook = async (step) => {
      if (step === "verify_rows" && spoiled++ === 0) await pgKz.query("update stories set text_ru = 'подмена' where family_id = $1 and parent_story_id is null", [s.id]);
    };
    await moveToKz(s);
    hook = null;
    // книга ссылается на аккаунт kz1 (участник, личная ссылка, приглашение, заказ); копии аккаунта eu в kz1 нет
    expect(await q1(pgKz, "select id from accounts where id = $1", [s.soleAccount])).toBeNull();
    expect(await q1(pgKz, "select role, merge_pending_at from family_members where family_id = $1 and account_id = $2", [s.id, there])).toMatchObject({ role: "owner" });
    expect((await q1(pgKz, "select merge_pending_at from family_members where family_id = $1 and account_id = $2", [s.id, there]))!.merge_pending_at).not.toBeNull();
    expect(await q1(pgKz, "select account_id from orders where family_id = $1", [s.id])).toMatchObject({ account_id: there });
    expect(await q1(pgKz, "select account_id from family_tokens where family_id = $1 and kind = 'member'", [s.id])).toMatchObject({ account_id: there });
    expect(await q1(pgKz, "select invited_by from family_invites where family_id = $1", [s.id])).toMatchObject({ invited_by: there });
    // роль не действует, пока не подтверждён код; верный код (touchLogin) — книга в «Мои книги», роль владельца
    const { SqlAuthStore } = await import("@/lib/db/auth/sql");
    const auth = new SqlAuthStore(kz, { mergeGate: true });
    expect(await auth.role(s.id, there)).toBeNull();
    expect((await auth.myFamilies(there)).map((b) => b.family_id)).not.toContain(s.id);
    await auth.touchLogin(there, new Date(T).toISOString());
    expect(await auth.role(s.id, there)).toBe("owner");
    expect((await auth.myFamilies(there)).map((b) => b.family_id)).toContain(s.id);
    // вход по почте ведёт в kz1 (аккаунт eu был только у этой книги)
    expect(await new SqlRegionIndex(eu).account(s.soleHmac)).toBe("kz1");
    expect((await new SqlMoveStore(eu).latest(s.id))!.merged).toEqual({ [s.soleAccount]: there });

    // откат: книга возвращается в eu, аккаунт kz1 (был до переезда) остаётся, хотя книг у него в kz1 больше нет
    expect((await requestRollback(deps(), s.id, SYSTEM, "test")).ok).toBe(true);
    await drive();
    expect((await status(s.id)).state).toBe("rolled_back");
    expect(await familyRowCount(kz, s.id)).toBe(0);
    expect(await q1(pgKz, "select id from accounts where id = $1", [there])).not.toBeNull();
    // в eu книга со своим владельцем (аккаунт eu был только у этой книги и убран при уборке перед копией обратно — владелец
    // вернулся копией аккаунта kz1 с той же почтой); вход по почте — снова eu
    expect(await q1(pgEu, "select account_id from family_members where family_id = $1 and role = 'owner'", [s.id])).toMatchObject({ account_id: there });
    expect(await new SqlRegionIndex(eu).account(s.soleHmac)).toBe("eu");
    await pgKz.query("delete from accounts where id = $1", [there]);
  }, 90_000);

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

  it("отказы: флаг, регион planned, тот же регион, права, код причины", async () => {
    const s = await seed();
    const d = deps();
    expect(await requestFamilyMove({ ...d, routing: () => false }, s.id, "kz1", SYSTEM, "test")).toMatchObject({ ok: false, reason: "preflight:flag" });
    expect(await requestFamilyMove(d, s.id, "ru1", SYSTEM, "test")).toMatchObject({ ok: false, reason: "preflight:target_planned" });
    expect(await requestFamilyMove(d, s.id, "eu", SYSTEM, "test")).toMatchObject({ ok: false, reason: "preflight:same_region" });
    const link: Actor = { kind: "link", familyId: s.id };
    expect(await requestFamilyMove(d, s.id, "kz1", link, "test")).toMatchObject({ ok: false, reason: "preflight:actor" });
    expect(await requestFamilyMove(d, s.id, "kz1", SYSTEM, "Текст причины")).toMatchObject({ ok: false, reason: "preflight:request_code" });
  }, 60_000);

  it("#1117: старая копия по ссылке (кэш индекса ещё ведёт в eu) — 308 на хост kz1; без хоста — страница здесь", async () => {
    const s = await seed();
    await moveToKz(s);
    const stale = new MemoryRegionIndex();
    await stale.putFamily(s.id, "eu");
    await stale.putTokens([tokenHmac(s.token)!], "eu");
    setRegionIndexForTests(stale);
    process.env.REGION_HOSTS = "kz1=https://kz.example.test";
    await expect(outsideRegionScopeForTests(() => toFamilyRegion(s.token, `/f/${s.token}`))).rejects.toThrow(`PERMANENT https://kz.example.test/f/${s.token}`);
    delete process.env.REGION_HOSTS;
    await expect(outsideRegionScopeForTests(() => toFamilyRegion(s.token, `/f/${s.token}`))).resolves.toBeUndefined();
    setRegionIndexForTests(null);
  }, 60_000);

  it("#1114 п. 4: связанная книга в другом регионе не блокирует переезд — связь плательщика в глобальном индексе", async () => {
    const s = await seed();
    const third = randomUUID();
    await pgEu.query("insert into families (id, name) values ($1, 'Третья')", [third]);
    // s.other — плательщик: по его ссылке созданы эта книга и третья
    await pgEu.query("insert into family_payers (family_id, payer_family_id) values ($1, $2), ($3, $2)", [s.id, s.other, third]);
    await moveToKz(s);
    // в kz1 строки связи нет (плательщика там нет); в глобальном индексе — группа: эта книга в kz1, плательщик и третья в eu
    expect(Number((await q1(pgKz, "select count(*)::int n from family_payers where family_id = $1", [s.id]))!.n)).toBe(0);
    const idx = new SqlPayerIndex(eu);
    const group = await idx.group(s.id);
    expect(group).toEqual(expect.arrayContaining([{ familyId: s.other, region: "eu" }, { familyId: third, region: "eu" }]));
    expect(await idx.group(s.other)).toEqual(expect.arrayContaining([{ familyId: s.id, region: "kz1" }]));
    // ключ группы — HMAC, не id плательщика
    const raw = await pgEu.query<{ payer_hmac: string }>("select distinct payer_hmac from payer_index where family_id = any($1)", [[s.id, s.other, third]]);
    expect(raw.rows).toEqual([{ payer_hmac: payerHmac(PEPPER, s.other) }]);
    expect(raw.rows[0]!.payer_hmac).not.toContain(s.other);
    // через 14 дней старая копия уничтожена — связь третьей книги с плательщиком в eu осталась, индекс — тоже
    T += 15 * DAY;
    await drive(T + DAY);
    expect((await status(s.id)).state).toBe("destroyed");
    expect(await q1(pgEu, "select payer_family_id from family_payers where family_id = $1", [third])).toMatchObject({ payer_family_id: s.other });
    expect((await idx.group(third)).map((x) => x.familyId)).toContain(s.id);
  }, 90_000);

  it("#1114 п. 6: откат не удался — failed rollback:<код>, книга работает в kz1, тревога в бот обезличенно, статус «ручной разбор»", async () => {
    const s = await seed();
    await moveToKz(s);
    alerts.length = 0;
    const r = await requestRollback(deps(), s.id, SYSTEM, "test");
    expect(r.ok).toBe(true);
    hook = (step) => {
      if (step === "rows") throw new Error("сбой копии обратно");
    };
    await drive();
    hook = null;
    const st = await status(s.id);
    expect(st).toMatchObject({ state: "failed", review: true });
    expect(st.reason).toMatch(/^rollback:error:rows$/);
    expect(st.message).toContain("разберёт вручную");
    // книга — в kz1, запись открыта; указатель на kz1
    expect(await q1(pgKz, "select write_locked_at, data_region from families where id = $1", [s.id])).toMatchObject({ write_locked_at: null, data_region: "kz1" });
    expect((await new SqlRegionIndex(eu).family(s.id))!.region).toBe("kz1");
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toContain("ручной разбор");
    expect(alerts[0]).not.toContain(s.id);
    // тревоги бота: числа (неудачный откат за неделю)
    const { moveAlertStats } = await import("./alerts");
    const rows = await new SqlMoveStore(eu).forAlerts(Date.now(), DAY); // updated_at — часы базы, finished_at — часы машины (T)
    expect(moveAlertStats(rows, T).rollbackFailed).toBeGreaterThanOrEqual(1);
  }, 90_000);
});

/** Испортить обёртку ключа семьи в регионе: открывается без ошибки, но внутри чужой DEK (так ответил бы сбойный KMS). Вернуть — как было. */
async function spoilKey(r: Region, F: string): Promise<() => Promise<void>> {
  const row = (await r.ks.current(F))!;
  const wrong = await r.kms.wrap(new Uint8Array(randomBytes(32)), dekAad(F, row.keyVersion));
  expect(await r.ks.rewrap({ ...row, wrappedDek: wrong, kekId: r.kms.kekId }, row.kekId)).toBe(true);
  r.keys.clear();
  return async () => {
    expect(await r.ks.rewrap(row, r.kms.kekId)).toBe(true);
    r.keys.clear();
  };
}

/** Старая копия в eu цела: ключ открывается, строки и все файлы на месте. */
async function euIntact(s: Seeded): Promise<void> {
  expect(await regions.eu!.ks.current(s.id)).not.toBeNull();
  expect(await familyRowCount(eu, s.id)).toBeGreaterThan(10);
  for (const f of s.files) expect((await getBytes(regions.eu!.store, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);
}

describe("#1715: без второго согласия книга в Казахстан не едет", () => {
  /** Порты с настоящим чтением согласий; prod — настоящий сайт, где черновик текста не считается. */
  const real = (prod = false): StartDeps => ({ ...deps(), crossBorder: (db, ids) => crossBorderStates(db, ids, prod) });
  const say = (id: string, action: "given" | "withdrawn", at: string, version = "3.0-draft") =>
    pgEu.query("insert into family_consents (family_id, policy_version, consent_version, method, kind, action, created_at) values ($1, 'p', $2, 'screen', 'cross_border', $3, $4)", [id, version, action, at]);
  const ask = (id: string, prod = false) => requestFamilyMove(real(prod), id, "kz1", SYSTEM, "test");
  const NO = { ok: false, reason: "preflight:consent" };

  it("нет согласия, отозвано, черновик на настоящем сайте — отказ и в запросе, и в плане; дано — едет", async () => {
    const [s, other] = [await seed(), await seed()];
    await say(other.id, "given", "2026-06-01"); // согласие чужой книги не в счёт
    expect(await ask(s.id)).toMatchObject(NO);
    expect((await planFamilyMove(real(), s.id, "kz1")).verdict).toBe("preflight:consent");
    await pgEu.query("insert into family_consents (family_id, policy_version, consent_version, method) values ($1, 'p', '3.0', 'start')", [s.id]); // первая галочка второй не заменяет
    expect(await ask(s.id)).toMatchObject(NO);
    await say(s.id, "given", "2026-06-01");
    expect((await planFamilyMove(real(), s.id, "kz1")).verdict).toBe("ok");
    expect(await ask(s.id, true)).toMatchObject(NO);
    await say(s.id, "withdrawn", "2026-06-02");
    expect(await ask(s.id)).toMatchObject(NO);
    expect(await new SqlMoveStore(eu).latest(s.id)).toBeNull();
    await say(s.id, "given", "2026-06-03");
    expect(await ask(s.id)).toMatchObject({ ok: true, created: true });
    expect(await new SqlMoveStore(eu).latest(s.id)).toMatchObject({ state: "planned" });
    await drive();
  }, 60_000);

  it("отозвали, пока переезд ждал очереди, — не начинается; откат и книга в ЕС согласия не требуют", async () => {
    const s = await seed();
    let given: "given" | "withdrawn" = "given";
    consent = () => given;
    await requestFamilyMove(deps(), s.id, "kz1", SYSTEM, "test");
    given = "withdrawn";
    await drive();
    expect(await status(s.id)).toMatchObject({ state: "failed" });
    expect(await new SqlMoveStore(eu).latest(s.id)).toMatchObject({ reason: "preflight:consent" });
    expect(await new SqlRegionIndex(eu).family(s.id)).toMatchObject({ region: "eu" });
    given = "given";
    await moveToKz(s);
    given = "withdrawn"; // семья передумала уже в Казахстане: вернуть книгу всё равно можно
    expect((await requestRollback(deps(), s.id, SYSTEM, "test")).ok).toBe(true);
    await drive();
    expect(await new SqlRegionIndex(eu).family(s.id)).toMatchObject({ region: "eu" });
    consent = () => "given";
  }, 90_000);
});

describe("#1717: кому пора переезжать", () => {
  const list = async () => moveCandidates(eu, { country: "KZ", from: "eu", limit: 500 });
  const mine = async (id: string) => (await list()).rows.find((r) => r.id === id) ?? null;

  it("семья Казахстана в eu — в списке: письмо, прошлый сбой; чужая страна, демо, удаление и переехавшие — нет", async () => {
    const [s, demo, gone, other] = [await seed(), await seed(), await seed(), await seed()];
    await pgEu.exec(`
      update families set is_demo = true where id = '${demo.id}';
      update families set deletion_scheduled_at = now() where id = '${gone.id}';
      update families set region = 'KR' where id = '${other.id}';
      insert into access_log (at, actor_kind, actor_id, family_id, action) values ('2026-06-02T10:00:00Z', 'superadmin', 'st', '${s.id}', 'move_notice');
      insert into family_moves (family_id, from_region, to_region, actor_kind, request_code, state, reason, created_at) values ('${s.id}', 'eu', 'kz1', 'system', 'test', 'failed', 'busy', '2026-06-03');
    `);
    expect(await mine(s.id)).toMatchObject({ noticeAt: "2026-06-02T10:00:00.000Z", state: "failed", reason: "busy" });
    for (const x of [demo, gone, other]) expect(await mine(x.id)).toBeNull();
    expect((await list()).total).toBe((await list()).rows.length);

    const started = await movesStartedSince(eu, "kz1", new Date(0));
    await moveToKz(s);
    expect(await mine(s.id)).toBeNull();
    expect(await movesStartedSince(eu, "kz1", new Date(0))).toBe(started + 1);
  });
});

describe("#1716: QR из книги, напечатанной до переезда", () => {
  const KZ = "https://kz.example.test";
  type Search = { s?: string; r?: string };
  /** Чем кончилось открытие страницы: адрес перехода, «404» или «здесь». */
  const open = async (page: Promise<{ default: unknown }>, params: object, search: Search): Promise<string> => {
    const Page = (await page).default as (p: { params: Promise<object>; searchParams: Promise<Search> }) => Promise<unknown>;
    return outsideRegionScopeForTests(() => Page({ params: Promise.resolve(params), searchParams: Promise.resolve(search) })).then(
      () => "здесь",
      (e: Error) => (e.message.startsWith("REDIRECT ") ? e.message.slice(9) : e.message === "NOT_FOUND" ? "404" : Promise.reject(e)),
    );
  };
  const story = (id: string, q: Search) => open(import("@/app/listen/[storyId]/page"), { storyId: id }, q);
  const chapter = (id: string, q: Search) => open(import("@/app/listen/chapter/[storytellerId]/[block]/page"), { storytellerId: id, block: "roots" }, q);
  const audiobook = (id: string, q: Search) => open(import("@/app/listen/audiobook/[familyId]/page"), { familyId: id }, q);
  const voice = (F: string, id: string, q: Search) => open(import("@/app/listen/voice/[familyId]/[id]/page"), { familyId: F, id }, q);
  const sigOf = (path: string) => new URL(path, "https://x.test").searchParams.get("s")!;

  it("старая копия уничтожена — рассказ, глава, аудиокнига и голос родного открываются на хосте kz1", async () => {
    const qr = await import("@/lib/book/qr");
    const { voiceListenPath } = await import("@/lib/voices/server");
    // напечатано давно: подпись ключом базы, LISTEN_SECRET появился позже
    const s = await seed();
    const st = (await q1(pgEu, "select id, storyteller_id from stories where family_id = $1 and parent_story_id is null", [s.id])) as { id: string; storyteller_id: string };
    const old = { story: qr.signListen(st.id), chapter: sigOf(qr.chapterListenPath(st.storyteller_id, "roots")) };
    process.env.LISTEN_SECRET = "listen-secret-0123456789abcdef-0123456789";
    process.env.REGION_HOSTS = `kz1=${KZ}`;

    await moveToKz(s);
    // старая копия ещё цела: слушаем живую книгу, а не вчерашнюю копию
    expect(await story(st.id, { s: old.story })).toBe(`${KZ}${qr.listenPath(st.id)}&r=eu`);

    T += 14 * DAY + 60_000;
    await drive(T + DAY);
    expect((await status(s.id)).state).toBe("destroyed");
    expect(await story(st.id, { s: old.story })).toBe(`${KZ}${qr.listenPath(st.id)}&r=eu`);
    expect(await chapter(st.storyteller_id, { s: old.chapter })).toBe(`${KZ}${qr.chapterListenPath(st.storyteller_id, "roots")}&r=eu`);
    expect(await audiobook(s.id, { s: sigOf(qr.audiobookListenPath(s.id)) })).toBe(`${KZ}${qr.audiobookListenPath(s.id)}&r=eu`);
    const v = randomUUID();
    expect(await voice(s.id, v, { s: sigOf(voiceListenPath(s.id, v)) })).toBe(`${KZ}${voiceListenPath(s.id, v)}&r=eu`);

    // новую подпись хост kz1 принимает своим LISTEN_SECRET, прежнюю — нет: ключа базы Supabase там нет
    expect(qr.verifyListen(st.id, sigOf(qr.listenPath(st.id)), process.env.LISTEN_SECRET)).toBe(true);
    expect(qr.verifyListen(st.id, old.story, process.env.LISTEN_SECRET)).toBe(false);

    // круга нет: рассказа нет нигде или хост уже спрашивали — обычная 404; чужая подпись никуда не ведёт
    const gone = randomUUID();
    expect(await story(gone, { s: qr.signListen(gone) })).toBe(`${KZ}${qr.listenPath(gone)}&r=eu`);
    expect(await story(gone, { s: qr.signListen(gone), r: "eu,kz1" })).toBe("404");
    expect(await story(st.id, { s: qr.signListen(gone) })).toBe("404");
    delete process.env.REGION_HOSTS;
    expect(await story(gone, { s: qr.signListen(gone) })).toBe("404"); // регионов нет — как раньше
  }, 60_000);

  it("на хосте kz1: рассказ книги, вернувшейся в eu, уходит на основной сайт (GLOBAL_ORIGIN), но не по кругу", async () => {
    const qr = await import("@/lib/book/qr");
    const { listenRegionUrl } = await import("../listen");
    process.env.DATA_REGION = "kz1";
    process.env.GLOBAL_ORIGIN = "https://site.example.test";
    const id = randomUUID();
    const url = (tried?: string) => listenRegionUrl({ path: qr.listenPath(id), familyId: null, tried });
    expect(await url()).toBe(`https://site.example.test${qr.listenPath(id)}&r=kz1`);
    expect(await url("eu")).toBeNull();
  });
});

describe("#1748: прежний ключ не уничтожается, пока ключ в новом регионе не открылся", () => {
  it("срок старой копии вышел, а ключ в kz1 не тот — старая копия цела, тревога, повтор через сутки; ключ исправили — уничтожена", async () => {
    const s = await seed();
    await moveToKz(s);
    const fix = await spoilKey(regions.kz1!, s.id);
    alerts.length = 0;
    T += 14 * DAY + 60_000;
    await drive(T + 60_000);
    await euIntact(s);
    expect(await status(s.id)).toMatchObject({ state: "old_readonly", step: "wait_purge" });
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toContain("ключ");
    expect(alerts[0]).not.toContain(s.id);
    // на следующий день то же самое: копия по-прежнему цела
    await drive(T + DAY + 60_000);
    await euIntact(s);
    expect(alerts.length).toBeGreaterThanOrEqual(2);
    await fix();
    await drive(T + 2 * DAY);
    expect((await status(s.id)).state).toBe("destroyed");
    expect(await regions.eu!.ks.current(s.id)).toBeNull();
    for (const f of s.files) expect((await getBytes(regions.kz1!.store, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);
  }, 90_000);

  it("ключа в kz1 нет вовсе, а книга там живая — старая копия цела, ключ передан заново (#1879), через сутки копия уничтожена", async () => {
    const s = await seed();
    await moveToKz(s);
    await regions.kz1!.keys.destroy(s.id);
    alerts.length = 0;
    T += 14 * DAY + 60_000;
    await drive(T + 60_000);
    await euIntact(s);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toContain("заново");
    for (const f of s.files) expect((await getBytes(regions.kz1!.store, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);
    await drive(T + DAY + 60_000);
    expect((await status(s.id)).state).toBe("destroyed");
    for (const f of s.files) expect((await getBytes(regions.kz1!.store, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);
  }, 90_000);

  it("ключ в kz1 сменили по плану (новая версия, старая удалена) — это не поломка: старая копия уничтожается в срок", async () => {
    const s = await seed();
    await moveToKz(s);
    await regions.kz1!.keys.rotate(s.id);
    await regions.kz1!.keys.dropBelow(s.id, 2);
    T += 14 * DAY + 60_000;
    await drive(T + 60_000);
    expect((await status(s.id)).state).toBe("destroyed");
    expect(await regions.eu!.ks.current(s.id)).toBeNull();
  }, 60_000);

  it("семья удалила книгу в kz1 — прежняя копия в eu всё равно уничтожается в срок", async () => {
    const s = await seed();
    await moveToKz(s);
    await regions.kz1!.keys.destroy(s.id);
    await deleteFamilyRows(kz, s.id);
    T += 14 * DAY + 60_000;
    await drive(T + 60_000);
    expect((await status(s.id)).state).toBe("destroyed");
    expect(await regions.eu!.ks.current(s.id)).toBeNull();
    expect(await familyRowCount(eu, s.id)).toBe(0);
  }, 60_000);

  it("откат, когда ключ в kz1 не открывается: отказ с понятным текстом, единственная читаемая копия в eu цела", async () => {
    const s = await seed();
    await moveToKz(s);
    await spoilKey(regions.kz1!, s.id);
    const r = await requestRollback(deps(), s.id, SYSTEM, "test");
    await drive();
    await euIntact(s);
    expect(r).toMatchObject({ ok: false, reason: "rollback:key" });
    expect(!r.ok && r.message).toContain("прежняя копия цела");
  }, 60_000);

  it("ключ в kz1 испортился уже во время отката — уборка не трогает eu; исправили — откат убирает за собой", async () => {
    const s = await seed();
    await moveToKz(s);
    expect((await requestRollback(deps(), s.id, SYSTEM, "test")).ok).toBe(true);
    let fix: (() => Promise<void>) | null = null;
    hook = async (step) => {
      if (step === "clean_target" && !fix) fix = await spoilKey(regions.kz1!, s.id);
    };
    await drive(T + 3 * 3600_000);
    hook = null;
    await euIntact(s);
    expect((await status(s.id)).state).toBe("failed");
    // книга в kz1 открыта: текст читается и пишется, пока команда чинит ключ
    expect((await q1(pgKz, "select write_locked_at from families where id = $1", [s.id]))!.write_locked_at).toBeNull();
    await fix!();
    await drive();
    expect((await status(s.id)).step).toBe("done");
    expect(await regions.eu!.ks.current(s.id)).toBeNull();
    for (const f of s.files) expect((await getBytes(regions.kz1!.store, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);
  }, 60_000);
});

describe("#1127: переезд без KEK приёмника у воркера", () => {
  const pair = () => generateKeyPairSync("rsa", { modulusLength: 3072 });
  const SECRET = "regions-secret-0123456789abcdef-0123456789abcdef";
  let asked: { status: number; body: string }[] = [];
  let checks: string[] = [];
  let peerDown = false;

  /**
   * Воркер eu: своя закрытая часть и открытый ключ kz1. KEK kz1 и закрытый ключ kz1 — только в «выкладке kz1» (kzKeys), до неё —
   * подписанный запрос, как у ручки /api/regions/peer.
   */
  function setup() {
    const euPair = pair();
    const kzPair = pair();
    const kz1 = regions.kz1!;
    const kzKms = new UnsealingKms(kz1.kms, new EnvUnsealer(kzPair.privateKey));
    const kzKeys = new FamilyKeys(kz1.ks, kzKms);
    const kzStore = new EncryptedObjectStore(kz1.raw, { keys: kzKeys, mediaSecret: MEDIA, active: true, region: "kz1" });
    const client = new PeerClient(SECRET, async (_url, init) => {
      if (peerDown) throw new Error("сеть");
      const sig = checkPeerSignature({ secret: SECRET, body: init.body, ts: init.headers[INDEX_TIMESTAMP_HEADER]!, signature: init.headers[INDEX_SIGNATURE_HEADER]!, now: Date.now() });
      expect(sig.ok).toBe(true);
      const op = parsePeerOp(JSON.parse(init.body));
      if (op?.op === "family_key_check") {
        const a = await familyKeyCheckAnswer({ store: kz1.ks, kms: kzKms }, op);
        checks.push(`${op.family}:${a.state}`);
        return { ok: true, status: 200, json: async () => a };
      }
      if (op?.op !== "family_key" || op.to !== "eu") throw new Error("не тот запрос");
      const a = await familyKeyAnswer(kz, kzKeys, euPair.publicKey, op);
      const status = "sealed" in a ? 200 : 409;
      asked.push({ status, body: JSON.stringify(a) });
      return { ok: status === 200, status, json: async () => a };
    });
    const ask = async (aad: string) => {
      const [, family, v] = aad.split(":");
      return client.familyKey("https://kz.example.test", { family: family!, version: Number(v), to: "eu" });
    };
    sealedKz = () => {
      const kms = new SealingKms(kzPair.publicKey, new EnvUnsealer(euPair.privateKey), ask);
      const keys = new FamilyKeys(kz1.ks, kms);
      return { store: new EncryptedObjectStore(kz1.raw, { keys, mediaSecret: MEDIA, active: true, region: "kz1" }), keys: { store: kz1.ks, kms, keys, check: (family, version, proof) => client.familyKeyCheck("https://kz.example.test", { family, version, proof }) } };
    };
    return { kzKeys, kzStore, client, kz1 };
  }

  beforeEach(() => {
    asked = [];
    checks = [];
    peerDown = false;
  });
  afterEach(() => {
    sealedKz = null;
  });

  it("туда и обратно: файлы читаются в обоих регионах, ключ в kz1 перевыпущен под KEK kz1, ни ключей, ни обёрток в журнале", async () => {
    const { kzStore, kz1 } = setup();
    const s = await seed();
    let sealedFirst = false;
    hook = async (step) => {
      if (step === "rows") sealedFirst ||= (await kz1.ks.current(s.id)) !== null;
    };
    await moveToKz(s);
    hook = null;
    expect(sealedFirst).toBe(true);
    // приёмник открыл запечатанный ключ своим закрытым и перевыпустил под свой KEK
    expect((await kz1.ks.current(s.id))!.kekId).toBe("kz1-1");
    for (const f of s.files) expect((await getBytes(kzStore, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);

    // книга открыта на запись в kz1 — её ключ больше никому не отдаётся
    const before = asked.length;
    await expect(sealedKz!().keys!.kms.unwrap(new Uint8Array(0), "x", `family-dek:${s.id}:1`)).rejects.toThrow("peer: регион ответил 409");
    expect(asked.length).toBe(before + 1);

    // новая запись уже в kz1, затем откат: ключ kz1 открывает сам kz1 и отдаёт запечатанным открытым ключом eu
    const added = new Uint8Array(randomBytes(70_000));
    await kzStore.put("audio", `${s.id}/a2.webm`, added, { contentType: "audio/webm" });
    expect((await requestRollback(deps(), s.id, SYSTEM, "test")).ok).toBe(true);
    await drive();
    expect(await new SqlRegionIndex(eu).family(s.id)).toMatchObject({ region: "eu" });
    for (const f of [...s.files, { bucket: "audio", path: `${s.id}/a2.webm`, body: added }]) expect((await getBytes(regions.eu!.store, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);
    expect((await regions.eu!.ks.current(s.id))!.kekId).toBe("eu-1");

    const sealedParts = asked.filter((a) => a.status === 200).map((a) => (JSON.parse(a.body) as { sealed: string }).sealed);
    expect(sealedParts.length).toBeGreaterThan(0);
    const journal = JSON.stringify(await new SqlMoveStore(eu).events((await new SqlMoveStore(eu).latest(s.id))!.id)) + JSON.stringify(logs);
    for (const p of sealedParts) expect(journal).not.toContain(p.slice(0, 24));
    expect(journal).not.toMatch(/seal\.|PRIVATE|kek/i);
  }, 60_000);

  it("регион не отвечает — переезд ждёт и доделывается повтором; ключ всё это время запечатан", async () => {
    const { kz1 } = setup();
    const s = await seed();
    let seen: string | null = null;
    hook = async (step) => {
      if (step === "keys") {
        const row = await kz1.ks.current(s.id);
        if (row) {
          seen = row.kekId; // прошлая попытка записала запечатанный ключ и не дождалась ответа
          peerDown = false;
        } else peerDown = true;
      }
    };
    await requestFamilyMove(deps(), s.id, "kz1", SYSTEM, "test");
    await drive();
    hook = null;
    expect(seen && isSealedId(seen)).toBe(true);
    expect((await status(s.id)).state).toBe("old_readonly");
    expect((await kz1.ks.current(s.id))!.kekId).toBe("kz1-1");
  }, 60_000);

  it("#1879: ключ в kz1 пропал — передаётся заново запечатанным, проверяет его сам kz1", async () => {
    const { kz1, kzStore } = setup();
    const s = await seed();
    await moveToKz(s);
    await kz1.keys.destroy(s.id);
    T += 14 * DAY + 60_000;
    await drive(T + 60_000);
    await euIntact(s);
    expect(await kz1.ks.current(s.id)).not.toBeNull();
    expect(checks).toContain(`${s.id}:same`);
    await drive(T + DAY + 60_000);
    expect((await status(s.id)).state).toBe("destroyed");
    for (const f of s.files) expect((await getBytes(kzStore, f.bucket, f.path))!.bytes, f.path).toEqual(f.body);
  }, 60_000);

  it("#1748: перед уничтожением старой копии ключ проверяет сам kz1; не отвечает или ключ не тот — старая копия цела", async () => {
    const { kz1 } = setup();
    const s = await seed();
    await moveToKz(s);
    // регион молчит: ключ eu не тронут, откат тоже не начинается
    peerDown = true;
    expect(await requestRollback(deps(), s.id, SYSTEM, "test")).toMatchObject({ ok: false, reason: "rollback:no_answer" });
    T += 14 * DAY + 60_000;
    await drive(T + 3 * 3600_000);
    await euIntact(s);
    // ответил, но ключ у него не открывается
    peerDown = false;
    const fix = await spoilKey(kz1, s.id);
    await drive(T + 12 * 3600_000);
    await euIntact(s);
    expect(checks).toContain(`${s.id}:differs`);
    await fix();
    await drive(T + 2 * DAY);
    expect(checks).toContain(`${s.id}:same`);
    expect((await status(s.id)).state).toBe("destroyed");
    expect(await regions.eu!.ks.current(s.id)).toBeNull();
    // сам ключ живой семьи kz1 при этом не отдавал
    expect(asked.filter((a) => a.status === 409)).toHaveLength(0);
  }, 60_000);
});
