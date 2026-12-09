import "server-only";
import { trackBookRecorded } from "@/lib/analytics/track";
// U1 (#770, флаг book_nav): loadBookView — модель книги семьи для любой аудитории одним вызовом на сервере.
// Читает то же, что прежняя страница семьи (семья и рассказы, главы сборщика, уровень книги, решения), и ещё текст
// рассказов-источников перенесённых кусков — чтобы раздел из одних кусков показывал их текст, а не одну ссылку.
// Сбой чтения глав / уровня книги — раздел показывается рассказами, страница открывается (как раньше).
// Центр и киоск зовут то же самое с audience "center" / "kiosk" (чат U5) — без токена в ссылках у киоска.
import { getBookLevel, getBookView } from "@/lib/book/build";
import { bookCountText } from "@/lib/book/added";
import { recipesToTranslate } from "@/lib/book/level/recipe";
import { loadChapterRows } from "@/lib/book/chapters-db";
import { storedPieces } from "@/lib/book/pieces";
import { chapterListenPath } from "@/lib/book/qr";
import { getDbOrNull } from "@/lib/db";
import { getFamilyByToken, getFamilyStore, type FamilyView, type MemoryFamilyStore } from "@/lib/db/access";
import { decisionsView } from "@/lib/decisions/items";
import { loadDecisions } from "@/lib/decisions/store";
import { loadWordChecks } from "@/lib/decisions/words-db";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { effectiveBookLangs, uiHasKorean } from "@/lib/pipeline/langs";
import { DEFAULT_CULTURE_PACKS, type BookChapter, type LifeBlock } from "@/lib/types";
import { bookCompletion, completionLeftText } from "@/lib/book/complete";
import { loadCompletionInput } from "@/lib/book/complete-db";
import { bankForPacks } from "@/lib/interview/bank";
import { familySpeller, lastSpellingAt, spellChapterRow, spellStory } from "@/lib/spelling";
import { buildBookView, type ViewStory } from "./build";
import { capabilitiesFor, type BookAudience } from "./capabilities";
import { bookMilestoneText, chapterRecords, chapterSummaryText } from "./record-status";
import type { BookHrefs, BookView, RecordLoopView } from "./types";

export type { BookView } from "./types";

const NO_HREFS: BookHrefs = {
  hub: null,
  section: () => null,
  decisions: null,
  names: null,
  tree: null,
  book: null,
  record: null,
  extras: null,
  tales: null,
  checkout: null,
};

/**
 * Ссылки страниц семьи по токену. nav — книжный модуль (book_nav): «Сказки и истории» — своя страница /f/<токен>/tales
 * (две сказки с вложенностью, D1); без него — прежняя страница сказки в допах.
 */
export function familyHrefs(token: string, o: { tree: boolean; nav?: boolean }): BookHrefs {
  const t = encodeURIComponent(token);
  return {
    hub: `/f/${t}`,
    section: (key) => `/f/${t}/chapter/${encodeURIComponent(key)}`,
    decisions: `/f/${t}/decisions`,
    names: `/f/${t}/names`,
    tree: o.tree ? `/f/${t}/tree` : null,
    book: `/book/${t}`,
    record: `/record/${t}`,
    extras: `/extras/${t}`,
    tales: o.nav ? `/f/${t}/tales` : `/extras/${t}/tale`,
    checkout: `/checkout/${t}`,
  };
}

/** Семья по id: у страниц семьи она уже есть (по токену), центру и киоску — читаем. */
export async function familyById(familyId: string): Promise<FamilyView | null> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const f = store.families?.get(familyId);
    return f ? getFamilyStore().getFamilyByToken(f.access_token) : null;
  }
  const { data, error } = await db.from("families").select("access_token").eq("id", familyId).maybeSingle();
  if (error || !data) return null;
  return getFamilyByToken((data as { access_token: string }).access_token);
}

/** Текст рассказов-источников перенесённых кусков (одним запросом; без базы или сбой — без текста, только ссылки). */
async function pieceTexts(familyId: string, rows: readonly BookChapter[]): Promise<Map<string, string | null>> {
  const ids = [...new Set(rows.flatMap((r) => [...storedPieces(r, "in"), ...storedPieces(r, "out")].map((p) => p.storyId)))];
  const out = new Map<string, string | null>();
  const db = getDbOrNull();
  if (!ids.length || !db) return out;
  const { data, error } = await db.from("stories").select("id, text_ru").eq("family_id", familyId).in("id", ids);
  if (error) {
    console.warn(`[book-view] ${familyId.slice(0, 8)}: текст кусков — ${error.message}`);
    return out;
  }
  for (const r of (data ?? []) as { id: string; text_ru: string | null }[]) out.set(r.id, r.text_ru);
  return out;
}

/** Правка имён позже сборки PDF (флаг name_spelling). */
async function namesAfter(ctx: { familyId: string; labs: readonly string[] | null | undefined }, builtAt: string | null): Promise<boolean> {
  const last = await lastSpellingAt(ctx).catch(() => null);
  return Boolean(last && (!builtAt || Date.parse(last) > Date.parse(builtAt)));
}

