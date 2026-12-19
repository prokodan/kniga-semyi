// А2 (#1553, флаг audiobook_v1): сутки бюджета синтеза дорожки A на Kysely (таблица audiobook_tts_days, область audiobook).
// Контракт — TtsBudgetStore (lib/audiobook/budget.ts); контрактный тест с памятью — ./budget.test.ts (PGlite). Прибавка —
// одним insert … on conflict do update (два вызова одновременно не теряют расход), тревога — update … where alerted_at is null.
import type { TtsBudgetStore, TtsDay } from "@/lib/audiobook/budget";
import { now as sqlNow, plus, sumWithin, type DbOrTx } from "@/lib/db/sql/core";

const asDay = (day: string, r: Record<string, unknown> | undefined): TtsDay => ({
  day,
  spent_usd: r ? Number(r.spent_usd) : 0,
  calls: r ? Number(r.calls) : 0,
  chars: r ? Number(r.chars) : 0,
  alerted_at: r?.alerted_at ? new Date(r.alerted_at as string).toISOString() : null,
});

export class SqlTtsBudgetStore implements TtsBudgetStore {
  readonly kind = "sql" as const;
  constructor(private db: DbOrTx) {}

  async get(day: string) {
    const r = await this.db.selectFrom("audiobook_tts_days").selectAll().where("day", "=", day).executeTakeFirst();
    return asDay(day, r);
  }

  async add(day: string, usd: number, chars: number) {
    const add = Math.max(0, Math.round(usd * 1e4) / 1e4);
    const ch = Math.max(0, Math.round(chars));
    const r = await this.db
      .insertInto("audiobook_tts_days")
      .values({ day, spent_usd: add, calls: 1, chars: ch })
      .onConflict((oc) =>
        oc.column("day").doUpdateSet((eb) => ({
          spent_usd: eb("audiobook_tts_days.spent_usd", "+", eb.ref("excluded.spent_usd")),
          calls: eb("audiobook_tts_days.calls", "+", 1),
          chars: eb("audiobook_tts_days.chars", "+", eb.ref("excluded.chars")),
          updated_at: sqlNow(),
        })),
      )
      .returningAll()
      .executeTakeFirstOrThrow();
    return asDay(day, r);
  }

  async markAlerted(day: string, at: Date) {
    const res = await this.db
      .updateTable("audiobook_tts_days")
      .set({ alerted_at: at.toISOString(), updated_at: sqlNow() })
      .where("day", "=", day)
      .where("alerted_at", "is", null)
      .executeTakeFirst();
    return Number(res.numUpdatedRows ?? 0) > 0;
  }

  async markProviderAlerted(day: string, at: Date) {
    // П1 (#1596): строки суток может ещё не быть — вставка или отметка, только если отметки не было (одна тревога в сутки)
    const r = await this.db
      .insertInto("audiobook_tts_days")
      .values({ day, spent_usd: 0, calls: 0, chars: 0, provider_alerted_at: at.toISOString() })
      .onConflict((oc) => oc.column("day").doUpdateSet({ provider_alerted_at: at.toISOString(), updated_at: sqlNow() }).where("audiobook_tts_days.provider_alerted_at", "is", null))
      .returning("day")
      .executeTakeFirst();
    return Boolean(r);
  }

  async reserve(day: string, usd: number, limitUsd: number) {
    const add = Math.max(0, Math.round(usd * 1e4) / 1e4);
    if (add > limitUsd) return false;
    // Х1 (#1570): одно условное обновление — две сборки одновременно не займут больше лимита
    const r = await this.db
      .insertInto("audiobook_tts_days")
      .values({ day, spent_usd: add, calls: 0, chars: 0 })
      .onConflict((oc) =>
        oc
          .column("day")
          .doUpdateSet((eb) => ({ spent_usd: eb("audiobook_tts_days.spent_usd", "+", eb.ref("excluded.spent_usd")), updated_at: sqlNow() }))
          .where(sumWithin("audiobook_tts_days", "spent_usd", limitUsd)),
      )
      .returning("day")
      .executeTakeFirst();
    return Boolean(r);
  }

  async settle(day: string, deltaUsd: number, chars: number) {
    const delta = Math.round(deltaUsd * 1e4) / 1e4;
    const ch = Math.max(0, Math.round(chars));
    const r = await this.db
      .insertInto("audiobook_tts_days")
      .values({ day, spent_usd: Math.max(0, delta), calls: 1, chars: ch })
      .onConflict((oc) =>
        oc.column("day").doUpdateSet(() => ({
          spent_usd: plus("audiobook_tts_days", "spent_usd", delta, { floor0: true }),
          calls: plus("audiobook_tts_days", "calls", 1),
          chars: plus("audiobook_tts_days", "chars", ch),
          updated_at: sqlNow(),
        })),
      )
      .returningAll()
      .executeTakeFirstOrThrow();
    return asDay(day, r);
  }
}
