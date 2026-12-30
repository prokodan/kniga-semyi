// А2 (docs/v3/CENTERS.md §18): АКНЦ переходит на баланс кнопкой команды — «память = Kysely (PGlite)». Десять книг приходят один раз, даже если
// нажали дважды сразу; прежние книги остаются бесплатными; сказка и язык открываются книгам центра и только им.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AKNC } from "@/lib/centers/ids";
import { MemoryFamilyStore } from "@/lib/db/access";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { flagFor } from "@/lib/source-flag";
import { MemoryCenterStore } from "../memory";
import { SqlCenterStore } from "../sql";
import type { CenterStore, NewCenterBook } from "../types";
import { MemoryMoneyStore } from "./memory";
import { SqlMoneyStore } from "./sql";
import type { MoneyStore } from "./types";

vi.mock("server-only", () => ({}));
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1,lang_change,lang_kk"));
afterEach(() => vi.unstubAllEnvs());

const team = { kind: "support" as const, ref: null };
const family = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1941, birth_place: null } };
const book = (over: Partial<NewCenterBook> = {}): NewCenterBook => ({ family, origin: "kiosk", actor: { kind: "pin", ref: null }, ...over });
const START = { n: 10, reason: "старт" };

interface Made {
  center: CenterStore;
  money: MoneyStore;
  labs(familyId: string, set?: string[]): Promise<string[]>;
  events(): Promise<number>;
}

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
  center.addOrg({ id: "cother000001", name: "Другой центр", billing: "free" });
  return {
    center,
    money: new MemoryMoneyStore(center, { firstChapter: async () => null, grant: async () => undefined, has: async () => false, revoke: async () => undefined, linkOrg: async () => undefined, families: () => families }),
    async labs(id, set) {
      const f = families.families.get(id)!;
      if (set) f.labs = set;
      return f.labs ?? [];
    },
    events: async () => center.events.filter((e) => e.orgId === AKNC && e.action === "balance_started").length,
  };
}

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  await pg.query("insert into orgs (id, name, kind, country, status, billing) values ('cother000001', 'Другой центр', 'community', 'KZ', 'active', 'free')");
}, 120_000);
afterAll(() => pg.close());

const kysely = (): Made => ({
  center: new SqlCenterStore(db),
  money: new SqlMoneyStore(db),
  async labs(id, set) {
    if (set) await pg.query("update families set labs = $2 where id = $1", [id, set]);
    return (await pg.query<{ labs: string[] }>("select labs from families where id = $1", [id])).rows[0]!.labs;
  },
  events: async () => (await pg.query("select 1 from org_events where org_id = 'aknc' and action = 'balance_started'")).rows.length,
});

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("АКНЦ переходит на баланс: %s", (_, make) => {
  it("десять книг один раз; прежние книги бесплатны; сказка и язык — только книгам АКНЦ", async () => {
    const m = make();
    const open = async (id: string) => {
      const ctx = { familyId: id, labs: await m.labs(id), source: "kiosk" as const };
      return [flagFor("lang_kk", ctx), flagFor("lang_change", ctx), flagFor("spoken_kk", ctx)];
    };
    const old = await m.center.createBook(AKNC, book());
    const oldId = old.book.family_id!;
    await m.labs(oldId, ["!lang_change", "!lang_kk", "!tales_v2", "third_lang"]); // снимок киоска, каким он был до 2C-5
    const other = await m.center.createBook("cother000001", book());
    expect(await open(oldId)).toEqual([false, false, false]);
    expect(await m.money.adjust(AKNC, { id: crypto.randomUUID(), kind: "grant", unit: "book", ...START }, team)).toBe(false); // баланса ещё нет

    // два нажатия сразу и ещё одно потом
    const r = await Promise.all([m.money.startBalance(AKNC, START, team), m.money.startBalance(AKNC, START, team)]);
    expect(r.sort()).toEqual(["already", "ok"]);
    expect(await m.money.startBalance(AKNC, START, team)).toBe("already");
    expect((await m.center.org(AKNC))!.billing).toBe("balance");
    expect(await m.money.balance(AKNC)).toMatchObject([{ unit: "book", available: 10, held: 0 }]);
    expect((await m.money.history(AKNC, 5)).map((x) => [x.kind, x.d_available, x.reason])).toEqual([["grant", 10, "старт"]]);
    expect(await m.money.mismatches()).toBe(0);
    expect(await m.events()).toBe(1);

    // прежняя книга: сказка и язык открыты, остальные метки целы, за неё ничего не спишется
    expect(await open(oldId)).toEqual([true, true, false]);
    expect(await m.labs(oldId)).toEqual(["center_extras", "third_lang"]);
    expect((await m.center.book(AKNC, oldId))!.paid).toBe("none");
    expect(await m.money.charge(100)).toMatchObject({ spent: 0, again: 0 });
    expect(await m.labs(other.book.family_id!)).toEqual([]);

    // новая книга АКНЦ: отложена с баланса, сказка и язык открыты сразу
    const next = await m.center.createBook(AKNC, book());
    expect(next.book.paid).toBe("held");
    expect(await open(next.book.family_id!)).toEqual([true, true, false]);
    expect(await m.money.balance(AKNC)).toMatchObject([{ available: 9, held: 1 }]);

    // флаг центров выключили — как до А2
    vi.stubEnv("FLAGS_ON", "lang_change,lang_kk");
    expect(await open(oldId)).toEqual([false, false, false]);
  });

  it("до перехода новые книги АКНЦ — без меток; центра нет — «gone»", async () => {
    const m = make();
    expect(await m.money.startBalance("cnone0000001", START, team)).toBe("gone");
    const b = await m.center.createBook("cother000001", book());
    expect(await m.labs(b.book.family_id!)).toEqual([]);
  });
});
