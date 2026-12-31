// П6 (#2167): заявка центра идёт за заказом общей очереди одной транзакцией. Главное — единица печати: потрачена и возвращена ровно один раз,
// что бы ни случилось с заказом дальше (отмена, брак, перепечатка, двойное нажатие). «Память = Kysely (PGlite)», проверки одни и те же.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryFamilyStore } from "@/lib/db/access";
import { newPrintMemory, partnerRow } from "@/lib/db/print/memory";
import { MemoryPrintOrders } from "@/lib/db/print/orders/memory";
import { SqlPrintOrders } from "@/lib/db/print/orders/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { PrintMoveInput, PrintOrderStore } from "@/lib/print/orders";
import type { PrintStatus } from "@/lib/types";
import { MemoryCenterStore } from "../memory";
import { MemoryMoneyStore } from "../money/memory";
import { SqlMoneyStore } from "../money/sql";
import type { MoneyStore } from "../money/types";
import { SqlCenterStore } from "../sql";
import type { CenterStore } from "../types";
import { MemoryCareStore } from "./memory";
import { printPath } from "./rules";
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
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1,print_partners_v1"));
afterEach(() => vi.unstubAllEnvs());

const manager = { kind: "manager" as const, ref: null };
const team = { kind: "support" as const, ref: "op-1" };
const uuid = () => crypto.randomUUID();
const elder = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1941, birth_place: null } };
let seq = 0;
const nextOrg = () => `cprint${String(++seq).padStart(6, "0")}`;

interface Made {
  center: CenterStore;
  money: MoneyStore;
  care: CareStore;
  orders: PrintOrderStore;
  org(): Promise<string>;
  partner(): Promise<string>;
  leave(bookId: string): Promise<void>;
  log(org: string): Promise<string[]>;
  delivery(id: string): Promise<string>;
}

function memory(): Made {
  const families = new MemoryFamilyStore();
  const center = new MemoryCenterStore({ families: () => families.families, create: () => families, ownerOf: () => null, setOwner: () => undefined, consents: () => ({ add: async () => undefined }) as never, grant: async () => undefined });
  const care = new MemoryCareStore(center, { family: (id) => families.families.get(id) ?? null, tellers: () => families.storytellers.values(), stories: () => families.stories.values() });
  const m = newPrintMemory();
  return {
    center,
    care,
    money: new MemoryMoneyStore(center, { firstChapter: async () => null, grant: async () => undefined, revoke: async () => undefined, linkOrg: async () => undefined, has: async () => false, families: () => families }),
    orders: new MemoryPrintOrders(m, undefined, (id, to, actor) => care.followPrint(id, to, actor)),
    async org() {
      const id = nextOrg();
      center.addOrg({ id, name: `Центр ${id}`, billing: "balance", status: "active" as never });
      return id;
    },
    async partner() {
      const row = partnerRow();
      m.print_partners.push(row);
      return row.id;
    },
    leave: async (id) => void Object.assign(center.rows.get(id)!, { custody: "family" }),
    log: async (org) => center.events.filter((e) => e.orgId === org).map((e) => e.action),
    delivery: async (id) => care.printMap.get(id)!.delivery_enc,
  };
}

function kysely(): Made {
  return {
    center: new SqlCenterStore(db),
    care: new SqlCareStore(db),
    money: new SqlMoneyStore(db),
    orders: new SqlPrintOrders(db),
    async org() {
      const id = nextOrg();
      await pg.query("insert into orgs (id, name, kind, country, status, billing) values ($1, $2, 'community', 'KZ', 'active', 'balance')", [id, `Центр ${id}`]);
      return id;
    },
    partner: async () => (await pg.query<{ id: string }>("insert into print_partners (name, status) values ('Тестовая типография', 'active') returning id")).rows[0]!.id,
    leave: async (id) => void (await pg.query("update org_books set custody = 'family' where id = $1", [id])),
    log: async (org) => (await pg.query<{ action: string }>("select action from org_events where org_id = $1 order by at, id", [org])).rows.map((r) => r.action),
    delivery: async (id) => (await pg.query<{ delivery_enc: string }>("select delivery_enc from org_prints where id = $1", [id])).rows[0]!.delivery_enc,
  };
}

