import "server-only";
// А5-1 (флаг staff_v1): хранилище суперадминки. Kysely на DATABASE_URL (область staff, prod: true); без него — локально и в
// тестах память процесса, на превью и в проде — null (суперадминка «не настроена»: экран так и скажет).
import { appEnv } from "@/lib/hosting";
import { isSqlConfigured, sqlFor } from "@/lib/db/sql";
import { MemoryPlatformStore, MemoryStaffStore } from "@/lib/staff/memory";
import type { PlatformStore, StaffStore } from "@/lib/staff/types";
import { SqlEmailChangeStore } from "./email-change";
import { SqlPlatformStore, SqlStaffStore } from "./sql";

const g = globalThis as { __staffMemory?: MemoryStaffStore; __platformMemory?: MemoryPlatformStore };

export function staffStore(): StaffStore | null {
  const db = isSqlConfigured() ? sqlFor("staff") : null;
  if (db) return new SqlStaffStore(db);
  return appEnv() === "development" ? (g.__staffMemory ??= new MemoryStaffStore()) : null;
}

export function platformStore(): PlatformStore | null {
  const db = isSqlConfigured() ? sqlFor("staff") : null;
  if (db) return new SqlPlatformStore(db);
  return appEnv() === "development" ? (g.__platformMemory ??= new MemoryPlatformStore()) : null;
}

/** Ф9 (#2042): заявки на смену почты через поддержку. Памяти процесса здесь нет: правила держит база. */
export function emailChangeStore(): SqlEmailChangeStore | null {
  const db = isSqlConfigured() ? sqlFor("staff") : null;
  return db ? new SqlEmailChangeStore(db) : null;
}

export { SqlPlatformStore, SqlStaffStore };
