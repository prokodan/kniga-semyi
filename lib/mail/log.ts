// S1в (#977): журнал отправки писем — порт и память (тесты, локально). Kysely-адаптер — lib/db/auth/mail-log.ts (таблица mail_log).
// Приватность №1: в журнале нет текста письма, темы, кода, адреса и ответа сервера — только шаблон, HMAC адреса, статус и короткий код.
// Чистый модуль, без окружения и server-only.

export type MailStatus = "sent" | "retry" | "rejected" | "failed" | "skipped";

export interface MailLogRow {
  template: string;
  /** HMAC(AUTH_PEPPER, "email:" + почта) — тот же, что accounts.email_hmac. */
  to_hmac: string;
  driver: "smtp" | "http";
  status: MailStatus;
  attempt: number;
  /** «smtp-421», «timeout», «tls» — только [a-z0-9._-], до 24 знаков. */
  error_code: string | null;
  message_id: string | null;
}

export interface MailLogStore {
  record(row: MailLogRow, at: string): Promise<void>;
  /** Удалить записи старше before (не больше limit); вернуть, сколько удалено. Для задания auth.cleanup. */
  purge(before: string, limit: number): Promise<number>;
}

/** Код ошибки в безопасном виде: только латиница, цифры и «._-», до 24 знаков. */
export const safeCode = (code: string): string => code.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 24) || "error";

export class MemoryMailLog implements MailLogStore {
  rows: (MailLogRow & { created_at: string })[] = [];
  async record(row: MailLogRow, at: string) {
    this.rows.push({ ...row, created_at: at });
  }
  async purge(before: string, limit: number) {
    const old = this.rows.filter((r) => r.created_at < before).slice(0, limit);
    this.rows = this.rows.filter((r) => !old.includes(r));
    return old.length;
  }
}
