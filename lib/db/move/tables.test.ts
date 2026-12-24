// А6-1, сторож списка таблиц переезда: каждая таблица public со строками семьи (колонка family_id или внешний ключ на таблицу
// переезда) — в MOVE_TABLES или в EXCLUDED с причиной; порядок не нарушает внешних ключей; ключ = первичный ключ таблицы;
// single — ровно таблицы со ссылкой на себя; dropId — таблицы со счётчиком id. Новая таблица семьи без строки — тест падает:
// допишите её в lib/db/move/tables.ts (иначе переезд её потеряет, а уничтожение старой копии оставит строки).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { migratedPglite } from "@/lib/db/sql/testing/pglite";
import { EXCLUDED, KEPT_LINKS, MOVE_TABLES } from "./tables";

let pg: PGlite;
let tables: { name: string; family: boolean; pk: string[]; idSeq: boolean }[];
let fks: { src: string; dst: string; col: string; del: string }[];

beforeAll(async () => {
  pg = await migratedPglite();
  const t = await pg.query<{ name: string; family: boolean; pk: string | null; id_seq: boolean }>(`
    select c.table_name as name,
      exists (select 1 from information_schema.columns x where x.table_schema = 'public' and x.table_name = c.table_name and x.column_name = 'family_id') as family,
      (select string_agg(k.column_name, ',' order by k.ordinal_position) from information_schema.table_constraints tc
         join information_schema.key_column_usage k on k.constraint_name = tc.constraint_name and k.table_schema = tc.table_schema
        where tc.table_schema = 'public' and tc.table_name = c.table_name and tc.constraint_type = 'PRIMARY KEY') as pk,
      exists (select 1 from information_schema.columns x where x.table_schema = 'public' and x.table_name = c.table_name and x.column_name = 'id'
                and (x.is_identity = 'YES' or x.column_default like 'nextval%')) as id_seq
    from information_schema.tables c where c.table_schema = 'public' and c.table_type = 'BASE TABLE'`);
  tables = t.rows.map((r) => ({ name: r.name, family: r.family, pk: (r.pk ?? "").split(",").filter(Boolean), idSeq: r.id_seq }));
  const f = await pg.query<{ src: string; dst: string; col: string; del: string }>(`
    select replace(conrelid::regclass::text, 'public.', '') as src, replace(confrelid::regclass::text, 'public.', '') as dst,
      (select a.attname::text from pg_attribute a where a.attrelid = conrelid and a.attnum = conkey[1]) as col, confdeltype::text as del
    from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace`);
  fks = f.rows;
}, 120_000);

afterAll(async () => {
  await pg.close();
});

const listed = new Set(MOVE_TABLES.map((t) => t.name));
const pos = (n: string) => MOVE_TABLES.findIndex((t) => t.name === n);

describe("таблицы переезда семьи (А6-1)", () => {
  it("каждая таблица со строками семьи — в MOVE_TABLES или в EXCLUDED с причиной", () => {
    const family = new Set(tables.filter((t) => t.family).map((t) => t.name));
    for (const fk of fks) if (listed.has(fk.dst)) family.add(fk.src);
    const missing = [...family].filter((n) => !listed.has(n) && !EXCLUDED[n]).sort();
    expect(missing, "допишите в lib/db/move/tables.ts").toEqual([]);
    for (const n of [...listed, ...Object.keys(EXCLUDED)]) expect(tables.some((t) => t.name === n), `${n} есть в схеме`).toBe(true);
    for (const n of listed) expect(EXCLUDED[n], `${n} и в списке, и в исключениях`).toBeUndefined();
  });

  // К1: у таблицы центра может не быть ни family_id, ни ссылки на книгу (счета, передачи) — решение о ней всё равно должно быть записано
  it("каждая таблица центра (org_*) названа: переезжает с книгой или остаётся у центра, и чистка старой копии её не трогает", () => {
    const center = tables.map((t) => t.name).filter((n) => n === "orgs" || n.startsWith("org_"));
    expect(center.length).toBeGreaterThan(20);
    expect(center.filter((n) => !listed.has(n) && !EXCLUDED[n]).sort(), "допишите в lib/db/move/tables.ts").toEqual([]);
    expect(center.filter((n) => EXCLUDED[n]?.purge), "данные центра не чистим вместе с книгой").toEqual([]);
  });

  // К1: откат стирает старую копию книги и пишет её заново. Ссылка «on delete set null» из строки, которая не переезжает, при этом молча
  // гаснет — так центр терял книгу. Новая такая ссылка: либо откат её возвращает (KEPT_LINKS), либо здесь записано, что она гаснет по решению.
  it("ссылки на книгу, которые гаснут вместе со старой копией, — в KEPT_LINKS или в списке «гаснет по решению»", () => {
    const LOST = ["rod_discounts.family_id", "rod_discounts.sponsor_family", "rod_events.about_family", "rod_invites.used_by", "rod_members.sponsor_family"];
    const found = fks.filter((f) => f.dst === "families" && f.del === "n" && !listed.has(f.src)).map((f) => `${f.src}.${f.col}`);
    expect(found.sort()).toEqual([...KEPT_LINKS.map((l) => `${l.table}.${l.column}`), ...LOST].sort());
    for (const l of KEPT_LINKS) expect(tables.find((t) => t.name === l.table)!.pk, l.table).toEqual(["id"]);
  });

  it("родители раньше детей (внешние ключи между таблицами переезда)", () => {
    for (const fk of fks) {
      if (fk.src === fk.dst || !listed.has(fk.src) || !listed.has(fk.dst)) continue;
      expect(pos(fk.dst), `${fk.src} → ${fk.dst}`).toBeLessThan(pos(fk.src));
    }
  });

  it("ключ — первичный ключ таблицы; single — ровно ссылки на себя; dropId — счётчик id", () => {
    const selfRef = new Set(fks.filter((f) => f.src === f.dst).map((f) => f.src));
    for (const t of MOVE_TABLES) {
      const s = tables.find((x) => x.name === t.name)!;
      expect([...t.key], t.name).toEqual(s.pk);
      expect(Boolean(t.single), `${t.name}: single`).toBe(selfRef.has(t.name));
      if (t.dropId) expect(s.idSeq, `${t.name}: dropId без счётчика`).toBe(true);
      else if (s.idSeq && t.key.join() === "id") throw new Error(`${t.name}: id со счётчиком — нужен dropId (в приёмнике свой счётчик)`);
    }
  });
});
