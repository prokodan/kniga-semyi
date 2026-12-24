// Ц1, ГЛАВНЫЙ тест (docs/v3/CENTERS.md §3.4): в базе три центра — АКНЦ, A и B. Каждый читатель каждого центра возвращает только своё;
// чужой id, пустой и неизвестный центр дают пусто. SQL-условие (./query.ts) и чистая функция (lib/centers/books.ts) согласны.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { applyFilter } from "@/app/api/center/_lib/stats";
import { centerOf, inCenter } from "@/lib/centers/books";
import { AKNC } from "@/lib/centers/ids";
import { SqlArchiveSource } from "@/lib/db/api/archive/sql";
import { SqlCenterSource } from "@/lib/db/api/center/sql";
import { SqlKioskStore } from "@/lib/db/api/kiosk/sql";
import { SqlBookRepo } from "@/lib/db/book/sql";
import { SqlFamilyStore } from "@/lib/db/family/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { centerRows, ofCenter, shownIn } from "./query";
import { SqlCenterBooksStore } from "./books";
import { SqlCareStore } from "./care/sql";
import { SqlHandoverStore } from "./handover/sql";
import { SqlCenterStore } from "./sql";
import { A, B, ORGS, seedWorld, testAccount, type World } from "./testing/world";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
let w: World;
let ALL: string[];

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  w = await seedWorld(pg, db);
  ALL = w.books.map((b) => b.id);
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1"));
afterEach(() => vi.unstubAllEnvs());

const sorted = (x: Iterable<string>) => [...new Set(x)].sort();
const dayAgo = () => new Date(Date.now() - 86_400_000);
const actor = { kind: "manager" as const, ref: null };

/** Все читатели книг центра: что вернули → id семей. Новый список центра — новая строка здесь. */
const READERS: Record<string, { want: "listed" | "staff" | "screen" | "recorded"; read: (org: string, on: boolean) => Promise<string[]> }> = {
  "центры: familyIds": { want: "listed", read: (org) => new SqlCenterStore(db).familyIds(org) },
  "центры: book по каждому id": {
    want: "listed",
    read: async (org) => (await Promise.all(ALL.map((id) => new SqlCenterStore(db).book(org, id)))).flatMap((b) => (b ? [b.family_id!] : [])).concat(org === AKNC ? legacy() : []),
  },
  "центры: books": { want: "listed", read: async (org) => (await new SqlCenterStore(db).books(org)).map((b) => b.family_id!).concat(org === AKNC ? legacy() : []) },
  "центры: список книг": { want: "listed", read: async (org) => (await new SqlCenterBooksStore(db).list(org)).map((r) => r.familyId) },
  "центры: карточка по каждому id": { want: "listed", read: async (org) => (await Promise.all(ALL.map((id) => new SqlCenterBooksStore(db).list(org, id)))).flat().map((r) => r.familyId) },
  "кабинет: сводка": {
    want: "listed",
    read: async (org, on) => {
      const r = await new SqlCenterSource(db, on).rows(org);
      const rest = [r.storytellers, r.stories, r.books, r.sessions].map((x) => sorted(x.map((y) => y.family_id)));
      for (const x of rest) expect(x).toEqual(sorted(r.families.map((f) => f.id)));
      expect(sorted(applyFilter(org, r).families.map((f) => f.id))).toEqual(sorted(r.families.map((f) => f.id)));
      return r.families.map((f) => f.id);
    },
  },
  "киоск: запись по каждому id": {
    want: "recorded",
    read: async (org, on) => {
      const kiosk = new SqlKioskStore(db, new SqlFamilyStore(db), on);
      return (await Promise.all(ALL.map(async (id) => ((await kiosk.records(org, id)) ? [id] : [])))).flat();
    },
  },
  "киоск: очередь": { want: "recorded", read: async (org, on) => (await new SqlKioskStore(db, new SqlFamilyStore(db), on).queue(org, dayAgo())).map((q) => q.familyId) },
  "книжный модуль": { want: "listed", read: async (org) => (await new SqlBookRepo(db).centerFamilies(org, ALL)).map((f) => f.id) },
  "архив кабинета: список": { want: "staff", read: async (org, on) => (await new SqlArchiveSource(db, on).centerFamilies(org)).map((f) => f.id) },
  "архив кабинета: содержимое по всем id базы": {
    want: "staff",
    read: async (org, on) => {
      const c = await new SqlArchiveSource(db, on).centerContent(org, ALL);
      expect(sorted(c.stories.map((s) => s.family_id))).toEqual(sorted(c.storytellers.map((s) => s.family_id)));
      expect(sorted(c.books.map((s) => s.family_id))).toEqual(sorted(c.storytellers.map((s) => s.family_id)));
      return c.stories.map((s) => s.family_id);
    },
  },
  "показ: список": { want: "screen", read: async (org, on) => (await new SqlArchiveSource(db, on).showFamilies(org)).map((f) => f.id) },
  "показ 2.0: список": { want: "screen", read: async (org, on) => (await new SqlArchiveSource(db, on).show2Families(org, [])).map((f) => f.id) },
  "показ: содержимое по всем id базы": {
    want: "screen",
    read: async (org, on) => {
      const c = await new SqlArchiveSource(db, on).showContent(org, ALL);
      expect(sorted(c.storytellers.map((s) => s.family_id))).toEqual(sorted(c.stories.map((s) => s.family_id)));
      return c.stories.map((s) => s.family_id);
    },
  },
};
/** Старые книги АКНЦ без строки: в books / book их нет по определению. */
const legacy = () => w.books.filter((b) => b.org === AKNC && b.listed).slice(0, 2).map((b) => b.id);

