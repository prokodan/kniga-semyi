import "server-only";
// А3-6: «Сказка» на Kysely + pg (docs/REPOSITORY.md §5). Контракт TaleDb тот же, что у supabase.ts — тест
// lib/db/tale/tale.test.ts (PGlite). Отличия от supabase-js (§3): extras.data и demo_orders.extras — jsonb, пишутся только
// через json(); условная запись (лок шага) сравнивает updated_at с точностью до миллисекунды (sameInstantMs: pg отдаёт «…123Z»,
// в базе микросекунды); stories.duration_sec — numeric → число; ошибки базы — исключение с текстом базы; story_texts читаем
// своим запросом (loadStoryTexts берёт клиент supabase-js); колонки перечислены явно (§2 п. 7: транскрипт и аудио сказке не нужны).
import { withStoryTexts, type StoryTextRow } from "@/lib/book/texts";
import type { Extra, Story, TaleAccess } from "@/lib/types";
import { json, sameInstantMs, type DbOrTx } from "../sql/core";
import type { TaleDb, TaleFamily, TaleOrderRow, TaleSource, TaleStoryteller } from "./types";

const STORY_COLS = [
  "id",
  "family_id",
  "storyteller_id",
  "session_id",
  "parent_story_id",
  "question_id",
  "block",
  "duration_sec",
  "text_ru",
  "text_ko",
  "title",
  "title_ko",
  "quote",
  "quote_ko",
  "facts",
  "followups",
  "status",
  "error",
  "sort_order",
  "question_text",
  "touched",
  "created_at",
  "updated_at",
] as const;
const EXTRA_COLS = ["id", "family_id", "type", "status", "data", "created_at", "updated_at"] as const;
const ACCESS_COLS = ["id", "family_id", "kind", "source", "order_id", "rewrites_left", "created_at", "updated_at"] as const;

const toExtra = (r: unknown) => r as Extra;

async function storyTextRows(db: DbOrTx, ids: readonly string[]): Promise<StoryTextRow[]> {
  if (ids.length === 0) return []; // пустой in () ломает pg
  try {
    return (await db.selectFrom("story_texts").select(["story_id", "lang", "title", "text", "quote"]).where("story_id", "in", [...ids]).execute()) as StoryTextRow[];
  } catch {
    return []; // нет таблицы (до migrate) — читаем старые колонки, как loadStoryTexts
  }
}

export class SqlTaleDb implements TaleDb {
  constructor(private readonly db: DbOrTx) {}

  async loadSource(familyId: string): Promise<TaleSource> {
    const q = this.db;
    const [fam, st, stories] = await Promise.all([
      q.selectFrom("families").select(["id", "name", "labs", "source", "book_langs", "culture_packs"]).where("id", "=", familyId).executeTakeFirst().catch(() => undefined),
      q
        .selectFrom("storytellers")
        .select(["id", "family_id", "name", "gender", "entity_id"])
        .where("family_id", "=", familyId)
        .orderBy("created_at", "asc")
        .limit(1)
        .execute()
        .catch((e: unknown) => {
          throw new Error(`рассказчик: ${msg(e)}`);
        }),
      q
        .selectFrom("stories")
        .select(STORY_COLS)
        .where("family_id", "=", familyId)
        .where("status", "=", "ready")
        .where("parent_story_id", "is", null)
        .execute()
        .catch((e: unknown) => {
          throw new Error(`главы: ${msg(e)}`);
        }),
    ]);
    // numeric → число, как отдавал PostgREST
    const list = stories.map((s) => ({ ...s, duration_sec: s.duration_sec === null ? null : Number(s.duration_sec) })) as unknown as Story[];
    // #245: текст глав — story_texts, если строка есть, иначе колонки (одна загрузка на запрос)
    const texts = await storyTextRows(
      q,
      list.map((s) => s.id),
    );
    return {
      family: (fam as TaleFamily | undefined) ?? null,
      storyteller: (st[0] as TaleStoryteller | undefined) ?? null,
      stories: list.map((s) => withStoryTexts(s, texts)),
    };
  }

  async entityGender(familyId: string, entityId: string): Promise<unknown> {
    try {
      const row = await this.db.selectFrom("family_entities").select("gender").where("family_id", "=", familyId).where("id", "=", entityId).executeTakeFirst();
      return row?.gender ?? null;
    } catch {
      return null;
    }
  }

