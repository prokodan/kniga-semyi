// А3-7: прежний доступ админки к данным на supabase-js — запросы перенесены из app/admin/** без изменений (только оформлены
// методами портов types.ts). Идёт, пока область `admin` не на Kysely (флаг repo_sql / prod: true, и задан DATABASE_URL).
// Без server-only: клиент передаётся снаружи. Ошибка базы → Error("<таблица>: <текст>").
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookChapter, BookLang } from "@/lib/types";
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

type DbError = { message: string } | null;
export function fail(table: string, error: DbError): void {
  if (error) throw new Error(`${table}: ${error.message}`);
}

/** Supabase отдаёт не больше 1000 строк за запрос (max_rows) — читаем страницами. */
export const PAGE = 1000;
export const MAX_PAGES = 50;

export class SupabaseAdminLookup implements AdminLookupDb {
  constructor(private readonly db: SupabaseClient) {}

  async familyRefs(ids: readonly string[]): Promise<FamilyRef[]> {
    if (!ids.length) return [];
    const res = await this.db.from("families").select("id, name, book_langs, is_demo").in("id", [...ids]);
    fail("families", res.error);
    return (res.data ?? []) as FamilyRef[];
  }

  async tellerNames(ids: readonly string[]): Promise<{ id: string; name: string }[]> {
    if (!ids.length) return [];
    const res = await this.db.from("storytellers").select("id, name").in("id", [...ids]);
    fail("storytellers", res.error);
    return (res.data ?? []) as { id: string; name: string }[];
  }
}

export class SupabaseAdminFamilies implements AdminFamiliesDb {
  constructor(private readonly db: SupabaseClient) {}

  private async all<T>(table: string, columns: string, notNull?: string): Promise<T[]> {
    const out: T[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      let q = this.db.from(table).select(columns);
      if (notNull) q = q.not(notNull, "is", null);
      const { data, error } = await q.order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
      fail(table, error);
      const rows = (data ?? []) as T[];
      out.push(...rows);
      if (rows.length < PAGE) break;
    }
    return out;
  }

  // "*", а не список колонок: labs (#223) появится после workflow migrate — до этого страница не должна падать
  families() {
    return this.all<AdminFamilyRow>("families", "*");
  }
  stories() {
    return this.all<AdminStoryRow>("stories", "id, family_id, status, parent_story_id, question_id, block");
  }
  books() {
    return this.all<AdminBookRow>("books", "family_id, status, page_count, created_at");
  }
  orders() {
    return this.all<AdminOrderRow>("demo_orders", "family_id, product, amount_kzt, extras, status, created_at");
  }

  /**
   * Расход ИИ на семью (#204): строки с family_id (сказка, картинки, next_question) или story_id.
   * До workflow migrate колонки family_id нет — читаем как раньше, только по story_id.
   */
  async usage(): Promise<AdminUsageRow[]> {
    const probe = await this.db.from("ai_usage").select("family_id").limit(1);
    if (probe.error) return this.all<AdminUsageRow>("ai_usage", "story_id, cost_usd", "story_id");
    const out: AdminUsageRow[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const { data, error } = await this.db
        .from("ai_usage")
        .select("story_id, family_id, cost_usd")
        .or("story_id.not.is.null,family_id.not.is.null")
        .gt("cost_usd", 0)
        .order("created_at", { ascending: true })
        .range(page * PAGE, page * PAGE + PAGE - 1);
      fail("ai_usage", error);
      const rows = (data ?? []) as AdminUsageRow[];
      out.push(...rows);
      if (rows.length < PAGE) break;
    }
    return out;
  }

