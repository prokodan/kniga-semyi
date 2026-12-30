// А3-5: SupabaseBookRepo — прежние запросы области book на supabase-js, перенесены без изменений (только оформлены методами):
// lib/book/chapter.ts, chapters-db.ts, build.ts, complete-db.ts, level/profile-db.ts, view/load.ts, view/audience.ts,
// assemble/job.ts, assemble/refresh.ts, app/listen/[storyId]/langs.ts, components/draft/save.ts. Очередь chapter_refresh
// (rpc) — прежний ../chapter-refresh.ts, «отпечаток» главы — ../chapter-state.ts. Новый путь — sql.ts; выбор — index.ts.
// Без `import "server-only"`: клиент передаётся параметром; тесты сборщика гоняют модуль с базой-заглушкой без Next.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CompletionStory } from "@/lib/book/complete";
import type { SessionPick } from "@/lib/book/complete-input";
import { centersOn } from "@/lib/centers/on";
import type { Book, BookChapter, BookLang, FamilyEntity, LifeBlock, Story, Storyteller } from "@/lib/types";
import { sqlRefreshStore as supabaseRefreshStore } from "../chapter-refresh";
import { chapterState } from "../chapter-state";
import { assertOldCenter } from "../centers/supabase-off";
import { loadStoryTexts } from "./texts";
import type {
  AssembleFamily,
  BookFamily,
  BookRepo,
  ChapterKey,
  ChapterManualRow,
  ChapterScoresRow,
  ChapterStateRow,
  DraftPatch,
  FamilyBrief,
  FamilyLangsRow,
  LinkChapterRow,
  ModuleFamilyRow,
  ParentEntity,
  RecentChapterRow,
  RecentStoryRow,
  StoryKeyRow,
  TouchedStoryRow,
  VoiceChild,
} from "./types";
import { RECENT_MAX } from "./types";

/** А1г № 5: колонки stories для сборки главы вместо "*" (горячий путь сборщика; список — lib/book/assemble/job.ts). */
export const STORY_SOURCE_COLS =
  "id, family_id, storyteller_id, question_id, block, audio_url, duration_sec, transcript, text_ru, text_ko, title, title_ko, quote, quote_ko, facts, followups, status, error, sort_order, created_at, updated_at, parent_story_id, addition_pending, question_text, touched, fragments";
/** А1г № 5: колонки family_entities для сборки (имена, описание, связи с рассказами). */
export const ENTITY_SOURCE_COLS = "id, family_id, kind, name_ru, name_ko, name_kk, description, story_ids, source, updated_at, same_as";

/** Таймер глав: PostgREST отдаёт не больше 1 000 строк за запрос — дальше страницами, до RECENT_MAX. */
const PAGE = 1000;
type Paged = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;
async function allPages<T>(table: string, first: () => Paged, next: (from: number, to: number) => Paged): Promise<T[]> {
  const out: unknown[] = [];
  for (;;) {
    const { data, error } = await (out.length ? next(out.length, out.length + PAGE - 1) : first());
    if (error) throw new Error(`${table}: ${error.message}`);
    out.push(...(data ?? []));
    if ((data ?? []).length < PAGE || out.length >= RECENT_MAX) return out as T[];
  }
}

export class SupabaseBookRepo implements BookRepo {
  constructor(private db: SupabaseClient) {}

  // ---------- общее ----------

  storyTexts(storyIds: readonly string[]) {
    return loadStoryTexts(this.db, storyIds);
  }

  async storyteller(id: string) {
    const { data: st } = await this.db.from("storytellers").select("*").eq("id", id).maybeSingle();
    return (st as Storyteller | null) ?? null;
  }

  // ---------- глава и страница голоса ----------

