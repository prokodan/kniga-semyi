import "server-only";
// П1: вход в хранилище цены печати. Без DATABASE_URL: вне Production — общая память печати, в Production — null (оплата печати закрыта).
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import type { PriceStore } from "@/lib/print/price/store";
import { printMemory } from "../memory";
import { MemoryPriceStore } from "./memory";
import { SqlPriceStore } from "./sql";

export function priceStore(): PriceStore | null {
  const db = sqlFor("print");
  if (db) return new SqlPriceStore(db);
  if (appEnvRaw() === "production") return null;
  return new MemoryPriceStore(printMemory());
}
