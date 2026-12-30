// Ц1: контракт хранилища центров — «память = Kysely (PGlite)», одни и те же проверки; отдельно для базы — одна транзакция, обрыв,
// гонка номеров, владелец (claimOwner) и удаление книги (deleteFamily).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createBookIn } from "@/lib/centers/create";
import { AKNC } from "@/lib/centers/ids";
import type { NewEntitlement } from "@/lib/payments/store";
import { MemoryFamilyStore } from "@/lib/db/access";
import { SqlAuthStore } from "@/lib/db/auth/sql";
import { SqlFamilyDeleteRows } from "@/lib/db/family-delete/sql";
import { SqlFamilyStore } from "@/lib/db/family/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { FamilyStore } from "@/lib/db/family/types";
import { MemoryCenterStore } from "./memory";
import { SqlCenterStore } from "./sql";
import { A, B, seedCenters, testAccount } from "./testing/world";
import { CENTER_BY_FAMILY, CenterBookError, type CenterStore, type NewCenterBook } from "./types";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  await seedCenters(pg);
  await pg.query("insert into orgs (id, name, kind, country, status) values ('cbalance000001', 'С балансом', 'museum', 'KZ', 'active'), ('cdraft00000001', 'Черновик', 'museum', 'KZ', 'draft')");
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1"));
afterEach(() => vi.unstubAllEnvs());

const actor = { kind: "pin" as const, ref: null };
const elder = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1941, birth_place: null } };
const book = (over: Partial<NewCenterBook> = {}): NewCenterBook => ({ family: elder, origin: "kiosk", actor, ...over });

interface Made {
  store: CenterStore;
  families: FamilyStore;
  kiosk(archive: boolean): Promise<string>;
  account(): Promise<string>;
  own(familyId: string, accountId: string): Promise<void>;
  grants(familyId: string): Promise<string[]>;
  source(familyId: string): Promise<{ source: string; archive_consent: boolean }>;
  consents(familyId: string): Promise<{ staff: boolean; screen: boolean; by: string }[]>;
  /** Ц7: ссылка «в подарок» — без неё книгу за счёт подарка не начать */
  gift(orgId: string): Promise<string>;
  /** А5: традиции, отмеченные в оформлении центра */
  brandLangs(orgId: string, langs: string[]): Promise<void>;
  brandPacks(orgId: string, packs: string[]): Promise<void>;
  /** Книга начата по ссылке-приглашению центра (org_families) */
  invite(familyId: string, ref: string): Promise<void>;
}

function memory(): Made {
  const families = new MemoryFamilyStore();
  const owners = new Map<string, string>();
  const grants: NewEntitlement[] = [];
  const invited = new Map<string, string>();
  const store = new MemoryCenterStore({
    families: () => families.families,
    create: () => families,
    ownerOf: (f) => owners.get(f) ?? null,
    setOwner: (f, a) => void owners.set(f, a),
    consents: () => ({ add: async () => undefined }) as never,
    grant: async (g) => void grants.push(g),
    invitedBy: async (f) => invited.get(f) ?? null,
  });
  for (const id of [A, B]) store.addOrg({ id, name: id, billing: "free" });
  store.addOrg({ id: "cbalance000001", name: "С балансом" });
  store.addOrg({ id: "cdraft00000001", name: "Черновик", status: "draft" });
  return {
    store,
    families,
    async kiosk(archive) {
      const { family } = await families.createFamily(elder);
      Object.assign(families.families.get(family.id)!, { source: "kiosk", archive_consent: archive });
      return family.id;
    },
    account: async () => crypto.randomUUID(),
    own: async (f, a) => void owners.set(f, a),
    grants: async (f) => grants.filter((g) => g.family_id === f).map((g) => `${g.sku}:${g.source}`),
    source: async (f) => families.families.get(f)!,
    consents: async (f) => {
      const row = [...store.rows.values()].find((r) => r.family_id === f)!;
      return store.consentLog.filter((c) => c.org_book_id === row.id).map(({ staff, screen, by }) => ({ staff, screen, by }));
    },
    async gift(orgId) {
      const id = crypto.randomUUID();
      const none = { opened_at: null, started_at: null, spent_at: null, revoked_at: null };
      store.links.set(id, { id, org_id: orgId, kind: "gift", token_hmac: id, recipient_enc: null, status: "created", org_book_id: null, created_by: null, created_at: "", ...none });
      return id;
    },
    brandPacks: async (org_id, packs) => void store.brands.set(org_id, { org_id, logo_path: null, color: "walnut", greeting: {}, langs: [], packs, idle: "covers", updated_at: "" }),
    brandLangs: async (org_id, langs) => void store.brands.set(org_id, { org_id, logo_path: null, color: "walnut", greeting: {}, langs, packs: [], idle: "covers", updated_at: "" }),
    invite: async (f, ref) => void invited.set(f, ref),
  };
}

