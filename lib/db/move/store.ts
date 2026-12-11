// А6-1 (ADR 0001 §4.1, §4.4): переезды семей и журнал — глобальная часть (стек eu), область move, Kysely. Без ПД: id семьи,
// регионы, состояние, шаг, курсор (числа и пути в папке семьи), коды причин и счётчики. Каждый шаг пишет прогресс
// сравнением-и-заменой по version — два воркера одного переезда не затрут друг друга.
import { json, withTx, type DbOrTx, type JsonValue } from "../sql/core";

export interface MoveRow {
  id: string;
  familyId: string;
  from: string;
  to: string;
  state: string;
  step: string;
  cursor: Record<string, unknown>;
  chain: "fwd" | "rb";
  rollback: boolean;
  version: number;
  reason: string | null;
  actorKind: string;
  requestCode: string;
  report: Record<string, unknown>;
  /** А6-2: аккаунты, объединённые по почте с аккаунтом приёмника: id источника → id приёмника (только id). */
  merged: Record<string, string>;
  lockedAt: string | null;
  switchedAt: string | null;
  purgeAfter: string | null;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MovePatch {
  state?: string;
  step?: string;
  cursor?: Record<string, unknown>;
  chain?: "fwd" | "rb";
  rollback?: boolean;
  reason?: string | null;
  report?: Record<string, unknown>;
  merged?: Record<string, string>;
  lockedAt?: Date | null;
  switchedAt?: Date | null;
  purgeAfter?: Date | null;
  finishedAt?: Date | null;
}

export interface NewMove {
  familyId: string;
  from: string;
  to: string;
  actorKind: string;
  requestCode: string;
}

export interface MoveEvent {
  fromState: string | null;
  toState: string;
  step: string | null;
  actorKind: string;
  code: string | null;
}

const iso = (v: string | Date | null): string | null => (v === null ? null : new Date(v).toISOString());
const obj = (v: JsonValue): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

type Raw = {
  id: string;
  family_id: string;
  from_region: string;
  to_region: string;
  state: string;
  step: string;
  cursor: JsonValue;
  chain: string;
  rollback: boolean;
  version: number;
  reason: string | null;
  actor_kind: string;
  request_code: string;
  report: JsonValue;
  merged_accounts: JsonValue;
  locked_at: string | null;
  switched_at: string | null;
  purge_after: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
};

const toRow = (r: Raw): MoveRow => ({
  id: r.id,
  familyId: r.family_id,
  from: r.from_region,
  to: r.to_region,
  state: r.state,
  step: r.step,
  cursor: obj(r.cursor),
  chain: r.chain === "rb" ? "rb" : "fwd",
  rollback: r.rollback,
  version: Number(r.version),
  reason: r.reason,
  actorKind: r.actor_kind,
  requestCode: r.request_code,
  report: obj(r.report),
  merged: Object.fromEntries(Object.entries(obj(r.merged_accounts)).filter((e): e is [string, string] => typeof e[1] === "string")),
  lockedAt: iso(r.locked_at),
  switchedAt: iso(r.switched_at),
  purgeAfter: iso(r.purge_after),
  finishedAt: iso(r.finished_at),
  createdAt: iso(r.created_at)!,
  updatedAt: iso(r.updated_at)!,
});

const ACTIVE = ["planned", "copying", "verifying", "switched", "old_readonly"];

export class SqlMoveStore {
  constructor(private db: DbOrTx) {}

  async get(id: string): Promise<MoveRow | null> {
    const r = await this.db.selectFrom("family_moves").selectAll().where("id", "=", id).executeTakeFirst();
    return r ? toRow(r as Raw) : null;
  }

  /** Активный переезд семьи (не больше одного — уникальный индекс). */
  async active(familyId: string): Promise<MoveRow | null> {
    const r = await this.db.selectFrom("family_moves").selectAll().where("family_id", "=", familyId).where("state", "in", ACTIVE).executeTakeFirst();
    return r ? toRow(r as Raw) : null;
  }

  /** Последний переезд семьи (любой). */
  async latest(familyId: string): Promise<MoveRow | null> {
    const r = await this.db.selectFrom("family_moves").selectAll().where("family_id", "=", familyId).orderBy("created_at", "desc").orderBy("id").limit(1).executeTakeFirst();
    return r ? toRow(r as Raw) : null;
  }

  /** Когда семья последний раз переехала (switched_at успешного переезда) — для правила «не чаще раза в 30 дней». */
  async lastSwitchedAt(familyId: string): Promise<string | null> {
    const r = await this.db
      .selectFrom("family_moves")
      .select("switched_at")
      .where("family_id", "=", familyId)
      .where("switched_at", "is not", null)
      .where("state", "in", ["switched", "old_readonly", "destroyed"])
      .orderBy("switched_at", "desc")
      .limit(1)
      .executeTakeFirst();
    return iso(r?.switched_at ?? null);
  }