/** #894: петля записи по рассказам семьи (уже прочитаны) и сессиям рассказчика (lib/book/complete-db.ts). */
export async function recordLoopView(view: FamilyView): Promise<RecordLoopView | null> {
  const { family, storyteller } = view;
  if (!storyteller) return null;
  const input = await loadCompletionInput(family, storyteller.id, view.stories, { covered: true });
  const c = trackBookRecorded(family.id, bookCompletion(input)); // P1b, bot_v2
  // 1B: статусы глав — по тем же данным, что и веха (рассказы, пропуски и разметка всех сессий)
  const chapters = chapterRecords({ ...input, complete: c.complete });
  const packs = family.culture_packs?.length ? family.culture_packs : [...DEFAULT_CULTURE_PACKS];
  const bank = bankForPacks(packs, "ru", { bookAssembler: true });
  const order = (id: string) => bank.all().findIndex((q) => q.id === id);
  const skippedQuestions = c.skippedQuestions
    .map((id) => bank.get(id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q))
    .sort((a, b) => order(a.id) - order(b.id))
    .map((q) => ({ id: q.id, block: q.block, ru: q.ru }));
  return {
    complete: c.complete,
    chapters,
    milestone: bookMilestoneText(c.complete, chapters),
    summary: chapterSummaryText(c.complete, chapters),
    leftText: c.complete ? "" : completionLeftText(c),
    skippedBlocks: c.skippedBlocks,
    skippedQuestions,
  };
}

export interface LoadBookViewOptions {
  audience: BookAudience;
  /** Семья, уже прочитанная по токену (страницы семьи) — второй раз не читаем */
  family?: FamilyView | null;
  /** U5: карточки «Рецепта семьи» и без «Решений» (архив центра; у семьи их и так читает уровень книги) */
  recipes?: boolean;
}

/**
 * Модель книги семьи. null — семьи нет. Аудитория решает, что попадёт в модель: у киоска нет голосов, ссылок с токеном и
 * «Решений»; у центра — нет «Решений» (решает семья).
 */
export async function loadBookView(familyId: string, opts: LoadBookViewOptions): Promise<BookView | null> {
  const view = opts.family ?? (await familyById(familyId));
  if (!view || view.family.id !== familyId) return null;
  const { family, storyteller } = view;
  const caps = capabilitiesFor(opts.audience);
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  const assembler = flag("book_assembler", ctx);
  const multiTopic = flag("multi_topic", ctx);
  const tree = flag("family_tree", ctx);
  const langs = familyBookLangs(family);
  const own = view.stories.filter((s) => !s.parent_story_id && s.storyteller_id === storyteller?.id);
  const withBook = assembler && storyteller && own.length > 0;

  const rawRows = withBook ? await loadChapterRows(family.id).catch(() => [] as BookChapter[]) : [];
  const [book, level, texts, sp] = await Promise.all([
    withBook ? getBookView(family.id).catch(() => null) : null,
    !withBook ? null : caps.canDecide ? getBookLevel(family.id) : opts.recipes && flag("family_recipe", ctx) ? getBookLevel(family.id).catch(() => null) : null,
    multiTopic && rawRows.length ? pieceTexts(family.id, rawRows) : new Map<string, string | null>(),
    // чат U (флаг name_spelling): правки имён семьи — при показе глав и рассказов; без флага — тексты как есть
    familySpeller(ctx),
  ]);
  const rows = sp.active ? rawRows.map((r) => spellChapterRow(r, sp)) : rawRows;
  const stories: ViewStory[] = view.stories.map((s) => spellStory(texts.has(s.id) ? { ...s, text_ru: texts.get(s.id) ?? null } : s, sp));
  const token = family.access_token;
  // U5: центр смотрит древо у себя (/center/tree/<семья>, только чтение), а не на странице семьи
  const base = caps.showTokens ? familyHrefs(token, { tree, nav: flag("book_nav", ctx) }) : NO_HREFS;
  const hrefs = opts.audience === "center" ? { ...base, tree: tree ? `/center/tree/${encodeURIComponent(family.id)}` : null } : base;
  const input = {
    familyId: family.id,
    familyName: family.name,
    langs: effectiveBookLangs(family, flagFor("lang_kk", ctx)),
    ko: uiHasKorean(langs),
    storyteller,
    stories,
    rows,
    assembler,
    multiTopic,
    tree,
    decisions: null,
    recipes: level?.recipeCards ?? [],
    bookCount: book && book.sections_ready !== null && book.chapters_ready > 0 ? bookCountText(book.sections_ready, book.chapters_ready) : null,
    caps,
    hrefs,
    storyHref: (id: string) => `/chapter/${id}?token=${encodeURIComponent(token)}`,
    listenHref: (storytellerId: string, block: LifeBlock) => chapterListenPath(storytellerId, block),
  };
  // #894 (флаг record_loop): «книга записана» и пропущенное рассказчиком — оглавление («Пропущено рассказчиком»),
  // «Дополнить рассказ», «Ответить на пропущенное». Сбой — без петли (страница открывается, как раньше).
  const loop = flag("record_loop", ctx) && storyteller ? await recordLoopView(view).catch(() => null) : null;
  const built = { ...buildBookView({ ...input, ...(loop ? { skippedBlocks: loop.skippedBlocks, ...(loop.chapters ? { records: loop.chapters } : {}) } : {}) }), ...(loop ? { loop } : {}) };
  // чат U: PDF собран до правки имён — отметка на плитке «Книга PDF»
  const draft = book?.has_pdf && caps.showTokens && (await namesAfter(ctx, book.built_at)) ? { ...built, namesChanged: true } : built;
  if (!level || !caps.canDecide) return draft;
  // «Решения» нумеруют главы так же, как оглавление: среди разделов, где что-то есть
  const blocks = draft.sections.filter((s) => s.status !== "none").map((s) => s.block);
  const stored = await loadDecisions(family.id).catch(() => []);
  // чат C (флаг asr_review): «Проверьте слово» — сомнительные места расшифровки
  const words = flag("asr_review", ctx) ? await loadWordChecks(family.id, stored).catch(() => []) : [];
  const decisions = decisionsView({ token, level, rows, storytellerId: storyteller?.id, blocks, stored, words });
  return { ...draft, decisions, pendingRecipes: recipesToTranslate(level.recipes, stored, langs.slice(0, 2)).length };
}
