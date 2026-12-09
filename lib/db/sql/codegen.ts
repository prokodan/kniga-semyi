// А3в: типы схемы для Kysely — из миграций, без доступа к базе. Миграции применяются в PGlite (как npm run db:check),
// колонки читаются из information_schema, текст lib/db/sql/schema.ts собирается здесь. Запуск: npm run db:types.
// Тест schema.test.ts падает, если schema.ts устарел (новая миграция без npm run db:types).
import type { PGlite } from "@electric-sql/pglite";

export type ColumnRow = {
  table_name: string;
  column_name: string;
  is_nullable: "YES" | "NO";
  udt_name: string;
  column_default: string | null;
  is_identity: "YES" | "NO";
  identity_generation: "ALWAYS" | "BY DEFAULT" | null;
  is_generated: "ALWAYS" | "NEVER";
};

const BASE: Record<string, string> = {
  text: "string",
  varchar: "string",
  bpchar: "string",
  citext: "string",
  uuid: "string",
  bool: "boolean",
  int2: "number",
  int4: "number",
  int8: "number",
  float4: "number",
  float8: "number",
  numeric: "Numeric",
  json: "Json",
  jsonb: "Json",
  timestamptz: "Timestamp",
  timestamp: "Timestamp",
  date: "string",
  bytea: "Buffer",
  inet: "string",
  interval: "string",
};

/** Тип колонки (без null / Generated). Перечисления — объединение строк. Неизвестное — unknown (видно в ревью). */
export function tsType(udt: string, enums: Map<string, string[]>): string {
  if (udt.startsWith("_")) {
    const inner = tsType(udt.slice(1), enums);
    return /^[A-Za-z]+$/.test(inner) ? `${inner}[]` : `(${inner})[]`;
  }
  const e = enums.get(udt);
  if (e) return e.map((l) => JSON.stringify(l)).join(" | ");
  return BASE[udt] ?? "unknown";
}

const pascal = (s: string) => s.replace(/(^|_)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** Типы, у которых чтение и запись различаются: [чтение, запись]. */
const SPLIT: Record<string, [string, string]> = {
  Timestamp: ["string", "string | Date"],
  Numeric: ["string", "string | number"],
  Json: ["JsonValue", "JsonParam"],
};

/** Тип колонки целиком: null, default / identity (необязательна при вставке), generated always (только чтение). */
export function columnType(c: ColumnRow, enums: Map<string, string[]>): string {
  const base = tsType(c.udt_name, enums);
  const nullable = c.is_nullable === "YES";
  const always = c.is_generated === "ALWAYS" || c.identity_generation === "ALWAYS";
  const optional = c.is_identity === "YES" || c.column_default !== null;
  const split = SPLIT[base];
  if (!split || always) {
    const t = nullable ? `${base} | null` : base;
    if (always) return `GeneratedAlways<${split ? `${split[0]}${nullable ? " | null" : ""}` : t}>`;
    return optional ? `Generated<${t}>` : t;
  }
  if (!nullable && !optional) return base;
  const n = nullable ? " | null" : "";
  return `ColumnType<${split[0]}${n}, ${split[1]}${n}${optional ? " | undefined" : ""}, ${split[1]}${n}>`;
}

export function renderSchema(cols: ColumnRow[], enums: Map<string, string[]>): string {
  const tables = new Map<string, ColumnRow[]>();
  for (const c of cols) tables.set(c.table_name, [...(tables.get(c.table_name) ?? []), c]);
  const names = [...tables.keys()].sort();
  const out: string[] = [
    "// СГЕНЕРИРОВАНО: npm run db:types (scripts/db-types.ts ← supabase/migrations через PGlite). Руками не править.",
    "// Типы значений — как отдаёт слой lib/db/sql (parsers.ts): int8 → number, timestamptz → строка ISO, numeric → строка.",
    "// ColumnType<чтение, вставка, обновление>: jsonb пишется только через json(v), время — строкой ISO или Date.",
    'import type { ColumnType, Generated, GeneratedAlways } from "kysely";',
    'import type { JsonParam, JsonValue } from "./core";',
    "",
    "export type Timestamp = ColumnType<string, string | Date, string | Date>;",
    "export type Numeric = ColumnType<string, string | number, string | number>;",
    "export type Json = ColumnType<JsonValue, JsonParam, JsonParam>;",
    "",
  ];
  for (const t of names) {
    out.push(`export interface ${pascal(t)} {`);
    for (const c of tables.get(t)!) out.push(`  ${c.column_name}: ${columnType(c, enums)};`);
    out.push("}", "");
  }
  out.push("export interface DB {");
  for (const t of names) out.push(`  ${t}: ${pascal(t)};`);
  out.push("}", "");
  return out.join("\n");
}

/** Колонки и перечисления схемы public из PGlite с применёнными миграциями. */
export async function readSchema(pg: PGlite): Promise<{ cols: ColumnRow[]; enums: Map<string, string[]> }> {
  const { rows: cols } = await pg.query<ColumnRow>(
    `select c.table_name, c.column_name, c.is_nullable, c.udt_name, c.column_default, c.is_identity, c.identity_generation, c.is_generated
       from information_schema.columns c
       join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
      where c.table_schema = 'public' and t.table_type = 'BASE TABLE'
      order by c.table_name, c.ordinal_position`,
  );
  const { rows: labels } = await pg.query<{ typname: string; enumlabel: string }>(
    `select t.typname, e.enumlabel from pg_type t join pg_enum e on e.enumtypid = t.oid
       join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public' order by t.typname, e.enumsortorder`,
  );
  const enums = new Map<string, string[]>();
  for (const l of labels) enums.set(l.typname, [...(enums.get(l.typname) ?? []), l.enumlabel]);
  return { cols, enums };
}
