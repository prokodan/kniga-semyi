// Л1 (запуск SaaS на домене, 11.12): готов ли прод к запуску — какие переменные окружения и флаги нужны каждому флагу из
// FLAGS_ON и заданы ли они. Только имена и булевы: ни значений, ни адресов (приватность №1, /api/health публичный).
// Чистый модуль (без server-only): окружение и фактический драйвер почты передаёт вызывающий (/api/health), тесты — свои.
// Runbook запуска — docs/LAUNCH.md.
import { parseAuthEnv } from "@/lib/auth/config";
import { filesEncState } from "@/lib/db/storage/files-enc";
import type { FlagName } from "@/lib/flags/registry";
import { canonicalHostRedirects, parseOrigin, siteUrlSource, type SiteUrlSource } from "@/lib/hosting";

type Env = Record<string, string | undefined>;

/** Требования флага: обязательные переменные, «хотя бы одна из», флаги-зависимости, желательные (не блокируют запуск). */
export interface LaunchNeeds {
  env?: readonly string[];
  anyOf?: readonly (readonly string[])[];
  flags?: readonly FlagName[];
  recommended?: readonly string[];
}

const AUTH = ["AUTH_PEPPER", "ACCOUNT_KEY", "DATABASE_URL"] as const;
const MAIL = ["MAIL_DRIVER", "SMTP_URL", "MAIL_FROM"] as const;

/**
 * Что нужно флагам для работы в Production. Источник — код флагов (lib/auth/config, lib/mail, lib/payments/server,
 * lib/jobs/client, lib/db/storage/files-enc) и docs/MAIL.md §3: без работающей почты accounts_v1 в Production не включать
 * (код на экран там не выводится). Флаги без строки — переменных не требуют.
 */
export const LAUNCH_NEEDS: Partial<Record<FlagName, LaunchNeeds>> = {
  accounts_v1: { env: [...AUTH, ...MAIL], recommended: ["MAIL_REPLY_TO"] },
  // S3a: в Production подпись уведомлений демо — DEMO_PAY_SECRET или CRON_SECRET, иначе оплата падает (lib/payments/server.ts)
  payments_v2: { env: ["DATABASE_URL"], anyOf: [["DEMO_PAY_SECRET", "CRON_SECRET"]] },
  // А5-1: вход сотрудников — тем же кодом на почту; ADMIN_PIN — запасной вход, пока не заведён суперадмин
  staff_v1: { env: [...AUTH], flags: ["accounts_v1"], recommended: ["ADMIN_PIN"] },
  // А2б: очередь jobs и тик /api/cron/tick (Bearer CRON_SECRET); повторы писем идут через неё же
  jobs_v2: { env: ["CRON_SECRET"] },
  // А2д: heavyOn() = jobs_heavy && jobs_v2 (lib/jobs/client.ts) — без jobs_v2 флаг молча не действует
  jobs_heavy: { env: ["CRON_SECRET"], flags: ["jobs_v2"] },
  // S2е: canonical, sitemap, robots — от адреса сайта (APP_ORIGIN)
  landing_v3: { env: ["APP_ORIGIN"] },
  // А4-1: FAMILY_KEK_ID по умолчанию env-1, но для прода задаём явно (смена KEK — новый id)
  files_enc: { env: ["FAMILY_KEK", "MEDIA_URL_SECRET", "DATABASE_URL"], recommended: ["FAMILY_KEK_ID"] },
};

/** Общие для запуска на домене, независимо от флагов. */
export const LAUNCH_SITE: LaunchNeeds = { env: ["APP_ORIGIN", "PROD_URL", "CRON_SECRET"] };

export interface FlagReadiness {
  /** Переменная → задана (и годна, где это проверяется). */
  env: Record<string, boolean>;
  /** Флаг-зависимость → включён окружением. */
  flags: Record<string, boolean>;
  /** Желательные: не блокируют запуск. */
  recommended: Record<string, boolean>;
  ready: boolean;
}

export interface LaunchReadiness {
  ready: boolean;
  /** «готов к запуску: да» / «готов к запуску: нет, не хватает: …» — одна строка для глаз. */
  summary: string;
  /** Чего не хватает: «accounts_v1: SMTP_URL», «jobs_heavy: флаг jobs_v2», «сайт: APP_ORIGIN». Только имена. */
  missing: string[];
  /** Желательное, но не заданное (не блокирует). */
  warnings: string[];
  site: {
    /** Откуда сайт берёт свой адрес (ссылки в письмах, QR, canonical): APP_ORIGIN — домен; PROD_URL — как до запуска. */
    source: SiteUrlSource;
    env: Record<string, boolean>;
    /** PROD_URL указывает на тот же адрес, что APP_ORIGIN (workflows smoke, files-reencrypt, launch-check, pg_cron). */
    prod_url_is_site: boolean;
    /** Редирект *.vercel.app → домен включится при сборке (Production + APP_ORIGIN). */
    vercel_app_redirect: boolean;
  };
  flags: Record<string, FlagReadiness>;
}