function kysely(): Made {
  const families = new SqlFamilyStore(db);
  return {
    store: new SqlCenterStore(db),
    families,
    async kiosk(archive) {
      const { family } = await families.createFamily(elder);
      await pg.query("update families set source = 'kiosk', archive_consent = $2 where id = $1", [family.id, archive]);
      return family.id;
    },
    account: () => testAccount(pg),
    own: async (f, a) => {
      expect(await new SqlAuthStore(db).claimOwner(f, a, new Date().toISOString())).toBe("ok");
    },
    grants: async (f) => (await pg.query<{ sku: string; source: string }>("select sku, source from entitlements where family_id = $1", [f])).rows.map((r) => `${r.sku}:${r.source}`),
    source: async (f) => (await pg.query<{ source: string; archive_consent: boolean }>("select source, archive_consent from families where id = $1", [f])).rows[0]!,
    consents: async (f) =>
      (await pg.query<{ staff: boolean; screen: boolean; by: string }>("select c.staff, c.screen, c.by from org_show_consents c join org_books b on b.id = c.org_book_id where b.family_id = $1 order by c.at", [f])).rows,
    gift: async (orgId) => (await pg.query<{ id: string }>("insert into org_links (org_id, kind, token_hmac) values ($1, 'gift', $2) returning id", [orgId, crypto.randomUUID()])).rows[0]!.id,
    brandPacks: async (org_id, packs) => void (await pg.query("insert into org_brand (org_id, packs) values ($1, $2) on conflict (org_id) do update set packs = excluded.packs", [org_id, packs])),
    brandLangs: async (org_id, langs) => void (await pg.query("insert into org_brand (org_id, langs) values ($1, $2) on conflict (org_id) do update set langs = excluded.langs", [org_id, langs])),
    invite: async (f, ref) => void (await pg.query("insert into org_families (family_id, org_ref) values ($1, $2)", [f, ref])),
  };
}

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("хранилище центров: %s", (_, make) => {
  let m: Made;
  beforeEach(() => void (m = make()));

  it("А5: традиции книги центра — отмеченные в его оформлении; не отмечены — общие; АКНЦ — корейские; анкета главнее", async () => {
    const packs = async (orgId: string, over: Partial<NewCenterBook> = {}) => {
      const made = await m.store.createBook(orgId, book(over));
      return made.repeated ? null : (await m.families.getFamilyById(made.family.id))?.family.culture_packs;
    };
    await m.brandPacks(B, []);
    expect(await packs(B)).toEqual(["general"]);
    await m.brandPacks(A, ["kz", "tr"]);
    expect(await packs(A)).toEqual(["general", "kz", "tr"]);
    expect(await packs(AKNC)).toEqual(["general", "koryo"]);
    const langs = { culture_packs: ["general"], spoken_langs: ["ru" as const], book_langs: ["ru" as const] };
    expect(await packs(A, { family: { ...elder, langs } })).toEqual(["general"]);
  });

  it("#1892: язык книги без анкеты — первый язык центра и без второго; закрыт флагом или не выбран — русский; у АКНЦ всё прежнее", async () => {
    const langs = async (orgId: string, over: Partial<NewCenterBook> = {}) => {
      const made = await m.store.createBook(orgId, book(over));
      if (made.repeated) throw new Error("повтор");
      const v = (await m.families.getFamilyById(made.family.id))!;
      return { book: v.family.book_langs ?? ["ru", "ko"], spoken: v.storytellers[0]!.spoken_langs ?? ["ru", "koryo"] }; // память: колонки нет — умолчание базы
    };
    await m.brandLangs(A, []);
    expect(await langs(A)).toEqual({ book: ["ru"], spoken: ["ru"] });
    await m.brandLangs(A, ["uk", "en"]);
    vi.stubEnv("FLAGS_ON", "book_any_lang");
    expect(await langs(A)).toEqual({ book: ["uk"], spoken: ["ru"] });
    expect(await langs(A, { family: { ...elder, spokenLangs: ["uk"] } })).toEqual({ book: ["uk"], spoken: ["uk"] });
    await m.brandLangs(A, ["tr"]); // язык книги закрыт флагом lang_tr
    expect(await langs(A)).toEqual({ book: ["ru"], spoken: ["ru"] });
    vi.stubEnv("FLAGS_ON", "none");
    await m.brandLangs(A, ["uk"]);
    expect(await langs(A)).toEqual({ book: ["ru"], spoken: ["ru"] });
    vi.unstubAllEnvs();
    expect(await langs(AKNC)).toEqual({ book: ["ru", "ko"], spoken: ["ru", "koryo"] });
    const own = { culture_packs: ["general"], spoken_langs: ["ru" as const], book_langs: ["ru" as const, "kk" as const] };
    expect(await langs(A, { family: { ...elder, langs: own } })).toEqual({ book: ["ru", "kk"], spoken: ["ru"] }); // анкета главнее
  });

  it("новая книга: у центра, без владельца, с правом на книгу, номера по порядку внутри центра", async () => {
    const one = await createBookIn(m.store, A, book());
    const two = await createBookIn(m.store, A, book({ show: { staff: true, screen: false } }));
    const other = await createBookIn(m.store, B, book());
    if (one.repeated || two.repeated || other.repeated) throw new Error("повтор");
    expect(one.book).toMatchObject({ org_id: A, family_id: one.family.id, origin: "kiosk", plan: "center", custody: "center", link_open: false, show_staff: false, show_screen: false, paid: "none" });
    expect(two.book.number).toBe(one.book.number + 1);
    expect(two.book).toMatchObject({ show_staff: true, show_screen: false });
    expect(await m.consents(two.family.id)).toEqual([{ staff: true, screen: false, by: "narrator" }]);
    expect(await m.grants(one.family.id)).toEqual(["book.standard:org"]);
    expect(one.storyteller).toMatchObject({ family_id: one.family.id, name: "Рассказчик" });
    expect(await m.source(one.family.id)).toMatchObject({ source: "family", archive_consent: false });
    const mine = (await m.store.books(A)).map((b) => b.family_id);
    expect(mine).toEqual(expect.arrayContaining([one.family.id, two.family.id]));
    expect(mine).not.toContain(other.family.id);
    expect(await m.store.book(B, one.family.id)).toBeNull();
  });

  it("новая книга АКНЦ — с пометкой киоска: с выключенным флагом её видит прежний киоск; «в архив» — при двух «да»", async () => {
    const yes = await m.store.createBook(AKNC, book({ show: { staff: true, screen: true }, linkOpen: true }));
    const half = await m.store.createBook(AKNC, book({ show: { staff: true, screen: false } }));
    expect(await m.source(yes.book.family_id!)).toMatchObject({ source: "kiosk", archive_consent: true });
    expect(await m.source(half.book.family_id!)).toMatchObject({ source: "kiosk", archive_consent: false });
    expect(await m.store.familyIds(AKNC)).toEqual(expect.arrayContaining([yes.book.family_id, half.book.family_id]));
  });

  it("подарок с владельцем — сразу у семьи и не киоск; книга общины — без права за счёт центра", async () => {
    const gift = await m.store.createBook(AKNC, book({ origin: "gift", pay: "gift", linkId: await m.gift(AKNC), ownerId: await m.account() }));
    expect(gift.book).toMatchObject({ custody: "family", paid: "none" }); // у АКНЦ баланса нет (Ц7: деньги — ./money/money.test.ts)
    expect(await m.source(gift.book.family_id!)).toMatchObject({ source: "family" });
    expect(await m.store.lockOf(gift.book.family_id!)).toBeNull();
    const own = await m.store.createBook(A, book({ origin: "community", pay: "family", ownerId: await m.account() }));
    expect(own.book.paid).toBe("none");
    expect(await m.grants(own.book.family_id!)).toEqual([]);
  });

  it("повтор с тем же ключом возвращает ту же книгу; тот же ключ в другом центре — другая книга", async () => {
    const idem = crypto.randomUUID();
    const first = await m.store.createBook(A, book({ idem }));
    const again = await m.store.createBook(A, book({ idem }));
    expect(again.repeated).toBe(true);
    expect(again.book.id).toBe(first.book.id);
    const other = await m.store.createBook(B, book({ idem }));
    expect(other.repeated).toBe(false);
  });

  it("центра нет, он не работает или на балансе пусто — ничего не создано", async () => {
    const n = async () => (m.families instanceof MemoryFamilyStore ? m.families.families.size : (await pg.query("select 1 from families")).rows.length);
    const before = await n();
    for (const [org, code] of [["cnobody0000001", "org_closed"], ["", "org_closed"], ["cdraft00000001", "org_closed"], ["cbalance000001", "balance_empty"]] as const)
      await expect(m.store.createBook(org, book())).rejects.toMatchObject({ code });
    await expect(m.store.createBook("cnobody0000001", book())).rejects.toBeInstanceOf(CenterBookError);
    expect(await n()).toBe(before);
  });

  it("старая книга АКНЦ: чтение строк не заводит, ensureRow заводит одну; обычной семье — нет", async () => {
    const id = await m.kiosk(true);
    expect(await m.store.familyIds(AKNC)).toContain(id);
    expect(await m.store.familyIds(A)).not.toContain(id);
    expect((await m.store.rowsOf([id])).size).toBe(0);
    expect(await m.store.lockOf(id)).toBeNull();
    const [x, y] = await Promise.all([m.store.ensureRow(id), m.store.ensureRow(id)]);
    expect(x!.id).toBe(y!.id);
    expect(x).toMatchObject({ org_id: AKNC, origin: "legacy", custody: "center", link_open: true, paid: "legacy", show_staff: true, show_screen: true });
    expect(await m.store.lockOf(id)).toBeNull(); // ссылка семьи работает, как раньше
    const plain = (await m.families.createFamily(elder)).family.id;
    expect(await m.store.ensureRow(plain)).toBeNull();
    expect(await m.store.ensureRow(crypto.randomUUID())).toBeNull();
  });

  it("согласие на показ: два ответа, журнал и прежняя галочка; чужой центр не меняет", async () => {
    const id = await m.kiosk(true);
    expect(await m.store.setShow(A, id, { staff: false, screen: false, by: "narrator", actor })).toBeNull();
    expect((await m.store.rowsOf([id])).size).toBe(0); // и строку чужому не завели
    expect(await m.store.setShow(AKNC, id, { staff: null, screen: false, by: "center_off", actor })).toMatchObject({ show_staff: true, show_screen: false });
    expect((await m.source(id)).archive_consent).toBe(false);
    expect(await m.store.setShow(AKNC, id, { staff: null, screen: true, by: "center_off", actor })).toBeNull();
    expect(await m.store.setShow(AKNC, id, { staff: null, screen: true, by: "narrator", actor })).toMatchObject({ show_staff: true, show_screen: true });
    expect((await m.source(id)).archive_consent).toBe(true);
    expect(await m.consents(id)).toEqual([{ staff: true, screen: false, by: "center_off" }, { staff: true, screen: true, by: "narrator" }]);
  });

  it("книга стала семейной: замок снят, отвечает о показе только владелец", async () => {
    const made = await m.store.createBook(A, book());
    const id = made.book.family_id!;
    expect(await m.store.lockOf(id)).toEqual({ orgId: A, custody: "center" });
    await m.own(id, await m.account());
    expect(await m.store.lockOf(id)).toBeNull();
    const now = await m.store.book(A, id);
    expect(now).toMatchObject({ custody: "family" });
    expect(now!.handed_at).toBeTruthy();
    expect(await m.store.setShow(A, id, { staff: true, screen: null, by: "narrator", actor })).toBeNull();
    expect(await m.store.setShow(A, id, { staff: true, screen: null, by: "owner", actor })).toMatchObject({ show_staff: true });
  });

  it("А2: чья семья — книга центра, старая книга АКНЦ, ссылка-приглашение; обычная — ничья", async () => {
    const made = await m.store.createBook(A, book());
    expect(await m.store.cameFrom(made.book.family_id!)).toBe(A);
    await m.own(made.book.family_id!, await m.account()); // передана семье — всё равно семья центра
    expect(await m.store.cameFrom(made.book.family_id!)).toBe(A);
    expect(await m.store.cameFrom(await m.kiosk(false))).toBe(AKNC);
    const own = (await m.families.createFamily(elder)).family.id;
    expect(await m.store.cameFrom(own)).toBeNull();
    await m.invite(own, "akcc");
    expect(await m.store.cameFrom(own)).toBe(AKNC);
    expect(await m.store.cameFrom("не id")).toBeNull();
  });

  it("по id книги отвечают только функции из CENTER_BY_FAMILY; бренд и центр по чужому коду — null", async () => {
    expect([...CENTER_BY_FAMILY].sort()).toEqual(["cameFrom", "ensureRow", "lockOf", "rowsOf"]);
    expect(await m.store.org("cnobody0000001")).toBeNull();
    expect(await m.store.brand("cnobody0000001")).toBeNull();
    expect(await m.store.org(AKNC)).toMatchObject({ id: AKNC, name: "АКНЦ", status: "active", billing: "free", pin_login: true });
    expect(await m.store.brand(AKNC)).toMatchObject({ langs: ["ru", "ko"], packs: ["koryo"] });
  });
});

