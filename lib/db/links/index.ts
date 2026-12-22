import "server-only";
// Р3а (флаг family_tree): скрепки «это один человек» между книгами. Новая область — только Kysely (SQL_AREAS.links, prod: true), в базе
// региона семьи (книги разных регионов не связываем — ROD.md §9.3). Без DATABASE_URL: вне Production — память процесса
// (локально, e2e), в Production — null (слоя «семья» нет).
import { appEnvRaw } from "@/lib/hosting";
import { familyRegion } from "../region-scope";
import { sqlFor } from "../sql";
import { SqlLinkStore } from "./sql";
import { MemoryLinkStore, type LinkStore } from "./store";

export { MemoryLinkStore, SqlLinkStore, type LinkStore };
export type { BookPerson, LinkRow } from "./store";

const g = globalThis as { __linkMemory?: MemoryLinkStore };

export function linkStore(): LinkStore | null {
  const db = sqlFor("links", familyRegion());
  if (db) return new SqlLinkStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__linkMemory ??= new MemoryLinkStore());
}