export interface LaunchInput {
  env: Env;
  /** Флаги, включённые окружением (flagsOn()). */
  flagsOn: readonly string[];
  /** Фактический драйвер почты (/api/health → mail.driver): smtp — письма уходят. */
  mailDriver: "console" | "smtp";
}

const set = (e: Env, name: string) => Boolean(e[name]?.trim());

/** Задана и годна ли переменная. Значения не возвращаются — только булево. */
export function envOk(name: string, i: LaunchInput): boolean {
  const e = i.env;
  switch (name) {
    case "AUTH_PEPPER":
    case "ACCOUNT_KEY": {
      const a = parseAuthEnv({ AUTH_PEPPER: e.AUTH_PEPPER, ACCOUNT_KEY: e.ACCOUNT_KEY });
      return a.ok || !a.missing.includes(name);
    }
    case "FAMILY_KEK":
    case "MEDIA_URL_SECRET":
      return !filesEncState(e).missing.includes(name);
    case "DATABASE_URL":
      return set(e, "DATABASE_URL") || set(e, "KEYSTORE_DATABASE_URL");
    case "MAIL_DRIVER":
      // заданного MAIL_DRIVER=smtp мало: при неверных SMTP_URL / MAIL_FROM сервер остаётся на console
      return i.mailDriver === "smtp";
    case "APP_ORIGIN":
      return parseOrigin(e.APP_ORIGIN) !== null;
    case "PROD_URL":
      return parseOrigin(e.PROD_URL) !== null;
    default:
      return set(e, name);
  }
}

function check(needs: LaunchNeeds, i: LaunchInput, on: ReadonlySet<string>): FlagReadiness {
  const env: Record<string, boolean> = {};
  for (const n of needs.env ?? []) env[n] = envOk(n, i);
  for (const group of needs.anyOf ?? []) env[group.join(" | ")] = group.some((n) => envOk(n, i));
  const flags: Record<string, boolean> = {};
  for (const f of needs.flags ?? []) flags[f] = on.has(f);
  const recommended: Record<string, boolean> = {};
  for (const n of needs.recommended ?? []) recommended[n] = envOk(n, i);
  const ready = Object.values(env).every(Boolean) && Object.values(flags).every(Boolean);
  return { env, flags, recommended, ready };
}

/** Готовность к запуску. Флаги — те, что включены окружением; у флагов без требований `ready: true` и пустые списки. */
export function launchReadiness(i: LaunchInput): LaunchReadiness {
  const on = new Set(i.flagsOn);
  const missing: string[] = [];
  const warnings: string[] = [];

  const siteCheck = check(LAUNCH_SITE, i, on);
  for (const [n, ok] of Object.entries(siteCheck.env)) if (!ok) missing.push(`сайт: ${n}`);
  const site = parseOrigin(i.env.APP_ORIGIN);
  const prodUrlIsSite = Boolean(site) && parseOrigin(i.env.PROD_URL) === site;
  if (site && parseOrigin(i.env.PROD_URL) && !prodUrlIsSite) warnings.push("сайт: PROD_URL ≠ APP_ORIGIN");

  const flags: Record<string, FlagReadiness> = {};
  for (const name of [...on].sort()) {
    const r = check(LAUNCH_NEEDS[name as FlagName] ?? {}, i, on);
    flags[name] = r;
    for (const [n, ok] of Object.entries(r.env)) if (!ok) missing.push(`${name}: ${n}`);
    for (const [n, ok] of Object.entries(r.flags)) if (!ok) missing.push(`${name}: флаг ${n}`);
    for (const [n, ok] of Object.entries(r.recommended)) if (!ok) warnings.push(`${name}: ${n}`);
  }

  const ready = missing.length === 0;
  return {
    ready,
    summary: ready ? "готов к запуску: да" : `готов к запуску: нет, не хватает: ${missing.join(", ")}`,
    missing,
    warnings,
    site: { source: siteUrlSource(i.env), env: siteCheck.env, prod_url_is_site: prodUrlIsSite, vercel_app_redirect: canonicalHostRedirects(i.env).length > 0 },
    flags,
  };
}
