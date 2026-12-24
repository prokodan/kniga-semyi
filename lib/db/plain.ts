// С2 (kz1): база без Supabase — обычный Postgres (`DATABASE_URL`) и файлы в S3 (`STORAGE_DRIVER=s3`), PostgREST нет.
// Все области lib/db умеют Kysely, но путь к ним во многих местах начинается с «есть ли клиент supabase-js»: getDbOrNull() без
// Supabase отдавал null, и код тихо уходил в память процесса (расход ИИ, вопросы родных, очередь) — данные терялись бы при
// перезапуске. Теперь в таком окружении getDb*() отдаёт заглушку: «база есть», области идут Kysely, а настоящий вызов
// supabase-js (.from / .rpc / .storage) падает понятной ошибкой, а не молчит.
// Supabase настроен (eu, Vercel) — заглушки нет, всё как раньше.
// Без `import "server-only"` и без окружения: модуль берут тесты и скрипты.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Db } from "./sql/core";

/** Текст ошибки — по нему CI (workflow kz1) ищет в логе сайта места, где остался supabase-js. */
export const PLAIN_ERROR = "supabase-js недоступен: база — обычный Postgres";

const stubs = new WeakMap<object, { region: string; sql: () => Promise<Db> }>();

/**
 * Заглушка клиента для региона данных (`eu` — база выкладки, `kz1` — база региона по `KZ1_DATABASE_URL`). `sql` — как взять
 * Kysely этого региона: его даёт lib/db/index.ts (там server-only), а этот модуль попадает и в сборку клиентских компонентов.
 */
export function plainClient(region: string, sql: () => Promise<Db>): SupabaseClient {
  const stub = new Proxy(
    {},
    {
      get(_t, prop) {
        // служебные обращения (await, console.log, JSON) — не вызов базы
        if (typeof prop === "symbol" || prop === "then" || prop === "toJSON" || prop === "constructor") return undefined;
        throw new Error(`${PLAIN_ERROR} (регион ${region}, вызов .${prop})`);
      },
    },
  );
  stubs.set(stub, { region, sql });
  return stub as SupabaseClient;
}

/** Регион заглушки; настоящий клиент supabase-js — null. */
export function plainRegion(db: SupabaseClient | null | undefined): string | null {
  return db ? (stubs.get(db)?.region ?? null) : null;
}

/** Kysely для порта, которому передали клиент параметром: заглушка — Db её региона, настоящий клиент — null (прежний путь). */
export async function plainSql(db: SupabaseClient): Promise<Db | null> {
  return (await stubs.get(db)?.sql()) ?? null;
}
