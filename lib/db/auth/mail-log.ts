// S1в (#977): журнал отправки писем на Kysely (таблица mail_log). Контракт — MailLogStore (lib/mail/log.ts).
// В таблице нет текста письма, темы, кода и адреса — только шаблон, HMAC адреса, статус и короткий код (миграция 20261211150000).
import type { MailLogRow, MailLogStore } from "@/lib/mail/log";
import type { DbOrTx } from "@/lib/db/sql/core";

export class SqlMailLog implements MailLogStore {
  constructor(private db: DbOrTx) {}

  async record(row: MailLogRow, at: string) {
    await this.db.insertInto("mail_log").values({ ...row, created_at: at }).execute();
  }

  async purge(before: string, limit: number) {
    const r = await this.db
      .deleteFrom("mail_log")
      .where("id", "in", (qb) => qb.selectFrom("mail_log").select("id").where("created_at", "<", before).limit(limit))
      .executeTakeFirst();
    return Number(r.numDeletedRows);
  }
}
