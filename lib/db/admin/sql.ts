import "server-only";
// А3-7: доступ админки к данным на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот же, что у supabase.ts — тест
// lib/db/admin/admin.test.ts (PGlite). Отличия от supabase-js (§3): время приходит как «…123Z» (мс); cost_usd — numeric →
// строка → Number(); jsonb (decisions, review) пишется только через json(), а «нет решения» — SQL NULL (как PostgREST);
// нет строки → undefined (→ null); пустой in () и пустой set не уходят в базу. Колонки перечислены явно (§2 п. 7): открытый
// families.access_token не читается нигде — список семей отдаёт только то, что нужно сборке строк (families.ts).
// «Страницами по 1000» supabase-js здесь не нужно: пределов PostgREST нет, один запрос на те же 50 000 строк.
import type { BookChapter, BookLang } from "@/lib/types";
import { json, type DbOrTx } from "../sql/core";
import { CHAPTER_COLS } from "../book/sql";
import type {
  AdminBookRow,
  AdminChaptersDb,
  AdminDemoDb,
  AdminDemoState,
  AdminFamiliesDb,
  AdminFamilyRow,
  AdminLookupDb,
  AdminOrderRow,
  AdminReadyStory,
  AdminSpineRow,
  AdminStoryRow,
  AdminUsageRow,
  AdminVoiceDb,
  FamilyRef,
  PinAttemptsDb,
} from "./types";

const PAGE = 1000;
const MAX_PAGES = 50;
export const ALL_ROWS = PAGE * MAX_PAGES;

const msg = (e: unknown) => (e instanceof Error ? e.message : "ошибка базы");

