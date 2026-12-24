// Ц-контроль (docs/v3/CENTERS.md §15 У1): у центра A есть по строке каждого вида. Центр B знает их id и зовёт все методы,
// которые принимают id, напрямую, в обход экранов. Ничего не вернулось и ни одна строка A не изменилась.
import type { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlCenterBooksStore } from "./books/sql";
import { SqlDeskStore } from "./desk/sql";
import { SqlTabletStore } from "./kiosk/sql";
import { SqlMoneyStore } from "./money/sql";
import { SqlCenterStore } from "./sql";
import { A, B, seedWorld, testAccount, type World } from "./testing/world";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
let w: World;
const actor = { kind: "manager" as const, ref: null };
const id = () => crypto.randomUUID();
const hash = () => id().replaceAll("-", "").repeat(2);
const later = () => new Date(Date.now() + 3_600_000).toISOString();
const rules = () => ({
  now: new Date(),
  closesAt: later(),
  badCodes: 5,
  pauseMs: 60_000,
});

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  w = await seedWorld(pg, db);
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1"));
afterEach(() => vi.unstubAllEnvs());

/** Все строки центра во всех таблицах, где есть org_id, и его карточка. */
async function snapshot(org: string): Promise<Record<string, unknown[]>> {
  const tables = (
    await pg.query<{ t: string }>(
      "select table_name t from information_schema.columns where column_name = 'org_id' and table_schema = 'public' order by 1",
    )
  ).rows.map((r) => r.t);
  expect(tables.length).toBeGreaterThan(8);
  const out: Record<string, unknown[]> = {
    orgs: (await pg.query("select * from orgs where id = $1", [org])).rows,
  };
  for (const t of tables)
    out[t] = (
      await pg.query<{ j: string }>(
        `select to_jsonb(x)::text j from "${t}" x where org_id = $1 order by 1`,
        [org],
      )
    ).rows.map((r) => r.j);
  return out;
}

