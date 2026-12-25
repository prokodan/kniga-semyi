import "server-only";
import { recordedPacks } from "@/content/packs";
import { trackBookRecorded } from "@/lib/analytics/track";
// U1 (#770, флаг book_nav): loadBookView — модель книги семьи для любой аудитории одним вызовом на сервере.
// Читает то же, что прежняя страница семьи (семья и рассказы, главы сборщика, уровень книги, решения), и ещё текст
// рассказов-источников перенесённых кусков — чтобы раздел из одних кусков показывал их текст, а не одну ссылку.
// Сбой чтения глав / уровня книги — раздел показывается рассказами, страница открывается (как раньше).
// Центр и киоск зовут то же самое с audience "center" / "kiosk" (чат U5) — без токена в ссылках у киоска.
import { getBookLevel, getBookView } from "@/lib/book/build";
import { bookCountText } from "@/lib/book/added";
import { RECIPES_TITLE, recipesToTranslate } from "@/lib/book/level/recipe";
import { loadChapterRows } from "@/lib/book/chapters-db";
import { storedPieces } from "@/lib/book/pieces";
import { chapterListenPath } from "@/lib/book/qr";
import { bookRepoOrNull } from "@/lib/db/book";
import { familyViewForService, getFamilyStore, type FamilyView } from "@/lib/db/access";
import { decisionsView } from "@/lib/decisions/items";
import { loadDecisions } from "@/lib/decisions/store";
import { loadWordChecks } from "@/lib/decisions/words-db";
import { flagFor } from "@/lib/source-flag";
import { paymentsV2 } from "@/lib/payments/server";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { effectiveBookLangs, uiHasKorean } from "@/lib/pipeline/langs";
import { showLangFlags } from "@/lib/book/show-langs";
import { type BookChapter, type LifeBlock } from "@/lib/types";
import { bookCompletion, completionLeftText } from "@/lib/book/complete";
import { loadCompletionInput } from "@/lib/book/complete-db";
import { bankForPacks } from "@/lib/interview/bank";
import { loopQuestionText } from "./loop-lang";
import type { PhraseLang } from "@/lib/interview/phrases";
import { allowedQuestionLangs, questionLangOf } from "@/lib/interview/phrases/lang";
import { familySpeller, lastSpellingAt, spellChapterRow, spellStory } from "@/lib/spelling";
import { spellNative } from "@/lib/spelling/match";
import { nativeOriginal } from "@/lib/book/texts";
import { buildBookView, type ViewStory } from "./build";
import { bookDisplay, spreadLangs } from "@/lib/book/display";
import { readManual } from "@/lib/book/assemble/manual";
import { withManual } from "@/lib/book/manual-show";
import { sectionEdit } from "./load-pure";
import type { SectionEditLang } from "./types";
import { capabilitiesFor, type BookAudience } from "./capabilities";
import type { Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { voicesOn } from "@/lib/voices/flag";
import { familyProfile } from "@/lib/book/assemble/edition-db";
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

/** Ссылки страниц семьи по токену. «Сказки и истории» — своя страница /f/<токен>/tales (две сказки с вложенностью, D1). */
export function familyHrefs(token: string): BookHrefs {
  const t = encodeURIComponent(token);
  return {
    hub: `/f/${t}`,
    section: (key) => `/f/${t}/chapter/${encodeURIComponent(key)}`,
    decisions: `/f/${t}/decisions`,
    names: `/f/${t}/names`,
    tree: `/f/${t}/tree`,
    book: `/book/${t}`,
    record: `/record/${t}`,
    extras: `/extras/${t}`,
    tales: `/f/${t}/tales`,
    checkout: `/checkout/${t}`,
  };
}

/**
 * Семья по id: у страниц семьи она уже есть (по токену), центру и киоску — читаем. А1б: открытого токена в базе нет —
 * withLink (центр показывает ссылки) кладёт в family.access_token ссылку киоска / центра (lib/db serviceLinkToken);
 * без withLink (киоск: ссылок с токеном нет) — пустая строка.
 */
export async function familyById(familyId: string, withLink = true): Promise<FamilyView | null> {
  return withLink ? familyViewForService(familyId) : getFamilyStore().getFamilyById(familyId);
}

/**
 * Л6a (#1382, флаг book_any_lang): оригиналы на языке рассказа у рассказов-источников кусков (story_texts) — кусок главы на
 * этом языке берёт текст из оригинала. Без базы, без флага или сбой — пусто (куски как раньше).
 */
async function pieceOriginals(rows: readonly BookChapter[], stories: readonly ViewStory[]): Promise<Map<string, NonNullable<ViewStory["original"]>>> {
  const ids = [...new Set(rows.flatMap((r) => [...storedPieces(r, "in"), ...storedPieces(r, "out")].map((p) => p.storyId)))];
  const out = new Map<string, NonNullable<ViewStory["original"]>>();
  const repo = bookRepoOrNull();
  if (!ids.length || !repo) return out;
  try {
    const texts = await repo.storyTexts(ids);
    for (const s of stories) {
      if (!ids.includes(s.id)) continue;
      const o = nativeOriginal({ id: s.id, title: s.title ?? null, quote: null, text_ru: s.text_ru ?? null, title_ko: null, quote_ko: null, text_ko: null }, texts);
      if (o) out.set(s.id, { lang: o.lang, title: o.title, text: o.text });
    }
  } catch (e) {
    console.warn(`[book-view] оригиналы кусков — ${e instanceof Error ? e.message : e}`);
  }
  return out;
}

/** Текст рассказов-источников перенесённых кусков (одним запросом; без базы или сбой — без текста, только ссылки). */
async function pieceTexts(familyId: string, rows: readonly BookChapter[]): Promise<Map<string, string | null>> {
  const ids = [...new Set(rows.flatMap((r) => [...storedPieces(r, "in"), ...storedPieces(r, "out")].map((p) => p.storyId)))];
  const out = new Map<string, string | null>();
  const repo = bookRepoOrNull(); // А3-5: область book
  if (!ids.length || !repo) return out;
  let data: { id: string; text_ru: string | null }[];
  try {
    data = await repo.storyRuTexts(familyId, ids);
  } catch (e) {
    console.warn(`[book-view] ${familyId.slice(0, 8)}: текст кусков — ${e instanceof Error ? e.message : e}`);
    return out;
  }
  for (const r of data) out.set(r.id, r.text_ru);
  return out;
}

/** Правка имён позже сборки PDF (флаг name_spelling). */
async function namesAfter(ctx: { familyId: string; labs: readonly string[] | null | undefined }, builtAt: string | null): Promise<boolean> {
  const last = await lastSpellingAt(ctx).catch(() => null);
  return Boolean(last && (!builtAt || Date.parse(last) > Date.parse(builtAt)));
}

/** Ф2 (#1649): язык вопросов рассказчика для экранов (ru, пока интервью не звучит на другом: флаги — как в lib/interview/index.ts). */
function loopLang(view: FamilyView): PhraseLang {
  const { family, storyteller } = view;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  if (!storyteller || !flagFor("interview_lang_full", ctx)) return "ru";
  const koryo = Boolean(storyteller.spoken_langs?.includes("koryo"));
  return questionLangOf(storyteller.spoken_langs, allowedQuestionLangs((flag) => flagFor(flag, ctx), koryo));
}

/** #894: петля записи по рассказам семьи (уже прочитаны) и сессиям рассказчика (lib/book/complete-db.ts). */
export async function recordLoopView(view: FamilyView, locale: Locale = "ru"): Promise<RecordLoopView | null> {
  const { family, storyteller } = view;
  if (!storyteller) return null;
  const input = await loadCompletionInput(family, storyteller.id, view.stories, { covered: true });
  const c = trackBookRecorded(family.id, bookCompletion(input)); // P1b, bot_v2
  // 1B: статусы глав — по тем же данным, что и веха (рассказы, пропуски и разметка всех сессий)
  const chapters = chapterRecords({ ...input, complete: c.complete });
  const packs = [...recordedPacks(family.culture_packs)];
  const bank = bankForPacks(packs, "ru", { bookAssembler: true });
  // Ф2 (#1649): вопросы петли — на языке интервью рассказчика (то же правило и те же флаги, что у движка); русский — ru, как было
  const lang = loopLang(view);
  const textIn = (q: { id: string; kk?: string | null; ko?: string | null }): string | null => loopQuestionText(lang, packs, q);
  const order = (id: string) => bank.all().findIndex((q) => q.id === id);
  const skippedQuestions = c.skippedQuestions
    .map((id) => bank.get(id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q))
    .sort((a, b) => order(a.id) - order(b.id))
    .map((q) => ({ id: q.id, block: q.block, ru: q.ru, ...(textIn(q) ? { text: textIn(q)! } : {}) }));
  return {
    complete: c.complete,
    chapters,
    milestone: bookMilestoneText(c.complete, chapters, locale),
    summary: chapterSummaryText(c.complete, chapters, locale),
    leftText: c.complete ? "" : completionLeftText(c, locale),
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
  /** #1177: язык подписей статусов глав и вехи (по умолчанию русский) */
  locale?: Locale;
  /**
   * Л2c (флаг book_any_lang, #1322): страница раздела — наложить ручные правки семьи на главу этого раздела и (edit) отдать
   * абзацы для правки. Не задано — правки не читаем (хаб, центр, киоск).
   */
  section?: { block: LifeBlock; edit: boolean };
}

/** Л2c: ручные правки главы раздела (колонка book_chapters.manual); без базы или сбой — без правок. */
async function sectionManual(familyId: string, storytellerId: string, block: LifeBlock): Promise<Partial<Record<string, unknown>>> {
  const repo = bookRepoOrNull();
  if (!repo) return {};
  try {
    return await repo.chapterManual({ familyId, storytellerId, block });
  } catch (e) {
    console.warn(`[book-view] ${familyId.slice(0, 8)}: ручные правки — ${e instanceof Error ? e.message : e}`);
    return {};
  }
}


/**
 * Модель книги семьи. null — семьи нет. Аудитория решает, что попадёт в модель: у киоска нет голосов, ссылок с токеном и
 * «Решений»; у центра — нет «Решений» (решает семья).
 */
export async function loadBookView(familyId: string, opts: LoadBookViewOptions): Promise<BookView | null> {
  const view = opts.family ?? (await familyById(familyId, capabilitiesFor(opts.audience).showTokens));
  if (!view || view.family.id !== familyId) return null;
  const { family, storyteller } = view;
  const caps = capabilitiesFor(opts.audience);
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  const langs = familyShowLangs(family); // П3 (#1475): онлайн-книга — показ, и после отката book_any_lang
  const own = view.stories.filter((s) => !s.parent_story_id && s.storyteller_id === storyteller?.id);
  const withBook = Boolean(storyteller) && own.length > 0;

  const sec = opts.section && storyteller ? opts.section : null;
  // П3 (№ 9): всё, что не ждёт друг друга, читаем вместе
  const [{ rawRows, texts }, profile, loop, manual, voices, book, level, sp, stored] = await Promise.all([
    (withBook ? loadChapterRows(family.id).catch(() => [] as BookChapter[]) : Promise.resolve([] as BookChapter[])).then(async (rawRows) => ({
      rawRows,
      texts: rawRows.length ? await pieceTexts(family.id, rawRows) : new Map<string, string | null>(),
    })),
    // В3a (#1495, флаг book_editions): главы веб-книги — по профилю версии (Короткая — 5, как в PDF); без версии — как было
    withBook ? familyProfile({ id: family.id, labs: family.labs, source: family.source }) : null,
    // #894: «книга записана» и пропущенное рассказчиком — оглавление («Пропущено рассказчиком»),
    // «Дополнить рассказ», «Ответить на пропущенное». Сбой — без петли (страница открывается, как раньше).
    storyteller ? recordLoopView(view, opts.locale).catch(() => null) : null,
    // Л2c (#1322): ручные правки семьи — у страницы раздела; [Л11a] показ сделанных правок — и без флага
    sec && storyteller ? sectionManual(family.id, storyteller.id, sec.block) : ({} as Partial<Record<string, unknown>>),
    caps.showTokens ? voicesOn(family) : false,
    withBook ? getBookView(family.id).catch(() => null) : null,
    !withBook ? null : caps.canDecide ? getBookLevel(family.id) : opts.recipes ? getBookLevel(family.id).catch(() => null) : null,
    // чат U: правки имён семьи — при показе глав и рассказов
    familySpeller(ctx),
    withBook && caps.canDecide ? loadDecisions(family.id).catch(() => []) : [],
  ]);
  const rows = sp.active ? rawRows.map((r) => spellChapterRow(r, sp)) : rawRows;
  const loaded: ViewStory[] = view.stories.map((s) => spellStory(texts.has(s.id) ? { ...s, text_ru: texts.get(s.id) ?? null } : s, sp));
  // Л6a (#1382): у рассказа на языке рассказа кусок главы и его заголовок — из оригинала (с заменами имён).
  // [Л11a] #1466: без проверки book_any_lang — оригиналы видны и после отката флага; у старых историй строк-оригиналов нет.
  const originals = rawRows.length ? await pieceOriginals(rawRows, loaded) : new Map<string, NonNullable<ViewStory["original"]>>();
  const stories: ViewStory[] = originals.size
    ? loaded.map((s) => {
        const o = originals.get(s.id);
        if (!o) return s;
        const original = { lang: o.lang, title: spellNative(sp, o.title, o.lang), text: spellNative(sp, o.text, o.lang) };
        return { ...s, title: s.title ?? original.title, original };
      })
    : loaded;
  const token = family.access_token;
  // U5: центр смотрит древо у себя (/center/tree/<семья>, только чтение), а не на странице семьи
  const base = caps.showTokens ? familyHrefs(token) : NO_HREFS;
  const centerHrefs = opts.audience === "center" ? { ...base, tree: `/center/tree/${encodeURIComponent(family.id)}` } : base;
  // Ф2 (флаг payments_v2): плитка «Тариф и покупки» вместо «Допы»
  // П1 (флаг pay_one_screen): сразу на экран оплаты; у кого книга уже куплена, того он сам отправит в «Тариф и покупки» —
  // так страница книги не спрашивает базу о покупках лишний раз
  const buy = `/checkout/${encodeURIComponent(token)}${flagFor("pay_one_screen", ctx) ? "?from=book" : "/plan"}`;
  const hrefs = caps.showTokens && paymentsV2() ? { ...centerHrefs, purchases: buy } : centerHrefs;
  // Л2c: книга на любом языке — языки от реестра, основной первым. [Л11a] #1466: показ — без проверки book_any_lang
  // (showLangFlags): книга kk | en и докупленный третий язык видны и после отката; прежние пары — прежним путём (anyView).
  // Флаг решает только правку абзацев семьёй (edit ниже).
  const anyLang = flagFor("book_any_lang", ctx);
  const showLangs = effectiveBookLangs(family, showLangFlags(ctx));
  const display = bookDisplay(showLangs, true);
  const hasManual = Object.values(manual).some((v) => readManual(v).length > 0);
  const input = {
    familyId: family.id,
    familyName: family.name,
    langs: showLangs,
    ...(display ? { display } : {}),
    ...(hasManual ? { manualEdit: (row: BookChapter, mains: readonly BookChapter[]) => (row.block === sec!.block ? withManual(manual, row, mains) : row) } : {}),
    ko: uiHasKorean(langs),
    storyteller,
    stories,
    rows,
    decisions: null,
    recipes: level?.recipeCards ?? [],
    bookCount: book && book.chapters_ready > 0 ? bookCountText(book.sections_ready, book.chapters_ready) : null,
    caps,
    hrefs,
    storyHref: (id: string) => `/chapter/${id}?token=${encodeURIComponent(token)}`,
    listenHref: (storytellerId: string, block: LifeBlock) => chapterListenPath(storytellerId, block),
    ...(profile ? { profile } : {}),
  };
  // Ф2 (флаг accounts_v1): карточки историй в главе и «есть начало · N историй» в оглавлении
  const ux = flagFor("accounts_v1", ctx);
  const builtView = { ...buildBookView({ ...input, ...(opts.locale ? { locale: opts.locale } : {}), ...(ux ? { ux } : {}), ...(loop ? { skippedBlocks: loop.skippedBlocks, ...(loop.chapters ? { records: loop.chapters } : {}) } : {}) }), ...(loop ? { loop } : {}) };
  // Л2c (#1322): абзацы главы раздела для правки семьёй и флажок «ваша правка сохранена — проверьте»
  const built = sec && anyLang && storyteller ? withSectionEdit(builtView, sec, sectionEdit(manual, rows.filter((r) => r.storyteller_id === storyteller.id && r.block === sec.block), spreadLangs(display))) : builtView;
  // чат U: PDF собран до правки имён — отметка на плитке «Книга PDF»
  const named = book?.has_pdf && caps.showTokens && (await namesAfter(ctx, book.built_at)) ? { ...built, namesChanged: true } : built;
  // Д8b (флаг family_recipe_v2): пункт оглавления «Рецепты нашей семьи» — есть рецепт с карточкой (у семьи, по ссылке)
  const voiced = level?.voiceRecipeCards.length ?? 0;
  const withRecipes = voiced && caps.showTokens ? { ...named, familyRecipes: { title: RECIPES_TITLE.ru, note: recipesNote(voiced), href: `/f/${encodeURIComponent(token)}/recipes`, count: voiced } } : named;
  // В2b (#1485, флаг book_editions): пункт оглавления «Голоса семьи» — у семьи по её ссылке; флаг выключен — поля нет
  const fvT = makeT(opts.locale ?? "ru");
  const draft = voices ? { ...withRecipes, familyVoices: { title: fvT("fv.fam.title"), note: fvT("fv.fam.hubSub"), href: `/f/${encodeURIComponent(token)}/voices` } } : withRecipes;
  if (!level || !caps.canDecide) return draft;
  // «Решения» нумеруют главы так же, как оглавление: среди разделов, где что-то есть
  const blocks = draft.sections.filter((s) => s.status !== "none").map((s) => s.block);
  // чат C: «Проверьте слово» — сомнительные места расшифровки
  const words = await loadWordChecks(family.id, stored).catch(() => []);
  // Д8b: рецепты блока — в «Решениях» («Не печатать») и в переводе вместе с прежними
  const all = { ...level, recipes: [...level.recipes, ...level.voiceRecipes] };
  const decisions = decisionsView({ token, level: all, rows, storytellerId: storyteller?.id, blocks, stored, words, ...(opts.locale ? { locale: opts.locale } : {}) }); // Ф2 (#1450): подписи — на языке интерфейса
  return { ...draft, decisions, pendingRecipes: recipesToTranslate(all.recipes, stored, langs.slice(0, 2)).length };
}

/** Л2c: раздел страницы — с абзацами для правки (право правки) и флажком проверки. */
function withSectionEdit<V extends Pick<BookView, "sections">>(view: V, sec: { block: LifeBlock; edit: boolean }, edit: SectionEditLang[]): V {
  const check = edit.some((l) => l.paras.some((p) => p.check));
  if (!edit.length) return view;
  return {
    ...view,
    sections: view.sections.map((s) => (s.block === sec.block ? { ...s, ...(sec.edit ? { edit } : {}), ...(check ? { manualCheck: true as const } : {}) } : s)),
  };
}

/** Д8b: «1 рецепт» / «2 рецепта» — подпись пункта оглавления. */
export function recipesNote(n: number): string {
  const word = n % 10 === 1 && n % 100 !== 11 ? "рецепт" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "рецепта" : "рецептов";
  return `${n} ${word} · после «Наказа внукам»`;
}
