// S1в (#977): адаптер Mailer над транспортом (SMTP или HTTP API): шаблон → письмо → транспорт → журнал mail_log → повтор.
// Чистый модуль без окружения и server-only: транспорт, журнал, очередь повторов и часы приходят параметрами (тесты — на заглушках).
//
// Правила:
//  • письмо с кодом (login_code, email_change_code) не повторяется из очереди: код живёт 10 минут, человек запросит новый сам,
//    а класть код в таблицу jobs нельзя ни в каком виде. Временный отказ → MailError("temporary") → экран «попробуйте через минуту»;
//  • остальные письма при временном отказе уходят в очередь jobs («mail.send», повторы 4 раза с паузой — lib/mail/retry.ts);
//  • отказ насовсем (ящика нет) → MailError("rejected"), письмо не повторяется; в журнале — rejected;
//  • в журнал и в логи — только шаблон, короткий хэш адреса, статус и код («smtp-421»); адреса, кода и ответа сервера там нет.
import { randomUUID } from "node:crypto";
import { safeCode, type MailLogStore, type MailStatus } from "./log";
import { CODE_TEMPLATES, MailError, render, type MailParams, type MailTemplate, type Mailer, type Rendered, type SendResult } from "./port";
import { addressDomain, type Delivery, type Transport } from "./transport";

export interface DeliverDeps {
  transport: Transport;
  sender: { address: string; name: string };
  replyTo: string | null;
  log: MailLogStore | null;
  /** HMAC адреса для журнала; null — нет перца, журнал не пишем. */
  toHmac(to: string): string | null;
  /** Поставить письмо в очередь повторов; false — очереди нет (jobs_v2 выключен) или не встало. Адрес и код — не в открытом виде. */
  retryLater?(template: MailTemplate, to: string, params: unknown): Promise<boolean>;
  /** Строка в лог сервера (по умолчанию console.info). Без адреса. */
  note?(line: string): void;
  now?(): Date;
}

/** Короткая метка адреса для логов: 8 знаков HMAC. Сам адрес в лог не попадает. */
export const hashTag = (hmac: string | null) => (hmac ? `h:${hmac.slice(0, 8)}` : "h:?");

/**
 * Одна попытка: письмо → транспорт → запись в журнал. retry — решение о повторе принимает вызывающий через canRetry():
 * true — повтор будет (журнал: retry), false — нет (журнал: failed).
 */
export async function deliverLogged(
  d: DeliverDeps,
  template: MailTemplate,
  to: string,
  rendered: Rendered,
  o: { attempt: number; canRetry(): Promise<boolean> },
): Promise<{ delivery: Delivery; status: MailStatus }> {
  const now = d.now?.() ?? new Date();
  const messageId = `${randomUUID()}@${addressDomain(d.sender.address)}`;
  const delivery = await d.transport.deliver({
    fromAddress: d.sender.address,
    fromName: d.sender.name,
    replyTo: d.replyTo,
    to,
    subject: rendered.subject,
    text: rendered.text,
    messageId,
    date: now,
  });
  let status: MailStatus;
  if (delivery.ok) status = "sent";
  else if (delivery.kind === "reject") status = "rejected";
  else if (delivery.kind === "fail") status = "failed";
  else status = (await o.canRetry().catch(() => false)) ? "retry" : "failed";

  const hmac = d.toHmac(to);
  const code = delivery.ok ? null : safeCode(delivery.code);
  (d.note ?? ((l) => console.info(l)))(`[mail] ${d.transport.name} ${template} ${hashTag(hmac)} ${status}${code ? ` (${code})` : ""}${o.attempt > 1 ? ` попытка ${o.attempt}` : ""}`);
  if (d.log && hmac) {
    await d.log
      .record({ template, to_hmac: hmac, driver: d.transport.name, status, attempt: Math.min(20, Math.max(1, o.attempt)), error_code: code, message_id: messageId }, now.toISOString())
      .catch((e: unknown) => console.error("[mail] журнал:", e instanceof Error ? e.message.slice(0, 120) : "ошибка")); // сбой журнала не отменяет письмо
  }
  return { delivery, status };
}

export class TransportMailer implements Mailer {
  readonly mode = "smtp" as const;
  constructor(private d: DeliverDeps) {}

  async send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<SendResult> {
    const rendered = render(template, params);
    const queueable = !CODE_TEMPLATES.has(template) && Boolean(this.d.retryLater);
    let queued = false;
    const { delivery } = await deliverLogged(this.d, template, to, rendered, {
      attempt: 1,
      canRetry: async () => {
        queued = queueable ? await this.d.retryLater!(template, to, params).catch(() => false) : false;
        return queued;
      },
    });
    if (delivery.ok) return {};
    if (delivery.kind === "reject") throw new MailError("rejected");
    if (delivery.kind === "fail") throw new MailError("failed");
    if (queued) return {}; // уйдёт из очереди; вызывающему отказ не виден
    throw new MailError("temporary");
  }
}
