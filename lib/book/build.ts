import "server-only";
// Сборка книги (I5): готовые главы семьи → PDF A5 → bucket books → books.status building → ready | failed.
// Supabase (service-ключ) — прод; без него — память процесса (локальный запуск, mock), PDF отдаётся из памяти.
import { env } from "@/lib/env";
import { DEFAULT_CULTURE_PACKS, type Book, type BookStatus, type Family, type FamilyEntity, type Story, type Storyteller } from "@/lib/types";
import { BUCKETS, getDbOrNull } from "@/lib/db";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { photoSignedUrl } from "./chapter";
import { chapterListenPath, chapterListenUrl, listenPath, listenUrl } from "./qr";
import { readyChapters } from "./chapters";
import { loadChapterRows } from "./chapters-db";
import { familySpeller, spellChapterRow, spellStory, spellStoryText } from "@/lib/spelling";
import { bookLevel, chaptersSignature, chaptersUpdated, type BookLevel } from "./level";
import { storedBehestOf } from "./level/behest";
import { loadProfile } from "./level/profile-db";
import { recipeCards, type RecipeCard } from "./level/recipe";
import { loadDecisions } from "@/lib/decisions/store";
import type { BookInserts } from "./pdf/model";
import { DEMO_BOOK } from "./pdf/demo";
import { countAddedSections, countAddedSince, countSections, piecesOnlySections } from "./added";
import { isBookChapter, type BookTree, type Elder, type SectionInput } from "./pdf/model";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { loadTree } from "@/lib/tree";
import { treeForBook } from "@/lib/tree/book";
import { storytellerPhotoPath } from "./photo";
import { renderBook } from "./pdf/render";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { loadStoryTexts, withStoryTexts, type StoryTextRow } from "./texts";
import { orphanPieces, orphanStories } from "./pieces";
import type { NarratorGender } from "./narrator";
import { isPolished } from "./assemble/polish";
import { literaryLine } from "./literary";

/** Минимум глав, с которого книга «как настоящая» (собрать можно и раньше — экран предупредит). */
export const BOOK_MIN_CHAPTERS = 5;
/** Если сборка «висит» дольше — считаем её упавшей и разрешаем новую. */
const BUILDING_STALE_MS = 2 * 60 * 1000;

export type BookView = Pick<Book, "status" | "page_count" | "built_at" | "error" | "title"> & {
  /** Есть ли PDF для скачивания (последняя удачная сборка) */
  has_pdf: boolean;
  /** Сколько глав готово для книги сейчас */
  chapters_ready: number;
  /**
   * #558 (флаг book_assembler): сколько глав-разделов будет в книге — «Глава 1 · Корни», «Глава 2 · Детство»… как в
   * оглавлении PDF: готовая глава сборщика или раздел рассказами — одна глава. Без флага — null (экран считает рассказы).
   */
  sections_ready: number | null;
  updated_at: string | null;
  /** PDF есть, но главы поменялись после сборки (словарь имён #104) — книгу нужно пересобрать */
  outdated: boolean;
  /**
   * #414 п. 3: сколько готовых глав записано после последней удачной сборки PDF (нет PDF — 0).
   * #623 (флаг book_assembler): главы-разделы, в которых после сборки появились рассказы, — та же единица, что sections_ready.
   */
  added_since_build: number;
  /** #623 (флаг book_assembler): сколько рассказов записано после сборки PDF — «1 глава (2 рассказа)». Без флага — null */
  added_stories_since_build: number | null;
  /** #517 (флаг book_assembler): главы сборщика собраны или пересобраны после последнего PDF — «пересоберите книгу» */
  chapters_updated: boolean;
};

export interface BuildResult {
  status: BookStatus;
  page_count: number | null;
  /** Глав в книге. #623 (флаг book_assembler): главы-разделы, как «Готово для книги» экрана книги; без флага — как было */
  chapters: number;
  /** #623: рассказов в книге (без флага book_assembler равно chapters) */
  stories: number;
  bytes: number;
  ms: number;
  error: string | null;
  /** Корейские слоги вне шрифта — пропадут в PDF (видно только в логе и ответе) */
  missing_korean: string[];
}

