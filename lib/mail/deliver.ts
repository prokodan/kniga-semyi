// S1в (#977): адаптер Mailer над транспортом (SMTP или HTTP API): шаблон → письмо → транспорт → журнал mail_log → повтор.
// Чистый модуль без окружения и server-only: транспорт, журнал, очередь повторов и часы приходят параметрами (тесты — на заглушках).
//
// Правила:
//  • письмо с кодом (login_code, email_change_code) не повторяется из очереди: код живёт 10 минут, человек запросит новый сам,
//    а класть код в таблицу jobs нельзя ни в каком виде. Временный отказ → MailError("temporary") → экран «попробуйте через минуту»;
//  • остальные письма при временном отказе уходят в очередь jobs («mail.send», повторы 4 раза с паузой — lib/mail/retry.ts);
//  • отказ насовсем (ящика нет) → MailError("rejected"), письмо не повторяется; в журнале — rejected;
//  • в журнал и в логи — только шаблон, короткий хэш адреса, статус и код («smtp-421»); адреса, кода и ответа сервера там нет;
//  • Т7а (#1036): отказ насовсем помечает аккаунт «почта не принимает письма» (accounts.email_bounced_at по HMAC адреса), принятое
//    письмо пометку снимает; пока пометка стоит, письма без кода на этот адрес не шлём (в журнале — skipped / bounced).
import { randomUUID } from "node:crypto";
import { safeCode, type MailLogStore, type MailStatus } from "./log";
import { CODE_TEMPLATES, hashTag, NO_RETRY_TEMPLATES, REMINDER_TEMPLATES, MailError, render, type MailParams, type MailTemplate, type Mailer, type Rendered, type SendResult } from "./port";
import { addressDomain, listUnsubscribeFor, type Delivery, type Transport } from "./transport";

export interface DeliverDeps {
  transport: Transport;
  sender: { address: string; name: string };
  replyTo: string | null;
  log: MailLogStore | null;
  /** HMAC адреса для журнала; null — нет перца, журнал не пишем. */
  toHmac(to: string): string | null;
  /** Поставить письмо в очередь повторов; false — очереди нет (jobs_v2 выключен) или не встало. Адрес и код — не в открытом виде. */
  retryLater?(template: MailTemplate, to: string, params: unknown, lang?: Rendered["lang"]): Promise<boolean>;
  /** Дизайн v3 (флаг design_v3): чем собирать письмо вместо render(); lang — язык из задания повтора. */
  render?<T extends MailTemplate>(template: T, params: MailParams[T], lang?: Rendered["lang"]): Rendered | Promise<Rendered>;
  /** Т7а (#1036): пометка «почта не принимает письма» по HMAC адреса; нет — пометок не ведём. */
  bounces?: BounceMarks;
  /** Строка в лог сервера (по умолчанию console.info). Без адреса. */
  note?(line: string): void;
  now?(): Date;
}

/** Т7а (#1036): пометка аккаунта по HMAC почты (хранилище входа, accounts.email_bounced_at). */
export interface BounceMarks {
  /** Адрес отклонён насовсем — пометить (время первого отказа). */
  mark(toHmac: string, at: string): Promise<void>;
  /** Письмо на адрес принято — снять пометку. */
  clear(toHmac: string): Promise<void>;
  isBounced(toHmac: string): Promise<boolean>;
}

/** Короткая метка адреса для логов: 8 знаков HMAC (общая с адаптером console — lib/mail/port.ts). */
export { hashTag } from "./port";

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
    ...(rendered.html ? { html: rendered.html } : {}),
    messageId,
    date: now,
    unsubscribe: REMINDER_TEMPLATES.has(template) ? listUnsubscribeFor(rendered.unsubscribeUrl, d.replyTo, d.sender.address) : null,
  });
  let status: MailStatus;
  if (delivery.ok) status = "sent";
  else if (delivery.kind === "reject") status = "rejected";
  else if (delivery.kind === "fail") status = "failed";
  else status = (await o.canRetry().catch(() => false)) ? "retry" : "failed";

  const hmac = d.toHmac(to);
  const code = delivery.ok ? null : safeCode(delivery.code);
  if (hmac && d.bounces && (status === "rejected" || status === "sent")) {
    // сбой пометки не отменяет письмо и не меняет ответ
    await (status === "rejected" ? d.bounces.mark(hmac, now.toISOString()) : d.bounces.clear(hmac)).catch((e: unknown) =>
      console.error("[mail] пометка почты:", e instanceof Error ? e.message.slice(0, 120) : "ошибка"),
    );
  }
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
    const rendered = await (this.d.render ?? render)(template, params);
    // Т7а (#1036): почта не принимает письма — шлём только коды (вход, смена почты: без них человек не сменит адрес)
    if (!CODE_TEMPLATES.has(template) && this.d.bounces) {
      const hmac = this.d.toHmac(to);
      if (hmac && (await this.d.bounces.isBounced(hmac).catch(() => false))) {
        await skipBounced(this.d, template, hmac);
        return {};
      }
    }
    // А2 (#1667): ссылка подтверждения передачи и «аккаунт удалён» в очередь не идут (NO_RETRY_TEMPLATES)
    const queueable = !CODE_TEMPLATES.has(template) && !NO_RETRY_TEMPLATES.has(template) && Boolean(this.d.retryLater);
    let queued = false;
    const { delivery } = await deliverLogged(this.d, template, to, rendered, {
      attempt: 1,
      canRetry: async () => {
        queued = queueable ? await this.d.retryLater!(template, to, params, rendered.lang).catch(() => false) : false;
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

/** Письмо не отправлено: адрес помечен «не принимает письма». В лог и журнал — шаблон, хэш, skipped / bounced. */
async function skipBounced(d: DeliverDeps, template: MailTemplate, hmac: string): Promise<void> {
  const now = d.now?.() ?? new Date();
  (d.note ?? ((l) => console.info(l)))(`[mail] ${d.transport.name} ${template} ${hashTag(hmac)} skipped (bounced)`);
  await d.log
    ?.record({ template, to_hmac: hmac, driver: d.transport.name, status: "skipped", attempt: 1, error_code: "bounced", message_id: null }, now.toISOString())
    .catch((e: unknown) => console.error("[mail] журнал:", e instanceof Error ? e.message.slice(0, 120) : "ошибка"));
}
