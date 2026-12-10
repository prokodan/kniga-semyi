// А4-2 (#1022): keystore по прямому подключению к базе — для скриптов вне Next (scripts/delete-families.ts в workflow:
// keystore не в PostgREST). Без server-only. Пул из одного соединения; адрес и тексты ошибок пула в лог не пишутся.
import { Pool } from "pg";
import { poolConfig } from "../sql/config";
import { createDb } from "../sql/core";
import { pgTypes } from "../sql/parsers";
import { SqlKeyStore } from "./sql";

export function openKeystore(url: string): { store: SqlKeyStore; close: () => Promise<void> } {
  const pool = new Pool({ ...poolConfig({ url, poolMax: "1" }), types: pgTypes });
  pool.on("error", () => undefined);
  const db = createDb(pool);
  return { store: new SqlKeyStore(db), close: () => db.destroy() };
}
