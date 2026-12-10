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
import { appEnv } from "@/lib/hosting";
import { jobsOn, enqueueJob } from "@/lib/jobs/client";
import { randomUUID } from "node:crypto";
import { TransportMailer, type DeliverDeps } from "./deliver";
import { MAIL_JOB, MAIL_JOB_ATTEMPTS } from "./retry";
import { sealMail } from "./retry";
import { DevMailer, LogMailer, type Mailer, type MailTemplate } from "./port";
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

/** Чистое правило выбора драйвера по окружению (под тесты). */
export function mailSetupFrom(env: Partial<Record<string, string | undefined>>): MailSetup {
  const requested = (env.MAIL_DRIVER ?? "").trim().toLowerCase() || "console";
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
function setup(): MailSetup {
  const s = mailSetupFrom(process.env);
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

/** Повтор письма из очереди: в jobs — шифртекст (lib/mail/retry.ts). false — jobs_v2 выключен, нет ключа или не встало. */
async function retryLater(template: MailTemplate, to: string, params: unknown): Promise<boolean> {
  const e = authEnv();
  if (!e.ok || !jobsOn()) return false;
  const r = await enqueueJob({
    kind: MAIL_JOB,
    key: `mail:${randomUUID()}`,
    payload: { sealed: sealMail(e.keys.key, { template, to, params }) },
    maxAttempts: MAIL_JOB_ATTEMPTS,
    runAt: Date.now() + 2 * 60_000, // не сразу: тот же сервер, что только что отказал
  });
  return r === "queued";
}

/** Всё, что нужно доставке (и заданию mail.send): null — драйвер console. */
export function deliverDeps(): DeliverDeps | null {
  const s = setup();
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
  };
}

export function getMailer(): Mailer {
  const d = deliverDeps();
  if (d) return new TransportMailer(d);
  // Т7а (#1039): console — в лог короткий HMAC адреса (как mail_log), без домена
  const e = authEnv();
  const toHmac = (to: string) => (e.ok ? emailHmac(e.keys.pepper, to) : null);
  const log = (l: string) => console.info(l);
  return mailMode() === "dev" ? new DevMailer(log, toHmac) : new LogMailer(log, toHmac);
}
