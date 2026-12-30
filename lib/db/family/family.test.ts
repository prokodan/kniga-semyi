// А3б: область family — контрактные тесты «память = Kysely (PGlite)» для FamilyStore и ссылок семей (TokenRows),
// журнал доступа, кэш ИИ и очередь пересборки; транзакция создания семьи (откат на середине); выбор адаптера.
// Все миграции прогоняются в PGlite, значения читаются теми же парсерами, что в pg (docs/REPOSITORY.md §3).
import { randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryFamilyStore } from "@/lib/db/access";
import { sqlChapterRefreshEmpty, sqlDropExpiredCache, sqlListExpiredCache, sqlReadCacheRow, sqlUpsertCacheRow } from "@/lib/db/cache/sql";
import { type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { hashToken, newToken } from "@/lib/db/token-core";
import { MemoryTokenRows, TokenService, TokenTableMissing, type TokenRows } from "@/lib/db/token-service";
import { SqlFamilyStore, sqlAccessRowsSince, sqlAppendAccessLog, sqlFamilyDemoFlag, sqlFamilyRef, sqlRecentRead } from "./sql";
import { repeatOf } from "./repeat";
import { SqlTokenRows } from "./tokens-sql";
import type { FamilyStore, NewFamily } from "./types";

vi.mock("server-only", () => ({}));

const PEPPER = "test-pepper-0123456789abcdef-0123456789";
let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const saved = { pepper: process.env.TOKEN_PEPPER, cron: process.env.CRON_SECRET };
afterEach(() => {
  if (saved.pepper === undefined) delete process.env.TOKEN_PEPPER;
  else process.env.TOKEN_PEPPER = saved.pepper;
  if (saved.cron === undefined) delete process.env.CRON_SECRET;
  else process.env.CRON_SECRET = saved.cron;
});

const input = (over: Partial<NewFamily> = {}): NewFamily => ({
  name: "Семья Т.",
  gift_date: "2027-01-15",
  contact: "t@example.com",
  storyteller: { name: "Рассказчик", name_ko: "화자", birth_year: 1950, birth_place: "Алматы" },
  photo: null,
  ...over,
});

// ---------------------------------------------------------------- FamilyStore

type Made = { store: FamilyStore; setStatus: (storyId: string, status: string) => Promise<void> };

function familyContract(name: string, make: () => Promise<Made>) {
  describe(`FamilyStore: ${name}`, () => {
    let m: Made;
    beforeEach(async () => {
      delete process.env.TOKEN_PEPPER; // без перца: токен в families.access_token, как до А1б
      m = await make();
    });

    it("создание: семья + рассказчик, токен — 64 hex, поиск по токену и по id", async () => {
      const { store } = m;
      const { family, storyteller } = await store.createFamily(input());
      expect(family).toMatchObject({ name: "Семья Т.", gift_date: "2027-01-15", contact: "t@example.com", source: "family", is_demo: false, archive_consent: false });
      expect(family.access_token).toMatch(/^[0-9a-f]{64}$/);
      expect(storyteller).toMatchObject({ family_id: family.id, name: "Рассказчик", name_ko: "화자", birth_year: 1950, birth_place: "Алматы", consent_at: null, consent_audio_url: null });

      const byToken = await store.getFamilyByToken(family.access_token);
      expect(byToken?.family.id).toBe(family.id);
      expect(byToken?.family.access_token).toBe(family.access_token); // токен из ссылки, не колонка
      expect(byToken?.storyteller?.id).toBe(storyteller.id);
      expect(byToken?.stories).toEqual([]);

      const byId = await store.getFamilyById(family.id);
      expect(byId?.family.id).toBe(family.id);
      expect(byId?.storytellers.map((s) => s.id)).toEqual([storyteller.id]);
    });

    it("#2076: ключ повтора — id и ссылка из него; с тем же ключом вторая книга не создаётся", async () => {
      const { store } = m;
      const key = randomUUID();
      const repeat = repeatOf(key)!;
      const { family } = await store.createFamily(input({ repeat }));
      expect([family.id, family.access_token]).toEqual([repeat.id, repeat.token]);
      expect(repeatOf(key.toUpperCase())).toEqual(repeat);
      await expect(store.createFamily(input({ repeat: repeatOf(key) }))).rejects.toThrow(/families_pkey/);
      const view = await store.getFamilyByToken(repeat.token);
      expect(view?.family.id).toBe(repeat.id);
      expect(view?.storytellers).toHaveLength(1);
      expect(repeatOf(randomUUID())!.token).not.toBe(repeat.token);
      expect([null, "", "key-12345678", "0".repeat(36)].map(repeatOf)).toEqual([null, null, null, null]);
    });

    it("чужая ссылка, неверная форма, неизвестный и «не uuid» id — null", async () => {
      const { store } = m;
      expect(await store.getFamilyByToken("не-токен")).toBeNull();
      expect(await store.getFamilyByToken(newToken())).toBeNull();
      expect(await store.getFamilyById(randomUUID())).toBeNull();
      expect(await store.getFamilyById("не-uuid")).toBeNull();
    });

    it("языки, культурные пакеты, приглашение команды и страна — как переданы", async () => {
      const { store } = m;
      const { family, storyteller } = await store.createFamily(
        input({
          langs: { culture_packs: ["general", "koryo"], spoken_langs: ["ru", "koryo"], book_langs: ["ru", "kk"] },
          labs: ["lang_kk"],
          region: "KZ",
          storyteller: { name: "Он", name_ko: null, birth_year: null, birth_place: null, gender: "m" },
        }),
      );
      expect(family.book_langs).toEqual(["ru", "kk"]);
      expect(family.culture_packs).toEqual(["general", "koryo"]);
      expect(family.labs).toEqual(["lang_kk"]);
      expect(family.region).toBe("KZ");
      expect(storyteller.spoken_langs).toEqual(["ru", "koryo"]);
      expect(storyteller.gender).toBe("m");
    });

    it("А5: традиции не выбраны — записаны общие, а не корейские; без анкеты — те, что назвал вызывающий", async () => {
      const { store } = m;
      const none = (await store.createFamily(input())).family;
      expect(none.culture_packs).toEqual(["general"]);
      expect((await store.getFamilyById(none.id))?.family.culture_packs).toEqual(["general"]);
      expect((await store.createFamily(input({ packs: ["koryo"] }))).family.culture_packs).toEqual(["general", "koryo"]);
      expect((await store.createFamily(input({ packs: ["tr", "нет такого"] }))).family.culture_packs).toEqual(["general", "tr"]);
      // выбор на /start главнее
      const langs = { culture_packs: ["general", "kz"], spoken_langs: ["ru" as const], book_langs: ["ru" as const] };
      expect((await store.createFamily(input({ langs, packs: ["koryo"] }))).family.culture_packs).toEqual(["general", "kz"]);
    });

    it("согласие рассказчика: путь и время записываются", async () => {
      const { store } = m;
      const { storyteller } = await store.createFamily(input());
      const st = await store.saveConsent(storyteller.id, "f/s/consent-1.webm");
      expect(st.consent_audio_url).toBe("f/s/consent-1.webm");
      expect(Date.parse(st.consent_at!)).toBeGreaterThan(Date.now() - 60_000);
      await expect(store.saveConsent(randomUUID(), "x")).rejects.toThrow();
    });

    it("история: статус uploaded, длительность — число; в сводке по порядку, skipped не попадает", async () => {
      const { store, setStatus } = m;
      const { family, storyteller } = await store.createFamily(input());
      const base = { storyteller_id: storyteller.id, question_id: "childhood-01", block: "childhood" as const, duration_sec: 61.5, session_id: null, parent_story_id: null };
      const a = await store.createStory(family.id, { ...base, audio_path: "a.m4a" });
      const b = await store.createStory(family.id, { ...base, audio_path: "b.m4a" });
      expect(a).toMatchObject({ family_id: family.id, status: "uploaded", audio_url: "a.m4a", block: "childhood" });
      expect(typeof a.duration_sec).toBe("number");
      expect(a.duration_sec).toBe(61.5);
      // #816: повтор отправки той же записи узнаётся по пути; чужая книга, чужой рассказчик и failed — нет
      expect(await store.storyByAudio(family.id, storyteller.id, "a.m4a")).toEqual({ id: a.id, status: "uploaded" });
      expect(await store.storyByAudio(family.id, storyteller.id, "нет.m4a")).toBeNull();
      expect(await store.storyByAudio(crypto.randomUUID(), storyteller.id, "a.m4a")).toBeNull();
      const c = await store.createStory(family.id, { ...base, audio_path: "c.m4a" });
      await setStatus(c.id, "failed");
      expect(await store.storyByAudio(family.id, storyteller.id, "c.m4a")).toBeNull();
      await setStatus(c.id, "skipped");
      await setStatus(b.id, "skipped");
      const view = await store.getFamilyById(family.id);
      expect(view?.stories.map((s) => s.id)).toEqual([a.id]);
      expect(view?.stories[0]).toMatchObject({ storyteller_id: storyteller.id, question_id: "childhood-01", block: "childhood", status: "uploaded", parent_story_id: null });
    });
  });
}

familyContract("память", async () => {
  const store = new MemoryFamilyStore();
  return {
    store,
    setStatus: async (id, status) => {
      store.stories.get(id)!.status = status as never;
    },
  };
});
familyContract("Kysely (PGlite)", async () => {
  await db.deleteFrom("families").execute();
  return { store: new SqlFamilyStore(db), setStatus: async (id, status) => void (await db.updateTable("stories").set({ status: status as never }).where("id", "=", id).execute()) };
});

describe("SqlFamilyStore: особенности пути SQL", () => {
  beforeEach(async () => {
    await db.deleteFrom("families").execute();
  });

  it("по id открытый токен наружу не отдаётся", async () => {
    const store = new SqlFamilyStore(db);
    const { family } = await store.createFamily(input());
    expect((await store.getFamilyById(family.id))?.family.access_token).toBe("");
  });

  it("транзакция: сбой при создании рассказчика откатывает и семью", async () => {
    const before = await db.selectFrom("families").select((eb) => eb.fn.countAll<number>().as("n")).executeTakeFirstOrThrow();
    const bad = input({ storyteller: { name: "X", name_ko: null, birth_year: null, birth_place: null, gender: "x" as never } }); // check (gender in ('f','m'))
    await expect(new SqlFamilyStore(db).createFamily(bad)).rejects.toThrow(/^создание рассказчика: /);
    const after = await db.selectFrom("families").select((eb) => eb.fn.countAll<number>().as("n")).executeTakeFirstOrThrow();
    expect(after.n).toBe(before.n);
  });

  it("режим хэша (TOKEN_PEPPER): в families токена нет, хэш — в family_tokens; ссылка находит семью, перевыпуск закрывает старую", async () => {
    process.env.TOKEN_PEPPER = PEPPER;
    const store = new SqlFamilyStore(db);
    const { family } = await store.createFamily(input());
    const token = family.access_token;
    const row = await db.selectFrom("families").select("access_token").where("id", "=", family.id).executeTakeFirstOrThrow();
    expect(row.access_token).toBeNull();
    const t = await db.selectFrom("family_tokens").select(["token_hash", "kind", "revoked_at"]).where("family_id", "=", family.id).execute();
    expect(t).toEqual([{ token_hash: hashToken(token, PEPPER), kind: "family", revoked_at: null }]);
    expect((await store.getFamilyByToken(token))?.family.id).toBe(family.id);

    const svc = new TokenService(new SqlTokenRows(db), { pepper: PEPPER, cronSecret: null });
    const re = await svc.reissue(family.id);
    expect(re.revoked).toBe(1);
    expect(await store.getFamilyByToken(token)).toBeNull();
    expect(await svc.isRevoked(token)).toBe(true);
    expect((await store.getFamilyByToken(re.token))?.family.id).toBe(family.id);
  });

  it("таблицы family_tokens ещё нет (до migrate): семья создаётся по-старому, токен — в families.access_token", async () => {
    process.env.TOKEN_PEPPER = PEPPER;
    await pg.exec("alter table family_tokens rename to family_tokens_x");
    try {
      const store = new SqlFamilyStore(db);
      const { family } = await store.createFamily(input());
      const row = await db.selectFrom("families").select("access_token").where("id", "=", family.id).executeTakeFirstOrThrow();
      expect(row.access_token).toBe(family.access_token);
      expect((await store.getFamilyByToken(family.access_token))?.family.id).toBe(family.id);
      await expect(new SqlTokenRows(db).byHash(hashToken(newToken(), PEPPER))).rejects.toBeInstanceOf(TokenTableMissing);
    } finally {
      await pg.exec("alter table family_tokens_x rename to family_tokens");
    }
  });

  it("id и labs семьи, флаг демо; журнал доступа пишется, неверная строка — ошибка без данных", async () => {
    const { family } = await new SqlFamilyStore(db).createFamily(input({ labs: ["a", "b"] }));
    expect(await sqlFamilyRef(db, family.id)).toEqual({ id: family.id, labs: ["a", "b"] });
    expect(await sqlFamilyRef(db, randomUUID())).toBeNull();
    expect(await sqlFamilyDemoFlag(db, family.id)).toEqual({ isDemo: false });
    expect(await sqlFamilyDemoFlag(db, randomUUID())).toBeNull();
    await db.updateTable("families").set({ is_demo: true }).where("id", "=", family.id).execute();
    expect(await sqlFamilyDemoFlag(db, family.id)).toEqual({ isDemo: true });

    const row = { actor_kind: "operator", actor_id: "adm", family_id: family.id, action: "reveal_family", resource: null, reason_code: "support_request", ticket: "T-1", ip_hash: null };
    await sqlAppendAccessLog(db, row);
    const logged = await db.selectFrom("access_log").select(["actor_kind", "action", "family_id", "ticket"]).where("family_id", "=", family.id).execute();
    expect(logged).toEqual([{ actor_kind: "operator", action: "reveal_family", family_id: family.id, ticket: "T-1" }]);
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(sqlAppendAccessLog(db, { ...row, actor_kind: "кто-то" })).rejects.toThrow("access_log");
    err.mockRestore();
  });

  it("А5-2 (#1120): для суточной сводки читаем только действие и семью строк за окно — без ролей, причин и сотрудников", async () => {
    const { family } = await new SqlFamilyStore(db).createFamily(input());
    const base = { actor_kind: "superadmin", actor_id: "staff-secret", family_id: family.id, resource: "page:chapters", reason_code: "incident", ticket: "T-9", ip_hash: null };
    await sqlAppendAccessLog(db, { ...base, action: "read", at: "2026-12-12T09:00:00Z" });
    await sqlAppendAccessLog(db, { ...base, action: "grant_open", at: "2026-12-12T08:00:00Z" });
    await sqlAppendAccessLog(db, { ...base, action: "read", at: "2026-12-10T08:00:00Z" }); // вне окна
    const rows = await sqlAccessRowsSince(db, "2026-12-11T09:00:00Z", 100);
    expect(rows.filter((r) => r.family_id === family.id)).toEqual([
      { action: "read", family_id: family.id },
      { action: "grant_open", family_id: family.id },
    ]);
    expect(JSON.stringify(rows)).not.toContain("staff-secret");
    expect(rows.length).toBeLessThanOrEqual(100);
  });

  it("Т12: sqlRecentRead — строка read именно этого сотрудника, семьи и раздела за окно; чужие и старые — нет", async () => {
    const { family } = await new SqlFamilyStore(db).createFamily(input());
    const other = (await new SqlFamilyStore(db).createFamily(input())).family;
    const row = { actor_kind: "superadmin", actor_id: "staff-a", family_id: family.id, resource: "page:chapters", reason_code: null, ticket: null, ip_hash: null };
    await sqlAppendAccessLog(db, { ...row, action: "read", at: "2026-12-11T10:00:00Z" });
    const k = { actor_id: "staff-a", family_id: family.id, resource: "page:chapters" };
    expect(await sqlRecentRead(db, k, "2026-12-11T09:50:00Z")).toBe(true);
    expect(await sqlRecentRead(db, k, "2026-12-11T10:00:01Z")).toBe(false); // строка старше окна
    expect(await sqlRecentRead(db, { ...k, actor_id: "staff-b" }, "2026-12-11T09:00:00Z")).toBe(false);
    expect(await sqlRecentRead(db, { ...k, family_id: other.id }, "2026-12-11T09:00:00Z")).toBe(false);
    expect(await sqlRecentRead(db, { ...k, resource: "page:tales" }, "2026-12-11T09:00:00Z")).toBe(false);
    // другое действие того же сотрудника (открытие доступа) чтением не считается
    await sqlAppendAccessLog(db, { ...row, resource: "page:tales", action: "grant_open", at: "2026-12-11T10:00:00Z" });
    expect(await sqlRecentRead(db, { ...k, resource: "page:tales" }, "2026-12-11T09:00:00Z")).toBe(false);
  });
});

// ---------------------------------------------------------------- ссылки семей (TokenRows)

type TokensMade = {
  rows: TokenRows;
  family: () => Promise<string>;
  seedLegacy: (familyId: string, token: string) => Promise<void>;
  /** Т9: аккаунт для личной ссылки участника (в базе — внешний ключ на accounts). */
  account: () => Promise<string>;
};

function tokensContract(name: string, make: () => Promise<TokensMade>) {
  describe(`TokenRows: ${name}`, () => {
    let m: TokensMade;
    const SECRET = "cron-secret-for-tests";
    const svc = (pepper: string | null) => new TokenService(m.rows, { pepper, cronSecret: SECRET });
    beforeEach(async () => {
      m = await make();
    });

    it("hash: выдача → поиск, служебный токен; чужая семья не подходит", async () => {
      const fam = await m.family();
      const token = await svc(PEPPER).issue(fam);
      expect(await svc(PEPPER).resolve(token)).toMatchObject({ familyId: fam });
      expect(await svc(PEPPER).matches(fam, token)).toBe(true);
      expect(await svc(PEPPER).matches(await m.family(), token)).toBe(false);
      expect(await svc(PEPPER).resolve(newToken())).toBeNull();
    });

    it("hash: перевыпуск отзывает старые ссылки и не оставляет семью без входа", async () => {
      const fam = await m.family();
      const old = await svc(PEPPER).issue(fam);
      const re = await svc(PEPPER).reissue(fam);
      expect(re.revoked).toBe(1);
      expect(await svc(PEPPER).resolve(old)).toEqual({ revoked: true });
      expect(await svc(PEPPER).isRevoked(old)).toBe(true);
      expect(await svc(PEPPER).resolve(re.token)).toMatchObject({ familyId: fam });
    });

    it("ссылка киоска: одна и та же при каждом показе (выводится из id строки)", async () => {
      const fam = await m.family();
      const a = await svc(PEPPER).serviceToken(fam);
      const b = await svc(PEPPER).serviceToken(fam);
      expect(a).toMatch(/^[0-9a-f]{64}$/);
      expect(b).toBe(a);
      expect(await svc(PEPPER).resolve(a!)).toMatchObject({ familyId: fam });
    });

    it("переходный путь: токен только в families → найден и сразу получает хэш; legacy без перца", async () => {
      const fam = await m.family();
      const token = newToken();
      await m.seedLegacy(fam, token);
      expect(await svc(PEPPER).resolve(token)).toMatchObject({ familyId: fam });
      expect(await m.rows.byHash(hashToken(token, PEPPER))).toMatchObject({ family_id: fam, kind: "family", revoked_at: null });
      expect(await svc(null).resolve(token)).toMatchObject({ familyId: fam }); // без перца — по-старому
      expect(await svc(null).serviceToken(fam)).toBe(token);
    });

    it("Т9 (#1081): личная ссылка участника — одна и та же при каждом показе, своя у каждого; resolve отдаёт вид и аккаунт", async () => {
      const fam = await m.family();
      const [a, b] = [await m.account(), await m.account()];
      const ta = await svc(PEPPER).memberToken(fam, a);
      expect(ta).toMatch(/^[0-9a-f]{64}$/);
      expect(await svc(PEPPER).memberToken(fam, a)).toBe(ta);
      const tb = await svc(PEPPER).memberToken(fam, b);
      expect(tb).not.toBe(ta);
      expect(await svc(PEPPER).resolve(ta!)).toMatchObject({ familyId: fam, kind: "member", accountId: a });
      expect(await svc(PEPPER).resolve(tb!)).toMatchObject({ familyId: fam, kind: "member", accountId: b });
      // ссылка семьи — вид family, без аккаунта; ссылка киоска — kiosk
      const family = await svc(PEPPER).issue(fam);
      expect(await svc(PEPPER).resolve(family)).toMatchObject({ familyId: fam, kind: "family" });
      expect(await svc(PEPPER).resolve((await svc(PEPPER).serviceToken(fam))!)).toMatchObject({ kind: "kiosk" });
      // без перца личных ссылок нет — вызывающий берёт ссылку семьи
      expect(await svc(null).memberToken(fam, a)).toBeNull();
    });

    it("Т10 (#1099): новая ссылка семьи не ломает личные ссылки участников — они стоят на членстве; ссылка киоска и старая ссылка семьи отозваны", async () => {
      const fam = await m.family();
      const [a, b] = [await m.account(), await m.account()];
      const ta = (await svc(PEPPER).memberToken(fam, a))!;
      const tb = (await svc(PEPPER).memberToken(fam, b))!;
      const old = await svc(PEPPER).issue(fam);
      const kiosk = (await svc(PEPPER).serviceToken(fam))!;
      const re = await svc(PEPPER).reissue(fam);
      // отозваны только ссылка семьи и киоска; личные ссылки обоих участников открывают книгу как раньше
      expect(re.revoked).toBe(2);
      expect(await svc(PEPPER).resolve(old)).toEqual({ revoked: true });
      expect(await svc(PEPPER).resolve(kiosk)).toEqual({ revoked: true });
      expect(await svc(PEPPER).resolve(ta)).toMatchObject({ familyId: fam, kind: "member", accountId: a });
      expect(await svc(PEPPER).resolve(tb)).toMatchObject({ familyId: fam, kind: "member", accountId: b });
      expect(await svc(PEPPER).resolve(re.token)).toMatchObject({ familyId: fam, kind: "family" });
      // а снять участника по-прежнему отзывает его личную ссылку
      expect(await svc(PEPPER).revokeMember(fam, a)).toBe(1);
      expect(await svc(PEPPER).resolve(ta)).toEqual({ revoked: true });
      expect(await svc(PEPPER).resolve(tb)).toMatchObject({ accountId: b });
    });

    it("Т9 (#1081): участника убрали — его личные ссылки отозваны, чужие и ссылка семьи работают; новая — другая", async () => {
      const fam = await m.family();
      const [a, b] = [await m.account(), await m.account()];
      const ta = (await svc(PEPPER).memberToken(fam, a))!;
      const tb = (await svc(PEPPER).memberToken(fam, b))!;
      const family = await svc(PEPPER).issue(fam);
      expect(await svc(PEPPER).revokeMember(fam, a)).toBe(1);
      expect(await svc(PEPPER).resolve(ta)).toEqual({ revoked: true });
      expect(await svc(PEPPER).resolve(tb)).toMatchObject({ accountId: b });
      expect(await svc(PEPPER).resolve(family)).toMatchObject({ familyId: fam });
      expect(await svc(PEPPER).revokeMember(fam, a)).toBe(0);
      const again = await svc(PEPPER).memberToken(fam, a);
      expect(again).not.toBe(ta);
      expect(await svc(PEPPER).resolve(again!)).toMatchObject({ accountId: a });
    });
  });
}

tokensContract("память", async () => {
  const rows = new MemoryTokenRows();
  return { rows, family: async () => randomUUID(), seedLegacy: async (id, t) => void rows.legacy.set(id, t), account: async () => randomUUID() };
});
tokensContract("Kysely (PGlite)", async () => {
  await db.deleteFrom("families").execute();
  return {
    rows: new SqlTokenRows(db),
    family: async () => (await db.insertInto("families").values({ name: "Т", access_token: null }).returning("id").executeTakeFirstOrThrow()).id,
    seedLegacy: async (id, t) => void (await db.updateTable("families").set({ access_token: t }).where("id", "=", id).execute()),
    account: async () =>
      (
        await db
          .insertInto("accounts")
          .values({ email_hmac: randomBytes(32).toString("hex"), email_enc: "v1.1.AAAAAAAAAAAAAAAA.BBBB" })
          .returning("id")
          .executeTakeFirstOrThrow()
      ).id,
  };
});

// ---------------------------------------------------------------- кэш ИИ и очередь пересборки

describe("кэш ИИ на Kysely (lib/db/cache/sql.ts)", () => {
  beforeEach(async () => {
    await db.deleteFrom("ai_cache").execute();
    await db.deleteFrom("chapter_refresh").execute();
    await db.deleteFrom("families").execute();
  });
  const row = (hash: string, over: Record<string, unknown> = {}) => ({ input_hash: hash, step: "edit", provider: "mock", model: "m", output: { text: "ответ" }, ...over });

  it("запись и чтение: output — объект; запись без семьи не затирает family_id и срок существующей строки", async () => {
    const { family } = await new SqlFamilyStore(db).createFamily(input());
    const exp = new Date(Date.now() + 86_400_000).toISOString();
    expect(await sqlUpsertCacheRow(db, row("h1", { family_id: family.id, expires_at: exp }))).toBeNull();
    expect(await sqlUpsertCacheRow(db, row("h1", { output: { text: "новый" } }))).toBeNull();
    const r = await sqlReadCacheRow(db, "h1");
    expect(r).toMatchObject({ step: "edit", output: { text: "новый" } });
    expect(Date.parse(r!.expires_at!)).toBe(Date.parse(exp));
    expect((await db.selectFrom("ai_cache").select("family_id").where("input_hash", "=", "h1").executeTakeFirstOrThrow()).family_id).toBe(family.id);
    expect(await sqlReadCacheRow(db, "нет")).toBeNull();
  });

  it("семьи уже нет (внешний ключ) — запись повторяется без family_id и срока", async () => {
    expect(await sqlUpsertCacheRow(db, row("h2", { family_id: randomUUID(), expires_at: new Date().toISOString() }))).toBeNull();
    const r = await db.selectFrom("ai_cache").select(["family_id", "expires_at"]).where("input_hash", "=", "h2").executeTakeFirstOrThrow();
    expect(r).toEqual({ family_id: null, expires_at: null });
  });

  it("очистка: истёкшие с бакетом и путём (без текстов), порция, удаление только ещё истёкших", async () => {
    const past = new Date(Date.now() - 3_600_000).toISOString();
    const future = new Date(Date.now() + 3_600_000).toISOString();
    await sqlUpsertCacheRow(db, row("old1", { expires_at: past, output: { _file: { bucket: "illustrations", path: "f/cache/old1.png", mimeType: "image/png" } } }));
    await sqlUpsertCacheRow(db, row("old2", { expires_at: new Date(Date.now() - 7_200_000).toISOString() }));
    await sqlUpsertCacheRow(db, row("live", { expires_at: future }));
    await sqlUpsertCacheRow(db, row("forever"));
    const now = new Date().toISOString();
    const listed = await sqlListExpiredCache(db, 100, now);
    expect(listed.error).toBeUndefined();
    expect(listed.rows).toEqual([
      { input_hash: "old2", bucket: null, path: null }, // старее — первым
      { input_hash: "old1", bucket: "illustrations", path: "f/cache/old1.png" },
    ]);
    expect((await sqlListExpiredCache(db, 1, now)).rows).toHaveLength(1);
    // «обновлённую за это время не трогаем»: old2 продлили → в удалении только old1
    await sqlUpsertCacheRow(db, row("old2", { expires_at: future }));
    expect(await sqlDropExpiredCache(db, ["old1", "old2", "live", "forever"], now)).toEqual({ dropped: 1 });
    expect((await db.selectFrom("ai_cache").select("input_hash").orderBy("input_hash").execute()).map((r) => r.input_hash)).toEqual(["forever", "live", "old2"]);
    expect(await sqlDropExpiredCache(db, [], now)).toEqual({ dropped: 0 });
  });

  it("очередь пересборки: пусто / не пусто", async () => {
    expect(await sqlChapterRefreshEmpty(db)).toBe(true);
    const { family, storyteller } = await new SqlFamilyStore(db).createFamily(input());
    await db.insertInto("chapter_refresh").values({ family_id: family.id, storyteller_id: storyteller.id, block: "childhood" }).execute();
    expect(await sqlChapterRefreshEmpty(db)).toBe(false);
  });
});

// ---------------------------------------------------------------- выбор адаптера

describe("familyDbStore(): выбор адаптера", () => {
  const savedEnv = { ...process.env };
  afterEach(() => {
    process.env = { ...savedEnv };
    vi.resetModules();
  });

  async function pick(env: Record<string, string | undefined>) {
    for (const k of ["DATABASE_URL", "FLAGS_ON", "VERCEL_ENV", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) delete process.env[k];
    Object.assign(process.env, env);
    vi.resetModules();
    const m = await import("./index");
    return m.familyDbStore()?.constructor.name ?? null;
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
  const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

  it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toBe("SqlFamilyStore");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toBe("SupabaseFamilyStore");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toBeNull();
  });

  it("В2: Production (family: prod true) + DATABASE_URL → Kysely без repo_sql; без DATABASE_URL (e2e «как в проде») → supabase-js", async () => {
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toBe("SqlFamilyStore");
    expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toBe("SqlFamilyStore");
    expect(await pick({ FLAGS_ON: "none", DATABASE_URL: URL_, ...SB })).toBe("SqlFamilyStore");
    expect(await pick({ VERCEL_ENV: "production", ...SB })).toBe("SupabaseFamilyStore");
    expect(await pick({ FLAGS_ON: "none", ...SB })).toBe("SupabaseFamilyStore");
  });
});