export class BookBusyError extends Error {
  constructor() {
    super("Книга уже собирается — подождите минуту");
    this.name = "BookBusyError";
  }
}

// ---------------- данные семьи ----------------

interface BookSource {
  family: Pick<Family, "id" | "name" | "book_langs" | "labs" | "source" | "culture_packs">;
  storyteller: Storyteller | null;
  stories: Story[];
  /** #231: строки story_texts глав — для языков без колонок (kk) */
  texts?: StoryTextRow[];
  /** #415: пол человека древа, который рассказчик (family_entities.gender по storytellers.entity_id) */
  entityGender?: NarratorGender;
}

/** #415: пол человека древа рассказчика; нет связи / колонки / сбой — null (подписи возьмут пол из ответов). */
async function entityGender(db: NonNullable<ReturnType<typeof getDbOrNull>>, familyId: string, entityId: string | null | undefined): Promise<NarratorGender> {
  if (!entityId) return null;
  const { data, error } = await db.from("family_entities").select("gender").eq("family_id", familyId).eq("id", entityId).maybeSingle();
  if (error) return null;
  const g = (data as { gender?: unknown } | null)?.gender;
  return g === "f" || g === "m" ? g : null;
}

async function loadSource(familyId: string): Promise<BookSource | null> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const family = store.families?.get(familyId);
    if (!family) return null;
    const storytellers = [...(store.storytellers?.values() ?? [])]
      .filter((s) => s.family_id === familyId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    const stories = [...(store.stories?.values() ?? [])].filter((s) => s.family_id === familyId);
    return structuredClone({
      family: { id: family.id, name: family.name, book_langs: family.book_langs, labs: family.labs, source: family.source, culture_packs: family.culture_packs },
      storyteller: storytellers[0] ?? null,
      stories,
    });
  }
  const [fam, st, stories] = await Promise.all([
    // "*", а не список колонок: book_langs (#230) появится только после migrate — запрос не должен падать до него
    db.from("families").select("*").eq("id", familyId).maybeSingle(),
    db.from("storytellers").select("*").eq("family_id", familyId).order("created_at", { ascending: true }).limit(1),
    db.from("stories").select("*").eq("family_id", familyId).eq("status", "ready").is("parent_story_id", null),
  ]);
  if (fam.error) throw new Error(`семья: ${fam.error.message}`);
  if (!fam.data) return null;
  if (st.error) throw new Error(`рассказчик: ${st.error.message}`);
  if (stories.error) throw new Error(`главы: ${stories.error.message}`);
  // #230: тексты глав — из story_texts, если строка есть, иначе старые колонки
  const list = (stories.data ?? []) as Story[];
  const texts = await loadStoryTexts(db, list.map((s) => s.id));
  const f = fam.data as Family;
  const storyteller = (st.data?.[0] as Storyteller) ?? null;
  return {
    family: { id: f.id, name: f.name, book_langs: f.book_langs, labs: f.labs, source: f.source, culture_packs: f.culture_packs },
    storyteller,
    stories: list.map((s) => withStoryTexts(s, texts)),
    texts,
    entityGender: storyteller?.gender ? null : await entityGender(db, f.id, storyteller?.entity_id),
  };
}

// ---------------- строка books ----------------

interface MemoryBook {
  book: Book;
  pdf: Buffer | null;
}
const g = globalThis as { __bookMemory?: Map<string, MemoryBook> };
const memory = () => (g.__bookMemory ??= new Map());

async function latestBook(familyId: string): Promise<Book | null> {
  const db = getDbOrNull();
  if (!db) return memory().get(familyId)?.book ?? null;
  const { data, error } = await db.from("books").select("*").eq("family_id", familyId).order("created_at", { ascending: false }).limit(1);
  if (error) throw new Error(`книга: ${error.message}`);
  return (data?.[0] as Book) ?? null;
}