  /** Новый переезд; активный уже есть — null (гонка двух запросов: выигрывает первый). */
  async create(m: NewMove): Promise<MoveRow | null> {
    const r = await this.db
      .insertInto("family_moves")
      .values({ family_id: m.familyId, from_region: m.from, to_region: m.to, actor_kind: m.actorKind, request_code: m.requestCode })
      .onConflict((oc) => oc.column("family_id").where("state", "in", ACTIVE).doNothing())
      .returningAll()
      .executeTakeFirst();
    return r ? toRow(r as Raw) : null;
  }

  /** Сравнение-и-замена по version; чужой успел раньше — null. Журнал — в той же транзакции, если состояние сменилось. */
  async update(row: MoveRow, patch: MovePatch, ev?: Omit<MoveEvent, "fromState" | "toState">): Promise<MoveRow | null> {
    return withTx(this.db, async (tx) => {
      const r = await tx
        .updateTable("family_moves")
        .set({
          ...(patch.state !== undefined ? { state: patch.state } : {}),
          ...(patch.step !== undefined ? { step: patch.step } : {}),
          ...(patch.cursor !== undefined ? { cursor: json(patch.cursor) } : {}),
          ...(patch.chain !== undefined ? { chain: patch.chain } : {}),
          ...(patch.rollback !== undefined ? { rollback: patch.rollback } : {}),
          ...(patch.reason !== undefined ? { reason: patch.reason } : {}),
          ...(patch.report !== undefined ? { report: json(patch.report) } : {}),
          ...(patch.merged !== undefined ? { merged_accounts: json(patch.merged) } : {}),
          ...(patch.lockedAt !== undefined ? { locked_at: patch.lockedAt } : {}),
          ...(patch.switchedAt !== undefined ? { switched_at: patch.switchedAt } : {}),
          ...(patch.purgeAfter !== undefined ? { purge_after: patch.purgeAfter } : {}),
          ...(patch.finishedAt !== undefined ? { finished_at: patch.finishedAt } : {}),
          version: row.version + 1,
          updated_at: new Date(),
        })
        .where("id", "=", row.id)
        .where("version", "=", row.version)
        .returningAll()
        .executeTakeFirst();
      if (!r) return null;
      const next = toRow(r as Raw);
      if (ev && (next.state !== row.state || next.step !== row.step)) {
        await tx
          .insertInto("family_move_events")
          .values({ move_id: row.id, from_state: row.state, to_state: next.state, step: next.step, actor_kind: ev.actorKind, code: ev.code })
          .execute();
      }
      return next;
    });
  }

  async event(moveId: string, e: MoveEvent): Promise<void> {
    await this.db
      .insertInto("family_move_events")
      .values({ move_id: moveId, from_state: e.fromState, to_state: e.toState, step: e.step, actor_kind: e.actorKind, code: e.code })
      .execute();
  }

  /**
   * А6-2 (#1116): переезды для тревог бота — только состояние, шаг, причина и время (без семей).
   * Активные и завершившиеся сбоем за последние sinceMs.
   */
  async forAlerts(now: number, sinceMs: number): Promise<Pick<MoveRow, "state" | "step" | "reason" | "rollback" | "purgeAfter" | "updatedAt" | "finishedAt">[]> {
    const since = new Date(now - sinceMs);
    const rows = await this.db
      .selectFrom("family_moves")
      .select(["state", "step", "reason", "rollback", "purge_after", "updated_at", "finished_at"])
      .where((eb) => eb.or([eb("state", "in", ACTIVE), eb.and([eb("state", "=", "failed"), eb("updated_at", ">=", since.toISOString())])]))
      .limit(500)
      .execute();
    return rows.map((r) => ({
      state: r.state,
      step: r.step,
      reason: r.reason,
      rollback: r.rollback,
      purgeAfter: iso(r.purge_after),
      updatedAt: iso(r.updated_at)!,
      finishedAt: iso(r.finished_at),
    }));
  }

  /** Журнал переезда (для тестов и суперадминки) — состояния и коды. */
  async events(moveId: string): Promise<MoveEvent[]> {
    const rows = await this.db.selectFrom("family_move_events").selectAll().where("move_id", "=", moveId).orderBy("id").execute();
    return rows.map((r) => ({ fromState: r.from_state, toState: r.to_state, step: r.step, actorKind: r.actor_kind, code: r.code }));
  }
}