describe("три центра: каждый видит только свои книги", () => {
  for (const [name, r] of Object.entries(READERS)) {
    it(name, async () => {
      for (const org of ORGS) expect(sorted(await r.read(org, true)), org).toEqual(sorted(w.of(org, r.want)));
      for (const org of ["", "nobody", "akcc'--"]) expect(await r.read(org, true), org).toEqual([]);
    });
  }

  it("у центров нет ни одной общей книги, обычных семей не видит никто", async () => {
    const lists = await Promise.all(ORGS.map((o) => new SqlCenterStore(db).familyIds(o)));
    expect(new Set(lists.flat()).size).toBe(lists.flat().length);
    const plain = w.books.filter((b) => b.org === null).map((b) => b.id);
    expect(lists.flat().filter((id) => plain.includes(id))).toEqual([]);
  });

  it("волонтёры: список, поиск по id и выключение — только своего центра", async () => {
    const kiosk = new SqlKioskStore(db, new SqlFamilyStore(db), true);
    const center = new SqlCenterSource(db, true);
    for (const org of ORGS) {
      expect(sorted((await kiosk.listVolunteers(org)).map((v) => v.id))).toEqual(sorted(w.volunteers[org]!));
      expect(sorted((await center.rows(org)).volunteers.map((v) => v.id))).toEqual(sorted(w.volunteers[org]!));
      for (const other of ORGS.filter((o) => o !== org))
        for (const id of w.volunteers[other]!) {
          expect(await kiosk.getVolunteer(org, id)).toBeNull();
          await expect(center.setVolunteerActive(org, id, false)).rejects.toThrow();
        }
    }
    expect((await pg.query("select 1 from kiosk_volunteers where not active")).rows).toEqual([]);
  });

  it("Ц6: передать, отозвать, подтвердить и увидеть передачу чужой книги нельзя", async () => {
    const store = new SqlHandoverStore(db);
    const make = (org: string, f: string) =>
      store.open(org, { id: crypto.randomUUID(), kind: "card", tokenHmac: crypto.randomUUID().replaceAll("-", "").repeat(2), familyIds: [f], by: null, expiresAt: new Date(Date.now() + 60_000).toISOString(), actor });
    for (const org of ORGS) {
      const made = await make(org, w.of(org)[0]!);
      if (made.r !== "ok") throw new Error(made.r);
      const h = made.view.row.id;
      for (const other of ORGS.filter((o) => o !== org)) {
        expect(await store.latest(other, w.of(org)[0]!)).toBeNull();
        expect(await store.revoke(other, h, actor)).toBe(false);
        expect(await store.refuse(other, h, null, actor)).toBeNull();
        expect((await store.confirm(other, h, null, actor)).r).not.toBe("done");
      }
      expect(await store.revoke(org, h, actor)).toBe(true);
      for (const id of ALL.filter((x) => w.books.find((b) => b.id === x)!.org !== org)) {
        expect((await make(org, id)).r).toBe("not_found");
        expect(await store.linked(org, id)).toEqual([]);
      }
    }
  });

  it("Ц8: числа — только свои книги; чужое обращение и чужая заявка на печать не находятся", async () => {
    const store = new SqlCareStore(db);
    // 4 у центра, 1 передана, 1 отвязана, 1 закрыта; у АКНЦ ещё две старые книги киоска без строки
    for (const org of ORGS) {
      const marks = await store.bookMarks(org);
      expect([marks.length, marks.filter((b) => b.gone).length], org).toEqual([org === AKNC ? 9 : 7, 1]);
    }
    for (const org of ["", "nobody", "akcc'--"]) expect([await store.bookMarks(org), await store.giftMarks(org), await store.prints(org), await store.tickets(org, true)]).toEqual([[], [], [], []]);
    await pg.query("update orgs set billing = 'free' where id = any($1)", [ORGS]);
    for (const org of ORGS) {
      const [ticket, print] = [crypto.randomUUID(), crypto.randomUUID()];
      expect((await store.createTicket(org, { id: ticket, topic: "other", bookNumber: 1, by: null, message: { id: ticket, bodyEnc: "v1.x" } }, actor))?.made).toBe(true);
      const own = (await new SqlCenterStore(db).books(org)).find((b) => b.custody === "center")!.id;
      expect(await store.createPrint(org, { id: print, bookId: own, copies: 1, deliveryEnc: "v1.x", by: null }, actor)).toBe("ok");
      for (const other of ORGS.filter((o) => o !== org)) {
        expect(await store.ticket(other, ticket, true)).toBeNull();
        expect((await store.tickets(other, true)).map((t) => t.id)).not.toContain(ticket);
        expect(await store.reply(other, ticket, { id: crypto.randomUUID(), bodyEnc: "v1.x" }, true, actor)).toBeNull();
        expect(await store.close(other, ticket, true, actor)).toBe(false);
        expect((await store.prints(other)).map((p) => p.id)).not.toContain(print);
        expect(await store.cancelPrint(other, print, actor)).toBe("gone");
        expect(await store.createPrint(other, { id: crypto.randomUUID(), bookId: own, copies: 1, deliveryEnc: "v1.x", by: null }, actor)).toBe("gone");
      }
    }
  });

  it("Ц9: из чужой книги вторую не начать, и кто в ней записан — не узнать", async () => {
    const store = new SqlCenterBooksStore(db);
    const row = (familyId: string) => ({ id: crypto.randomUUID(), nameEnc: "v1.1.x", phoneEnc: null, visitOn: "2026-12-24", volunteerId: null, deleteAfter: "2027-03-24", by: null, actor, familyId, person: crypto.randomUUID(), birthYear: null });
    for (const org of ORGS) {
      const mine = w.of(org, "staff")[0]!;
      const made = row(mine);
      const opened = await store.startSecond(org, made);
      expect((await store.secondPeople(org, mine)).size, org).toBe(opened === "ok" ? 1 : 0);
      for (const other of ORGS.filter((o) => o !== org)) expect((await store.secondPeople(other, mine)).size).toBe(0);
      for (const id of ALL.filter((x) => w.books.find((b) => b.id === x)!.org !== org)) expect(await store.startSecond(org, row(id))).toBe("closed");
    }
  });

  it("чужую карточку не открыть и чужое согласие не сменить", async () => {
    const kiosk = new SqlKioskStore(db, new SqlFamilyStore(db), true);
    const store = new SqlCenterStore(db);
    const before = (await pg.query("select id, show_staff, show_screen from org_books order by id")).rows;
    for (const org of ORGS)
      for (const id of ALL.filter((x) => !w.of(org).includes(x))) {
        expect(await kiosk.getElder(org, id)).toBeNull();
        expect(await kiosk.setArchiveConsent(org, id, true)).toBe(false);
        expect(await store.setShow(org, id, { staff: false, screen: false, by: "center_off", actor })).toBeNull();
      }
    expect((await pg.query("select id, show_staff, show_screen from org_books order by id")).rows).toEqual(before);
  });
});