async function saveBook(familyId: string, current: Book | null, patch: Partial<Book>): Promise<Book> {
  const db = getDbOrNull();
  if (!db) {
    const now = new Date().toISOString();
    const prev = memory().get(familyId);
    const book: Book = {
      id: current?.id ?? crypto.randomUUID(),
      family_id: familyId,
      status: "draft",
      title: null,
      cover: {},
      pdf_url: null,
      page_count: null,
      error: null,
      built_at: null,
      created_at: current?.created_at ?? now,
      ...current,
      ...patch,
      updated_at: now,
    };
    memory().set(familyId, { book, pdf: prev?.pdf ?? null });
    return structuredClone(book);
  }
  const q = current
    ? db.from("books").update(patch).eq("id", current.id).select("*").single()
    : db.from("books").insert({ family_id: familyId, ...patch }).select("*").single();
  const { data, error } = await q;
  if (error || !data) throw new Error(`запись книги: ${error?.message ?? "нет данных"}`);
  return data as Book;
}

// ---------------- фото ----------------

/** Фото рассказчика для обложки: jpg/png до 8 МБ, не дольше 8 с. Нет/не вышло — обложка без фото. */
async function loadPhoto(path: string | null): Promise<Buffer | null> {
  const url = await photoSignedUrl(path, 5 * 60);
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 8 * 1024 * 1024) return null;
    const jpg = buf[0] === 0xff && buf[1] === 0xd8;
    const png = buf[0] === 0x89 && buf[1] === 0x50;
    return jpg || png ? buf : null; // HEIC и прочее react-pdf не умеет — обложка без фото
  } catch (e) {
    console.error("[book] фото для обложки:", e instanceof Error ? e.message : e);
    return null;
  }
}

// ---------------- публичное API ----------------

/** Словарь семьи (люди, места, слова) — для вставки «Слова нашей семьи». Нет базы / сбой — пусто. */
async function loadEntities(familyId: string): Promise<Pick<FamilyEntity, "kind" | "name_ru" | "description">[]> {
  const db = getDbOrNull();
  if (!db) return [];
  const { data, error } = await db.from("family_entities").select("kind, name_ru, description").eq("family_id", familyId);
  if (error) return [];
  return (data ?? []) as Pick<FamilyEntity, "kind" | "name_ru" | "description">[];
}

const assemblerOn = (src: BookSource) => flag("book_assembler", { familyId: src.family.id, labs: src.family.labs });

/** #452: «Рецепт семьи» — подфлаг сборщика family_recipe (без book_assembler не работает). */
const recipeOn = (src: BookSource) => assemblerOn(src) && flag("family_recipe", { familyId: src.family.id, labs: src.family.labs });

export interface BookLevelView extends BookLevel {
  /** Путь страницы голосов «Наказа внукам» (одна история — её голос; несколько — голоса главы «Слова внукам»); нет фраз — null */
  behestVoicePath: string | null;
  /** #452: рецепты, которые идут в книгу (семья не сняла их в «Решениях»), с годными переводами на языки книги */
  recipeCards: RecipeCard[];
}

/** #452: карточки рецептов книги — решения семьи и переводы из family_decisions; сбой чтения — рецепты без переводов. */
async function loadRecipeCards(src: BookSource, level: BookLevel): Promise<RecipeCard[]> {
  if (!level.recipes.length) return [];
  const langs = effectiveBookLangs(src.family, flagFor("lang_kk", { familyId: src.family.id, labs: src.family.labs, source: src.family.source }));
  return recipeCards(level.recipes, await loadDecisions(src.family.id).catch(() => []), langs);
}

/** Откуда слушать «Наказ внукам»: одна история — её страница голоса, несколько — страница голосов главы «Слова внукам». */
function behestVoice(level: BookLevel, storytellerId: string): string | null {
  const ids = [...new Set(level.behestLines.map((p) => p.storyId).filter(Boolean))];
  if (!ids.length) return null;
  return ids.length === 1 ? listenPath(ids[0]!) : chapterListenPath(storytellerId, "legacy");
}

/**
 * Волна 3a (флаг book_assembler): уровень книги семьи — противоречия между главами, «Слова нашей семьи», «Наказ внукам».
 * Флаг выключен, нет рассказчика или сбой чтения — null (страница книги и PDF как раньше).
 */
