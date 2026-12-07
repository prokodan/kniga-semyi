import "server-only";
// Загрузка «книга записана целиком» (#532): рассказы рассказчика + костяк и пропуски из sessions.state. Определение —
// lib/book/complete.ts (bookCompletion). Без Supabase (локально, тесты) — по рассказам из памяти процесса.
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import type { SpineState } from "@/lib/interview/spine";
import type { Family } from "@/lib/types";
import { bookCompletion, type BookCompletion, type CompletionStory } from "./complete";

interface SessionPick {
  started_at: string;
  state: { spine?: SpineState; skipped_question_ids?: string[]; covered_question_ids?: string[] } | null;
}

/**
 * Состояние книги рассказчика. stories — уже загруженные рассказы (страница книги), иначе читаем сами (все статусы, в том
 * числе skipped). Сбой чтения сессий — считаем по рассказам (подарок не должен ронять страницу).
 */
export async function loadBookCompletion(
  family: Pick<Family, "id"> & Partial<Pick<Family, "culture_packs" | "labs">>,
  storytellerId: string | null | undefined,
  stories?: readonly CompletionStory[],
  /**
   * #894 (флаг record_loop): закрытое разметкой монологов (covered_question_ids всех сессий) — тоже рассказано. Не задано —
   * по флагу семьи (family.labs): подарок, страница книги, сказки и запись считают одинаково.
   */
  opts: { covered?: boolean } = {},
): Promise<BookCompletion> {
  const withCovered = opts.covered ?? flag("record_loop", { familyId: family.id, labs: family.labs ?? null });
  const db = getDbOrNull();
  let list: readonly CompletionStory[] = stories ?? [];
  if (!stories) {
    if (db) {
      const { data, error } = await db.from("stories").select("question_id, status, parent_story_id, storyteller_id").eq("family_id", family.id);
      if (error) throw new Error(`рассказы: ${error.message}`);
      list = (data ?? []) as CompletionStory[];
    } else {
      const store = getFamilyStore() as Partial<MemoryFamilyStore>;
      list = [...(store.stories?.values() ?? [])].filter((s) => s.family_id === family.id);
    }
  }
  const own = list.filter((s) => !storytellerId || !s.storyteller_id || s.storyteller_id === storytellerId);
  let spine: SpineState | null = null;
  const skipped: string[] = [];
  const covered: string[] = [];
  if (db) {
    let q = db.from("sessions").select("started_at, state").eq("family_id", family.id);
    if (storytellerId) q = q.eq("storyteller_id", storytellerId);
    const { data, error } = await q.order("started_at", { ascending: false }).limit(50);
    if (error) console.warn(`[complete] ${family.id}: сессии не прочитались — ${error.message}`);
    for (const s of (data ?? []) as SessionPick[]) {
      if (!spine && s.state?.spine) spine = s.state.spine;
      skipped.push(...(s.state?.skipped_question_ids ?? []));
      if (withCovered) covered.push(...(s.state?.covered_question_ids ?? []));
    }
  }
  return bookCompletion({ packs: spine?.packs?.length ? spine.packs : family.culture_packs, spine, stories: own, skipped, ...(withCovered ? { covered } : {}) });
}
