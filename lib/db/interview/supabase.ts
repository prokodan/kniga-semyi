// А3-4: прежний доступ интервью к базе (supabase-js) — перенесён из lib/interview/repo.ts БЕЗ изменений (docs/REPOSITORY.md §5 п. 2).
// Единственное добавление — familySource: чтение labs / source семьи для контекста флага (раньше — прямо в lib/interview/index.ts).
import type { SupabaseClient } from "@supabase/supabase-js";
import { familyPacks } from "@/lib/interview/bank";
import type { ChapterGapsRow, GapSource } from "@/lib/interview/gaps";
import { nameHints } from "@/lib/interview/names";
import type { SessionState } from "@/lib/interview/policy";
import type { LineLang, NamePair } from "@/lib/interview/question-line";
import {
  asDeferred,
  EARLIER_STORIES,
  eventsOf,
  GAP_STORIES,
  isResumable,
  mergePastProgress,
  storyAnswer,
  type DeferredAsk,
  type InterviewRepo,
  type StoryDraft,
  type StoryPatch,
  type StorytellerCard,
} from "@/lib/interview/repo";
import type { FamilySource } from "@/lib/source-rules";
import { namesForTranslate } from "@/lib/pipeline/entities";
import { namesForTranslateKk } from "@/lib/pipeline/kk";
import { isAlias } from "@/lib/entities/alias";
import type { Family, Session, Story } from "@/lib/types";
import { tokenService } from "../token-service";
import { familyEditedIn } from "./edited";
import { loadNameHints } from "./names";
import { loadStoryTexts } from "../book/texts";

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? "нет данных"}`);
}

export class SupabaseInterviewRepo implements InterviewRepo {
  constructor(private db: SupabaseClient) {}

  async familyEdited(storyId: string) {
    return familyEditedIn(this.db, storyId);
  }

  /** Л6b (#1382): строки story_texts истории (оригинал на языке рассказа). Ошибка / до migrate — пусто. */
  async storyTexts(storyId: string) {
    return loadStoryTexts(this.db, [storyId]);
  }

  async culturePacks(familyId: string) {
    // "*": culture_packs / labs — колонки миграций #230 / #223; ошибка / нет семьи — банк V0
    const { data, error } = await this.db.from("families").select("*").eq("id", familyId).maybeSingle();
    if (error || !data) return null;
    const family = data as Pick<Family, "id" | "culture_packs">;
    return familyPacks(family, true);
  }

  async resumableSession(storytellerId: string) {
    const { data: last, error } = await this.db
      .from("stories")
      .select("session_id, created_at")
      .eq("storyteller_id", storytellerId)
      .not("session_id", "is", null)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) fail("последняя запись рассказчика", error);
    const row = last as { session_id: string; created_at: string } | null;
    if (row?.session_id) {
      const own = await this.getSession(row.session_id);
      if (isResumable(own)) return own;
    }
    let q = this.db
      .from("sessions")
      .select("*")
      .eq("storyteller_id", storytellerId)
      .eq("mode", "family")
      .is("ended_at", null)
      .order("started_at", { ascending: false })
      .limit(5);
    if (row?.created_at) q = q.gt("started_at", row.created_at);
    const { data, error: e2 } = await q;
    if (e2) fail("открытые сессии", e2);
    return ((data ?? []) as Session[]).find((s) => isResumable(s)) ?? null;
  }

  async createSession(s: Parameters<InterviewRepo["createSession"]>[0]) {
    const { data, error } = await this.db.from("sessions").insert(s).select("*").single();
    if (error || !data) fail("создание сессии", error);
    return data as Session;
  }
  async getSession(id: string) {
    const { data, error } = await this.db.from("sessions").select("*").eq("id", id).maybeSingle();
    if (error) fail("чтение сессии", error);
    return (data as Session | null) ?? null;
  }
  async saveState(id: string, state: SessionState, ended = false) {
    const patch: Record<string, unknown> = { state };
    if (ended) patch.ended_at = new Date().toISOString();
    const { error } = await this.db.from("sessions").update(patch).eq("id", id);
    if (error) fail("сохранение состояния", error);
  }
  async getStory(id: string) {
    const { data, error } = await this.db.from("stories").select("*").eq("id", id).maybeSingle();
    if (error) fail("чтение истории", error);
    return (data as Story | null) ?? null;
  }
  async createStory(d: StoryDraft) {
    const { data, error } = await this.db.from("stories").insert(d).select("*").single();
    if (error || !data) fail("создание истории", error);
    return data as Story;
  }
  async updateStory(id: string, patch: StoryPatch) {
    const { error } = await this.db
      .from("stories")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) fail("обновление истории", error);
  }
  async storytellerBelongs(familyId: string, storytellerId: string) {
    const { data, error } = await this.db
      .from("storytellers")
      .select("id")
      .eq("id", storytellerId)
      .eq("family_id", familyId)
      .maybeSingle();
    if (error) fail("проверка рассказчика", error);
    return Boolean(data);
  }
  async checkFamilyToken(familyId: string, token: string) {
    return tokenService(this.db).matches(familyId, token); // А1б: по хэшу ссылки или служебный токен (kick)
  }
  async storytellerName(storytellerId: string) {
    const { data } = await this.db.from("storytellers").select("name").eq("id", storytellerId).maybeSingle();
    return (data as { name?: string } | null)?.name ?? "";
  }
  async storytellerCard(storytellerId: string): Promise<StorytellerCard | null> {
    // "*": gender — колонка миграции 20261201120000 (#415); до неё поля просто нет
    const { data, error } = await this.db.from("storytellers").select("*").eq("id", storytellerId).maybeSingle();
    if (error || !data) return null;
    const st = data as { gender?: string | null; birth_year?: number | null; birth_place?: string | null };
    const gender = st.gender === "f" || st.gender === "m" ? st.gender : null;
    const birthPlace = st.birth_place?.trim() || null;
    return { gender, birthYear: typeof st.birth_year === "number" ? st.birth_year : null, ...(birthPlace ? { birthPlace } : {}) };
  }
  async confirmedNames(storytellerId: string) {
    const { data: st } = await this.db.from("storytellers").select("family_id").eq("id", storytellerId).maybeSingle();
    const familyId = (st as { family_id?: string } | null)?.family_id;
    if (!familyId) return [];
    // "*": same_as — колонка древа (#235); псевдонимы прежнего написания (#412) подтверждёнными не считаем (#440)
    const { data, error } = await this.db.from("family_entities").select("*").eq("family_id", familyId).eq("kind", "person").eq("source", "family").limit(200);
    if (error) return [];
    return ((data ?? []) as { name_ru: string; source: "auto" | "family"; story_ids: string[]; same_as?: string | null }[])
      .filter((e) => !isAlias(e) && e.name_ru?.trim())
      .map((e) => e.name_ru.trim());
  }
  async lastSpine(storytellerId: string) {
    const { data, error } = await this.db
      .from("sessions")
      .select("state, started_at")
      .eq("storyteller_id", storytellerId)
      .order("started_at", { ascending: false })
      .limit(5);
    if (error) return null;
    const hit = ((data ?? []) as { state: SessionState | null }[]).find((r) => r.state?.spine);
    return hit?.state?.spine ?? null;
  }
  async pastProgress(storytellerId: string) {
    // как lib/book/complete-db.ts: последние 50 сессий рассказчика
    const { data, error } = await this.db
      .from("sessions")
      .select("state, started_at")
      .eq("storyteller_id", storytellerId)
      .order("started_at", { ascending: false })
      .limit(50);
    if (error) fail("прошлые сессии", error);
    return mergePastProgress(((data ?? []) as { state: SessionState | null }[]).map((r) => r.state));
  }
  async bookPaid(familyId: string) {
    // S1а (флаг payments_v2): право «книга» — из entitlements; строк права нет — старый путь demo_orders (совместимость)
    // ленивый импорт: lib/payments/server — server-only, а repo читают и чистые тесты интервью
    const { hasRight, paymentsV2 } = await import("@/lib/payments/server");
    if (paymentsV2()) return hasRight(familyId, "book", () => this.bookPaidLegacy(familyId));
    return this.bookPaidLegacy(familyId);
  }
  private async bookPaidLegacy(familyId: string) {
    const { data, error } = await this.db
      .from("demo_orders")
      .select("id")
      .eq("family_id", familyId)
      .in("product", ["digital", "print"])
      .eq("status", "paid_demo")
      .limit(1);
    if (error) fail("оплата книги", error);
    return (data ?? []).length > 0;
  }
  async lineNames(familyId: string, langs: readonly LineLang[]) {
    // "*": name_kk — колонка миграции #230; до неё поля просто нет
    const { data, error } = await this.db.from("family_entities").select("*").eq("family_id", familyId).limit(300);
    if (error) fail("словарь семьи", error);
    const list = (data ?? []) as Parameters<typeof namesForTranslateKk>[0] & Parameters<typeof namesForTranslate>[0];
    const out: Partial<Record<LineLang, NamePair[]>> = {};
    if (langs.includes("ko")) out.ko = namesForTranslate(list);
    if (langs.includes("kk")) out.kk = namesForTranslateKk(list);
    return out;
  }
  async gapSource(storytellerId: string): Promise<GapSource> {
    // Глава раздела — строка на языке оригинала; у строк-переводов gaps пустой (значение по умолчанию), они не мешают.
    const [ch, st] = await Promise.all([
      this.db.from("book_chapters").select("block, gaps").eq("storyteller_id", storytellerId).neq("status", "failed").limit(40),
      this.db
        .from("stories")
        .select("id, question_id, status, transcript, followups")
        .eq("storyteller_id", storytellerId)
        .is("parent_story_id", null)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .limit(GAP_STORIES),
    ]);
    if (ch.error) fail("пробелы глав", ch.error);
    if (st.error) fail("рассказы для пробелов", st.error);
    const chapters = ((ch.data ?? []) as { block: ChapterGapsRow["block"]; gaps: ChapterGapsRow["gaps"] | null }[]).map((r) => ({ block: r.block, gaps: Array.isArray(r.gaps) ? r.gaps : [] }));
    const stories = ((st.data ?? []) as Pick<Story, "id" | "question_id" | "status" | "transcript" | "followups">[]).map((s) => ({
      id: s.id,
      questionId: s.question_id,
      status: s.status,
      answer: storyAnswer(s),
    }));
    return { chapters, stories };
  }
  async nameHints(storytellerId: string) {
    try {
      return await loadNameHints(this.db, storytellerId, () => true);
    } catch {
      return nameHints({});
    }
  }
  async answeredQuestionIds(storytellerId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("question_id")
      .eq("storyteller_id", storytellerId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .not("question_id", "is", null);
    if (error) fail("отвеченные вопросы", error);
    return ((data ?? []) as { question_id: string }[]).map((r) => r.question_id);
  }
  async deferredFollowups(storytellerId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("id, question_id, deferred_followup, parent_story_id, status, created_at")
      .eq("storyteller_id", storytellerId)
      .not("deferred_followup", "is", null)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .limit(20);
    if (error) fail("отложенные уточнения", error);
    return ((data ?? []) as Story[]).map(asDeferred).filter((d): d is DeferredAsk => d !== null);
  }
  async earlierAnswers(storytellerId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("transcript, followups, created_at")
      .eq("storyteller_id", storytellerId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(EARLIER_STORIES);
    if (error) fail("прошлые ответы", error);
    return ((data ?? []) as Pick<Story, "transcript" | "followups">[]).reverse().map(storyAnswer).filter(Boolean);
  }
  async earlierStories(storytellerId: string) {
    // #677: колонка touched — миграция 20261203110000; до неё запрос падает → движок берёт earlierAnswers
    const { data, error } = await this.db
      .from("stories")
      .select("transcript, followups, touched, created_at")
      .eq("storyteller_id", storytellerId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(EARLIER_STORIES);
    if (error) fail("прошлые рассказы с разметкой", error);
    return ((data ?? []) as Pick<Story, "transcript" | "followups" | "touched">[])
      .reverse()
      .map((s) => ({ answer: storyAnswer(s), touched: s.touched ?? null }))
      .filter((s) => s.answer);
  }
  async earlierEvents(storytellerId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("facts")
      .eq("storyteller_id", storytellerId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .not("facts", "is", null)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(60);
    if (error) fail("события прошлых глав", error);
    return ((data ?? []) as Pick<Story, "facts">[]).flatMap((r) => eventsOf(r.facts));
  }

  /** Контекст флага семьи (2C-5): labs и source. "*": labs — колонка #223; ошибка / нет семьи — null (решает окружение). */
  async familySource(familyId: string): Promise<{ labs?: string[]; source?: FamilySource } | null> {
    const { data } = await this.db.from("families").select("*").eq("id", familyId).maybeSingle();
    return (data as { labs?: string[]; source?: FamilySource } | null) ?? null;
  }
}
