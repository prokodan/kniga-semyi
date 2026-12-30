// Ц8 (docs/v3/CENTERS.md §14.3): числа, печать и обращения центра — «память = Kysely (PGlite)», одни и те же проверки.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryFamilyStore } from "@/lib/db/access";
import { SqlFamilyDeleteRows } from "@/lib/db/family-delete/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { MemoryCenterStore } from "../memory";
import { MemoryMoneyStore } from "../money/memory";
import { SqlMoneyStore } from "../money/sql";
import type { MoneyStore } from "../money/types";
import { SqlCenterStore } from "../sql";
import { testAccount } from "../testing/world";
import type { CenterStore, NewCenterBook } from "../types";
import { MemoryCareStore } from "./memory";
import { askedAt, PRINT_NEXT } from "./rules";
import { SqlCareStore } from "./sql";
import type { CareStore } from "./types";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1"));
afterEach(() => vi.unstubAllEnvs());

const manager = { kind: "manager" as const, ref: null };
const team = { kind: "support" as const, ref: "op-1" };
const uuid = () => crypto.randomUUID();
const elder = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1941, birth_place: null } };
let seq = 0;

interface Made {
  center: CenterStore;
  money: MoneyStore;
  care: CareStore;
  org(billing?: "balance" | "free", status?: string): Promise<string>;
  account(): Promise<string>;
  /** Готовый рассказ о части жизни */
  story(familyId: string, block: LifeBlock, at: string): Promise<void>;
  set(bookId: string, v: { created_at?: string; handed_at?: string; origin?: string; custody?: "family" | "detached" | "closed" }): Promise<void>;
  demo(familyId: string): Promise<void>;
  remove(familyId: string): Promise<void>;
  log(org: string): Promise<string[]>;
  delivery(id: string): Promise<string>;
}

const nextOrg = () => `ccare${String(++seq).padStart(8, "0")}`;

function memory(): Made {
  const families = new MemoryFamilyStore();
  const center = new MemoryCenterStore({
    families: () => families.families,
    create: () => families,
    ownerOf: () => null,
    setOwner: () => undefined,
    consents: () => ({ add: async () => undefined }) as never,
    grant: async () => undefined,
  });
  const care = new MemoryCareStore(center, { family: (id) => families.families.get(id) ?? null, tellers: () => families.storytellers.values(), stories: () => families.stories.values() });
  return {
    center,
    care,
    money: new MemoryMoneyStore(center, { firstChapter: async () => null, grant: async () => undefined, revoke: async () => undefined, linkOrg: async () => undefined, has: async () => false, families: () => families }),
    async org(billing = "balance", status = "active") {
      const id = nextOrg();
      center.addOrg({ id, name: `Центр ${id}`, billing, status: status as never });
      return id;
    },
    account: async () => uuid(),
    async story(family_id, block, created_at) {
      const teller = [...families.storytellers.values()].find((s) => s.family_id === family_id)!;
      const id = uuid();
      families.stories.set(id, { id, family_id, storyteller_id: teller.id, status: "ready", block, question_id: null, created_at } as never);
    },
    set: async (id, v) => void Object.assign(center.rows.get(id)!, v),
    demo: async (id) => void (families.families.get(id)!.is_demo = true),
    remove: (f) => center.detachDeleted(f),
    log: async (org) => center.events.filter((e) => e.orgId === org).map((e) => e.action),
    delivery: async (id) => care.printMap.get(id)!.delivery_enc,
  };
}

