// В2c (#1507): база-заглушка Supabase в памяти для eval версий книги — те вызовы, что делает область book
// (lib/db/book/supabase.ts). Та же, что в eval/parity/editions-book.test.ts (В1b): сборщик глав идёт настоящий.
import type { SupabaseClient } from "@supabase/supabase-js";

export type Row = Record<string, unknown>;

export function fakeDb(tables: Record<string, Row[]>) {
  let n = 0;
  let clock = Date.parse("2026-12-18T10:00:00Z");
  const from = (table: string) => {
    const all = (tables[table] ??= []);
    const filters: ((r: Row) => boolean)[] = [];
    let op: "select" | "delete" | "update" = "select";
    let patch: Row = {};
    const pick = () => all.filter((r) => filters.every((f) => f(r)));
    const exec = () => {
      const rows = pick();
      if (op === "delete") for (const r of rows) all.splice(all.indexOf(r), 1);
      if (op === "update") for (const r of rows) Object.assign(r, patch, { updated_at: new Date((clock += 1000)).toISOString() });
      return { data: op === "update" ? rows.map((r) => ({ id: r.id })) : op === "select" ? rows.map((r) => ({ ...r })) : null, error: null };
    };
    const q = {
      select: () => q,
      eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), q),
      neq: (k: string, v: unknown) => (filters.push((r) => r[k] !== v), q),
      is: (k: string, v: unknown) => (filters.push((r) => (r[k] ?? null) === v), q),
      in: (k: string, v: unknown[]) => (filters.push((r) => v.includes(r[k])), q),
      gt: (k: string, v: string) => (filters.push((r) => String(r[k] ?? "") > v), q),
      not: (k: string, _op: string, v: unknown) => (filters.push((r) => (r[k] ?? null) !== v), q),
      match: (m: Row) => (filters.push((r) => Object.entries(m).every(([k, v]) => r[k] === v)), q),
      order: () => q,
      limit: () => q,
      delete: () => ((op = "delete"), q),
      update: (p: Row) => ((op = "update"), (patch = p), q),
      maybeSingle: async () => ({ data: pick()[0] ? { ...pick()[0] } : null, error: null }),
      upsert: async (row: Row, o: { onConflict: string }) => {
        const required = table === "book_chapters" ? ["family_id", "storyteller_id", "block", "source_hash"] : [];
        const missing = required.find((k) => row[k] === undefined || row[k] === null);
        if (missing) return { error: { message: `null value in column "${missing}"` } };
        const keys = o.onConflict.split(",");
        const found = all.find((r) => keys.every((k) => r[k] === row[k]));
        const at = new Date((clock += 1000)).toISOString();
        if (found) Object.assign(found, row, { updated_at: at });
        else all.push({ id: `row-${(n += 1)}`, captions: [], checks: [], gaps: [], scores: {}, story_order: [], attempts: 0, status: "assembling", manual: [], created_at: at, updated_at: at, ...row });
        return { error: null };
      },
      then: (ok: (v: { data: Row[] | null; error: null }) => unknown) => Promise.resolve(exec()).then(ok),
    };
    return q;
  };
  return { db: { from } as unknown as SupabaseClient, tables };
}
