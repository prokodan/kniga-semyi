import "server-only";
// S1б: выбор адаптера писем. MAIL_MODE = log | dev. Не задан — dev вне Production, log в Production.
// dev в Production не включается никогда (код на экране = вход без почты): там всегда log.
import { appEnv } from "@/lib/hosting";
import { DevMailer, LogMailer, type Mailer } from "./port";

export { render, LogMailer, DevMailer, MemoryMailer, type Mailer, type MailTemplate, type MailParams } from "./port";

export type MailMode = "log" | "dev";

/** Чистое правило выбора (под тесты). */
export function mailModeFor(appEnvName: string, raw: string | undefined): MailMode {
  if (appEnvName === "production") return "log";
  const v = raw?.trim().toLowerCase();
  return v === "log" ? "log" : "dev";
}

export function mailMode(): MailMode {
  return mailModeFor(appEnv(), process.env.MAIL_MODE);
}

export function getMailer(): Mailer {
  return mailMode() === "dev" ? new DevMailer() : new LogMailer();
}
