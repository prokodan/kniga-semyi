import "server-only";
// П5: вход в хранилище файлов для типографии. Без DATABASE_URL: вне Production — общая память печати, в Production — null (сборки нет).
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import { printMemory } from "../memory";
import { MemoryPrintFiles } from "./memory";
import type { PrintFileStore } from "./row";
import { SqlPrintFiles } from "./sql";

export type { BuiltFile, FileAsk, PrintFileRow, PrintFileStore } from "./row";

export function printFileStore(): PrintFileStore | null {
  const db = sqlFor("print");
  if (db) return new SqlPrintFiles(db);
  if (appEnvRaw() === "production") return null;
  return new MemoryPrintFiles(printMemory());
}
