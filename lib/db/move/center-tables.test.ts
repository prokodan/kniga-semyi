// #1819, сторож: новая таблица, шифртекст или ссылка на аккаунт у центра без решения «едет / не едет» ломает тест, а не переезд.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { migratedPglite } from "@/lib/db/sql/testing/pglite";
import { CENTER_STAYS, CENTER_TABLES, NOT_ACCOUNTS } from "./center-tables";

let pg: PGlite;
let columns: { t: string; c: string; type: string }[] = [];
let refs: { t: string; c: string; to: string }[] = [];
beforeAll(async () => {
  pg = await migratedPglite();
  columns = (await pg.query<{ t: string; c: string; type: string }>("select table_name as t, column_name as c, data_type as type from information_schema.columns where table_schema = 'public'")).rows;
  refs = (
    await pg.query<{ t: string; c: string; to: string }>(
      "select r.relname as t, a.attname as c, f.relname as to from pg_constraint k join pg_class r on r.oid = k.conrelid join pg_class f on f.oid = k.confrelid join pg_attribute a on a.attrelid = r.oid and a.attnum = k.conkey[1] where k.contype = 'f' and k.connamespace = 'public'::regnamespace",
    )
  ).rows;
}, 120_000);
afterAll(() => pg.close());

const of = (t: string) => columns.filter((x) => x.t === t);

describe("#1819: переезд центра знает все его таблицы", () => {
  it("каждая таблица центра — в списке переезда или с причиной, почему остаётся", () => {
    const all = [...new Set(columns.map((x) => x.t))].filter((t) => t === "orgs" || t.startsWith("org_") || refs.some((r) => r.t === t && (r.to === "orgs" || r.to === "org_books")));
    expect(all.length).toBeGreaterThan(20);
    expect(all.filter((t) => !CENTER_TABLES.some((x) => x.name === t) && !(t in CENTER_STAYS)).sort()).toEqual([]);
    expect([...CENTER_TABLES.map((t) => t.name), ...Object.keys(CENTER_STAYS)].filter((t) => !of(t).length)).toEqual([]);
  });

  it("родители — раньше детей", () => {
    const order = CENTER_TABLES.map((t) => t.name);
    // строка может ссылаться на свою же таблицу (вторая книга из древа): вставка идёт одной командой
    const late = refs.filter((r) => order.includes(r.t) && order.includes(r.to) && r.t !== r.to && order.indexOf(r.to) > order.indexOf(r.t));
    expect(late).toEqual([]);
  });

  it("каждый шифртекст перешифровывается, каждая ссылка на аккаунт и семью названа", () => {
    for (const t of CENTER_TABLES) {
      expect(Object.keys(t.enc ?? {}).sort(), `${t.name}: шифртексты`).toEqual(of(t.name).filter((x) => x.c.endsWith("_enc")).map((x) => x.c).sort());
      const uuids = of(t.name).filter((x) => x.type === "uuid").map((x) => x.c);
      expect(uuids.filter((c) => !NOT_ACCOUNTS.includes(c)).sort(), `${t.name}: аккаунты`).toEqual([...(t.accounts ?? [])].sort());
      expect(uuids.filter((c) => c === "family_id" || c === "charge_family_id").sort(), `${t.name}: семьи`).toEqual([...(t.families ?? [])].sort());
      const cols = of(t.name).map((x) => x.c);
      for (const k of [...t.key, t.select.column, ...(t.number ? [t.number] : [])]) expect(cols, t.name).toContain(k);
    }
  });
});
