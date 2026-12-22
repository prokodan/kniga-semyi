// Р5д (флаг rod_v1, docs/v3/ROD.md §8.3): очередь писем о Роде — журнал rod_events. notified_at: null — письма ещё не было; позже
// created_at — письмо ушло; равно created_at — закрыто без письма (уже неважно). Что и когда слать, решает lib/mail/rod/run.ts.
import { withTx, xactLock, type DbOrTx } from "@/lib/db/sql/core";
import type { RodEvent, RodEventType } from "@/lib/types";
import type { RodWorld } from "@/lib/rod/state";
import { SqlRodStore } from "./sql";
import type { MemoryRodStore } from "./store";

export interface NoticeStore {
  /** Запросы, что ждут ответа дольше hours, — напоминание поручителю, одно на запрос и порог. Сколько добавлено. */
  remind(hours: readonly { type: RodEventType; ms: number }[], now: Date): Promise<number>;
  /** События без письма, старшие первыми */
  waiting(limit: number): Promise<RodEvent[]>;
  /** Занять перед отправкой; отдаёт только те, что заняли мы: второй такой же запуск не получит ничего. */
  claim(ids: readonly string[], at: Date): Promise<string[]>;
  /** Письмо не ушло — вернуть в очередь */
  release(ids: readonly string[]): Promise<void>;
  /** Письмо уже не нужно */
  close(ids: readonly string[]): Promise<void>;
  /** Было ли книге письмо по событию этого типа после since */
  mailedSince(familyId: string, type: RodEventType, since: Date): Promise<boolean>;
  world(familyId: string): Promise<RodWorld>;
}

/** Позже created_at даже у события, созданного в этот же миг (напоминание): равенство значит «без письма». */
const after = (at: Date) => new Date(at.getTime() + 1).toISOString();

type Hours = readonly { type: RodEventType; ms: number }[];
/** Самый поздний из наступивших порогов: пропустили первый — второго письма следом не будет. */
const due = (hours: Hours, waited: number) => [...hours].sort((a, b) => b.ms - a.ms).find((h) => waited >= h.ms);

export class MemoryNoticeStore implements NoticeStore {
  constructor(private readonly rod: MemoryRodStore) {}
  async remind(hours: Hours, now: Date) {
    let n = 0;
    for (const m of this.rod.members) {
      if (m.state !== "requested" || !m.sponsor_family) continue;
      const h = due(hours, now.getTime() - Date.parse(m.requested_at));
      if (!h || this.rod.eventsLog.some((e) => e.type === h.type && e.rod_id === m.rod_id && e.about_family === m.family_id && e.created_at >= m.requested_at)) continue;
      this.rod.eventsLog.push({ id: crypto.randomUUID(), type: h.type, rod_id: m.rod_id, family_id: m.sponsor_family, about_family: m.family_id, people: null, created_at: now.toISOString(), notified_at: null });
      n++;
    }
    return n;
  }
  async waiting(limit: number) {
    return this.rod.eventsLog.filter((e) => !e.notified_at).slice(0, limit).map((e) => ({ ...e }));
  }
  async claim(ids: readonly string[], at: Date) {
    const mine = this.rod.eventsLog.filter((e) => ids.includes(e.id) && !e.notified_at);
    for (const e of mine) e.notified_at = after(at);
    return mine.map((e) => e.id);
  }
  async release(ids: readonly string[]) {
    for (const e of this.rod.eventsLog) if (ids.includes(e.id)) e.notified_at = null;
  }
  async close(ids: readonly string[]) {
    for (const e of this.rod.eventsLog) if (ids.includes(e.id) && !e.notified_at) e.notified_at = e.created_at;
  }
  async mailedSince(familyId: string, type: RodEventType, since: Date) {
    return this.rod.eventsLog.some((e) => e.family_id === familyId && e.type === type && e.notified_at !== null && e.notified_at > e.created_at && Date.parse(e.notified_at) > since.getTime());
  }
  world(familyId: string) {
    return this.rod.world({ families: [familyId] });
  }
}

export class SqlNoticeStore implements NoticeStore {
  private readonly rod: SqlRodStore;
  constructor(private readonly db: DbOrTx) {
    this.rod = new SqlRodStore(db);
  }

  async remind(hours: Hours, now: Date): Promise<number> {
    const first = Math.min(...hours.map((h) => h.ms));
    const before = new Date(now.getTime() - first).toISOString();
    return withTx(this.db, async (tx) => {
      await xactLock(tx, "rod"); // два запуска подряд не напомнят дважды, а запрос не решат посередине
      const rows = await tx.selectFrom("rod_members").select(["rod_id", "family_id", "sponsor_family", "requested_at"]).where("state", "=", "requested").where("sponsor_family", "is not", null).where("requested_at", "<=", before).execute();
      let n = 0;
      for (const m of rows) {
        const h = due(hours, now.getTime() - new Date(m.requested_at).getTime());
        if (!h) continue;
        const was = await tx.selectFrom("rod_events").select("id").where("type", "=", h.type).where("rod_id", "=", m.rod_id).where("about_family", "=", m.family_id).where("created_at", ">=", m.requested_at).executeTakeFirst();
        if (was) continue;
        await tx.insertInto("rod_events").values({ type: h.type, rod_id: m.rod_id, family_id: m.sponsor_family!, about_family: m.family_id, created_at: now.toISOString() }).execute();
        n++;
      }
      return n;
    });
  }

  async waiting(limit: number): Promise<RodEvent[]> {
    const rows = await this.db
      .selectFrom("rod_events")
      .select(["id", "type", "rod_id", "family_id", "about_family", "people", "created_at", "notified_at"])
      .where("notified_at", "is", null)
      .orderBy("created_at")
      .orderBy("id")
      .limit(limit)
      .execute();
    return rows.map((e) => ({ ...e, created_at: new Date(e.created_at).toISOString() }) as RodEvent);
  }

  async claim(ids: readonly string[], at: Date): Promise<string[]> {
    if (!ids.length) return [];
    const rows = await this.db
      .updateTable("rod_events")
      .set({ notified_at: after(at) })
      .where("id", "in", [...ids])
      .where("notified_at", "is", null)
      .returning("id")
      .execute();
    return rows.map((r) => r.id);
  }

  async release(ids: readonly string[]): Promise<void> {
    if (ids.length) await this.db.updateTable("rod_events").set({ notified_at: null }).where("id", "in", [...ids]).execute();
  }

  async close(ids: readonly string[]): Promise<void> {
    if (ids.length) await this.db.updateTable("rod_events").set((eb) => ({ notified_at: eb.ref("created_at") })).where("id", "in", [...ids]).where("notified_at", "is", null).execute();
  }

  async mailedSince(familyId: string, type: RodEventType, since: Date): Promise<boolean> {
    const r = await this.db
      .selectFrom("rod_events")
      .select("id")
      .where("family_id", "=", familyId)
      .where("type", "=", type)
      .where("notified_at", ">", since.toISOString())
      .whereRef("notified_at", ">", "created_at")
      .executeTakeFirst();
    return Boolean(r);
  }

  world(familyId: string): Promise<RodWorld> {
    return this.rod.world({ families: [familyId] });
  }
}
