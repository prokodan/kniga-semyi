import "server-only";
// S1б / S1в: выбор адаптера писем. Два независимых переключателя:
//   MAIL_DRIVER = console | smtp  — куда письма идут. По умолчанию console: в лог и (на staging / локально) код на экране.
//     smtp — настоящая отправка (lib/mail/smtp.ts), нужны SMTP_URL и MAIL_FROM (опционально MAIL_REPLY_TO), docs/MAIL.md.
//     Задан smtp, а настроек не хватает — остаётся console и в лог сервера идут имена недостающих переменных (не значения).
//   MAIL_MODE = log | dev        — только для console: dev (код на экране входа) вне Production, в Production всегда log.
// С драйвером smtp код на экран не выводится никогда: письмо уходит по-настоящему.
import { authEnv } from "@/lib/auth/config";
import { emailHmac } from "@/lib/auth/core";
import { authStore, mailLogStore } from "@/lib/db/auth";
import { appEnv, siteUrl } from "@/lib/hosting";
import { platformStore } from "@/lib/db/staff";
import { flag } from "@/lib/flags";
import { jobsOn, enqueueJob } from "@/lib/jobs/client";
import { randomUUID } from "node:crypto";
import { TransportMailer, type DeliverDeps } from "./deliver";
import { MAIL_JOB, MAIL_JOB_ATTEMPTS } from "./retry";
import { sealMail } from "./retry";
import { mailLang, renderV3, type MailLang } from "./v3/content";
import { scopedMailLang } from "./lang";
import { DevMailer, LogMailer, type Mailer, type MailParams, type MailTemplate, type Rendered } from "./port";
import { parseSmtpUrl, SmtpTransport, type SmtpConfig } from "./smtp";
import { addressDomain, parseSender, safeAddress, type Transport } from "./transport";

export { render, LogMailer, DevMailer, MemoryMailer, MailError, type Mailer, type MailTemplate, type MailParams } from "./port";

export type MailMode = "log" | "dev";
export type MailDriver = "console" | "smtp";

/** Чистое правило выбора console-режима (под тесты). */
export function mailModeFor(appEnvName: string, raw: string | undefined): MailMode {
  if (appEnvName === "production") return "log";
  const v = raw?.trim().toLowerCase();
  return v === "log" ? "log" : "dev";
}

export function mailMode(): MailMode {
  return mailModeFor(appEnv(), process.env.MAIL_MODE);
}

/**
 * Провайдеры по HTTP API (MAIL_DRIVER=<имя>): имя → сборка транспорта из окружения (null — не настроен). Пока пусто: провайдера
 * ещё нет (решение Р5). Подключение — один файл lib/mail/providers/<имя>.ts и строка здесь, docs/MAIL.md.
 */
export const HTTP_PROVIDERS: Record<string, (env: NodeJS.ProcessEnv) => Transport | null> = {};

export interface MailSetup {
  /** Что просили в MAIL_DRIVER. */
  requested: string;
  /** Что получилось: smtp / имя провайдера — настройки полные; console — по умолчанию или настроек не хватило. */
  driver: "console" | "smtp" | (string & {});
  /** Имена недостающих или неверных переменных (без значений). */
  missing: string[];
  transport: Transport | null;
  sender: { address: string; name: string } | null;
  replyTo: string | null;
}

/** А5-1 (staff_v1): драйвер почты, выбранный в суперадминке («Провайдеры»); пусто — MAIL_DRIVER из окружения. */
export const MAIL_DRIVER_SETTING = "platform.mail_driver";

/** Какие драйверы можно выбрать в суперадминке: console, smtp и провайдеры по HTTP API из HTTP_PROVIDERS. */
export function mailDriverChoices(): string[] {
  return ["console", "smtp", ...Object.keys(HTTP_PROVIDERS)];
}

/**
 * Чистое правило выбора драйвера по окружению (под тесты). choice — выбор суперадминки (А5-1): он важнее MAIL_DRIVER, но
 * секреты всё равно только из окружения — не хватает их, остаётся console (как с MAIL_DRIVER).
 */
export function mailSetupFrom(env: Partial<Record<string, string | undefined>>, choice?: string | null): MailSetup {
  const picked = choice?.trim().toLowerCase();
  const requested = (picked && mailDriverChoices().includes(picked) ? picked : (env.MAIL_DRIVER ?? "").trim().toLowerCase()) || "console";
  const none = (missing: string[]): MailSetup => ({ requested, driver: "console", missing, transport: null, sender: null, replyTo: null });
  if (requested === "console") return none([]);
  const sender = parseSender(env.MAIL_FROM);
  const replyRaw = env.MAIL_REPLY_TO?.trim();
  const replyTo = replyRaw ? safeAddress(replyRaw) : null;
  const missing: string[] = [];
  if (!sender) missing.push("MAIL_FROM");
  if (replyRaw && !replyTo) missing.push("MAIL_REPLY_TO");
  let transport: Transport | null = null;
  if (requested === "smtp") {
    const cfg: SmtpConfig | null = parseSmtpUrl(env.SMTP_URL);
    if (!cfg) missing.push("SMTP_URL");
    else if (sender) transport = new SmtpTransport(cfg, { helo: addressDomain(sender.address) });
  } else if (HTTP_PROVIDERS[requested]) {
    transport = HTTP_PROVIDERS[requested]!(env as NodeJS.ProcessEnv);
    if (!transport) missing.push(`ключ провайдера ${requested}`);
  } else {
    missing.push("MAIL_DRIVER");
  }
  if (!transport || !sender || missing.length) return none(missing.length ? missing : ["MAIL_DRIVER"]);
  return { requested, driver: requested, missing: [], transport, sender, replyTo };
}

