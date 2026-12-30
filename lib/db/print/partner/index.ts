import "server-only";
// П2: вход в хранилище кабинета типографии. Новая область — только Kysely; без DATABASE_URL: вне Production — общая память печати, в
// Production — null (люди, переписка и файлы закрыты).
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import type { PrintDesk } from "@/lib/print/partner/desk";
import { printMemory } from "../memory";
import { MemoryPrintDesk } from "./memory";
import { SqlPrintDesk } from "./sql";

export function printDesk(): PrintDesk | null {
  const db = sqlFor("print");
  if (db) return new SqlPrintDesk(db);
  if (appEnvRaw() === "production") return null;
  return new MemoryPrintDesk(printMemory());
}
