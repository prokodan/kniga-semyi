// А3в: настройки пула pg из DATABASE_URL — чистая функция (без server-only), проверяется тестами.
//
// Vercel (serverless, Fluid compute): экземпляр функции живёт минуты и обслуживает несколько запросов сразу, экземпляров
// может быть десятки. Поэтому: маленький пул на экземпляр (по умолчанию 3), короткий простой (5 с), соединение живёт не
// дольше 60 с, процесс не держится открытыми сокетами (allowExitOnIdle). Число соединений к самой базе держит пулер
// Supabase (Supavisor), а не мы — DATABASE_URL должен указывать на пулер:
//   transaction mode — порт 6543 (…pooler.supabase.com:6543): серверное соединение выдаётся на одну транзакцию.
//     Для Vercel — да. Нельзя: состояние сессии (SET без LOCAL, LISTEN/NOTIFY, advisory-блокировки сессии, временные
//     таблицы, именованные prepared statements). Kysely + pg шлют безымянные — подходит; SET — только `set local` в withTx.
//   session mode — порт 5432 на пулере: соединение на всё время клиента. Для долгих процессов (скрипты, воркер А2,
//     миграции); в serverless быстро упирается в лимит соединений.
//   прямое db.<ref>.supabase.co:5432 — только IPv6: с Vercel не работает. В регионе kz1 (А2в) — свой пулер / прямое.
import type { PoolConfig } from "pg";

export type PoolerMode = "transaction" | "session" | "direct" | "unknown";

/** Режим по адресу: пулер Supabase (…pooler.supabase.com) — 6543 transaction, 5432 session; db.<ref>.supabase.co — прямое. */
export function poolerMode(url: string): PoolerMode {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return "unknown";
  }
  const port = u.port || "5432";
  if (/\.pooler\.supabase\.com$/i.test(u.hostname)) return port === "6543" ? "transaction" : "session";
  if (/^db\.[a-z0-9]+\.supabase\.co$/i.test(u.hostname)) return "direct";
  return port === "6543" ? "transaction" : "unknown";
}

export type SqlEnv = {
  /** DATABASE_URL — строка подключения (postgres://user:pass@host:port/db). */
  url: string;
  /** DATABASE_POOL_MAX — соединений на экземпляр функции (1…20, по умолчанию 3). */
  poolMax?: string;
  /** DATABASE_CA_CERT — PEM корневого сертификата (Supabase: Settings → Database → SSL). Есть — проверяем сертификат. */
  caCert?: string;
};

/** Пул из окружения. sslmode из строки убираем и ставим ssl сами: в pg параметры строки перебивают объект настроек. */
export function poolConfig(e: SqlEnv): PoolConfig {
  const u = new URL(e.url);
  if (!/^postgres(ql)?:$/.test(u.protocol)) throw new Error("DATABASE_URL: ожидается postgres://");
  const sslmode = u.searchParams.get("sslmode");
  for (const p of ["sslmode", "sslcert", "sslkey", "sslrootcert", "uselibpqcompat"]) u.searchParams.delete(p);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  const noSsl = sslmode === "disable" || (local && sslmode === null);
  const max = Math.min(20, Math.max(1, Number.parseInt(e.poolMax ?? "", 10) || 3));
  // Без CA: шифруем, но сертификат пулера не проверяем (его корень — CA Supabase, не публичный). С DATABASE_CA_CERT —
  // полная проверка. Секретов в логах нет: строку подключения не печатаем никогда.
  const ssl = noSsl ? false : e.caCert ? { ca: e.caCert.replace(/\\n/g, "\n"), rejectUnauthorized: true } : { rejectUnauthorized: false };
  return {
    connectionString: u.toString(),
    ssl,
    max,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 5_000,
    maxLifetimeSeconds: 60,
    allowExitOnIdle: true,
  };
}
