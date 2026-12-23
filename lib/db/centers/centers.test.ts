// Ц1, сторож: списки значений в lib/types/centers.ts — ровно те, что в check миграции; закрыты от anon; журналы только пополняются;
// аккаунт сотрудника центра переживает переезд и очистку последней личной книги (ACCOUNT_KEEP).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { Db } from "@/lib/db/sql/core";
import { soleAccounts } from "@/lib/db/sql/move";
import * as T from "@/lib/types/centers";
import { AKNC, isOrgId, newOrgId, orgIdOf, orgRefsOf } from "@/lib/centers/ids";

let pg: PGlite;
let db: Db;
const checks = new Map<string, string[]>();

beforeAll(async () => {
  pg = await migratedPglite();
  db = pgliteDb(pg).db;
  const r = await pg.query<{ tbl: string; col: string; def: string }>(`
    select replace(c.conrelid::regclass::text, 'public.', '') as tbl, a.attname as col, pg_get_constraintdef(c.oid) as def
    from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'c' and array_length(c.conkey, 1) = 1 and c.conrelid::regclass::text like '%org%'`);
  for (const x of r.rows) {
    if (!x.def.includes("ANY")) continue;
    checks.set(`${x.tbl}.${x.col}`, [...x.def.matchAll(/'([a-z_]+)'::text/g)].map((m) => m[1]!));
  }
}, 120_000);

afterAll(async () => {
  await pg.close();
});

const LISTS: Record<string, readonly string[]> = {
  "orgs.kind": T.ORG_KINDS,
  "orgs.status": T.ORG_STATUSES,
  "orgs.billing": T.ORG_BILLINGS,
  "org_brand.color": T.ORG_COLORS,
  "org_brand.idle": T.ORG_IDLES,
  "org_members.role": T.MEMBER_ROLES,
  "org_invites.role": T.MEMBER_ROLES,
  "org_tablets.mode": T.TABLET_MODES,
  "org_days.closed_by": T.DAY_CLOSERS,
  "org_books.origin": T.BOOK_ORIGINS,
  "org_books.plan": T.BOOK_PLANS,
  "org_books.custody": T.CUSTODIES,
  "org_books.paid": T.BOOK_PAIDS,
  "org_show_consents.by": T.CONSENT_BY,
  "org_handovers.kind": T.HANDOVER_KINDS,
  "org_handovers.status": T.HANDOVER_STATUSES,
  "org_elders.status": T.ELDER_STATUSES,
  "org_links.kind": T.ORG_LINK_KINDS,
  "org_links.status": T.ORG_LINK_STATUSES,
  "org_balance.unit": T.BALANCE_UNITS,
  "org_balance_log.unit": T.BALANCE_UNITS,
  "org_balance_log.kind": T.BALANCE_KINDS,
  "org_invoices.status": T.INVOICE_STATUSES,
  "org_prints.status": T.PRINT_STATUSES,
  "org_tickets.topic": T.TICKET_TOPICS,
  "org_tickets.status": T.TICKET_STATUSES,
  "org_events.actor_kind": T.ORG_ACTOR_KINDS,
};
/** Списки, у которых нет отдельного типа: значения живут рядом с одной таблицей. */
const LOCAL = new Set(["org_access_requests.answer", "org_ticket_messages.author"]);

describe("типы центров = миграция", () => {
  it("каждый список совпадает с check, новых check без списка нет", () => {
    for (const [col, list] of Object.entries(LISTS)) expect([...(checks.get(col) ?? [])].sort(), col).toEqual([...list].sort());
    expect([...checks.keys()].filter((c) => !LISTS[c] && !LOCAL.has(c))).toEqual([]);
  });

  it("АКНЦ — обычный центр без баланса, с общим PIN; строк книг миграция не создаёт", async () => {
    const o = await pg.query("select id, status, billing, pin_login from orgs");
    expect(o.rows).toEqual([{ id: AKNC, status: "active", billing: "free", pin_login: true }]);
    expect((await pg.query("select 1 from org_books")).rows).toEqual([]);
  });

  it("RLS включён на всех таблицах org_*; журналы сервер не правит и не чистит", async () => {
    const open = await pg.query("select relname from pg_class where relkind = 'r' and relname ~ '^org(s|_)' and not relrowsecurity");
    expect(open.rows).toEqual([]);
    for (const t of ["org_show_consents", "org_balance_log", "org_ticket_messages", "org_events"]) {
      const r = await pg.query<{ ins: boolean; upd: boolean; del: boolean }>(
        `select has_table_privilege('service_role', 'public.${t}', 'insert') as ins, has_table_privilege('service_role', 'public.${t}', 'update') as upd,
                has_table_privilege('service_role', 'public.${t}', 'delete') as del`,
      );
      expect(r.rows[0], t).toEqual({ ins: true, upd: false, del: false });
    }
  });
});

describe("id центра", () => {
  it("старое имя АКНЦ — псевдоним; мусор не превращается в АКНЦ", () => {
    expect(orgIdOf("akcc")).toBe(AKNC);
    expect(orgIdOf(" AKNC ")).toBe(AKNC);
    for (const bad of [null, undefined, "", "a", "1abc", "a b", "akcc;", "../x"]) expect(orgIdOf(bad)).toBeNull();
    expect(orgRefsOf(AKNC)).toEqual(["aknc", "akcc"]);
    expect(orgRefsOf("cabc")).toEqual(["cabc"]);
  });
  it("новый id подходит под check базы и не повторяется", () => {
    const ids = new Set(Array.from({ length: 50 }, newOrgId));
    expect(ids.size).toBe(50);
    for (const id of ids) expect(isOrgId(id)).toBe(true);
  });
});

describe("аккаунт сотрудника центра", () => {
  it("не «сирота» при переезде и очистке последней книги", async () => {
    const [a, b] = [crypto.randomUUID(), crypto.randomUUID()];
    for (const id of [a, b]) await pg.query("insert into accounts (id, email_hmac, email_enc) values ($1, $2, 'v1.1.x.x')", [id, id.replaceAll("-", "").repeat(2)]);
    await pg.query("insert into org_members (org_id, account_id, role) values ('aknc', $1, 'manager')", [a]);
    expect(await soleAccounts(db, [a, b], null)).toEqual([b]);
  });
});
