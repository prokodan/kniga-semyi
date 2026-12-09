// А3в: разбор значений Postgres → JS — одинаково в pg (прод) и PGlite (тесты), и как отдавал supabase-js (PostgREST),
// чтобы перевод области не менял типы в домене (lib/types = схема базы):
//   int8         → number (PostgREST отдаёт число JSON). Вне Number.MAX_SAFE_INTEGER — ошибка, а не тихая порча.
//   timestamptz  → строка ISO 8601 в UTC («2026-12-10T01:05:00.123Z»; PostgREST — «…+00:00», микросекунды режутся до мс).
//   timestamp    → строка «YYYY-MM-DDTHH:MM:SS[.ffffff]» без зоны (как PostgREST).
//   date         → строка «YYYY-MM-DD» (pg по умолчанию делает Date в локальной зоне — источник ошибок на день).
//   numeric      → строка (как pg по умолчанию; PostgREST отдавал число — переводите явно, см. docs/REPOSITORY.md §3).
// Без server-only: парсеры нужны тестам в PGlite.
import pg from "pg";

export const OID = {
  int8: 20,
  numeric: 1700,
  date: 1082,
  timestamp: 1114,
  timestamptz: 1184,
} as const;

export function toSafeNumber(text: string): number {
  const n = Number(text);
  if (!Number.isSafeInteger(n)) throw new Error("int8 вне безопасного диапазона Number");
  return n;
}

const pgTimestamptz = pg.types.getTypeParser(OID.timestamptz, "text") as (v: string) => Date | number | string;

export function timestamptzToIso(text: string): string {
  const d = pgTimestamptz(text);
  return d instanceof Date && !Number.isNaN(d.getTime()) ? d.toISOString() : text; // infinity / -infinity — как есть
}

/** Текстовые парсеры по OID. Остальные типы — по умолчанию драйвера (text, uuid, bool, int4, jsonb, массивы). */
export const SQL_PARSERS: Readonly<Record<number, (text: string) => unknown>> = {
  [OID.int8]: toSafeNumber,
  [OID.timestamptz]: timestamptzToIso,
  [OID.timestamp]: (t) => t.replace(" ", "T"),
  [OID.date]: (t) => t,
  [OID.numeric]: (t) => t,
};

/** Для pg.Pool({ types }): свои парсеры поверх стандартных pg-types. */
export const pgTypes = {
  getTypeParser(oid: number, format?: "text" | "binary") {
    const own = SQL_PARSERS[oid];
    if (own && (format ?? "text") === "text") return own;
    return pg.types.getTypeParser(oid, format as "text");
  },
};
