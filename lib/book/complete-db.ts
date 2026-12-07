import "server-only";
// Загрузка «книга записана целиком» (#532): рассказы рассказчика + костяк и пропуски из sessions.state. Определение —
// lib/book/complete.ts (bookCompletion). Без Supabase (локально, тесты) — по рассказам из памяти процесса.
// 1B (флаг record_loop): вход вехи отдельно (loadCompletionInput) — статусы глав (lib/book/view/record-status.ts) считают
// по тем же данным, что и веха; сборка входа из сессий — чистая (completionInputFromSessions, ./complete-input.ts).
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import type { Family } from "@/lib/types";
import { bookCompletion, type BookCompletion, type CompletionStory } from "./complete";
import { completionInputFromSessions, type CompletionInputFull, type SessionPick } from "./complete-input";
import { trackBookRecorded } from "@/lib/analytics/track";

type Fam = Pick<Family, "id"> & Partial<Pick<Family, "culture_packs" | "labs">>;

/**
 * Вход вехи рассказчика. stories — уже загруженные рассказы (страница книги), иначе читаем сами (все статусы, в том
 * числе skipped). Сбой чтения сессий — считаем по рассказам (подарок не должен ронять страницу).
 */
export async function loadCompletionInput(
  family: Fam,
  storytellerId: string | null | undefined,
  stories?: readonly CompletionStory[],
  opts: { covered?: boolean } = {},
): Promise<CompletionInputFull> {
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
  let sessions: SessionPick[] = [];
  if (db) {
    let q = db.from("sessions").select("started_at, state").eq("family_id", family.id);
    if (storytellerId) q = q.eq("storyteller_id", storytellerId);
    const { data, error } = await q.order("started_at", { ascending: false }).limit(50);
    if (error) console.warn(`[complete] ${family.id}: сессии не прочитались — ${error.message}`);
    sessions = (data ?? []) as SessionPick[];
  }
  return completionInputFromSessions({ family, storytellerId, stories: list, sessions, covered: withCovered });
}

/**
 * Состояние книги рассказчика (#532). stories — уже загруженные рассказы (страница книги), иначе читаем сами.
 * #894 (флаг record_loop): закрытое разметкой монологов (covered_question_ids всех сессий) — тоже рассказано. Не задано —
 * по флагу семьи (family.labs): подарок, страница книги, сказки и запись считают одинаково.
 */
export async function loadBookCompletion(
  family: Fam,
  storytellerId: string | null | undefined,
  stories?: readonly CompletionStory[],
  opts: { covered?: boolean } = {},
): Promise<BookCompletion> {
  return trackBookRecorded(family.id, bookCompletion(await loadCompletionInput(family, storytellerId, stories, opts))); // P1b, bot_v2
}