  async story(id: string) {
    const { data: story, error } = await this.db.from("stories").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`чтение истории: ${error.message}`);
    return (story as Story | null) ?? null;
  }

  async familyBrief(id: string) {
    const fam = await this.db.from("families").select("id, name, labs").eq("id", id).maybeSingle();
    if (fam.error) throw new Error(`семья истории: ${fam.error.message}`);
    return (fam.data as FamilyBrief | null) ?? null;
  }

  async voiceChildren(storyId: string) {
    const db = this.db;
    const kids = (columns: string) =>
      db
        .from("stories")
        .select(columns)
        .eq("parent_story_id", storyId)
        .not("audio_url", "is", null)
        .neq("status", "skipped") // «не буду» и «да, Уштобе» на переспрос — не часть рассказа
        .order("created_at", { ascending: true });
    let res = await kids("audio_url, duration_sec, created_at, audio_parts");
    // колонки audio_parts ещё нет (база до миграции #677) — как раньше, без частей
    if (res.error) res = await kids("audio_url, duration_sec, created_at");
    if (res.error) console.error("[chapter] уточнения для голоса:", res.error.message);
    return (res.data as unknown as VoiceChild[] | null) ?? [];
  }

  async chapterRows(familyId: string) {
    const { data, error } = await this.db.from("book_chapters").select("*").eq("family_id", familyId);
    if (error) throw new Error(error.message);
    return (data ?? []) as BookChapter[];
  }

  async bookFamily(id: string) {
    // "*", а не список колонок: book_langs (#230) появится только после migrate — запрос не должен падать до него
    const fam = await this.db.from("families").select("*").eq("id", id).maybeSingle();
    if (fam.error) throw new Error(`семья: ${fam.error.message}`);
    return (fam.data as BookFamily | null) ?? null;
  }

  async readyBlockStories(familyId: string, storytellerId: string, block: LifeBlock) {
    const { data, error } = await this.db
      .from("stories")
      .select("*")
      .eq("family_id", familyId)
      .eq("storyteller_id", storytellerId)
      .eq("block", block)
      .eq("status", "ready")
      .is("parent_story_id", null)
      .order("created_at", { ascending: true });
    if (error) throw new Error(`stories: ${error.message}`);
    return (data ?? []) as Story[];
  }

  async readyStoriesIn(familyId: string, storytellerId: string, ids: readonly string[]) {
    if (!ids.length) return [];
    const { data, error } = await this.db.from("stories").select("*").eq("family_id", familyId).eq("storyteller_id", storytellerId).eq("status", "ready").in("id", [...ids]);
    if (error) throw new Error(`stories: ${error.message}`);
    return (data ?? []) as Story[];
  }

  async familyCtx(id: string) {
    const { data } = await this.db.from("families").select("labs, source").eq("id", id).maybeSingle();
    return (data as Awaited<ReturnType<BookRepo["familyCtx"]>>) ?? null;
  }

  // ---------- книга и PDF ----------

  async entityGender(familyId: string, entityId: string) {
    const { data, error } = await this.db.from("family_entities").select("gender").eq("family_id", familyId).eq("id", entityId).maybeSingle();
    if (error) return null;
    return (data as { gender?: unknown } | null)?.gender ?? null;
  }

  async firstStoryteller(familyId: string) {
    const st = await this.db.from("storytellers").select("*").eq("family_id", familyId).order("created_at", { ascending: true }).limit(1);
    if (st.error) throw new Error(`рассказчик: ${st.error.message}`);
    return (st.data?.[0] as Storyteller) ?? null;
  }

  async storytellerIds(familyId: string) {
    const st = await this.db.from("storytellers").select("id").eq("family_id", familyId).order("created_at", { ascending: true });
    if (st.error) throw new Error(`рассказчики: ${st.error.message}`);
    return (st.data ?? []).map((r) => (r as { id: string }).id);
  }

  async readyBookStories(familyId: string) {
    const stories = await this.db.from("stories").select("*").eq("family_id", familyId).eq("status", "ready").is("parent_story_id", null);
    if (stories.error) throw new Error(`главы: ${stories.error.message}`);
    return (stories.data ?? []) as Story[];
  }

  async latestBook(familyId: string) {
    const { data, error } = await this.db.from("books").select("*").eq("family_id", familyId).order("created_at", { ascending: false }).limit(1);
    if (error) throw new Error(`книга: ${error.message}`);
    return (data?.[0] as Book) ?? null;
  }

  async saveBook(familyId: string, currentId: string | null, patch: Partial<Book>) {
    const q = currentId
      ? this.db.from("books").update(patch).eq("id", currentId).select("*").single()
      : this.db.from("books").insert({ family_id: familyId, ...patch }).select("*").single();
    const { data, error } = await q;
    if (error || !data) throw new Error(`запись книги: ${error?.message ?? "нет данных"}`);
    return data as Book;
  }

  async bookEntities(familyId: string) {
    const { data, error } = await this.db.from("family_entities").select("kind, name_ru, description").eq("family_id", familyId);
    if (error) return [];
    return (data ?? []) as Pick<FamilyEntity, "kind" | "name_ru" | "description">[];
  }

  // ---------- веха, анкета, модуль книги ----------

  async completionStories(familyId: string) {
    const { data, error } = await this.db.from("stories").select("question_id, status, parent_story_id, storyteller_id").eq("family_id", familyId);
    if (error) throw new Error(`рассказы: ${error.message}`);
    return (data ?? []) as CompletionStory[];
  }

  async completionSessions(familyId: string, storytellerId?: string | null) {
    let q = this.db.from("sessions").select("started_at, state").eq("family_id", familyId);
    if (storytellerId) q = q.eq("storyteller_id", storytellerId);
    const { data, error } = await q.order("started_at", { ascending: false }).limit(50);
    if (error) throw new Error(error.message);
    return (data ?? []) as SessionPick[];
  }

  async parentEntities(familyId: string, entityId: string) {
    const rel = await this.db.from("family_relations").select("from_entity_id").eq("family_id", familyId).eq("kind", "parent").eq("to_entity_id", entityId);
    const ids = ((rel.data ?? []) as { from_entity_id: string }[]).map((r) => r.from_entity_id);
    if (rel.error || !ids.length) return [];
    const ent = await this.db.from("family_entities").select("name_ru, gender, source").eq("family_id", familyId).in("id", ids);
    return (ent.data ?? []) as ParentEntity[];
  }

  async storyRuTexts(familyId: string, ids: readonly string[]) {
    if (!ids.length) return [];
    const { data, error } = await this.db.from("stories").select("id, text_ru").eq("family_id", familyId).in("id", [...ids]);
    if (error) throw new Error(error.message);
    return (data ?? []) as { id: string; text_ru: string | null }[];
  }

  async centerFamilies(orgId: string, ids: readonly string[]) {
    if (!assertOldCenter(orgId, centersOn())) return [];
    // "*": labs — колонка из миграции #223
    const { data, error } = await this.db.from("families").select("*").eq("source", "kiosk").in("id", [...ids]).limit(2000);
    if (error) throw new Error(`книжный модуль: семьи — ${error.message}`);
    return (data ?? []) as ModuleFamilyRow[];
  }

  async saveDraft(storyId: string, patch: DraftPatch, at: string) {
    // #246: правка семьи → story_texts.origin = family в той же записи (зеркало читает заголовок, миграция 20261128213000)
    const { error } = await this.db
      .from("stories")
      .update({ ...patch, updated_at: at })
      .eq("id", storyId)
      .setHeader("x-text-origin", "family");
    if (error) throw new Error(`сохранение правки: ${error.message}`);
  }

  // ---------- сборщик глав ----------

  async assembleFamily(id: string) {
    const { data: family } = await this.db.from("families").select("id, labs, source, book_langs, culture_packs").eq("id", id).maybeSingle();
    return (family as AssembleFamily | null) ?? null;
  }

  async tellerStories(familyId: string, storytellerId: string) {
    const { data: rows, error } = await this.db.from("stories").select(STORY_SOURCE_COLS).eq("family_id", familyId).eq("storyteller_id", storytellerId);
    if (error) throw new Error(`stories: ${error.message}`);
    return (rows ?? []) as unknown as Story[];
  }

  async sourceEntities(familyId: string) {
    const { data: ents } = await this.db.from("family_entities").select(ENTITY_SOURCE_COLS).eq("family_id", familyId);
    return (ents ?? []) as unknown as (FamilyEntity & { same_as?: string | null })[];
  }

  async sessionStates(storytellerId: string) {
    const { data, error } = await this.db.from("sessions").select("state").eq("storyteller_id", storytellerId).order("started_at", { ascending: false }).limit(50);
    if (error) throw new Error(error.message);
    return (data ?? []) as { state: { skipped_question_ids?: string[] } | null }[];
  }

  async blockChapters(key: ChapterKey) {
    const { data, error } = await this.db.from("book_chapters").select("*").eq("family_id", key.familyId).eq("storyteller_id", key.storytellerId).eq("block", key.block);
    if (error) throw new Error(`book_chapters: ${error.message}`);
    return (data ?? []) as BookChapter[];
  }

  async upsertChapter(key: ChapterKey, lang: BookLang, patch: Partial<BookChapter>) {
    const { error } = await this.db
      .from("book_chapters")
      .upsert({ family_id: key.familyId, storyteller_id: key.storytellerId, block: key.block, lang, ...patch }, { onConflict: "family_id,storyteller_id,block,lang" });
    if (error) throw new Error(`book_chapters: ${error.message}`);
  }

  async chapterManual(key: ChapterKey) {
    const { data, error } = await this.db.from("book_chapters").select("lang, manual").eq("family_id", key.familyId).eq("storyteller_id", key.storytellerId).eq("block", key.block);
    if (error) return {};
    return Object.fromEntries(((data ?? []) as { lang: string; manual: unknown }[]).map((r) => [r.lang, r.manual ?? []]));
  }

  async familyManual(familyId: string) {
    const { data, error } = await this.db.from("book_chapters").select("storyteller_id, block, lang, manual").eq("family_id", familyId);
    if (error) return [];
    return ((data ?? []) as ChapterManualRow[]).map((r) => ({ ...r, manual: r.manual ?? [] }));
  }

  async saveChapterManual(key: ChapterKey, lang: BookLang, manual: unknown[]) {
    const { data, error } = await this.db
      .from("book_chapters")
      .update({ manual })
      .eq("family_id", key.familyId)
      .eq("storyteller_id", key.storytellerId)
      .eq("block", key.block)
      .eq("lang", lang)
      .select("id");
    if (error) throw new Error(`book_chapters: ${error.message}`);
    if (!data?.length) throw new Error("book_chapters: строки главы нет");
  }

  async deleteChapters(ids: readonly string[]) {
    if (ids.length) await this.db.from("book_chapters").delete().in("id", [...ids]);
  }

  async storyWithKids(storyId: string) {
    const { data: top } = await this.db.from("stories").select("*").eq("id", storyId);
    const { data: kids } = await this.db.from("stories").select("*").eq("parent_story_id", storyId);
    return { top: (top ?? []) as Story[], kids: (kids ?? []) as Story[] };
  }

  async tellerRuChapters(familyId: string, storytellerId: string) {
    const { data, error } = await this.db.from("book_chapters").select("*").eq("family_id", familyId).eq("storyteller_id", storytellerId).eq("lang", "ru");
    if (error) throw new Error(`book_chapters: ${error.message}`);
    return (data ?? []) as BookChapter[];
  }

  async touchedStories(storytellerIds: readonly string[]) {
    const { data, error } = await this.db
      .from("stories")
      .select("id, family_id, storyteller_id, block, parent_story_id, updated_at, touched")
      .in("storyteller_id", [...storytellerIds])
      .not("touched", "is", null)
      .limit(500);
    if (error) throw new Error(`stories: ${error.message}`);
    return (data ?? []) as TouchedStoryRow[];
  }

  async tellerChapterScores(storytellerIds: readonly string[]) {
    const { data: built } = await this.db.from("book_chapters").select("family_id, storyteller_id, block, scores").in("storyteller_id", [...storytellerIds]);
    return (built ?? []) as ChapterScoresRow[];
  }

  async recentChapters(since: string) {
    const page = () => this.db.from("book_chapters").select("family_id, storyteller_id, block, lang, status, updated_at, scores").gt("updated_at", since).order("updated_at", { ascending: false }).order("id", { ascending: true });
    return allPages<RecentChapterRow>("book_chapters", () => page().limit(PAGE), (a, b) => page().range(a, b));
  }

  async recentReadyStories(since: string) {
    const page = () =>
      this.db
        .from("stories")
        .select("family_id, storyteller_id, block, updated_at")
        .eq("status", "ready")
        .is("parent_story_id", null)
        .not("block", "is", null)
        .gt("updated_at", since)
        .order("updated_at", { ascending: false })
        .order("id", { ascending: true });
    return allPages<RecentStoryRow>("stories", () => page().limit(PAGE), (a, b) => page().range(a, b));
  }

  async familiesLangs(ids: readonly string[]) {
    const { data } = await this.db.from("families").select("id, labs, source, book_langs").in("id", [...ids]);
    return (data ?? []) as FamilyLangsRow[];
  }

  async linkChapters(storytellerIds: readonly string[]) {
    const { data: light, error: e3 } = await this.db
      .from("book_chapters")
      .select("family_id, storyteller_id, block, lang, status, source_hash, link_hash, link, review")
      .in("storyteller_id", [...storytellerIds]);
    if (e3) throw new Error(`book_chapters (связки): ${e3.message}`);
    return (light ?? []) as LinkChapterRow[];
  }

  // ---------- очередь пересборки ----------

  refreshStore() {
    return supabaseRefreshStore(this.db);
  }

  async bumpCounter(key: string, n: number, at: string) {
    const { data } = await this.db.from("app_settings").select("value").eq("key", key).maybeSingle();
    const total = Number((data as { value?: { total?: unknown } } | null)?.value?.total ?? 0) || 0;
    const { error } = await this.db.from("app_settings").upsert({ key, value: { total: total + n, last_at: at }, updated_at: at }, { onConflict: "key" });
    if (error) throw new Error(error.message);
  }

  async storyKeyRow(id: string) {
    const { data } = await this.db.from("stories").select("family_id, storyteller_id, block, parent_story_id").eq("id", id).maybeSingle();
    return (data as StoryKeyRow | null) ?? null;
  }

  async sessionTeller(id: string) {
    const { data } = await this.db.from("sessions").select("family_id, storyteller_id").eq("id", id).maybeSingle();
    return (data as { family_id: string; storyteller_id: string } | null) ?? null;
  }

  async chapterStates(key: ChapterKey) {
    const chapters = await this.db.from("book_chapters").select("lang, status, updated_at, scores").match({ family_id: key.familyId, storyteller_id: key.storytellerId, block: key.block });
    return (chapters.data ?? []) as ChapterStateRow[];
  }

  chapterState(key: ChapterKey) {
    return chapterState(this.db, key);
  }
}
