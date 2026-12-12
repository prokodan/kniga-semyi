// S4 (#1167, флаг mail_lifecycle): хранилище писем «по пути семьи» — кому и что пора слать, идемпотентный захват (аккаунт, книга, тип),
// отписка от напоминаний. Сырой SQL — здесь, в lib/db/sql (сторож lib/db/sql/guard.test.ts); область — cabinet (lib/db/cabinet/index.ts).
// Без server-only: тесты на PGlite. Приватность №1: читаем только метки времени и да / нет — ни текстов рассказов, ни имён, ни адресов.
import { sql } from "kysely";
import type { BookFacts, LifecycleType, SentMark } from "@/lib/mail/lifecycle/rules";
import { LIFECYCLE_LIMITS } from "@/lib/mail/lifecycle/rules";
import type { DbOrTx } from "./core";

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const iso = (v: unknown): string | null => (v == null ? null : new Date(v as string | Date).toISOString());

/** Предыдущее состояние отметки — чтобы вернуть его, если письмо не ушло (временный отказ почты). */
export interface ClaimToken {
  prev: SentMark | null;
}

type CandidateRow = {
  account_id: string;
  family_id: string;
  owned_at: string | Date;
  reminders_off: boolean;
  first_chapter_at: string | Date | null;
  roots_at: string | Date | null;
  wall_at: string | Date | null;
  paid: boolean;
  last_story_at: string | Date | null;
  pdf_at: string | Date | null;
  recorded: boolean;
  sent: Record<string, { at: string; times: number }> | null;
};

export class SqlLifecycleStore {
  constructor(private db: DbOrTx) {}

  /**
   * Книги владельцев, по которым что-то могло произойти: аккаунт живой и почта принимает письма, книга не демо, не в удалении
   * и не переезжает. Этапы — те же, что у воронки бота (supabase/migrations/20261211100000): «Корни» — готовая глава блока roots,
   * стена — показ paywall, заказ книги или демо-заказ, PDF — собранная книга. Новые книги — первыми (потолок limit).
   */
  async candidates(o: { limit: number; familyId?: string }): Promise<BookFacts[]> {
    if (o.familyId && !isUuid(o.familyId)) return [];
    const only = o.familyId ? sql`and f.id = ${o.familyId}` : sql``;
    const { rows } = await sql<CandidateRow>`
      select
        m.account_id, m.family_id, m.created_at as owned_at,
        (a.mail_reminders_off_at is not null) as reminders_off,
        (select min(bc.created_at) from public.book_chapters bc where bc.family_id = f.id and bc.status = 'ready') as first_chapter_at,
        (select min(bc.created_at) from public.book_chapters bc where bc.family_id = f.id and bc.block = 'roots' and bc.status = 'ready') as roots_at,
        least(
          (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'paywall_shown'),
          (select min(d.created_at) from public.demo_orders d where d.family_id = f.id),
          (select min(od.created_at) from public.orders od where od.family_id = f.id and exists (
            select 1 from jsonb_array_elements(case when jsonb_typeof(od.items) = 'array' then od.items else '[]'::jsonb end) i where i ->> 'sku' like 'book.%'))
        ) as wall_at,
        (exists (select 1 from public.orders op where op.family_id = f.id and op.paid_at is not null)
          or exists (select 1 from public.demo_orders dp where dp.family_id = f.id and dp.status = 'paid_demo')) as paid,
        (select max(st.created_at) from public.stories st
          where st.family_id = f.id and st.parent_story_id is null and st.status::text <> 'skipped') as last_story_at,
        (select max(b.built_at) from public.books b where b.family_id = f.id and b.status = 'ready') as pdf_at,
        exists (select 1 from public.product_events pe where pe.family_id = f.id and pe.kind = 'book_recorded') as recorded,
        coalesce((select jsonb_object_agg(l.type, jsonb_build_object('at', l.sent_at, 'times', l.times))
          from public.mail_lifecycle l where l.account_id = m.account_id and l.family_id = m.family_id), '{}'::jsonb) as sent
      from public.family_members m
      join public.accounts a on a.id = m.account_id and a.deleted_at is null and a.email_bounced_at is null
      join public.families f on f.id = m.family_id
        and not f.is_demo and f.deletion_scheduled_at is null and f.moved_to is null and f.write_locked_at is null
      where m.role = 'owner' ${only}
      order by m.created_at desc
      limit ${Math.max(1, Math.min(5000, Math.floor(o.limit)))}
    `.execute(this.db);
    return rows.map((r) => ({
      accountId: r.account_id,
      familyId: r.family_id,
      ownedAt: iso(r.owned_at)!,
      remindersOff: r.reminders_off,
      firstChapterAt: iso(r.first_chapter_at),
      rootsReadyAt: iso(r.roots_at),
      wallAt: iso(r.wall_at),
      paid: r.paid,
      lastStoryAt: iso(r.last_story_at),
      pdfReadyAt: iso(r.pdf_at),
      recorded: r.recorded,
      sent: Object.fromEntries(Object.entries(r.sent ?? {}).map(([k, v]) => [k, { at: iso(v.at)!, times: v.times }])) as Partial<Record<LifecycleType, SentMark>>,
    }));
  }

