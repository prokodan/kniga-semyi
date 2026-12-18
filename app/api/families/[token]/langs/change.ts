import "server-only";
// #231 / #306: запись языков книги, согласие галочкой и перевод готовых глав — общее для PATCH «Языки книги» и
// POST «Добавить язык». Без Supabase (локально, mock) — память процесса, как MemoryFamilyStore.
import { randomUUID } from "node:crypto";
import { continueInBackground } from "@/lib/pipeline/chain";
import { isNativeStory, loadStoryTexts, storyLang, type StoryTextRow } from "@/lib/book/texts";
import { getDbOrNullFor } from "@/lib/db";
import { bookRepoFor } from "@/lib/db/book";
import { markLangRefresh } from "@/lib/book/assemble/lang-refresh";
import { familyRegion } from "@/lib/db/region-scope";
import { langsDbRepo } from "@/lib/db/api";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { effectiveBookLangs, pendingTranslations, translationTargets, type BookLangFlags } from "@/lib/pipeline/langs";
import type { MemoryPipelineRepo } from "@/lib/pipeline/repo";
import type { SaveLangOrder } from "@/lib/payments";
import type { BookLang, BookLangConsent, LangOrder, Uuid } from "@/lib/types";

/** Сразу запускаем перевод стольких глав; остальные — при открытии страницы семьи / kick-stuck. */
const KICK_NOW = 8;

const mem = globalThis as { __langConsents?: BookLangConsent[]; __langOrders?: LangOrder[] };

/**
 * Л8a (A-03, #1396): каких переводов не хватает готовой истории. Русская история (text_ru) — как раньше, байт в байт.
 * История на языке рассказа (Л4e: text_ru пуст, оригинал — строка story_texts с is_original) — переводы с её оригинала
 * (storyLang) на языки книги, которых ещё нет строкой. Текстов прочитать нечем (нет клиента story_texts) — история без
 * русского текста бывает только на языке рассказа: ставим её, план конвейера (nativePlan) сам сверит строки.
 */
function missingLangs(story: { id: string; text_ru: string | null; text_ko: string | null }, target: BookLang[], rows: readonly StoryTextRow[], textsRead: boolean): BookLang[] {
  const own = rows.filter((r) => r.story_id === story.id);
  const have = own.filter((r) => r.text != null).map((r) => r.lang);
  if (isNativeStory(story, own)) return translationTargets(target, storyLang(story, own)).filter((l) => !have.includes(l));
  if (story.text_ru) return pendingTranslations(target, story, have);
  return textsRead ? [] : translationTargets(target, storyLang(story, own));
}

/** Записать языки книги и поставить на перевод готовые главы, которым не хватает перевода. Возвращает id этих глав. */
export async function writeBookLangs(familyId: Uuid, langs: BookLang[], flags: boolean | BookLangFlags = true): Promise<string[]> {
  const repo = langsDbRepo(); // А3б: Kysely или supabase-js; null — базы нет
  let queued: string[] = [];
  if (repo) {
    await repo.setBookLangs(familyId, langs);
    const stories = await repo.readyStories(familyId);
    // story_texts — область lib/book (№ 5): читает прежним клиентом; нет клиента / таблицы — пусто, остаются колонки глав
    const db = getDbOrNullFor(familyRegion());
    const rows = db ? await loadStoryTexts(db, stories.map((s) => s.id)) : [];
    const target = effectiveBookLangs({ book_langs: langs }, flags); // Л3a: с book_any_lang — { kk, any }, иначе en / uk → ru,ko
    queued = stories.filter((s) => missingLangs(s, target, rows, Boolean(db)).length > 0).map((s) => s.id);
    if (queued.length) await repo.markTranslating(queued);
    // Л9a (#1417): собранные главы без строки на новом языке — на пересборку (только перевод недостающих языков)
    if (db) await markChapterLangs(familyId, db, target);
  } else {
    const store = getFamilyStore();
    if (store instanceof MemoryFamilyStore) {
      const f = store.families.get(familyId);
      if (f) f.book_langs = langs;
    }
    (globalThis as { __pipelineMemoryRepo?: MemoryPipelineRepo }).__pipelineMemoryRepo?.bookLangs.set(familyId, langs);
  }
  return queued;
}

/** Л9a (#1417): отметить разделы с готовой главой без нового языка. Сбой очереди не мешает записи языков — глава дождётся таймера. */
async function markChapterLangs(familyId: Uuid, db: NonNullable<ReturnType<typeof getDbOrNullFor>>, target: BookLang[]): Promise<void> {
  try {
    const book = bookRepoFor(db);
    await markLangRefresh(book.refreshStore(), await book.chapterRows(familyId), target);
  } catch (e) {
    console.warn("[langs] отметка глав на пересборку:", (e as Error).message);
  }
}

/** Перевод первых глав — сразу (каждая своим /process), остальные доведут открытие /f и kick-stuck. */
export function kickTranslations(req: Request, token: string, queued: readonly string[]): void {
  for (const id of queued.slice(0, KICK_NOW)) continueInBackground(req, id, token);
}

/** #306: согласие галочкой — текст ровно тот, что видела семья (consentText по новым языкам), и дата. */
export async function saveLangConsent(row: Omit<BookLangConsent, "id" | "agreed_at">): Promise<void> {
  const repo = langsDbRepo();
  if (repo) return repo.saveConsent(row);
  (mem.__langConsents ??= []).push({ ...row, id: randomUUID(), agreed_at: new Date().toISOString() });
}

/** #306: демо-заказ языка — строка demo_orders (product = "lang"). */
export const saveLangOrder: SaveLangOrder = async (row) => {
  const repo = langsDbRepo();
  if (repo) return repo.saveOrder(row);
  const order: LangOrder = { ...row, id: randomUUID(), created_at: new Date().toISOString() };
  (mem.__langOrders ??= []).push(order);
  return order.id;
};
