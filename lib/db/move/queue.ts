// Ф5 (#1717): «кому пора переезжать» — книги страны, которые всё ещё лежат в другом регионе. Только id, даты, версия согласия и
// состояние последнего переезда: ни имён, ни почты. Без server-only — запрос гоняет тест на PGlite.
import type { DbOrTx } from "../sql/core";

export interface MoveCandidate {
  id: string;
  createdAt: string;
  /** Версия документа о согласии из последней галочки; галочки нет — null. */
  consent: string | null;
  /** Последний переезд: состояние и причина сбоя. */
  state: string | null;
  reason: string | null;
  /** Когда владельцу ушло последнее письмо о переезде. */
  noticeAt: string | null;
}

const iso = (v: unknown): string | null => (v === null || v === undefined ? null : new Date(v as string | Date).toISOString());

/** Книги страны country в регионе from: не демо, не удаляются, не переехали. Старые — первыми. */
export async function moveCandidates(db: DbOrTx, o: { country: string; from: string; limit: number }): Promise<{ rows: MoveCandidate[]; total: number }> {
  const base = db
    .selectFrom("families as f")
    .where("f.region", "=", o.country)
    .where("f.data_region", "=", o.from)
    .where("f.is_demo", "=", false)
    .where("f.deletion_scheduled_at", "is", null)
    .where("f.moved_to", "is", null);
  const [rows, count] = await Promise.all([
    base
      .select((eb) => [
        "f.id",
        "f.created_at",
        eb.selectFrom("family_consents as c").select("c.consent_version").whereRef("c.family_id", "=", "f.id").orderBy("c.created_at", "desc").limit(1).as("consent"),
        eb.selectFrom("family_moves as m").select("m.state").whereRef("m.family_id", "=", "f.id").orderBy("m.created_at", "desc").orderBy("m.id").limit(1).as("state"),
        eb.selectFrom("family_moves as m").select("m.reason").whereRef("m.family_id", "=", "f.id").orderBy("m.created_at", "desc").orderBy("m.id").limit(1).as("reason"),
        eb.selectFrom("access_log as l").select("l.at").whereRef("l.family_id", "=", "f.id").where("l.action", "=", "move_notice").orderBy("l.at", "desc").limit(1).as("notice_at"),
      ])
      .orderBy("f.created_at")
      .orderBy("f.id")
      .limit(o.limit)
      .execute(),
    base.select((eb) => eb.fn.countAll<string>().as("n")).executeTakeFirst(),
  ]);
  return {
    rows: rows.map((r) => ({ id: r.id, createdAt: iso(r.created_at)!, consent: r.consent ?? null, state: r.state ?? null, reason: r.reason ?? null, noticeAt: iso(r.notice_at) })),
    total: Number(count?.n ?? 0),
  };
}

/** Сколько переездов в регион to начали с момента since (отменённые и неудачные тоже занимали очередь). */
export async function movesStartedSince(db: DbOrTx, to: string, since: Date): Promise<number> {
  const r = await db.selectFrom("family_moves").select((eb) => eb.fn.countAll<string>().as("n")).where("to_region", "=", to).where("created_at", ">=", since.toISOString()).executeTakeFirst();
  return Number(r?.n ?? 0);
}
