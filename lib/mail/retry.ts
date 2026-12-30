// S1в (#977): повтор письма через очередь jobs (задание «mail.send», реестр lib/jobs/registry.ts).
// В таблицу jobs адрес и параметры письма попадают только шифртекстом (AES-256-GCM, ключ ACCOUNT_KEY, как почта аккаунта):
// открытого адреса в очереди нет. Письма с кодом в очередь не ставятся (deliver.ts). Чистый модуль, без server-only.
import { MAIL_LANGS } from "./v3/content";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import { deliverLogged, type DeliverDeps } from "./deliver";
import { CODE_TEMPLATES, render, type MailParams, type MailTemplate, type Rendered } from "./port";

export const MAIL_JOB = "mail.send";
/** Повторов в очереди (после первой попытки в самой ручке): пауза 2 мин → ×2, не больше 30 мин — около часа в сумме. */
export const MAIL_JOB_ATTEMPTS = 6;
export const MAIL_JOB_BACKOFF = { baseMs: 2 * 60_000, capMs: 30 * 60_000 } as const;

const AAD = "mail-job:v1";
/** Какие письма очередь умеет повторить. Ставит их в очередь deliver.ts — всё, кроме CODE_TEMPLATES и NO_RETRY_TEMPLATES: списки сверяет deliver.test.ts (#1775). */
export const RETRYABLE: ReadonlySet<string> = new Set<MailTemplate>(["owner_claimed", "owner_transferred", "receipt", "deletion_scheduled", "export_ready", "export_failed", "email_changed", "support_email_done", "link_reissued", "family_move", "lc_welcome", "lc_first_chapter", "lc_inactive", "lc_roots_ready", "lc_book_ready"]);

interface Sealed {
  template: MailTemplate;
  to: string;
  params: unknown;
  /** Язык письма v3 на момент первой попытки (Ф2, #1198: шесть языков). */
  lang?: Rendered["lang"];
}

export function sealMail(key: Buffer, m: Sealed): string {
  return encryptField(key, JSON.stringify(m), AAD);
}

/** Расшифровать письмо из задания. null — порча, чужой ключ или шаблон, которого в очереди быть не должно. */
export function unsealMail(key: Buffer, sealed: unknown): Sealed | null {
  if (typeof sealed !== "string") return null;
  const plain = decryptField(key, sealed, AAD);
  if (!plain) return null;
  try {
    const m = JSON.parse(plain) as Partial<Sealed>;
    if (typeof m.template !== "string" || !RETRYABLE.has(m.template) || CODE_TEMPLATES.has(m.template as MailTemplate)) return null;
    if (typeof m.to !== "string" || !m.to.includes("@") || !m.params || typeof m.params !== "object") return null;
    const lang = typeof m.lang === "string" && (MAIL_LANGS as readonly string[]).includes(m.lang) ? m.lang : undefined;
    return { template: m.template as MailTemplate, to: m.to, params: m.params, ...(lang ? { lang } : {}) };
  } catch {
    return null;
  }
}

/** Временный отказ транспорта — исключение, чтобы тик повторил задание с паузой; код отказа лежит в mail_log. */
export class MailTemporary extends Error {
  constructor() {
    super("mail: temporary");
    this.name = "MailTemporary";
  }
}

/**
 * Обработчик задания. Успех, отказ насовсем и неразборчивое задание — завершают его (note — только числа и коды);
 * временный отказ — исключение (повтор по backoff); на последней попытке в журнал пишется failed, и задание уходит в dead
 * (видно в /status бота).
 */
export async function runMailJob(
  d: DeliverDeps,
  key: Buffer,
  payload: Record<string, unknown>,
  o: { attempt: number; maxAttempts: number },
): Promise<{ note: Record<string, unknown> }> {
  const m = unsealMail(key, payload.sealed);
  if (!m) return { note: { skipped: "payload" } };
  const rendered = await (d.render ?? render)(m.template, m.params as MailParams[typeof m.template], m.lang);
  // номер попытки в журнале: первая была в ручке, задание — со второй
  const { delivery, status } = await deliverLogged(d, m.template, m.to, rendered, { attempt: o.attempt + 1, canRetry: async () => o.attempt < o.maxAttempts });
  if (delivery.ok) return { note: { sent: 1 } };
  if (delivery.kind !== "retry") return { note: { status } };
  throw new MailTemporary();
}
