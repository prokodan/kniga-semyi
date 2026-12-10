// А3-5: очередь пересборки главы (chapter_refresh) на Kysely — вместо трёх rpc (chapter_refresh_mark / _claim / _finish,
// миграция 20261205160000) транзакции withTx с теми же правилами. Правила — lib/book/assemble/refresh-core.ts
// (memoryRefreshStore); тест lib/db/book/book.test.ts сверяет память, Kysely и сами SQL-функции.
//   mark   — insert … on conflict do nothing; строка уже была — select … for update и пересчёт окна, rerun, причин;
//   claim  — замок семьи xactLock (тот же ключ, что у SQL-функции: старый и новый путь во время выкатки не захватят разом),
//            счёт живых сборок семьи и условный update;
//   finish — delete без rerun, иначе снять захват (строка ждёт своего due_at).
// Время — параметр now (как p_now у функций), не часы базы: один заход очереди считает одним «сейчас».
import { REFRESH_CEILING_MS, REFRESH_LEASE_MS, REFRESH_MAX_PER_FAMILY, type RefreshKey, type RefreshRow, type RefreshStore } from "@/lib/book/assemble/refresh-core";
import type { LifeBlock } from "@/lib/types";
import { withTx, xactLock, type DbOrTx } from "../sql/core";

const COLS = ["family_id", "storyteller_id", "block", "first_marked_at", "due_at", "reasons", "running_until", "rerun", "run_id"] as const;

type Raw = {
  family_id: string;
  storyteller_id: string;
  block: string;
  first_marked_at: string;
  due_at: string;
  reasons: string[] | null;
  running_until: string | null;
  rerun: boolean;
  run_id: string | null;
};

const iso = (n: number) => new Date(n).toISOString();
const ts = (v: string | null) => (v ? Date.parse(v) : null);

function fromRaw(r: Raw): RefreshRow {
  return {
    familyId: r.family_id,
    storytellerId: r.storyteller_id,
    block: r.block as LifeBlock,
    firstMarkedAt: Date.parse(r.first_marked_at),
    dueAt: Date.parse(r.due_at),
    reasons: r.reasons ?? [],
    runningUntil: ts(r.running_until),
    rerun: Boolean(r.rerun),
    runId: r.run_id,
  };
}

/**
 * Причины отметки, как в chapter_refresh_mark: к прежним дописать новую, у повторов оставить последнее место, взять 10
 * последних по порядку.
 */
export function mergeReasons(prev: readonly string[], reason: string): string[] {
  const all = [...prev, reason];
  const last = new Map<string, number>();
  all.forEach((x, i) => last.set(x, i));
  return [...last].sort((a, b) => a[1] - b[1]).slice(-10).map(([x]) => x);
}

const live = (r: Pick<RefreshRow, "runningUntil">, now: number) => r.runningUntil !== null && r.runningUntil > now;

