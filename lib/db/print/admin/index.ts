import "server-only";
// П3 (#2163): вход в хранилище админки печати. Новая область — только Kysely; без DATABASE_URL: вне Production — общая память печати, в
// Production — null (раздел говорит, что данных нет).
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import type { PrintAdminStore } from "@/lib/print/admin/store";
import { printMemory } from "../memory";
import { MemoryPrintAdmin } from "./memory";
import { SqlPrintAdmin } from "./sql";

export function printAdmin(): PrintAdminStore | null {
  const db = sqlFor("print");
  if (db) return new SqlPrintAdmin(db);
  if (appEnvRaw() === "production") return null;
  return new MemoryPrintAdmin(printMemory());
}