describe("чужие id: прямые вызовы хранилищ в обход экранов", () => {
  it("центр B с id центра A ничего не получает и ничего не меняет", async () => {
    const [desk, kiosk, books, money, center] = [
      new SqlDeskStore(db),
      new SqlTabletStore(db),
      new SqlCenterBooksStore(db),
      new SqlMoneyStore(db),
      new SqlCenterStore(db),
    ];
    const [staff, chief] = [await testAccount(pg), await testAccount(pg)];
    for (const [account, role] of [
      [staff, "staff"],
      [chief, "manager"],
    ])
      await pg.query(
        "insert into org_members (org_id, account_id, role) values ($1, $2, $3)",
        [A, account, role],
      );
    const invite = id();
    expect(
      await desk.addInvite(
        A,
        {
          id: invite,
          emailHmac: hash(),
          emailEnc: "v1.1.x.x",
          role: "staff",
          tokenHmac: hash(),
          expiresAt: later(),
          createdBy: null,
          actor,
        },
        20,
      ),
    ).toBe(true);
    const [pairing, code] = [hash(), hash()];
    expect(
      await kiosk.addTabletCode(A, {
        codeHmac: pairing,
        name: "Планшет А",
        createdBy: null,
        expiresAt: later(),
        actor,
      }),
    ).toBe(true);
    const tablet = (await kiosk.pair(pairing, hash(), new Date()))!.tabletId;
    const volunteer = await kiosk.addVolunteer(A, "Волонтёр А", code, actor);
    if (volunteer === "taken") throw new Error("taken");
    expect(await kiosk.openDay(A, tablet, code, rules())).toMatchObject({
      r: "ok",
    });
    const elder = id();
    expect(
      await books.addElder(A, {
        id: elder,
        nameEnc: "v1.1.x.x",
        phoneEnc: "v1.1.x.x",
        visitOn: null,
        volunteerId: null,
        deleteAfter: "2027-03-24",
        by: null,
        actor,
      }),
    ).toBe(true);
    const lines = [
      {
        sku: "center_book",
        title: "Цифровая книга",
        qty: 1,
        unitKzt: 11_920,
        totalKzt: 11_920,
      },
    ];
    const invoice = (await money.createInvoice(
      A,
      { lines, totalKzt: 11_920, demo: true, idem: id(), by: null },
      actor,
    ))!.id;
    const [gift, community] = [id(), id()];
    expect(
      await money.createGift(
        A,
        { id: gift, tokenHmac: hash(), by: null, recipientEnc: "v1.1.x.x" },
        actor,
      ),
    ).toBe("ok");
    expect(
      await money.newCommunity(
        A,
        { id: community, tokenHmac: hash(), by: null },
        actor,
      ),
    ).toBe("ok");
    const mine = w.of(A, "recorded");
    const row = (await center.books(A)).find((b) => b.custody === "center")!;

    const before = await snapshot(A);
    const outsider = await testAccount(pg);
    const answers: Record<string, unknown> = {
      "desk.setRole": await desk.setRole(B, staff, "manager", actor),
      "desk.removeMember": await desk.removeMember(B, staff, actor),
      "desk.revokeInvite": await desk.revokeInvite(B, invite, actor),
      "desk.acceptInvite": await desk.acceptInvite(B, invite, outsider),
      "kiosk.revokeTablet": await kiosk.revokeTablet(B, tablet, null, actor),
      "kiosk.openDay": await kiosk.openDay(B, tablet, code, rules()),
      "kiosk.closeDay": await kiosk.closeDay(B, tablet, "volunteer", actor),
      "kiosk.setMode": await kiosk.setMode(B, tablet, "show"),
      "kiosk.setBook": await kiosk.setBook(B, tablet, mine[0]!),
      "kiosk.touch": await kiosk.touch(B, tablet, new Date(Date.now() + 9e6)),
      "kiosk.setCode": await kiosk.setCode(B, volunteer.id, hash(), actor),
      "kiosk.switchOff": await kiosk.switchOff(B, volunteer.id, actor),
      "books.updateElder": await books.updateElder(
        B,
        elder,
        { status: "cancelled" },
        actor,
      ),
      "books.removeElder": await books.removeElder(B, elder, actor),
      "books.setPlan": await Promise.all(
        mine.map((f) => books.setPlan(B, f, "center", actor)),
      ),
      "books.ask": await Promise.all(
        w
          .of(A)
          .map((f) =>
            books.ask(B, f, { staff: true, screen: true }, null, actor),
          ),
      ),
      "money.invoice": await money.invoice(B, invoice),
      "money.cancelInvoice": await money.cancelInvoice(B, invoice, actor),
      "money.revokeGift": await money.revokeGift(B, gift, actor),
      "money.closeCommunity": await money.closeCommunity(B, actor),
      "money.releaseBook": await money.releaseBook(B, row.id, later(), actor),
      "money.takeExtra": await Promise.all(
        mine.map((familyId) =>
          money.takeExtra(B, { familyId, unit: "tale", sku: "tale" }, actor),
        ),
      ),
    };
    expect(answers).toMatchInlineSnapshot(`
      {
        "books.ask": [
          null,
          null,
          null,
          null,
          null,
        ],
        "books.removeElder": false,
        "books.setPlan": [
          null,
          null,
          null,
          null,
        ],
        "books.updateElder": false,
        "desk.acceptInvite": "gone",
        "desk.removeMember": "not_found",
        "desk.revokeInvite": false,
        "desk.setRole": "not_found",
        "kiosk.closeDay": false,
        "kiosk.openDay": {
          "r": "gone",
        },
        "kiosk.revokeTablet": false,
        "kiosk.setBook": false,
        "kiosk.setCode": "not_found",
        "kiosk.setMode": false,
        "kiosk.switchOff": false,
        "kiosk.touch": undefined,
        "money.cancelInvoice": false,
        "money.closeCommunity": false,
        "money.invoice": null,
        "money.releaseBook": false,
        "money.revokeGift": "gone",
        "money.takeExtra": [
          "closed",
          "closed",
          "closed",
          "closed",
        ],
      }
    `);
    expect(await snapshot(A)).toEqual(before);

    // списки B по-прежнему без единой строки A
    const lists = JSON.stringify([
      await desk.members(B),
      await desk.invites(B),
      await desk.events(B, { limit: 100 }),
      await kiosk.tablets(B),
      await kiosk.volunteers(B),
      await books.elders(B),
      await books.eldersToday(B, "2026-12-24"),
      await money.invoices(B),
      await money.links(B),
      await money.history(B, 100),
      await money.waiting(B, later()),
    ]);
    for (const x of [
      staff,
      chief,
      invite,
      tablet,
      volunteer.id,
      elder,
      invoice,
      gift,
      community,
      row.id,
      ...w.of(A),
    ])
      expect(lists).not.toContain(x);
  });
});