async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${what}: ${e instanceof Error ? e.message : "нет данных"}`);
  }
}

export class SqlRefreshStore implements RefreshStore {
  constructor(private db: DbOrTx) {}

  private key(k: RefreshKey) {
    return { family_id: k.familyId, storyteller_id: k.storytellerId, block: k.block };
  }

  async mark(key: RefreshKey, reason: string, windowMs: number, now: number): Promise<RefreshRow> {
    const w = Math.max(0, windowMs);
    const ceiling = Math.max(0, REFRESH_CEILING_MS);
    return step("chapter_refresh_mark", () =>
      withTx(this.db, async (tx) => {
        // строку могли удалить между вставкой и чтением (конец сборки) — тогда вставка со второй попытки
        for (let i = 0; i < 3; i++) {
          const made = await tx
            .insertInto("chapter_refresh")
            .values({ ...this.key(key), first_marked_at: iso(now), due_at: iso(now + w), reasons: [reason], updated_at: iso(now) })
            .onConflict((oc) => oc.columns(["family_id", "storyteller_id", "block"]).doNothing())
            .returning(COLS)
            .executeTakeFirst();
          if (made) return fromRaw(made as Raw);
          const raw = await tx
            .selectFrom("chapter_refresh")
            .select(COLS)
            .where("family_id", "=", key.familyId)
            .where("storyteller_id", "=", key.storytellerId)
            .where("block", "=", key.block)
            .forUpdate()
            .executeTakeFirst();
          if (!raw) continue;
          const c = fromRaw(raw as Raw);
          // идёт сборка и пересборка ещё не назначена — отметка начинает новое окно
          const first = live(c, now) && !c.rerun ? now : c.firstMarkedAt;
          const next = await tx
            .updateTable("chapter_refresh")
            .set({
              first_marked_at: iso(first),
              due_at: iso(Math.min(now + w, first + ceiling)),
              rerun: c.rerun || live(c, now),
              reasons: mergeReasons(c.reasons, reason),
              updated_at: iso(now),
            })
            .where("family_id", "=", key.familyId)
            .where("storyteller_id", "=", key.storytellerId)
            .where("block", "=", key.block)
            .returning(COLS)
            .executeTakeFirstOrThrow();
          return fromRaw(next as Raw);
        }
        throw new Error("строка очереди меняется слишком часто");
      }),
    );
  }

  async claim(key: RefreshKey, runId: string, now: number): Promise<boolean> {
    return step("chapter_refresh_claim", () =>
      withTx(this.db, async (tx) => {
        // тот же ключ, что у функции: 'chapter_refresh:' || p_family::text (uuid в тексте — нижний регистр)
        await xactLock(tx, `chapter_refresh:${key.familyId.toLowerCase()}`);
        const busy = await tx
          .selectFrom("chapter_refresh")
          .select((eb) => eb.fn.countAll<number>().as("n"))
          .where("family_id", "=", key.familyId)
          .where("running_until", "is not", null)
          .where("running_until", ">", iso(now))
          .where((eb) => eb.not(eb.and([eb("storyteller_id", "=", key.storytellerId), eb("block", "=", key.block)])))
          .executeTakeFirst();
        if (Number(busy?.n ?? 0) >= REFRESH_MAX_PER_FAMILY) return false;
        const won = await tx
          .updateTable("chapter_refresh")
          .set({ running_until: iso(now + REFRESH_LEASE_MS), run_id: runId, rerun: false, updated_at: iso(now) })
          .where("family_id", "=", key.familyId)
          .where("storyteller_id", "=", key.storytellerId)
          .where("block", "=", key.block)
          .where("due_at", "<=", iso(now))
          .where((eb) => eb.or([eb("running_until", "is", null), eb("running_until", "<=", iso(now))]))
          .returning("block")
          .executeTakeFirst();
        return Boolean(won);
      }),
    );
  }

  async extend(key: RefreshKey, runId: string, now: number): Promise<boolean> {
    const rows = await step("chapter_refresh extend", () =>
      this.db
        .updateTable("chapter_refresh")
        .set({ running_until: iso(now + REFRESH_LEASE_MS), updated_at: iso(now) })
        .where("family_id", "=", key.familyId)
        .where("storyteller_id", "=", key.storytellerId)
        .where("block", "=", key.block)
        .where("run_id", "=", runId)
        .returning("block")
        .execute(),
    );
    return rows.length > 0;
  }

  async park(key: RefreshKey, runId: string, dueAt: number, now: number): Promise<void> {
    await step("chapter_refresh park", () =>
      this.db
        .updateTable("chapter_refresh")
        .set({ running_until: null, run_id: null, rerun: false, due_at: iso(dueAt), updated_at: iso(now) })
        .where("family_id", "=", key.familyId)
        .where("storyteller_id", "=", key.storytellerId)
        .where("block", "=", key.block)
        .where("run_id", "=", runId)
        .execute(),
    );
  }

  async finish(key: RefreshKey, runId: string, now: number): Promise<RefreshRow | null> {
    return step("chapter_refresh_finish", () =>
      withTx(this.db, async (tx) => {
        const gone = await tx
          .deleteFrom("chapter_refresh")
          .where("family_id", "=", key.familyId)
          .where("storyteller_id", "=", key.storytellerId)
          .where("block", "=", key.block)
          .where("run_id", "=", runId)
          .where("rerun", "=", false)
          .returning("block")
          .execute();
        if (gone.length) return null;
        const left = await tx
          .updateTable("chapter_refresh")
          .set({ running_until: null, run_id: null, rerun: false, updated_at: iso(now) })
          .where("family_id", "=", key.familyId)
          .where("storyteller_id", "=", key.storytellerId)
          .where("block", "=", key.block)
          .where("run_id", "=", runId)
          .returning(COLS)
          .executeTakeFirst();
        return left ? fromRaw(left as Raw) : null;
      }),
    );
  }

  async get(key: RefreshKey): Promise<RefreshRow | null> {
    const raw = await step("chapter_refresh", () =>
      this.db
        .selectFrom("chapter_refresh")
        .select(COLS)
        .where("family_id", "=", key.familyId)
        .where("storyteller_id", "=", key.storytellerId)
        .where("block", "=", key.block)
        .executeTakeFirst(),
    );
    return raw ? fromRaw(raw as Raw) : null;
  }

  async due(now: number, o: { familyId?: string; limit?: number } = {}): Promise<RefreshRow[]> {
    let q = this.db
      .selectFrom("chapter_refresh")
      .select(COLS)
      .where("due_at", "<=", iso(now))
      .where((eb) => eb.or([eb("running_until", "is", null), eb("running_until", "<=", iso(now))]));
    if (o.familyId) q = q.where("family_id", "=", o.familyId);
    const rows = await step("chapter_refresh due", () =>
      q
        .orderBy("due_at", "asc")
        .limit(o.limit ?? 8)
        .execute(),
    );
    return (rows as Raw[]).map(fromRaw);
  }

  async sweep(now: number, maxAgeMs: number): Promise<RefreshRow[]> {
    // те же условия, что у хранилища в памяти: брошена (никто не трогал), не собирается, без rerun; строк единицы — все
    const before = iso(now - maxAgeMs);
    const rows = await step("chapter_refresh sweep", () =>
      this.db
        .deleteFrom("chapter_refresh")
        .where("first_marked_at", "<", before)
        .where("updated_at", "<", before)
        .where("rerun", "=", false)
        .where((eb) => eb.or([eb("running_until", "is", null), eb("running_until", "<=", iso(now))]))
        .returning(COLS)
        .execute(),
    );
    return (rows as Raw[]).map(fromRaw);
  }
}
