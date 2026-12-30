import "server-only";
// П0: вход в хранилище «партнёр и его люди» — его читает lib/authz на каждом запросе. Новая область — только Kysely; без DATABASE_URL:
// вне Production — общая память печати, в Production — null (в кабинет никто не войдёт).
import type { PrintPeopleStore } from "@/lib/print/partners";
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import { printMemory } from "../memory";
import { MemoryPrintPeople } from "./memory";
import { SqlPrintPeople } from "./sql";

export function printPeople(): PrintPeopleStore | null {
  const db = sqlFor("print");
  if (db) return new SqlPrintPeople(db);
  if (appEnvRaw() === "production") return null;
  return new MemoryPrintPeople(printMemory());
}