let warned = "";
function setup(choice?: string | null): MailSetup {
  const s = mailSetupFrom(process.env, choice);
  if (s.requested !== "console" && s.driver === "console" && warned !== s.missing.join()) {
    warned = s.missing.join();
    console.error(`[mail] MAIL_DRIVER=${s.requested.slice(0, 20)} не включён — нет или неверно: ${s.missing.join(", ")}. Письма идут через console (в Production — только в лог).`);
  }
  return s;
}

/** Драйвер, который реально работает сейчас. */
export function mailDriver(): MailDriver {
  return setup().driver === "console" ? "console" : "smtp";
}

/**
 * Язык письма v3 — язык интерфейса запроса, из которого письмо уходит (getLocale: без i18n_v1 всегда ru).
 * Ф2 (#1198): письмо о книге владельцу — язык семьи (withMailLang, lib/mail/lang.ts), в том числе вне запроса.
 * Вне запроса и без языка семьи cookies нет — ru.
 */
async function requestMailLang(): Promise<MailLang> {
  const scoped = scopedMailLang(); // язык семьи уже проверил флаг i18n_v1 с выкаткой по семье
  if (scoped) return scoped;
  if (!flag("i18n_v1")) return "ru";
  try {
    const { getLocale } = await import("@/lib/i18n/server");
    return mailLang(await getLocale());
  } catch {
    return "ru";
  }
}

async function renderDesigned<T extends MailTemplate>(template: T, params: MailParams[T], lang?: Rendered["lang"]): Promise<Rendered> {
  return renderV3(template, params, { origin: siteUrl() ?? null, lang: lang ?? (await requestMailLang()) });
}

/** Повтор письма из очереди: в jobs — шифртекст (lib/mail/retry.ts). false — jobs_v2 выключен, нет ключа или не встало. */
async function retryLater(template: MailTemplate, to: string, params: unknown, lang?: Rendered["lang"]): Promise<boolean> {
  const e = authEnv();
  if (!e.ok || !jobsOn()) return false;
  const r = await enqueueJob({
    kind: MAIL_JOB,
    key: `mail:${randomUUID()}`,
    payload: { sealed: sealMail(e.keys.key, { template, to, params, ...(lang ? { lang } : {}) }) },
    maxAttempts: MAIL_JOB_ATTEMPTS,
    runAt: Date.now() + 2 * 60_000, // не сразу: тот же сервер, что только что отказал
  });
  return r === "queued";
}

/** Всё, что нужно доставке (и заданию mail.send): null — драйвер console. choice — выбор суперадминки (А5-1). */
export function deliverDeps(choice?: string | null): DeliverDeps | null {
  const s = setup(choice);
  if (!s.transport || !s.sender) return null;
  const e = authEnv();
  const accounts = authStore();
  return {
    transport: s.transport,
    sender: s.sender,
    replyTo: s.replyTo,
    log: mailLogStore(),
    toHmac: (to) => (e.ok ? emailHmac(e.keys.pepper, to) : null),
    // Т7а (#1036): «почта не принимает письма» — в аккаунте (accounts.email_bounced_at), по тому же HMAC, что mail_log
    bounces: accounts
      ? { mark: (h, at) => accounts.setEmailBounced(h, at), clear: (h) => accounts.setEmailBounced(h, null), isBounced: (h) => accounts.emailBounced(h) }
      : undefined,
    retryLater,
    ...(flag("design_v3") ? { render: renderDesigned } : {}),
  };
}

/** Выбор драйвера в суперадминке (staff_v1): кэш на 60 с на экземпляр; сбой базы — null (MAIL_DRIVER). */
let choiceCache: { at: number; value: string | null } | null = null;
export async function mailDriverChoice(o: { fresh?: boolean } = {}): Promise<string | null> {
  if (!flag("staff_v1")) return null;
  if (!o.fresh && choiceCache && Date.now() - choiceCache.at < 60_000) return choiceCache.value;
  const value = await (platformStore()?.getSetting(MAIL_DRIVER_SETTING) ?? Promise.resolve(null)).catch(() => null);
  choiceCache = { at: Date.now(), value };
  return value;
}

/** А5-1: письмо уходит драйвером, выбранным в суперадминке на момент отправки (без staff_v1 — как раньше, по MAIL_DRIVER). */
class ChoiceMailer implements Mailer {
  readonly mode: Mailer["mode"];
  constructor(base: Mailer) {
    this.mode = base.mode;
  }
  async send<T extends MailTemplate>(template: T, to: string, params: Parameters<Mailer["send"]>[2] & object): Promise<Awaited<ReturnType<Mailer["send"]>>> {
    return mailerFor(await mailDriverChoice()).send(template, to, params as never);
  }
}

export function getMailer(): Mailer {
  const base = mailerFor(null);
  return flag("staff_v1") ? new ChoiceMailer(base) : base;
}

function mailerFor(choice: string | null): Mailer {
  const d = deliverDeps(choice);
  if (d) return new TransportMailer(d);
  // Т7а (#1039): console — в лог короткий HMAC адреса (как mail_log), без домена
  const e = authEnv();
  const toHmac = (to: string) => (e.ok ? emailHmac(e.keys.pepper, to) : null);
  const log = (l: string) => console.info(l);
  return mailMode() === "dev" ? new DevMailer(log, toHmac) : new LogMailer(log, toHmac);
}