/** Ошибка базы → «<таблица>: <текст>», как у supabase.ts (текст без данных семьи). */
export async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${msg(e)}`);
  }
}

export const num = (v: string | number | null | undefined): number | null => (v === null || v === undefined ? null : Number(v));

export class SqlAdminLookup implements AdminLookupDb {
  constructor(private readonly db: DbOrTx) {}

  async familyRefs(ids: readonly string[]): Promise<FamilyRef[]> {
    if (!ids.length) return [];
    const rows = await tagged("families", () => this.db.selectFrom("families").select(["id", "name", "book_langs", "is_demo"]).where("id", "in", [...ids]).execute());
    return rows.map((r) => ({ id: r.id, name: r.name, book_langs: r.book_langs as BookLang[], is_demo: r.is_demo }));
  }

  async tellerNames(ids: readonly string[]): Promise<{ id: string; name: string }[]> {
    if (!ids.length) return [];
    return tagged("storytellers", () => this.db.selectFrom("storytellers").select(["id", "name"]).where("id", "in", [...ids]).execute());
  }
}

export class SqlAdminFamilies implements AdminFamiliesDb {
  constructor(private readonly db: DbOrTx) {}

  async families(): Promise<AdminFamilyRow[]> {
    // access_token не читаем: ссылку для показа даёт serviceLinkToken (А1б)
    const rows = await tagged("families", () =>
      this.db.selectFrom("families").select(["id", "name", "source", "is_demo", "created_at", "labs"]).orderBy("created_at").orderBy("id").limit(ALL_ROWS).execute(),
    );
    return rows;
  }

  async stories(): Promise<AdminStoryRow[]> {
    const rows = await tagged("stories", () =>
      this.db
        .selectFrom("stories")
        .select(["id", "family_id", "status", "parent_story_id", "question_id", "block"])
        .orderBy("created_at")
        .orderBy("id")
        .limit(ALL_ROWS)
        .execute(),
    );
    return rows as AdminStoryRow[];
  }

  async books(): Promise<AdminBookRow[]> {
    return tagged("books", () =>
      this.db.selectFrom("books").select(["family_id", "status", "page_count", "created_at"]).orderBy("created_at").orderBy("id").limit(ALL_ROWS).execute(),
    );
  }

  async orders(): Promise<AdminOrderRow[]> {
    const rows = await tagged("demo_orders", () =>
      this.db
        .selectFrom("demo_orders")
        .select(["family_id", "product", "amount_kzt", "extras", "status", "created_at"])
        .orderBy("created_at")
        .orderBy("id")
        .limit(ALL_ROWS)
        .execute(),
    );
    return rows as unknown as AdminOrderRow[];
  }

  async usage(): Promise<AdminUsageRow[]> {
    // до workflow migrate колонки family_id нет — проба, как у supabase-js (там ошибка PostgREST, здесь 42703)
    let hasFamily = true;
    try {
      await this.db.selectFrom("ai_usage").select("family_id").limit(1).execute();
    } catch {
      hasFamily = false;
    }
    if (!hasFamily) {
      const rows = await tagged("ai_usage", () =>
        this.db.selectFrom("ai_usage").select(["story_id", "cost_usd"]).where("story_id", "is not", null).orderBy("created_at").orderBy("id").limit(ALL_ROWS).execute(),
      );
      return rows.map((r) => ({ story_id: r.story_id, cost_usd: num(r.cost_usd) }));
    }
    const rows = await tagged("ai_usage", () =>
      this.db
        .selectFrom("ai_usage")
        .select(["story_id", "family_id", "cost_usd"])
        .where((eb) => eb.or([eb("story_id", "is not", null), eb("family_id", "is not", null)]))
        .where("cost_usd", ">", "0")
        .orderBy("created_at")
        .orderBy("id")
        .limit(ALL_ROWS)
        .execute(),
    );
    return rows.map((r) => ({ story_id: r.story_id, family_id: r.family_id, cost_usd: num(r.cost_usd) }));
  }

  async spines(): Promise<AdminSpineRow[]> {
    const rows = await tagged("sessions", () =>
      this.db
        .selectFrom("sessions")
        .select((eb) => ["family_id", "started_at", eb.ref("state", "->").key("spine" as never).as("spine")])
        .where((eb) => eb.ref("state", "->").key("spine" as never), "is not", null)
        .orderBy("started_at", "desc")
        .limit(500)
        .execute(),
    );
    return (rows as unknown as { family_id: string; started_at: string; spine: AdminSpineRow["spine"] | null }[])
      .filter((r) => r.spine && typeof r.spine === "object")
      .map((r) => ({ family_id: r.family_id, started_at: r.started_at, spine: r.spine! }));
  }

  // Ошибки labs — как пришли от базы (вызывающий узнаёт «колонки ещё нет» по слову labs в тексте: column "labs" does not exist).
  async labs(familyId: string): Promise<string[] | null | undefined> {
    const row = await this.db.selectFrom("families").select("labs").where("id", "=", familyId).executeTakeFirst();
    return row ? (row.labs ?? null) : undefined;
  }

  async setLabs(familyId: string, labs: string[]): Promise<boolean> {
    const rows = await this.db.updateTable("families").set({ labs }).where("id", "=", familyId).returning("id").execute();
    return rows.length > 0;
  }
}

export class SqlAdminChapters extends SqlAdminLookup implements AdminChaptersDb {
  constructor(private readonly conn: DbOrTx) {
    super(conn);
  }

  async recentChapters(limit: number): Promise<BookChapter[]> {
    const rows = await tagged("book_chapters", () => this.conn.selectFrom("book_chapters").select(CHAPTER_COLS).orderBy("updated_at", "desc").limit(limit).execute());
    return rows as unknown as BookChapter[];
  }

  async chapter(id: string): Promise<BookChapter | null> {
    const row = await tagged("book_chapters", () => this.conn.selectFrom("book_chapters").select(CHAPTER_COLS).where("id", "=", id).executeTakeFirst());
    return (row as unknown as BookChapter | undefined) ?? null;
  }

  async setReview(id: string, review: BookChapter["review"] | null): Promise<void> {
    // «нет решения» — настоящий NULL (json(null) дал бы jsonb 'null', и book_chapters.review is null перестало бы работать)
    await tagged("book_chapters", () =>
      this.conn
        .updateTable("book_chapters")
        .set({ review: review === null || review === undefined ? null : json(review) })
        .where("id", "=", id)
        .execute(),
    );
  }

  async readyStories(limit: number): Promise<AdminReadyStory[]> {
    const rows = await tagged("stories", () =>
      this.conn
        .selectFrom("stories")
        .select(["family_id", "storyteller_id", "block", "updated_at"])
        .where("status", "=", "ready")
        .where("parent_story_id", "is", null)
        .where("block", "is not", null)
        .orderBy("updated_at", "desc")
        .limit(limit)
        .execute(),
    );
    return rows as AdminReadyStory[];
  }

  async readyStoriesOf(familyId: string) {
    const rows = await tagged("stories", () =>
      this.conn
        .selectFrom("stories")
        .select(["family_id", "storyteller_id", "block"])
        .where("family_id", "=", familyId)
        .where("status", "=", "ready")
        .where("parent_story_id", "is", null)
        .where("block", "is not", null)
        .execute(),
    );
    return rows as { family_id: string; storyteller_id: string; block: AdminReadyStory["block"] }[];
  }

  async readyChapterFamilies(familyIds: readonly string[]): Promise<{ family_id: string }[]> {
    if (!familyIds.length) return [];
    try {
      return await this.conn.selectFrom("book_chapters").select("family_id").where("family_id", "in", [...familyIds]).where("status", "=", "ready").execute();
    } catch {
      return []; // как у supabase.ts: сбой здесь не роняет страницу — «готово: 0»
    }
  }

  async chaptersOf(familyId: string): Promise<{ id: string; lang: BookLang }[]> {
    const rows = await tagged("book_chapters", () => this.conn.selectFrom("book_chapters").select(["id", "lang"]).where("family_id", "=", familyId).execute());
    return rows as { id: string; lang: BookLang }[];
  }

  async deleteChapters(ids: readonly string[]): Promise<void> {
    if (!ids.length) return;
    await tagged("book_chapters", () => this.conn.deleteFrom("book_chapters").where("id", "in", [...ids]).execute());
  }

  async rehashChapters(ids: readonly string[]): Promise<void> {
    if (!ids.length) return;
    await tagged("book_chapters", () => this.conn.updateTable("book_chapters").set({ source_hash: "" }).where("id", "in", [...ids]).execute());
  }
}

export class SqlPinAttempts implements PinAttemptsDb {
  constructor(private readonly db: DbOrTx) {}

  async failTimes(scope: string, ipHash: string, since: Date, limit: number): Promise<number[]> {
    const rows = await tagged("pin_attempts", () =>
      this.db
        .selectFrom("pin_attempts")
        .select("created_at")
        .where("scope", "=", scope)
        .where("ip_hash", "=", ipHash)
        .where("created_at", ">=", since.toISOString())
        .orderBy("created_at", "desc")
        .limit(limit)
        .execute(),
    );
    return rows.map((r) => Date.parse(r.created_at));
  }

  async addFail(scope: string, ipHash: string, at: Date): Promise<void> {
    await tagged("pin_attempts", () => this.db.insertInto("pin_attempts").values({ scope, ip_hash: ipHash, created_at: at.toISOString() }).execute());
  }

  async purgeBefore(before: Date): Promise<void> {
    await tagged("pin_attempts", () => this.db.deleteFrom("pin_attempts").where("created_at", "<", before.toISOString()).execute());
  }

  async clear(scope: string, ipHash: string): Promise<void> {
    await tagged("pin_attempts", () => this.db.deleteFrom("pin_attempts").where("scope", "=", scope).where("ip_hash", "=", ipHash).execute());
  }
}

export class SqlAdminVoice extends SqlAdminLookup implements AdminVoiceDb {
  constructor(private readonly conn: DbOrTx) {
    super(conn);
  }

  async entityFamilyIds(limit: number): Promise<string[]> {
    const rows = await tagged("family_entities", () => this.conn.selectFrom("family_entities").select("family_id").limit(limit).execute());
    return rows.map((r) => r.family_id);
  }

  async usage(since: string, limit: number) {
    const rows = await tagged("ai_usage", () =>
      this.conn
        .selectFrom("ai_usage")
        .select(["step", "cost_usd", "family_id"])
        .where("step", "in", ["tts", "pronounce"])
        .where("status", "=", "ok")
        .where("created_at", ">=", since)
        .limit(limit)
        .execute(),
    );
    return rows.map((r) => ({ step: r.step, cost_usd: num(r.cost_usd), family_id: r.family_id }));
  }

  async libraryClipMs(limit: number): Promise<(number | null)[]> {
    const rows = await tagged("voice_clips", () =>
      this.conn.selectFrom("voice_clips").select("duration_ms").where("kind", "=", "library").where("status", "=", "ready").limit(limit).execute(),
    );
    return rows.map((r) => r.duration_ms);
  }
}

export class SqlAdminDemo implements AdminDemoDb {
  constructor(private readonly db: DbOrTx) {}

  async setConsentAudio(storytellerId: string, path: string): Promise<void> {
    await tagged("storytellers", () => this.db.updateTable("storytellers").set({ consent_audio_url: path }).where("id", "=", storytellerId).execute());
  }

  async setStoryAudio(storyId: string, path: string): Promise<void> {
    await tagged("stories", () => this.db.updateTable("stories").set({ audio_url: path }).where("id", "=", storyId).execute());
  }

  async demoState(familyId: string, kioskStoryId: string): Promise<AdminDemoState> {
    const [fam, stories, book, kiosk] = await Promise.all([
      tagged("families", () => this.db.selectFrom("families").select("id").where("id", "=", familyId).executeTakeFirst()),
      tagged("stories", () =>
        this.db.selectFrom("stories").select(["status", "audio_url"]).where("family_id", "=", familyId).where("parent_story_id", "is", null).execute(),
      ),
      tagged("books", () =>
        this.db.selectFrom("books").select(["status", "page_count"]).where("family_id", "=", familyId).orderBy("created_at", "desc").limit(1).executeTakeFirst(),
      ),
      tagged("stories", () => this.db.selectFrom("stories").select("id").where("id", "=", kioskStoryId).executeTakeFirst()),
    ]);
    return { familyExists: Boolean(fam), stories, book: book ?? null, kioskStoryExists: Boolean(kiosk) };
  }
}