describe("Kysely: одна транзакция", () => {
  const counts = async () =>
    Object.fromEntries(await Promise.all(["families", "storytellers", "org_books", "org_show_consents", "entitlements", "org_events", "family_members"].map(async (t) => [t, (await pg.query(`select 1 from ${t}`)).rows.length])));

  it("обрыв на последнем шаге — не осталось ничего, номер не потрачен", async () => {
    const before = await counts();
    const seq = (await pg.query("select book_seq from orgs where id = $1", [A])).rows;
    await pg.exec("alter table org_events add constraint test_break check (action <> 'book_created') not valid");
    try {
      await expect(new SqlCenterStore(db).createBook(A, book({ show: { staff: true, screen: true }, ownerId: await testAccount(pg) }))).rejects.toThrow();
    } finally {
      await pg.exec("alter table org_events drop constraint test_break");
    }
    expect(await counts()).toEqual(before);
    expect((await pg.query("select book_seq from orgs where id = $1", [A])).rows).toEqual(seq);
  });

  it("книга центра не пишет участников и плательщиков: «мои книги», древо и скидка руководителя её не видят", async () => {
    const { book: b } = await new SqlCenterStore(db).createBook(A, book());
    for (const t of ["family_members", "family_payers"]) expect((await pg.query(`select 1 from ${t} where family_id = $1`, [b.family_id])).rows, t).toEqual([]);
  });

  it("у руководителя две свои книги и десять книг центра — «мои книги» отвечают две", async () => {
    const me = await testAccount(pg);
    const auth = new SqlAuthStore(db);
    const own: string[] = [];
    for (let i = 0; i < 2; i++) {
      own.push((await new SqlFamilyStore(db).createFamily(elder)).family.id);
      await auth.claimOwner(own[i]!, me, new Date().toISOString());
    }
    for (let i = 0; i < 10; i++) await new SqlCenterStore(db).createBook(A, book({ actor: { kind: "manager", ref: me } }));
    expect((await auth.myFamilies(me)).map((f) => f.family_id).sort()).toEqual(own.sort());
  });

  it("одновременные книги получают разные номера", async () => {
    const made = await Promise.all(Array.from({ length: 6 }, () => new SqlCenterStore(db).createBook(B, book())));
    expect(new Set(made.map((x) => x.book.number)).size).toBe(6);
  });
});

