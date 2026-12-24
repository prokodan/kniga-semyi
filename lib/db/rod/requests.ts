// Р5е (docs/v3/ROD.md §10.5, флаг rod_v1): просьбы «уберите меня» — строки person_requests. Порт, память процесса (локально, тесты) и
// Kysely. Решения — в lib/rod/requests.ts. Кто просил и как с ним связаться, здесь не хранится: таблица об этом не знает.
//
// Просьба, скрытие (rod_hidden) и строка журнала — одна транзакция: просьбы без скрытия не бывает.
import { headsOf } from "./alias";
import type { AccessLogRow } from "@/lib/db/access-log";
import { memoryAccessLog } from "@/lib/db/access-log";
import { sqlAppendAccessLog } from "@/lib/db/family/sql";
import { withTx, xactLock, type DbOrTx, type Tx } from "@/lib/db/sql/core";
import type { PersonRequest } from "@/lib/types";
import type { MemoryRodStore } from "./store";

type State = PersonRequest["state"];
/** Ещё не закончена: человек остаётся скрытым, вернуть его родне нельзя */
export const LIVE: readonly State[] = ["open", "hidden", "operator"];
export type RequestPatch = Partial<Pick<PersonRequest, "state" | "decided_at" | "answered_at">>;

export interface RequestTx {
  /** Главная запись этого человека в этой книге; null — такого нет */
  person(familyId: string, personId: string): Promise<string | null>;
  live(familyId: string, personId: string): Promise<PersonRequest | null>;
  countSince(familyId: string, since: Date): Promise<number>;
  get(id: string): Promise<PersonRequest | null>;
  add(r: PersonRequest): Promise<void>;
  set(id: string, p: RequestPatch): Promise<void>;
  hide(familyId: string, personId: string): Promise<void>;
  /** Запись from сейчас удалят, её человек — теперь into: скрытие и просьбы — за ним */
  carry(familyId: string, from: string, into: string): Promise<void>;
  log(row: AccessLogRow): Promise<void>;
}
export interface RequestStore {
  /** Одной транзакцией; просьбы одной книги — по очереди */
  change<T>(familyId: string, fn: (t: RequestTx) => Promise<T>): Promise<T>;
  owner(familyId: string): Promise<string | null>;
  /** Запись книги закрыта: её сейчас переносят в другой регион, и новое в копию не попадёт */
  locked(familyId: string): Promise<boolean>;
  countSince(familyId: string, since: Date): Promise<number>;
  /** Просьбы книги, старшие первыми */
  ofBook(familyId: string): Promise<PersonRequest[]>;
  /** Незаконченные всех книг этого региона, старшие первыми. Старые копии переехавших книг не в счёт. */
  unfinished(limit: number): Promise<PersonRequest[]>;
  /** Для админки: незаконченные и те, по которым просившему ещё не ответили */
  forOperator(limit: number): Promise<PersonRequest[]>;
  /** Занять письмо до отправки; false — его уже шлёт другой запуск или владелец ответил */
  claim(id: string, what: "notified_at" | "reminded_at", at: Date): Promise<boolean>;
  release(id: string, what: "notified_at" | "reminded_at"): Promise<void>;
}

// ---------------- память процесса ----------------

export class MemoryRequestStore implements RequestStore {
  private queue: Promise<unknown> = Promise.resolve();
  constructor(readonly rod: MemoryRodStore) {}
  private get rows() {
    return this.rod.requests;
  }

  async change<T>(_familyId: string, fn: (t: RequestTx) => Promise<T>): Promise<T> {
    const run = this.queue.then(() =>
      fn({
        person: async (f, p) => ((await this.rod.hasPerson(f, p)) ? p : null),
        live: async (f, p) => this.rows.find((r) => r.family_id === f && r.person_id === p && LIVE.includes(r.state)) ?? null,
        countSince: (f, since) => this.countSince(f, since),
        get: async (id) => this.rows.find((r) => r.id === id) ?? null,
        add: async (r) => void this.rows.push({ ...r }),
        set: async (id, p) => void Object.assign(this.rows.find((r) => r.id === id) ?? {}, p),
        hide: (f, p) => this.rod.setHidden(f, p, true),
        carry: async (f, from, into) => {
          if ((await this.rod.hidden([f])).some((h) => h.person_id === from)) await this.rod.setHidden(f, into, true);
          for (const r of this.rows) if (r.family_id === f && r.person_id === from) r.person_id = into;
        },
        log: async (row) => void memoryAccessLog().push({ ...row, at: new Date().toISOString() }),
      }),
    );
    this.queue = run.catch(() => undefined);
    return run;
  }
  async owner(familyId: string) {
    return (await this.rod.world({ families: [familyId] })).owners.get(familyId) ?? null;
  }
  async locked() {
    return false;
  }
  async countSince(familyId: string, since: Date) {
    return this.rows.filter((r) => r.family_id === familyId && Date.parse(r.created_at) >= since.getTime()).length;
  }
  async ofBook(familyId: string) {
    return this.rows.filter((r) => r.family_id === familyId).map((r) => ({ ...r }));
  }
  async unfinished(limit: number) {
    return this.rows.filter((r) => LIVE.includes(r.state)).slice(0, limit).map((r) => ({ ...r }));
  }
  async forOperator(limit: number) {
    return this.rows.filter((r) => LIVE.includes(r.state) || (!r.answered_at && r.state !== "closed")).slice(0, limit).map((r) => ({ ...r }));
  }
  async claim(id: string, what: "notified_at" | "reminded_at", at: Date) {
    const r = this.rows.find((x) => x.id === id && x.state === "open" && !x[what]);
    if (r) r[what] = at.toISOString();
    return Boolean(r);
  }
  async release(id: string, what: "notified_at" | "reminded_at") {
    const r = this.rows.find((x) => x.id === id);
    if (r) r[what] = null;
  }
}