export async function getBookLevel(familyId: string): Promise<BookLevelView | null> {
  try {
    const src = await loadSource(familyId);
    if (!src?.storyteller || !assemblerOn(src)) return null;
    const [rows, entities] = await Promise.all([loadChapterRows(familyId), loadEntities(familyId)]);
    const level = bookLevel({
      stories: src.stories,
      chapters: readyChapters(rows, src.storyteller.id),
      packs: src.family.culture_packs?.length ? src.family.culture_packs : [...DEFAULT_CULTURE_PACKS],
      entities,
      behestStored: storedBehestOf(rows, src.storyteller.id),
      recipes: recipeOn(src),
      profile: await loadProfile(familyId, src.storyteller),
    });
    return { ...level, behestVoicePath: behestVoice(level, src.storyteller.id), recipeCards: await loadRecipeCards(src, level) };
  } catch (e) {
    console.warn(`[book] ${familyId.slice(0, 8)}: уровень книги не собрался — ${e instanceof Error ? e.message : e}`);
    return null;
  }
}

/**
 * #558: главы-разделы книги — как группы оглавления PDF (composeBook): раздел карты жизни с готовой главой сборщика или с
 * рассказами — одна глава, сколько бы рассказов в ней ни было; рассказ без раздела — сам себе глава.
 */
export function countBookSections(stories: readonly Pick<Story, "id" | "block">[]): number {
  return countSections(stories); // #673: правило одно — lib/book/added.ts (то же считает пометка «после сборки»)
}

export async function getBookView(familyId: string): Promise<BookView> {
  const [book, src] = await Promise.all([latestBook(familyId), loadSource(familyId)]);
  // #517: главы сборщика изменились после последнего PDF — только семьям с флагом и только если PDF уже есть
  let chapters_updated = false;
  if (src?.storyteller && book?.pdf_url && book.status !== "building" && assemblerOn(src)) {
    const signature = (book.cover as { assembled?: unknown } | null)?.assembled;
    chapters_updated = chaptersUpdated(await loadChapterRows(familyId), src.storyteller.id, { builtAt: book.built_at, signature: typeof signature === "string" ? signature : null });
  }
  // #784 (флаг multi_topic): глава из одних перенесённых кусков (#735) — в PDF она есть, значит и в числе глав экрана
  const bookStories = src ? src.stories.filter(isBookChapter) : [];
  const extra = src?.storyteller && assemblerOn(src) && flag("multi_topic", { familyId: src.family.id, labs: src.family.labs }) ? await piecesOnlyChapters(familyId, src.storyteller.id, bookStories) : [];
  // «Повисшая» сборка (функция упала по таймауту) — показываем как неудачную, кнопка снова доступна
  const stale = book?.status === "building" && Date.now() - Date.parse(book.updated_at) > BUILDING_STALE_MS;
  return {
    status: stale ? "failed" : (book?.status ?? "draft"),
    title: book?.title ?? null,
    page_count: book?.page_count ?? null,
    built_at: book?.built_at ?? null,
    error: stale ? "сборка прервалась" : (book?.error ?? null),
    has_pdf: Boolean(book?.pdf_url),
    chapters_ready: src ? src.stories.filter(isBookChapter).length : 0,
    sections_ready: src && assemblerOn(src) ? countBookSections(bookStories) + extra.length : null,
    updated_at: book?.updated_at ?? null,
    outdated: !stale && book?.status === "draft" && Boolean(book?.pdf_url),
    // #623: с флагом book_assembler — главы-разделы с новыми рассказами (и число самих рассказов), без флага — как было
    added_since_build:
      src && book?.pdf_url
        ? (assemblerOn(src) ? countAddedSections : countAddedSince)(bookStories, book.built_at) + (extra.length ? countAddedSince(extra, book.built_at) : 0)
        : 0,
    added_stories_since_build: src && assemblerOn(src) ? (book?.pdf_url ? countAddedSince(src.stories.filter(isBookChapter), book.built_at) : 0) : null,
    chapters_updated,
  };
}

/** #784: показанные главы разделов без своих рассказов (строка RU главы — её created_at). Сбой чтения — нет таких. */
async function piecesOnlyChapters(familyId: string, storytellerId: string, stories: readonly Pick<Story, "block">[]): Promise<{ block: string; created_at: string }[]> {
  try {
    const rows = await loadChapterRows(familyId);
    const shown = [...readyChapters(rows, storytellerId).keys()].map((block) => ({
      block: block as string,
      created_at: rows.find((r) => r.block === block && r.lang === "ru" && r.storyteller_id === storytellerId)?.created_at ?? "",
    }));
    return piecesOnlySections(shown, stories);
  } catch (e) {
    console.warn(`[book] ${familyId.slice(0, 8)}: главы из кусков — ${e instanceof Error ? e.message : e}`);
    return [];
  }
}