function kysely(): Made {
  return {
    center: new SqlCenterStore(db),
    care: new SqlCareStore(db),
    money: new SqlMoneyStore(db),
    async org(billing = "balance", status = "active") {
      const id = nextOrg();
      await pg.query("insert into orgs (id, name, kind, country, status, billing) values ($1, $2, 'community', 'KZ', $4, $3)", [id, `Центр ${id}`, billing, status]);
      return id;
    },
    account: () => testAccount(pg),
    async story(f, block, at) {
      await pg.query("insert into stories (family_id, storyteller_id, status, title, block, created_at) select $1, id, 'ready', 'Глава', $2, $3 from storytellers where family_id = $1", [f, block, at]);
    },
    async set(id, v) {
      for (const [k, x] of Object.entries(v)) await pg.query(`update org_books set ${k} = $2 where id = $1`, [id, x]);
    },
    demo: async (id) => void (await pg.query("update families set is_demo = true where id = $1", [id])),
    remove: async (f) => void (await new SqlFamilyDeleteRows(db).deleteFamily(f, false)),
    log: async (org) => (await pg.query<{ action: string }>("select action from org_events where org_id = $1 order by at, id", [org])).rows.map((r) => r.action),
    delivery: async (id) => (await pg.query<{ delivery_enc: string }>("select delivery_enc from org_prints where id = $1", [id])).rows[0]!.delivery_enc,
  };
}

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("Ц8, хранилище: %s", (_, make) => {
  let m: Made;
  beforeEach(() => void (m = make()));

  const start = async (org: string, over: Partial<NewCenterBook> = {}) => (await m.center.createBook(org, { family: elder, origin: "kiosk", actor: { kind: "pin", ref: null }, ...over })).book;
  const full = (f: string, last: string) => LIFE_BLOCKS.reduce((p, b, i) => p.then(() => m.story(f, b, i === LIFE_BLOCKS.length - 1 ? last : "2027-01-02T00:00:00.000Z")), Promise.resolve());
  const iso = (s: string | null) => s && new Date(s).toISOString();

  describe("числа", () => {
    it("записано, готово и передано — только даты; отвязанная и удалённая книга считается без имён", async () => {
      const org = await m.org("free");
      const [ready, half, gone] = [await start(org), await start(org), await start(org)];
      await m.set(ready.id, { created_at: "2027-01-01T10:00:00.000Z", handed_at: "2027-03-01T10:00:00.000Z" });
      await full(ready.family_id!, "2027-02-10T10:00:00.000Z");
      await m.story(half.family_id!, "roots", "2027-02-01T00:00:00.000Z");
      await m.remove(gone.family_id!);
      const marks = await m.care.bookMarks(org);
      expect(marks).toHaveLength(3);
      expect(marks.map((b) => [iso(b.readyAt), iso(b.handedAt), b.gone]).sort()).toEqual(
        [
          ["2027-02-10T10:00:00.000Z", "2027-03-01T10:00:00.000Z", false],
          [null, null, false],
          [null, null, true],
        ].sort(),
      );
      // ни имени, ни id семьи в ответе нет вовсе
      expect(new Set(marks.flatMap(Object.keys))).toEqual(new Set(["createdAt", "readyAt", "handedAt", "gone", "community"]));
      const text = JSON.stringify(marks);
      for (const b of [ready, half, gone]) expect(text).not.toContain(b.family_id!);
      expect(text).not.toContain("Рассказчик");
    });

    it("демо не считается, чужой центр не виден; книга общины без показа — только «начата»", async () => {
      const [org, other] = [await m.org("free"), await m.org("free")];
      const [demo, own] = [await start(org), await start(org)];
      await m.demo(demo.family_id!);
      await m.set(own.id, { origin: "community", handed_at: "2027-03-01T10:00:00.000Z" });
      await full(own.family_id!, "2027-02-10T10:00:00.000Z");
      await start(other);
      const marks = await m.care.bookMarks(org);
      expect(marks).toHaveLength(1);
      expect(marks[0]).toMatchObject({ community: true, readyAt: null, handedAt: null });
      expect(await m.care.bookMarks(other)).toHaveLength(1);
      expect(await m.care.bookMarks("nobody")).toEqual([]);
    });

    it("отозванный подарок не считается, начатый — с датой", async () => {
      const org = await m.org();
      await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 5, reason: "тест" }, team);
      const ids = [uuid(), uuid()];
      for (const id of ids) await m.money.createGift(org, { id, tokenHmac: id, by: null, recipientEnc: "v1.1.x.x" }, manager);
      await m.money.revokeGift(org, ids[1]!, manager);
      await start(org, { origin: "gift", pay: "gift", linkId: ids[0], ownerId: await m.account() });
      const marks = await m.care.giftMarks(org);
      expect(marks).toHaveLength(1);
      expect(marks[0]!.startedAt).toBeTruthy();
    });
  });

  describe("печать", () => {
    const setup = async (n = 5) => {
      const org = await m.org();
      await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 3, reason: "тест" }, team);
      if (n) await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "print", n, reason: "тест" }, team);
      return { org, book: await start(org) };
    };
    const units = async (org: string) => {
      const b = (await m.money.balance(org)).find((r) => r.unit === "print");
      return [b?.available ?? 0, b?.held ?? 0];
    };
    const order = (org: string, bookId: string, copies = 2, id = uuid()) => m.care.createPrint(org, { id, bookId, copies, deliveryEnc: "v1.secret", by: null }, manager).then((r) => ({ r, id }));
    afterEach(async () => expect(await m.money.mismatches()).toBe(0));

    it("новая → в печати → отправлена → вручена: единицы отложены, потом потрачены один раз, адрес стёрт", async () => {
      const { org, book } = await setup();
      const { r, id } = await order(org, book.id);
      expect(r).toBe("ok");
      expect((await order(org, book.id, 2, id)).r).toBe("ok"); // форму отправили дважды
      expect(await units(org)).toEqual([3, 2]);
      expect(await m.care.movePrintTo(id, "sent", team)).toBe("bad"); // через ступеньку нельзя
      expect(await m.care.movePrintTo(id, "printing", team)).toBe("ok");
      expect(await m.care.movePrintTo(id, "printing", team)).toBe("bad");
      expect(await units(org)).toEqual([3, 0]);
      expect(await m.care.cancelPrint(org, id, manager)).toBe("late");
      expect(await m.care.movePrintTo(id, "sent", team)).toBe("ok");
      expect(await m.delivery(id)).toBe("v1.secret");
      expect(await m.care.movePrintTo(id, "handed", team)).toBe("ok");
      expect(await m.delivery(id)).toBe("");
      expect(await units(org)).toEqual([3, 0]);
      expect((await m.care.prints(org)).map((p) => [p.status, p.copies, p.bookNumber])).toEqual([["handed", 2, book.number]]);
      expect((await m.log(org)).filter((a) => a.startsWith("print"))).toEqual(["print_ordered", "print_printing", "print_sent", "print_handed"]);
    });

    it("отмена новой заявки возвращает единицы, второй раз — ничего", async () => {
      const { org, book } = await setup();
      const { id } = await order(org, book.id, 5);
      expect(await units(org)).toEqual([0, 5]);
      expect((await order(org, book.id, 1)).r).toBe("empty");
      expect(await m.care.prints(org)).toHaveLength(1); // отказ не оставил заявки
      expect(await m.care.cancelPrint(org, id, manager)).toBe("ok");
      expect(await m.care.cancelPrint(org, id, manager)).toBe("late");
      expect(await units(org)).toEqual([5, 0]);
      expect(await m.delivery(id)).toBe("");
      for (const to of ["printing", "sent", "handed"] as const) expect(await m.care.movePrintTo(id, to, team)).toBe("bad");
    });

    it("чужая книга и чужая заявка — как несуществующие; закрывающемуся центру — отказ", async () => {
      const [a, b] = [await setup(), await setup()];
      expect((await order(a.org, b.book.id)).r).toBe("gone");
      const { id } = await order(b.org, b.book.id);
      expect(await m.care.cancelPrint(a.org, id, manager)).toBe("gone");
      expect((await order(a.org, a.book.id, 1, id)).r).toBe("gone"); // id чужой заявки
      expect(await m.care.prints(a.org)).toEqual([]);
      expect(await units(a.org)).toEqual([5, 0]);
      expect(await units(b.org)).toEqual([3, 2]);
      expect((await order(await m.org("balance", "leaving"), a.book.id)).r).toBe("closed");
      expect(await m.care.movePrintTo(uuid(), "printing", team)).toBe("gone");
    });

    it("семья удалила книгу до печати: печатать нельзя, отменить можно, единицы вернулись", async () => {
      const { org, book } = await setup();
      const { id } = await order(org, book.id);
      await m.remove(book.family_id!);
      expect(await m.care.movePrintTo(id, "printing", team)).toBe("no_book");
      expect(await m.care.teamPrint(id)).toMatchObject({ bookGone: true, orgName: `Центр ${org}`, bookNumber: book.number });
      expect(await m.care.movePrintTo(id, "cancelled", team)).toBe("ok");
      expect((await units(org))[1]).toBe(0);
    });

    it.each(["family", "detached", "closed"] as const)("заказали печать, потом книга ушла от центра (%s): печатать её новое содержимое нельзя, единицы вернулись", async (custody) => {
      const { org, book } = await setup();
      const { id } = await order(org, book.id);
      await m.set(book.id, { custody });
      expect(await m.care.movePrintTo(id, "printing", team)).toBe("no_book");
      expect((await m.care.teamPrints("new", 1000)).find((p) => p.id === id)).toMatchObject({ bookGone: true });
      expect(await m.care.movePrintTo(id, "cancelled", team)).toBe("ok");
      expect(await units(org)).toEqual([5, 0]);
    });

    it("центр без баланса: заявка проходит, журнал баланса пуст", async () => {
      const org = await m.org("free");
      const { r, id } = await order(org, (await start(org)).id);
      expect(r).toBe("ok");
      expect(await m.care.movePrintTo(id, "printing", team)).toBe("ok");
      expect(await m.money.history(org, 10)).toEqual([]);
      expect((await m.care.teamPrints("printing", 1000)).find((p) => p.id === id)).toMatchObject({ free: true, org_id: org });
    });
  });

  describe("обращения", () => {
    const ask = (org: string, topic: "pay" | "kiosk" | "book" | "other", bookNumber: number | null = null, id = uuid()) =>
      m.care.createTicket(org, { id, topic, bookNumber, by: null, message: { id, bodyEnc: "v1.q" } }, manager).then((r) => ({ ...r, id }));

    it("вопрос → ответ → дописали → закрыли → снова открыли", async () => {
      const org = await m.org("free");
      const book = await start(org);
      const { id, number, made } = await ask(org, "book", book.number);
      expect([typeof number, made]).toEqual(["number", true]);
      expect((await ask(org, "book", null, id)).made).toBe(false);
      expect(await m.care.ticket(org, id, true)).toMatchObject({ ticket: { status: "new", bookNumber: book.number, topic: "book" }, messages: [{ author: "center", body_enc: "v1.q" }] });
      const answer = { id: uuid(), bodyEnc: "v1.a" };
      expect(await m.care.teamReply(id, answer, team)).toMatchObject({ made: true, ticket: { status: "answered", orgName: `Центр ${org}` } });
      expect(await m.care.teamReply(id, answer, team)).toMatchObject({ made: false });
      expect(await m.care.reply(org, id, { id: uuid(), bodyEnc: "v1.q2" }, true, manager)).toMatchObject({ made: true });
      const now = (await m.care.ticket(org, id, true))!;
      expect([now.ticket.status, now.messages.map((x) => x.author)]).toEqual(["new", ["center", "team", "center"]]);
      expect(await m.care.close(org, id, true, manager)).toBe(true);
      expect((await m.care.tickets(org, true))[0]!.status).toBe("closed");
      await m.care.reply(org, id, { id: uuid(), bodyEnc: "v1.q3" }, true, manager);
      expect((await m.care.tickets(org, true))[0]!.status).toBe("new");
      expect(await m.care.teamClose(id, team)).toBe(true);
      expect((await m.log(org)).filter((a) => a.startsWith("ticket"))).toEqual(["ticket_created", "ticket_answered", "ticket_replied", "ticket_closed", "ticket_replied", "ticket_closed"]);
    });

    it("тему «Оплата» без права не видно, не открыть, не дописать и не закрыть", async () => {
      const org = await m.org("free");
      const { id } = await ask(org, "pay");
      await ask(org, "kiosk");
      expect((await m.care.tickets(org, false)).map((x) => x.topic)).toEqual(["kiosk"]);
      expect(await m.care.tickets(org, true)).toHaveLength(2);
      expect(await m.care.ticket(org, id, false)).toBeNull();
      expect(await m.care.reply(org, id, { id: uuid(), bodyEnc: "v1.x" }, false, manager)).toBeNull();
      expect(await m.care.close(org, id, false, manager)).toBe(false);
      expect((await m.care.ticket(org, id, true))!.messages).toHaveLength(1);
    });

    it("чужое обращение — как несуществующее; номер чужой книги не привязывается; номера не повторяются", async () => {
      const [a, b] = [await m.org("free"), await m.org("free")];
      await start(b);
      const { id, number } = await ask(a, "other", 1);
      expect((await ask(b, "other")).number).toBeGreaterThan(number!);
      expect((await m.care.ticket(a, id, true))!.ticket.bookNumber).toBeNull();
      expect(await m.care.ticket(b, id, true)).toBeNull();
      expect(await m.care.reply(b, id, { id: uuid(), bodyEnc: "v1.x" }, true, manager)).toBeNull();
      expect(await m.care.close(b, id, true, manager)).toBe(false);
      expect((await ask(b, "other", null, id)).number).toBeUndefined(); // id занят чужим
      expect(await m.care.tickets(b, true)).toHaveLength(1);
    });
  });
});

it("срок ответа считается от первого сообщения после ответа команды", () => {
  const c = (at: string) => ({ author: "center", at });
  expect(askedAt([c("1"), c("2")], "0")).toBe("1");
  expect(askedAt([c("1"), { author: "team", at: "2" }, c("4"), c("3")], "0")).toBe("3");
});

it("заявка идёт только вперёд", () => {
  expect(PRINT_NEXT).toEqual({ new: ["printing", "cancelled"], printing: ["sent"], sent: ["handed"], handed: [], cancelled: [] });
});