  /**
   * Занять (аккаунт, книга, тип) перед отправкой — идемпотентность на уровне базы: два запуска подряд или два экземпляра не пошлют одно
   * письмо дважды. null — уже занято (для «Давно не записывали» — ещё нет 14 дней с прошлого раза или достигнут потолок).
   */
  async claim(accountId: string, familyId: string, type: LifecycleType, at: Date): Promise<ClaimToken | null> {
    if (!isUuid(accountId) || !isUuid(familyId)) return null;
    const prevRow = await this.db
      .selectFrom("mail_lifecycle")
      .select(["sent_at", "times"])
      .where("account_id", "=", accountId)
      .where("family_id", "=", familyId)
      .where("type", "=", type)
      .executeTakeFirst();
    const prev: SentMark | null = prevRow ? { at: new Date(prevRow.sent_at).toISOString(), times: prevRow.times } : null;
    const gapMs = LIFECYCLE_LIMITS.inactiveGapMs;
    const max = LIFECYCLE_LIMITS.inactiveMaxTimes;
    const res =
      type === "inactive"
        ? await sql<{ times: number }>`
            insert into public.mail_lifecycle (account_id, family_id, type, sent_at, times)
            values (${accountId}, ${familyId}, ${type}, ${at.toISOString()}, 1)
            on conflict (account_id, family_id, type) do update
              set sent_at = excluded.sent_at, times = public.mail_lifecycle.times + 1
              where public.mail_lifecycle.sent_at <= excluded.sent_at - (${gapMs} * interval '1 millisecond')
                and public.mail_lifecycle.times < ${max}
            returning times`.execute(this.db)
        : await sql<{ times: number }>`
            insert into public.mail_lifecycle (account_id, family_id, type, sent_at, times)
            values (${accountId}, ${familyId}, ${type}, ${at.toISOString()}, 1)
            on conflict (account_id, family_id, type) do nothing
            returning times`.execute(this.db);
    return res.rows.length === 1 ? { prev } : null;
  }

  /** Письмо не ушло по временной причине — вернуть отметку как была, чтобы следующий запуск попробовал снова. */
  async release(accountId: string, familyId: string, type: LifecycleType, token: ClaimToken): Promise<void> {
    if (!isUuid(accountId) || !isUuid(familyId)) return;
    if (!token.prev) {
      await this.db.deleteFrom("mail_lifecycle").where("account_id", "=", accountId).where("family_id", "=", familyId).where("type", "=", type).execute();
      return;
    }
    await this.db
      .updateTable("mail_lifecycle")
      .set({ sent_at: token.prev.at, times: token.prev.times })
      .where("account_id", "=", accountId)
      .where("family_id", "=", familyId)
      .where("type", "=", type)
      .execute();
  }

  /** Отписка от напоминаний («Давно не записывали», «Корни готовы»). off = false — вернуть. Идемпотентно. */
  async setRemindersOff(accountId: string, off: boolean, at: Date): Promise<boolean> {
    if (!isUuid(accountId)) return false;
    const r = await this.db
      .updateTable("accounts")
      .set({ mail_reminders_off_at: off ? at.toISOString() : null })
      .where("id", "=", accountId)
      .where("deleted_at", "is", null)
      .executeTakeFirst();
    return Number(r.numUpdatedRows) > 0;
  }

  async remindersOff(accountId: string): Promise<boolean> {
    if (!isUuid(accountId)) return false;
    const r = await this.db.selectFrom("accounts").select("mail_reminders_off_at").where("id", "=", accountId).executeTakeFirst();
    return Boolean(r?.mail_reminders_off_at);
  }
}