/**
 * Главы поменялись после сборки (правка словаря имён #104): готовая книга → draft. PDF и дата сборки
 * остаются — их можно открыть, а экран книги просит пересобрать. Нет книги или она не готова — ничего.
 */
export async function markBookOutdated(familyId: string): Promise<void> {
  const book = await latestBook(familyId);
  if (book?.status === "ready") await saveBook(familyId, book, { status: "draft" });
}

function bookTitle(familyName: string): string {
  const name = familyName.trim();
  return /книг/i.test(name) ? name : `Книга семьи: ${name}`;
}

/**
 * Собрать книгу. origin — для абсолютных QR-ссылок (если задан PROD_URL — берём его: PDF живёт дольше превью).
 * Ошибка сборки пишется в books.error и возвращается как status: "failed" (не исключение).
 */
export async function buildBook(familyId: string, opts: { origin: string }): Promise<BuildResult> {
  const raw = await loadSource(familyId);
  if (!raw) throw new Error("Семья не найдена");
  // чат U (флаг name_spelling): правки имён семьи — в тексты PDF (рассказы, главы, story_texts); без флага — как есть
  const spell = await familySpeller({ familyId: raw.family.id, labs: raw.family.labs });
  const src: BookSource = spell.active
    ? { ...raw, stories: raw.stories.map((s) => spellStory(s, spell)), ...(raw.texts ? { texts: raw.texts.map((r) => spellStoryText(r, spell)) } : {}) }
    : raw;

  let book = await latestBook(familyId);
  if (book?.status === "building" && Date.now() - Date.parse(book.updated_at) < BUILDING_STALE_MS) throw new BookBusyError();

  const cover = (book?.cover ?? {}) as { title?: unknown; elder?: unknown };
  const title = typeof cover.title === "string" && cover.title.trim() ? cover.title.trim() : bookTitle(src.family.name);
  const elder: Elder | undefined = cover.elder === "grandmother" || cover.elder === "grandfather" ? cover.elder : undefined;
  book = await saveBook(familyId, book, { status: "building", error: null, title });

  const started = Date.now();
  try {
    const origin = env.prodUrl() ?? opts.origin;
    const st = src.storyteller;
    // #231: казахский — только с флагом lang_kk (семье выключили — книга как сейчас, ru + ko)
    const langs = effectiveBookLangs(src.family, flagFor("lang_kk", { familyId: src.family.id, labs: src.family.labs, source: src.family.source }));
    // #340 (флаг lang_change): докупленный язык («Добавить язык», третий в book_langs) — отдельной частью книги;
    // флаг выключен — печатаем только базовую пару, как раньше
    const extraLangs = flagFor("lang_change", { familyId: src.family.id, labs: src.family.labs, source: src.family.source }) ? langs.slice(2) : [];
    // #235: страница древа — только если флаг family_tree включён семье; сбой древа книгу не роняет
    let tree: BookTree | null = null;
    if (flag("family_tree", { familyId, labs: src.family.labs })) {
      try {
        // #415: вариант 4 «ядро + ветви + лесенка» — печатные карточки без фото
        const { model, source } = await loadTree(familyId, { write: true, viewer: st?.id ?? null });
        tree = treeForBook(model, langs, { source });
      } catch (e) {
        console.warn(`[book] ${familyId}: древо не собралось — ${e instanceof Error ? e.message : e}`);
      }
    }
    // #464 (флаг book_assembler): готовые главы сборщика — раздел одним связным текстом, один QR на голоса главы.
    // Флаг выключен, глава не готова или сбой чтения — sections пуст, книга печатается историями, как раньше.
    let sections: SectionInput[] = [];
    // волна 3a: вставки уровня книги («Слова нашей семьи», «Наказ внукам») и подпись состава глав (#517) — только с флагом
    let inserts: BookInserts | null = null;
    let assembled: string | null = null;
    // #685 (флаг multi_topic): кусок, унесённый из главы в раздел, который печатается рассказами, — записью этого раздела
    let moved: ReturnType<typeof orphanStories> | null = null;
    // чат D (#850, флаг chapter_polish): хотя бы одна глава книги — литературная запись → строка под названием книги
    let literary: string | null = null;
    if (st && assemblerOn(src)) {
      const rawRows = await loadChapterRows(familyId);
      // подпись сборки (#517) — по главам как в базе: правка имён главы не «обновляет»
      const rows = spell.active ? rawRows.map((r) => spellChapterRow(r, spell)) : rawRows;
      const ready = readyChapters(rows, st.id);
      if (flag("chapter_polish", { familyId: src.family.id, labs: src.family.labs }) && rows.some((r) => r.storyteller_id === st.id && r.lang === "ru" && ready.has(r.block) && isPolished(r))) {
        literary = literaryLine(st.name, st.gender || src.entityGender || null);
      }
      // #735 (флаг multi_topic): рассказы других разделов, чьи куски вошли в главу, — по ним книга печатает и главу из
      // одних кусков (своих рассказов у раздела нет). Без флага поля нет — модель книги прежняя.
      let piecesOf: (c: { block: string; storyOrder: readonly string[] }) => string[] = () => [];
      if (flag("multi_topic", { familyId: src.family.id, labs: src.family.labs })) {
        const mine = src.stories.filter((s) => s.storyteller_id === st.id && isBookChapter(s));
        moved = orphanStories(orphanPieces(rows, st.id, mine), mine);
        piecesOf = (c) => c.storyOrder.filter((id) => mine.some((s) => s.id === id && s.block !== c.block));
      }
      sections = [...ready.values()].map((c) => {
        const pieces = piecesOf(c);
        return { block: c.block, texts: c.texts, storyOrder: c.storyOrder, voiceUrl: chapterListenUrl(origin, st.id, c.block), ...(pieces.length ? { pieces } : {}) };
      });
      assembled = chaptersSignature(rawRows, st.id);
      try {
        const level = bookLevel({
          stories: src.stories,
          chapters: ready,
          packs: src.family.culture_packs?.length ? src.family.culture_packs : [...DEFAULT_CULTURE_PACKS],
          entities: await loadEntities(familyId),
          behestStored: storedBehestOf(rows, st.id),
          recipes: recipeOn(src),
        });
        // #452: «Рецепт семьи» — рядом с главой о блюде; семья сняла рецепт в «Решениях» или рецепта нет — карточки нет
        const recipes = await loadRecipeCards(src, level);
        const voice = behestVoice(level, st.id);
        const lines = level.behestLines;
        // #548: переводы фраз на языки книги — только если хотя бы одна фраза переведена (иначе модель как раньше)
        const translated = lines.some((l) => Object.keys(l.tr).length > 0);
        inserts = {
          words: level.words.words,
          behest: voice && lines.length ? { phrases: lines.map((p) => p.text), voiceUrl: `${origin.replace(/\/+$/, "")}${voice}`, ...(translated ? { translations: lines.map((l) => ({ ...l.tr })) } : {}) } : null,
          ...(recipes.length ? { recipes } : {}),
        };
      } catch (e) {
        console.warn(`[book] ${familyId}: вставки не собрались — ${e instanceof Error ? e.message : e}`);
      }
    }
    const rendered = await renderBook({
      title,
      storyteller: {
        name: st?.name ?? src.family.name,
        name_ko: st?.name_ko ?? null,
        birth_year: st?.birth_year ?? null,
        death_year: st?.death_year ?? null,
        birth_place: st?.birth_place ?? null,
      },
      // #454 (флаг family_tree): фото человека древа рассказчика, иначе фото со /start; без флага — как было
      photo: await loadPhoto(await storytellerPhotoPath(src.family, st)),
      stories: moved?.stories.length ? [...src.stories, ...moved.stories] : src.stories,
      voiceUrl: (id) => listenUrl(origin, moved?.sourceOf.get(id) ?? id),
      elder,
      // #415: пол — поле рассказчика (/start), иначе человек древа; нет — cover.elder, ответы, имя (composeBook)
      gender: st?.gender || src.entityGender || undefined,
      langs,
      texts: src.texts,
      tree,
      extraLangs,
      sections,
      inserts,
      ...(literary ? { literary } : {}),
    });
    if (rendered.missingKorean.length) console.warn(`[book] ${familyId}: нет в шрифте слогов ${rendered.missingKorean.join("")}`);

    const db = getDbOrNull();
    let pdfUrl: string;
    if (db) {
      pdfUrl = `${familyId}/kniga-${Date.now()}.pdf`;
      const up = await db.storage.from(BUCKETS.books).upload(pdfUrl, rendered.pdf, { contentType: "application/pdf", upsert: true });
      if (up.error) throw new Error(`загрузка PDF: ${up.error.message}`);
      const old = book.pdf_url;
      if (old && old !== pdfUrl) void db.storage.from(BUCKETS.books).remove([old]).then(() => undefined, () => undefined);
    } else {
      pdfUrl = `memory:${familyId}`;
      const m = memory().get(familyId);
      if (m) m.pdf = rendered.pdf;
    }

    await saveBook(familyId, book, {
      status: "ready",
      pdf_url: pdfUrl,
      page_count: rendered.pageCount,
      error: null,
      built_at: new Date().toISOString(),
      // #517: какие главы сборщика вошли в этот PDF — по подписи экран книги узнаёт, что главы с тех пор обновились
      ...(assembled !== null ? { cover: { ...(book.cover ?? {}), assembled } } : {}),
    });
    const ms = Date.now() - started;
    // #623: с флагом book_assembler глава = раздел (одна цифра с экраном книги и страницей семьи), рассказы — отдельно
    const chapters = assemblerOn(src) ? rendered.sections : rendered.chapters;
    console.info(`[book] ${familyId}: ${chapters} глав${assemblerOn(src) ? ` (рассказов ${rendered.stories})` : ""}, ${rendered.pageCount} стр., ${Math.round(rendered.pdf.length / 1024)} КБ, ${ms} мс`);
    return {
      status: "ready",
      page_count: rendered.pageCount,
      chapters,
      stories: rendered.stories,
      bytes: rendered.pdf.length,
      ms,
      error: null,
      missing_korean: rendered.missingKorean,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error(`[book] ${familyId}: сборка упала:`, message);
    // pdf_url прошлой удачной сборки оставляем — её по-прежнему можно скачать
    await saveBook(familyId, book, { status: "failed", error: message.slice(0, 500) });
    return { status: "failed", page_count: null, chapters: 0, stories: 0, bytes: 0, ms: Date.now() - started, error: message, missing_korean: [] };
  }
}

/** Последний PDF: подписанная ссылка Storage (час; download — файлом, иначе откроется просмотр) или байты из памяти. */
export async function bookPdf(familyId: string, opts: { download?: boolean } = {}): Promise<{ url: string } | { pdf: Buffer } | null> {
  const book = await latestBook(familyId);
  if (!book?.pdf_url) return null;
  const db = getDbOrNull();
  if (!db) {
    const pdf = memory().get(familyId)?.pdf;
    return pdf ? { pdf } : null;
  }
  const { data, error } = await db.storage.from(BUCKETS.books).createSignedUrl(book.pdf_url, 60 * 60, opts.download ? { download: "kniga-semyi.pdf" } : undefined);
  if (error || !data) {
    console.error("[book] ссылка на PDF:", error?.message);
    return null;
  }
  return { url: data.signedUrl };
}

const demoCache = new Map<string, Promise<Buffer>>();

/** Демо-книга (lib/book/pdf/demo.ts) — QR ведут на /start. Кэш на процесс по origin. */
export function demoBookPdf(origin: string): Promise<Buffer> {
  const base = (env.prodUrl() ?? origin).replace(/\/+$/, "");
  let p = demoCache.get(base);
  if (!p) {
    p = renderBook({ ...DEMO_BOOK, builtAt: new Date(), voiceUrl: () => `${base}/start` }).then((r) => r.pdf);
    p.catch(() => demoCache.delete(base));
    demoCache.set(base, p);
  }
  return p;
}