describe("Kysely: владелец и удаление", () => {
  it("флаг выключен — claimOwner строку центра не трогает, а замка и так нет", async () => {
    const { book: b } = await new SqlCenterStore(db).createBook(A, book());
    vi.stubEnv("FLAGS_ON", "none");
    expect(await new SqlAuthStore(db).claimOwner(b.family_id!, await testAccount(pg), new Date().toISOString())).toBe("ok");
    expect((await pg.query("select custody from org_books where id = $1", [b.id])).rows).toEqual([{ custody: "center" }]);
    expect(await new SqlCenterStore(db).lockOf(b.family_id!)).toBeNull(); // владелец главнее строки
  });

  it("семью удалили — центру остаётся номер без книги; в АКНЦ она не возвращается; несостоявшееся удаление строку не трогает", async () => {
    const store = new SqlCenterStore(db);
    const { book: b } = await store.createBook(AKNC, book({ show: { staff: true, screen: true } }));
    const rows = new SqlFamilyDeleteRows(db);
    await pg.query("update families set is_demo = true where id = $1", [b.family_id]);
    expect(await rows.deleteFamily(b.family_id!, false)).toBe(0);
    expect(await store.book(AKNC, b.family_id!)).toMatchObject({ custody: "center" });
    expect(await rows.deleteFamily(b.family_id!, true)).toBe(1);
    const after = (await pg.query<Record<string, unknown>>("select family_id, custody, show_staff, show_screen, number, detached_at from org_books where id = $1", [b.id])).rows[0]!;
    expect(after).toMatchObject({ family_id: null, custody: "detached", show_staff: false, show_screen: false, number: b.number });
    expect(after.detached_at).toBeTruthy();
    expect(await store.familyIds(AKNC)).not.toContain(b.family_id);
  });
});