  async spines(): Promise<AdminSpineRow[]> {
    const { data, error } = await this.db
      .from("sessions")
      .select("family_id, started_at, spine:state->spine")
      .not("state->spine", "is", null)
      .order("started_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return ((data ?? []) as unknown as { family_id: string; started_at: string; spine: AdminSpineRow["spine"] | null }[])
      .filter((r) => r.spine && typeof r.spine === "object")
      .map((r) => ({ family_id: r.family_id, started_at: r.started_at, spine: r.spine! }));
  }

  // Ошибки labs — как пришли (вызывающий узнаёт «колонки ещё нет» по слову labs в тексте).
  async labs(familyId: string): Promise<string[] | null | undefined> {
    const { data, error } = await this.db.from("families").select("labs").eq("id", familyId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return undefined;
    return (data as { labs: string[] | null }).labs;
  }

  async setLabs(familyId: string, labs: string[]): Promise<boolean> {
    const up = await this.db.from("families").update({ labs }).eq("id", familyId).select("id");
    if (up.error) throw new Error(up.error.message);
    return Boolean(up.data?.length);
  }
}

const CHAPTER_ORDER = { ascending: false } as const;

export class SupabaseAdminChapters extends SupabaseAdminLookup implements AdminChaptersDb {
  constructor(private readonly client: SupabaseClient) {
    super(client);
  }

  async recentChapters(limit: number): Promise<BookChapter[]> {
    const res = await this.client.from("book_chapters").select("*").order("updated_at", CHAPTER_ORDER).limit(limit);
    fail("book_chapters", res.error);
    return (res.data ?? []) as BookChapter[];
  }

  async chapter(id: string): Promise<BookChapter | null> {
    const found = await this.client.from("book_chapters").select("*").eq("id", id).maybeSingle();
    fail("book_chapters", found.error);
    return (found.data as BookChapter | null) ?? null;
  }

  async setReview(id: string, review: BookChapter["review"] | null): Promise<void> {
    const upd = await this.client.from("book_chapters").update({ review }).eq("id", id);
    fail("book_chapters", upd.error);
  }

  async readyStories(limit: number): Promise<AdminReadyStory[]> {
    const { data, error } = await this.client
      .from("stories")
      .select("family_id, storyteller_id, block, updated_at")
      .eq("status", "ready")
      .is("parent_story_id", null)
      .not("block", "is", null)
      .order("updated_at", CHAPTER_ORDER)
      .limit(limit);
    fail("stories", error);
    return (data ?? []) as AdminReadyStory[];
  }

  async readyStoriesOf(familyId: string) {
    const stories = await this.client
      .from("stories")
      .select("family_id, storyteller_id, block")
      .eq("family_id", familyId)
      .eq("status", "ready")
      .is("parent_story_id", null)
      .not("block", "is", null);
    fail("stories", stories.error);
    return (stories.data ?? []) as { family_id: string; storyteller_id: string; block: AdminReadyStory["block"] }[];
  }

  async readyChapterFamilies(familyIds: readonly string[]): Promise<{ family_id: string }[]> {
    if (!familyIds.length) return [];
    const chapters = await this.client.from("book_chapters").select("family_id, status").in("family_id", [...familyIds]).eq("status", "ready");
    // как раньше: сбой здесь не роняет страницу — «готово: 0»
    return (chapters.data ?? []) as { family_id: string }[];
  }

  async chaptersOf(familyId: string): Promise<{ id: string; lang: BookLang }[]> {
    const rows = await this.client.from("book_chapters").select("id, lang").eq("family_id", familyId);
    fail("book_chapters", rows.error);
    return (rows.data ?? []) as { id: string; lang: BookLang }[];
  }

  async deleteChapters(ids: readonly string[]): Promise<void> {
    if (!ids.length) return;
    const del = await this.client.from("book_chapters").delete().in("id", [...ids]);
    fail("book_chapters", del.error);
  }

  async rehashChapters(ids: readonly string[]): Promise<void> {
    if (!ids.length) return;
    const upd = await this.client.from("book_chapters").update({ source_hash: "" }).in("id", [...ids]);
    fail("book_chapters", upd.error);
  }
}

export class SupabasePinAttempts implements PinAttemptsDb {
  constructor(private readonly db: SupabaseClient) {}

  async failTimes(scope: string, ipHash: string, since: Date, limit: number): Promise<number[]> {
    const { data, error } = await this.db
      .from("pin_attempts")
      .select("created_at")
      .eq("scope", scope)
      .eq("ip_hash", ipHash)
      .gte("created_at", since.toISOString())
      .order("created_at", { ascending: false })
      .limit(limit);
    fail("pin_attempts", error);
    return (data ?? []).map((r) => Date.parse((r as { created_at: string }).created_at));
  }

  async addFail(scope: string, ipHash: string, at: Date): Promise<void> {
    const { error } = await this.db.from("pin_attempts").insert({ scope, ip_hash: ipHash, created_at: at.toISOString() });
    fail("pin_attempts", error);
  }

  async purgeBefore(before: Date): Promise<void> {
    const { error } = await this.db.from("pin_attempts").delete().lt("created_at", before.toISOString());
    fail("pin_attempts", error);
  }

  async clear(scope: string, ipHash: string): Promise<void> {
    const { error } = await this.db.from("pin_attempts").delete().eq("scope", scope).eq("ip_hash", ipHash);
    fail("pin_attempts", error);
  }
}

export class SupabaseAdminVoice extends SupabaseAdminLookup implements AdminVoiceDb {
  constructor(private readonly client: SupabaseClient) {
    super(client);
  }

  async entityFamilyIds(limit: number): Promise<string[]> {
    const { data } = await this.client.from("family_entities").select("family_id").limit(limit);
    return ((data ?? []) as { family_id: string }[]).map((r) => r.family_id);
  }

  async usage(since: string, limit: number) {
    const { data } = await this.client
      .from("ai_usage")
      .select("step, cost_usd, family_id, status")
      .in("step", ["tts", "pronounce"])
      .eq("status", "ok")
      .gte("created_at", since)
      .limit(limit);
    return (data ?? []) as { step: string; cost_usd: number | null; family_id: string | null }[];
  }

  async libraryClipMs(limit: number): Promise<(number | null)[]> {
    const clips = await this.client.from("voice_clips").select("duration_ms").eq("kind", "library").eq("status", "ready").limit(limit);
    return ((clips.data ?? []) as { duration_ms: number | null }[]).map((c) => c.duration_ms);
  }
}

export class SupabaseAdminDemo implements AdminDemoDb {
  constructor(private readonly db: SupabaseClient) {}

  async setConsentAudio(storytellerId: string, path: string): Promise<void> {
    await this.db.from("storytellers").update({ consent_audio_url: path }).eq("id", storytellerId);
  }

  async setStoryAudio(storyId: string, path: string): Promise<void> {
    await this.db.from("stories").update({ audio_url: path }).eq("id", storyId);
  }

  async demoState(familyId: string, kioskStoryId: string): Promise<AdminDemoState> {
    const [fam, stories, books, kiosk] = await Promise.all([
      this.db.from("families").select("id").eq("id", familyId).maybeSingle(),
      this.db.from("stories").select("id, status, audio_url").eq("family_id", familyId).is("parent_story_id", null),
      this.db.from("books").select("status, page_count").eq("family_id", familyId).order("created_at", { ascending: false }).limit(1),
      this.db.from("stories").select("id").eq("id", kioskStoryId).maybeSingle(),
    ]);
    const rows = (stories.data ?? []) as { status: string; audio_url: string | null }[];
    const b = (books.data?.[0] ?? null) as { status: string; page_count: number | null } | null;
    return { familyExists: Boolean(fam.data), stories: rows, book: b, kioskStoryExists: Boolean(kiosk.data) };
  }
}