// ---------------- Kysely ----------------

const COLUMNS = ["id", "family_id", "person_id", "state", "created_at", "owner_due_at", "reminded_at", "decided_at", "answered_at", "notified_at"] as const;
const PREFIXED = COLUMNS.map((c) => `r.${c}` as const);
const iso = (v: unknown) => (v === null || v === undefined ? null : new Date(v as string).toISOString());
type Raw = { [K in (typeof COLUMNS)[number]]: unknown };
const row = (r: Raw): PersonRequest => ({
  id: r.id as string,
  family_id: r.family_id as string,
  person_id: r.person_id as string | null,
  state: r.state as State,
  created_at: iso(r.created_at)!,
  owner_due_at: iso(r.owner_due_at)!,
  reminded_at: iso(r.reminded_at),
  decided_at: iso(r.decided_at),
  answered_at: iso(r.answered_at),
  notified_at: iso(r.notified_at),
});

async function countSince(db: DbOrTx, familyId: string, since: Date): Promise<number> {
  const r = await db.selectFrom("person_requests").select((eb) => eb.fn.countAll<string>().as("n")).where("family_id", "=", familyId).where("created_at", ">=", since.toISOString()).executeTakeFirst();
  return Number(r?.n ?? 0);
}

const sqlTx = (tx: Tx): RequestTx => ({
  countSince: (familyId, since) => countSince(tx, familyId, since),
  async person(familyId, personId) {
    let id: string | null = personId;
    for (let i = 0; id && i < 8; i++) {
      const e: { same_as: string | null } | undefined = await tx.selectFrom("family_entities").select("same_as").where("id", "=", id).where("family_id", "=", familyId).where("kind", "=", "person").executeTakeFirst();
      if (!e) return null;
      if (!e.same_as) return id;
      id = e.same_as;
    }
    return null;
  },
  async live(familyId, personId) {
    const rows = await tx.selectFrom("person_requests").select(COLUMNS).where("family_id", "=", familyId).where("person_id", "is not", null).where("state", "in", [...LIVE]).orderBy("created_at").execute();
    if (!rows.length) return null;
    const head = await headsOf(tx, [familyId]);
    const r = rows.find((x) => head(x.person_id!) === head(personId));
    return r ? row(r) : null;
  },
  async get(id) {
    const r = await tx.selectFrom("person_requests").select(COLUMNS).where("id", "=", id).executeTakeFirst();
    return r ? row(r) : null;
  },
  add: async (r) => void (await tx.insertInto("person_requests").values(r).execute()),
  set: async (id, p) => void (await tx.updateTable("person_requests").set(p).where("id", "=", id).execute()),
  hide: async (family_id, person_id) =>
    void (await tx
      .insertInto("rod_hidden")
      .values({ family_id, person_id })
      .onConflict((oc) => oc.columns(["family_id", "person_id"]).doNothing())
      .execute()),
  async carry(family_id, from, into) {
    const hidden = await tx.selectFrom("rod_hidden").select("person_id").where("family_id", "=", family_id).where("person_id", "=", from).executeTakeFirst();
    if (hidden) await this.hide(family_id, into);
    await tx.updateTable("person_requests").set({ person_id: into }).where("family_id", "=", family_id).where("person_id", "=", from).execute();
  },
  log: (r) => sqlAppendAccessLog(tx, r),
});

export class SqlRequestStore implements RequestStore {
  constructor(private readonly db: DbOrTx) {}

  change<T>(familyId: string, fn: (t: RequestTx) => Promise<T>): Promise<T> {
    return withTx(this.db, async (tx) => {
      await xactLock(tx, `person_requests:${familyId}`);
      return fn(sqlTx(tx));
    });
  }
  async owner(familyId: string) {
    return (await this.db.selectFrom("family_members").select("account_id").where("family_id", "=", familyId).where("role", "=", "owner").executeTakeFirst())?.account_id ?? null;
  }
  async locked(familyId: string) {
    return Boolean((await this.db.selectFrom("families").select("write_locked_at").where("id", "=", familyId).executeTakeFirst())?.write_locked_at);
  }
  countSince(familyId: string, since: Date) {
    return countSince(this.db, familyId, since);
  }
  async ofBook(familyId: string) {
    return (await this.db.selectFrom("person_requests").select(COLUMNS).where("family_id", "=", familyId).orderBy("created_at").execute()).map(row);
  }
  /** Закрытая книга — старая копия или ещё не открытая новая: её просьбы ведёт база, где книга живёт. */
  private open = () => this.db.selectFrom("person_requests as r").innerJoin("families as f", "f.id", "r.family_id").where("f.write_locked_at", "is", null).select(PREFIXED).orderBy("r.created_at");
  async unfinished(limit: number) {
    return (await this.open().where("r.state", "in", [...LIVE]).limit(limit).execute()).map(row);
  }
  async forOperator(limit: number) {
    return (
      await this.open()
        .where((eb) => eb.or([eb("r.state", "in", [...LIVE]), eb.and([eb("r.answered_at", "is", null), eb("r.state", "!=", "closed")])]))
        .limit(limit)
        .execute()
    ).map(row);
  }
  async claim(id: string, what: "notified_at" | "reminded_at", at: Date) {
    const r = await this.db.updateTable("person_requests").set({ [what]: at.toISOString() }).where("id", "=", id).where("state", "=", "open").where(what, "is", null).returning("id").execute();
    return r.length > 0;
  }
  async release(id: string, what: "notified_at" | "reminded_at") {
    await this.db.updateTable("person_requests").set({ [what]: null }).where("id", "=", id).execute();
  }
}