  async latestExtra(familyId: string, type: string): Promise<Extra | null> {
    const row = await this.db.selectFrom("extras").select(EXTRA_COLS).where("family_id", "=", familyId).where("type", "=", type).orderBy("created_at", "desc").limit(1).executeTakeFirst().catch(rethrow);
    return row ? toExtra(row) : null;
  }

  async saveExtra(familyId: string, current: Extra | null, type: string, patch: { status: string; data: object }): Promise<Extra> {
    const values = { status: patch.status, data: json(patch.data) };
    const row = await (current
      ? this.db.updateTable("extras").set(values).where("id", "=", current.id).returning(EXTRA_COLS).executeTakeFirst()
      : this.db.insertInto("extras").values({ family_id: familyId, type, ...values }).returning(EXTRA_COLS).executeTakeFirst()
    ).catch(rethrow);
    if (!row) throw new Error("нет данных");
    return toExtra(row);
  }

  async saveExtraIfSame(read: Extra, patch: { status: string; data: object }): Promise<Extra | null> {
    const row = await this.db
      .updateTable("extras")
      .set({ status: patch.status, data: json(patch.data) })
      .where("id", "=", read.id)
      .where(sameInstantMs("updated_at", read.updated_at))
      .returning(EXTRA_COLS)
      .executeTakeFirst()
      .catch(rethrow);
    return row ? toExtra(row) : null;
  }

  async countExtras(type: string, status: string): Promise<number> {
    const row = await this.db
      .selectFrom("extras")
      .select((eb) => eb.fn.countAll().as("n"))
      .where("type", "=", type)
      .where("status", "=", status)
      .executeTakeFirst()
      .catch(rethrow);
    return Number(row?.n ?? 0);
  }

  async extrasByStatus(type: string, status: string): Promise<Extra[]> {
    const rows = await this.db.selectFrom("extras").select(EXTRA_COLS).where("type", "=", type).where("status", "=", status).orderBy("updated_at", "asc").limit(100).execute().catch(rethrow);
    return rows.map(toExtra);
  }

  async recentExtras(type: string, limit: number): Promise<Extra[]> {
    const rows = await this.db.selectFrom("extras").select(EXTRA_COLS).where("type", "=", type).orderBy("updated_at", "desc").limit(limit).execute().catch(rethrow);
    return rows.map(toExtra);
  }

  async getAccess(familyId: string, kind: string): Promise<TaleAccess | null> {
    const row = await this.db.selectFrom("tale_access").select(ACCESS_COLS).where("family_id", "=", familyId).where("kind", "=", kind).executeTakeFirst().catch(rethrow);
    return (row as TaleAccess | undefined) ?? null;
  }

  async grantAccess(row: { family_id: string; kind: string; source: string; order_id: string | null; rewrites_left: number }): Promise<void> {
    await this.db
      .insertInto("tale_access")
      .values(row)
      .onConflict((oc) => oc.columns(["family_id", "kind"]).doNothing())
      .execute()
      .catch(rethrow);
  }

  async swapRewrites(id: string, expected: number, next: number): Promise<boolean> {
    const rows = await this.db.updateTable("tale_access").set({ rewrites_left: next }).where("id", "=", id).where("rewrites_left", "=", expected).returning("id").execute().catch(rethrow);
    return rows.length === 1;
  }

  async insertTaleOrder(row: TaleOrderRow): Promise<string> {
    const r = await this.db
      .insertInto("demo_orders")
      .values({ family_id: row.family_id, product: row.product, amount_kzt: row.amount_kzt, extras: json(row.extras) })
      .returning("id")
      .executeTakeFirst()
      .catch(rethrow);
    if (!r) throw new Error("нет данных");
    return r.id;
  }

  async paidOrderExtras(familyId: string): Promise<unknown[]> {
    const rows = await this.db.selectFrom("demo_orders").select("extras").where("family_id", "=", familyId).where("status", "=", "paid_demo").where("product", "in", ["digital", "print"]).limit(20).execute().catch(rethrow);
    return rows.map((r) => r.extras);
  }
}

const msg = (e: unknown) => (e instanceof Error ? e.message : "ошибка базы");
function rethrow(e: unknown): never {
  throw new Error(msg(e));
}
