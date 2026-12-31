import "server-only";
// П4 (docs/v3/PRINT.md §7): «Сообщить мне» — какие семьи ждут печать в своей стране. Только Kysely; без DATABASE_URL: вне Production — общая
// память печати, в Production — null (записать некуда, экран говорит об этом). Команде — только число по странам, без семей.
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import { printMemory } from "../memory";
import { MemoryPrintInterest } from "./memory";
import { SqlPrintInterest } from "./sql";

export interface PrintInterestStore {
  readonly kind: "sql" | "memory";
  /** Записать просьбу. false — уже просили: вторая строка не появляется, дата первой не меняется. */
  add(country: string, familyId: string, now?: Date): Promise<boolean>;
  has(country: string, familyId: string): Promise<boolean>;
  /** Сколько семей ждёт печать в каждой стране, больше — выше. Семей здесь нет. */
  counts(): Promise<{ country: string; families: number }[]>;
}

export function printInterest(): PrintInterestStore | null {
  const db = sqlFor("print");
  if (db) return new SqlPrintInterest(db);
  if (appEnvRaw() === "production") return null;
  return new MemoryPrintInterest(printMemory());
}