it("РД-07: старую книгу АКНЦ без строки семья забрала по своей ссылке — планшет её больше не записывает", async () => {
  const kiosk = new SqlKioskStore(db, new SqlFamilyStore(db));
  const id = (await db.insertInto("families").values({ source: "kiosk", name: "Семья Пример" }).returning("id").executeTakeFirstOrThrow()).id;
  try {
    expect(await kiosk.records(AKNC, id)).toBe(true);
    const account = await testAccount(pg);
    await db.insertInto("family_members").values({ family_id: id, account_id: account, role: "owner" }).execute();
    expect(await kiosk.records(AKNC, id)).toBe(false);
    expect(await kiosk.getElder(AKNC, id)).toBeNull();
    vi.stubEnv("FLAGS_ON", "none"); // без флага — как раньше
    expect(await new SqlKioskStore(db, new SqlFamilyStore(db)).records(AKNC, id)).toBe(true);
  } finally {
    await db.deleteFrom("families").where("id", "=", id).execute();
  }
});

describe("флаг выключен: как до Ц1", () => {
  it("АКНЦ видит все книги киоска и только их, показ — по прежней галочке; других центров нет", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const kiosk = (await pg.query<{ id: string; archive_consent: boolean }>("select id, archive_consent from families where source = 'kiosk'")).rows;
    const all = sorted(kiosk.map((k) => k.id));
    const shown = sorted(kiosk.filter((k) => k.archive_consent).map((k) => k.id));
    for (const [name, r] of Object.entries(READERS)) {
      if (name.startsWith("центры:")) continue; // новое хранилище с выключенным флагом не зовут
      expect(sorted(await r.read(AKNC, false)), name).toEqual(r.want === "listed" || r.want === "recorded" ? all : shown);
      for (const org of [A, B, ""]) expect(await r.read(org, false), name).toEqual([]);
    }
  });
});

describe("SQL и чистая функция — одно правило", () => {
  it("ofCenter / shownIn = centerOf + inCenter для каждой книги и каждого центра", async () => {
    const fams = await db.selectFrom("families").select(["id", "source", "archive_consent"]).execute();
    const rows = await centerRows(db, ALL, true);
    const ask = async (org: string, how: "in" | "screen" | "staff") =>
      sorted((await db.selectFrom("families").select("families.id").where((eb) => (how === "in" ? ofCenter(eb, org, true) : shownIn(eb, org, how, true))).execute()).map((r) => r.id));
    for (const org of [...ORGS, "nobody"]) {
      const mine = fams.flatMap((f) => {
        const ref = centerOf(f, rows.get(f.id));
        return inCenter(org, ref) ? [{ id: f.id, ref }] : [];
      });
      expect(await ask(org, "in")).toEqual(sorted(mine.map((m) => m.id)));
      expect(await ask(org, "staff")).toEqual(sorted(mine.filter((m) => m.ref.showStaff).map((m) => m.id)));
      expect(await ask(org, "screen")).toEqual(sorted(mine.filter((m) => m.ref.showScreen).map((m) => m.id)));
    }
  });
});