it("дорога заявки за заказом: вперёд — по ступенькам, назад и мимо отмены — никак", () => {
  const go = (a: PrintStatus, b: PrintStatus) => printPath(a, b);
  expect(go("new", "printing")).toEqual(["printing"]);
  expect(go("new", "handed")).toEqual(["printing", "sent", "handed"]);
  expect(go("sent", "printing")).toEqual([]); // перепечатка: единицы уже потрачены
  expect(go("handed", "handed")).toEqual([]);
  expect(go("new", "cancelled")).toEqual(["cancelled"]);
  expect(go("printing", "cancelled")).toBeNull();
  expect(go("cancelled", "printing")).toBeNull();
});

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("П6, заявка центра в общей очереди: %s", (where, make) => {
  let m: Made;
  beforeEach(() => void (m = make()));
  afterEach(async () => expect(await m.money.mismatches()).toBe(0));

  let n = 0;
  const go = (id: string, move: PrintMoveInput["move"], o: Partial<PrintMoveInput> = {}) => m.orders.move({ id, move, side: "us", key: `k${++n}`, ...o });
  const units = async (org: string) => {
    const b = (await m.money.balance(org)).find((r) => r.unit === "print");
    return [b?.available ?? 0, b?.held ?? 0];
  };
  /** Центр, у него 5 печатных, заявка на 2 экземпляра и её заказ печати */
  async function setup() {
    const org = await m.org();
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 1, reason: "тест" }, team);
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "print", n: 5, reason: "тест" }, team);
    const { book } = await m.center.createBook(org, { family: elder, origin: "kiosk", actor: { kind: "pin", ref: null } });
    const id = uuid();
    expect(await m.care.createPrint(org, { id, bookId: book.id, copies: 2, deliveryEnc: "v1.secret", by: null }, manager)).toBe("ok");
    const { order } = await m.orders.create({ source: "center", orgPrintId: id, orgRef: org, familyId: book.family_id, country: "KZ", kind: "standard", copies: 2 });
    return { org, book, id, order };
  }
  const at = async (org: string) => (await m.care.prints(org))[0]!.status;

  it("одна заявка — один заказ, сколько ни повторяй", async () => {
    const { org, book, id, order } = await setup();
    const again = await m.orders.create({ source: "center", orgPrintId: id, orgRef: org, familyId: book.family_id, country: "KZ", kind: "standard", copies: 2 });
    expect(again).toMatchObject({ created: false, order: { id: order.id, source: "center", org_ref: org } });
    expect((await m.orders.byOrgPrint(id))?.id).toBe(order.id);
  });

  it("путь до «Доставлен»: единицы потрачены один раз, адрес стёрт, центр видит только свои слова", async () => {
    const { org, id, order } = await setup();
    await go(order.id, "take");
    await go(order.id, "file_ok");
    expect(await units(org)).toEqual([3, 2]);
    const start = await go(order.id, "start_print", { key: "start" });
    expect(start).toMatchObject({ ok: true, order: { status: "printing" } });
    expect(await go(order.id, "start_print", { key: "start" })).toMatchObject({ ok: true, repeated: true }); // двойное нажатие
    expect([await units(org), await at(org)]).toEqual([[3, 0], "printing"]);
    expect(await m.care.cancelPrint(org, id, manager)).toBe("late");
    expect(await go(order.id, "cancel", { reason: "x" })).toEqual({ ok: false, code: "not_allowed" });
    await go(order.id, "ready");
    await go(order.id, "send", { tracking: "KZ1" });
    expect([await at(org), await m.delivery(id)]).toEqual(["sent", "v1.secret"]);
    await go(order.id, "deliver");
    expect([await at(org), await m.delivery(id), await units(org)]).toEqual(["handed", "", [3, 0]]);
    expect((await m.log(org)).filter((a) => a.startsWith("print"))).toEqual(["print_ordered", "print_printing", "print_sent", "print_handed"]);
  });

  it("брак и перепечатка: та же заявка, вторая единица не тратится", async () => {
    const { org, order } = await setup();
    for (const move of ["take", "file_ok", "start_print", "ready"] as const) await go(order.id, move);
    await go(order.id, "send", { tracking: "KZ1" });
    await go(order.id, "defect", { reason: "перепутаны страницы" });
    expect(await go(order.id, "reprint")).toMatchObject({ ok: true, order: { status: "printing", reprints: 1 } });
    expect([await units(org), await at(org)]).toEqual([[3, 0], "sent"]);
    await go(order.id, "ready");
    await go(order.id, "send", { tracking: "KZ2" });
    expect(await go(order.id, "deliver")).toMatchObject({ ok: true, order: { status: "delivered" } });
    expect([await units(org), await at(org)]).toEqual([[3, 0], "handed"]);
  });

  it("отменили заказ — единицы вернулись один раз; отменённую заявку в печать не взять", async () => {
    const a = await setup();
    expect(await go(a.order.id, "cancel", { reason: "центр попросил" })).toMatchObject({ ok: true, order: { status: "cancelled" } });
    expect([await units(a.org), await at(a.org)]).toEqual([[5, 0], "cancelled"]);
    expect(await go(a.order.id, "cancel", { reason: "ещё раз" })).toMatchObject({ ok: false });
    expect(await units(a.org)).toEqual([5, 0]);

    const b = await setup();
    await go(b.order.id, "take");
    await go(b.order.id, "file_ok");
    expect(await m.care.cancelPrint(b.org, b.id, manager)).toBe("ok"); // центр успел раньше
    const events = (await m.orders.events(b.order.id)).length;
    expect(await go(b.order.id, "start_print")).toEqual({ ok: false, code: "order_closed" });
    expect(await m.orders.get(b.order.id)).toMatchObject({ status: "file_ok" }); // отказ ничего не записал
    expect(await m.orders.events(b.order.id)).toHaveLength(events);
    expect(await go(b.order.id, "cancel", { reason: "центр отменил" })).toMatchObject({ ok: true });
    expect(await units(b.org)).toEqual([5, 0]);
  });

  it("книга ушла от центра до печати: печатать нельзя, отменить можно", async () => {
    const { org, book, order } = await setup();
    await go(order.id, "take");
    await go(order.id, "file_ok");
    await m.leave(book.id);
    expect(await go(order.id, "start_print")).toEqual({ ok: false, code: "order_closed" });
    expect(await units(org)).toEqual([3, 2]);
    await go(order.id, "cancel", { reason: "книгу забрала семья" });
    expect(await units(org)).toEqual([5, 0]);
  });

  it("файл и отметка «дороже пакета» записываются один раз", async () => {
    const { order } = await setup();
    const file = (pages: number) => ({ id: uuid(), pages, bw: pages, color: 0, photo: 0 });
    const first = file(200);
    expect(await m.orders.attachFile(order.id, first, true)).toBe(true);
    expect(await m.orders.get(order.id)).toMatchObject({ file_id: first.id, pages: 200, over_package: true, rev: order.rev + 1, status: "paid" });
    expect(await m.orders.attachFile(order.id, file(80), false)).toBe(false);
    expect(await m.orders.attachFile(uuid(), file(80), false)).toBe(false);
    expect(await m.orders.get(order.id)).toMatchObject({ file_id: first.id, over_package: true });
    await go(order.id, "take");
    await go(order.id, "file_ok");
    await go(order.id, "start_print");
    expect((await m.orders.list({ source: "center", statuses: ["printing"], limit: 500 })).some((o) => o.id === order.id)).toBe(true);
  });

  it("партнёр ведёт заказ сам: в журнале центра это команда, чужого партнёра заказ не существует", async () => {
    const { org, order } = await setup();
    const [a, b] = [await m.partner(), await m.partner()];
    await go(order.id, "assign", { assign: { partnerId: a, tariffId: null, sum: 15_400, currency: "KZT", leadDays: 5 } });
    const his = (move: PrintMoveInput["move"], partnerId = a) => go(order.id, move, { side: "partner", partnerId, actor: "Мастер" });
    expect(await his("accept", b)).toEqual({ ok: false, code: "not_found" });
    for (const move of ["accept", "file_ok", "start_print"] as const) expect(await his(move)).toMatchObject({ ok: true });
    expect([await units(org), await at(org)]).toEqual([[3, 0], "printing"]);
    expect(await m.log(org)).toContain("print_printing");
    if (where === "Kysely") expect((await pg.query<{ actor_kind: string }>("select actor_kind from org_events where org_id = $1 and action = 'print_printing'", [org])).rows).toEqual([{ actor_kind: "support" }]);
  });
});
