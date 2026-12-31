import "server-only";
// Сборка книги (I5): готовые главы семьи → PDF A5 → bucket books → books.status building → ready | failed.
// Supabase (service-ключ) — прод; без него — память процесса (локальный запуск, mock), PDF отдаётся из памяти.
import { recordedPacks } from "@/content/packs";
import { env } from "@/lib/env";
import { type Book, type BookChapter, type BookStatus, type Family, type FamilyEntity, type Story, type Storyteller } from "@/lib/types";
import { BUCKETS } from "@/lib/db";
import { bookRepoOrNull, type BookRepo } from "@/lib/db/book";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { isEncryptedStore } from "@/lib/db/storage";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { photoSignedUrl } from "./chapter";
import { audiobookListenUrl, chapterListenPath, chapterListenUrl, listenPath, listenUrl } from "./qr";
import { readyChapters, readyChaptersAny } from "./chapters";
import { anyView, bookDisplay } from "./display";
import { withManual } from "./manual-show";
import { applyFamilyEdits, loadFamilyEdits } from "./family-edits";
import type { AnyBookInput } from "./pdf/any";
import { loadChapterRows } from "./chapters-db";
import { familySpeller, spellChapterRow, spellStory, spellStoryText } from "@/lib/spelling";
import { bookLevel, chaptersSignature, chaptersUpdated, type BehestLine, type BookLevel } from "./level";
import { behestView, storedBehestOf, type StoredBehest } from "./level/behest";
import { familyWords, type FamilyWord } from "./level/words";
import { loadProfile } from "./level/profile-db";
import { recipeCards, type RecipeCard } from "./level/recipe";
import { kinPages } from "./level/kin";
import { recipeLangs, voiceRecipes, type VoiceRecipe } from "@/lib/interview/recipe-server";
import { loadDecisions } from "@/lib/decisions/store";
import type { BookInserts, FamilyVoicesInsert } from "./pdf/model";
import { voiceLimit } from "@/lib/voices/flag";
import { makeT } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/locales";
import { DEMO_BOOK } from "./pdf/demo";
import { countAddedSections, countAddedSince, countSections, piecesOnlySections } from "./added";
import { isBookChapter, type BookInput, type BookTree, type Elder, type NarratorInput, type SectionInput } from "./pdf/model";
import { flag } from "@/lib/flags";
import { photosOnFor } from "@/lib/photos/server";
import { flagFor } from "@/lib/source-flag";
import { loadTree } from "@/lib/tree";
import { treeForBook } from "@/lib/tree/book";
import { storytellerPhotoPath } from "./photo";
import { bookPhotos, photosSignature, splitPhotos, translatePhotoCaptions, withPhotos } from "./pdf/photos-load";
import { renderBook } from "./pdf/render";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { hasNativeRows, showLangFlags } from "./show-langs";
import { nativeOriginal, withStoryTexts, type StoryTextRow } from "./texts";
import { orphanPieces, orphanStories, type OrphanStory } from "./pieces";
import { bookNarrators } from "./narrators";
import { narratorGender, type NarratorGender } from "./narrator";
import { isPolished } from "./assemble/polish";
import { literaryLine } from "./literary";
import { bookProgress, buildStalled, type BookProgress } from "./progress";
import { profileOf, type Edition, type EditionProfile } from "@/content/editions";
import { editionLevel, editionRows, extrasOf, foldBlock, hasMerged, mergedTitles } from "./assemble/edition";
import { familyEdition } from "./assemble/edition-db";

/** Минимум глав, с которого книга «как настоящая» (собрать можно и раньше — экран предупредит). */
export const BOOK_MIN_CHAPTERS = 5;
/** Если сборка «висит» дольше — считаем её упавшей и разрешаем новую. */
const BUILDING_STALE_MS = 2 * 60 * 1000;
/** Обычная книга собирается прямо сейчас: вторую сборку не начинаем */
export const isBuilding = (book: Book | null): boolean => book?.status === "building" && Date.now() - Date.parse(book.updated_at) < BUILDING_STALE_MS;

export type BookView = Pick<Book, "status" | "page_count" | "built_at" | "error" | "title"> & {
  /** Есть ли PDF для скачивания (последняя удачная сборка) */
  has_pdf: boolean;
  /** Сколько глав готово для книги сейчас */
  chapters_ready: number;
  /**
   * #558: сколько глав-разделов будет в книге — «Глава 1 · Корни», «Глава 2 · Детство»… как в оглавлении PDF: готовая
   * глава сборщика или раздел рассказами — одна глава.
   */
  sections_ready: number;
  updated_at: string | null;
  /** PDF есть, но главы поменялись после сборки (словарь имён #104) — книгу нужно пересобрать */
  outdated: boolean;
  /**
   * #414 п. 3 / #623: главы-разделы, в которых после последней удачной сборки PDF появились рассказы, — та же единица,
   * что sections_ready (нет PDF — 0).
   */
  added_since_build: number;
  /** #623: сколько рассказов записано после сборки PDF — «1 глава (2 рассказа)» */
  added_stories_since_build: number;
  /** #517: главы сборщика собраны или пересобраны после последнего PDF — «пересоберите книгу» */
  chapters_updated: boolean;
  /** А2д (jobs_heavy, #967): PDF собирается фоном — этап и доля; иначе active: false */
  progress: BookProgress;
};

export interface BuildResult {
  status: BookStatus;
  page_count: number | null;
  /** Глав в книге. #623: главы-разделы, как «Готово для книги» экрана книги */
  chapters: number;
  /** #623: рассказов в книге */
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

export interface BookSource {
  family: Pick<Family, "id" | "name" | "book_langs" | "labs" | "source" | "culture_packs">;
  storyteller: Storyteller | null;
  stories: Story[];
  /** #231: строки story_texts глав — для языков без колонок (kk) */
  texts?: StoryTextRow[];
  /** #415: пол человека древа, который рассказчик (family_entities.gender по storytellers.entity_id) */
  entityGender?: NarratorGender;
}

/** #415: пол человека древа рассказчика; нет связи / колонки / сбой — null (подписи возьмут пол из ответов). */
async function entityGender(repo: BookRepo, familyId: string, entityId: string | null | undefined): Promise<NarratorGender> {
  if (!entityId) return null;
  const g = await repo.entityGender(familyId, entityId);
  return g === "f" || g === "m" ? g : null;
}

/** #2014: пол рассказчика для книги — его рассказы раньше автоматики древа; рассказы спорят — null, книга пишет нейтрально. */
const toldGender = (entity: NarratorGender, stories: readonly Story[], id: string | undefined): NarratorGender =>
  narratorGender({ storyteller: null, entity, answers: stories.filter((s) => s.storyteller_id === id).map((s) => s.text_ru), name: null });

/** Для lib/book/background.ts (А2д): те же чтения и запись books, что у buildBook. */
export async function loadSource(familyId: string): Promise<BookSource | null> {
  const repo = bookRepoOrNull(); // А3-5: область book (Kysely при repo_sql, иначе supabase-js)
  if (!repo) {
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
  // три чтения разом; ошибки — в прежнем порядке (семья, рассказчик, главы)
  const [fam, st, stories] = await Promise.allSettled([repo.bookFamily(familyId), repo.firstStoryteller(familyId), repo.readyBookStories(familyId)]);
  if (fam.status === "rejected") throw fam.reason;
  if (!fam.value) return null;
  if (st.status === "rejected") throw st.reason;
  if (stories.status === "rejected") throw stories.reason;
  // #230: тексты глав — из story_texts, если строка есть, иначе старые колонки
  const list = stories.value;
  const texts = await repo.storyTexts(list.map((s) => s.id));
  const f = fam.value as Family;
  const storyteller: Storyteller | null = st.value;
  const told = list.map((s) => withStoryTexts(s, texts));
  return {
    family: { id: f.id, name: f.name, book_langs: f.book_langs, labs: f.labs, source: f.source, culture_packs: f.culture_packs },
    storyteller,
    stories: told,
    texts,
    entityGender: storyteller?.gender ? null : toldGender(await entityGender(repo, f.id, storyteller?.entity_id), told, storyteller?.id),
  };
}

// ---------------- строка books ----------------

interface MemoryBook {
  book: Book;
  pdf: Buffer | null;
}
const g = globalThis as { __bookMemory?: Map<string, MemoryBook> };
const memory = () => (g.__bookMemory ??= new Map());

export async function latestBook(familyId: string): Promise<Book | null> {
  const repo = bookRepoOrNull();
  if (!repo) return memory().get(familyId)?.book ?? null;
  return repo.latestBook(familyId);
}

export async function saveBook(familyId: string, current: Book | null, patch: Partial<Book>): Promise<Book> {
  const repo = bookRepoOrNull();
  if (!repo) {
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
  return repo.saveBook(familyId, current?.id ?? null, patch);
}

/** Локальный режим (без базы): PDF книги живёт в памяти процесса рядом со строкой books. */
export function setMemoryPdf(familyId: string, pdf: Buffer): void {
  const m = memory().get(familyId);
  if (m) m.pdf = pdf;
}

// ---------------- фото ----------------

/**
 * Байты фото. А4-1: с шифрованием файлов (обёртка хранилища) — из хранилища напрямую, ObjectStore расшифровывает
 * (ссылка /api/media — относительная, сервер по ней не сходит). Без него — как раньше, подписанная ссылка и fetch.
 */
async function photoBytes(path: string): Promise<Buffer | null> {
  const store = /^https?:\/\//i.test(path) ? null : objectStoreOrNull();
  if (store && isEncryptedStore(store)) {
    const obj = await store.get(BUCKETS.photos, path);
    if (!obj) return null;
    if (obj.size > 8 * 1024 * 1024) {
      await obj.body.cancel().catch(() => undefined);
      return null;
    }
    return Buffer.from(await new Response(obj.body).arrayBuffer());
  }
  const url = await photoSignedUrl(path, 5 * 60);
  if (!url) return null;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
}

/** Фото рассказчика для обложки: jpg/png до 8 МБ, не дольше 8 с. Нет/не вышло — обложка без фото. */
async function loadPhoto(path: string | null): Promise<Buffer | null> {
  if (!path) return null;
  try {
    const buf = await Promise.race([
      photoBytes(path).catch((e: unknown) => {
        console.error("[book] фото для обложки:", e instanceof Error ? e.message : e);
        return null;
      }),
      new Promise<null>((ok) => setTimeout(() => ok(null), 8000).unref?.()),
    ]);
    if (!buf) return null;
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
  const repo = bookRepoOrNull();
  if (!repo) return [];
  return repo.bookEntities(familyId);
}

/**
 * Д3b (флаг design_v3): «Слова нашей семьи» одной главы — для страницы раздела v3 (подчёркнутое слово → пояснение). Те же
 * правила, что у вставки книги (lib/book/level/words.ts): только слова, которые реально звучат в этих текстах, значения — из
 * словаря семьи и глоссария её культурных пакетов, ИИ ничего не придумывает. Нет базы, нет слов или сбой — пусто (глава без
 * подчёркиваний, как раньше).
 */
export async function chapterFamilyWords(family: Pick<Family, "id" | "culture_packs">, texts: readonly string[]): Promise<FamilyWord[]> {
  if (!texts.some((t) => t.trim())) return [];
  try {
    const entities = await loadEntities(family.id);
    const packs = [...recordedPacks(family.culture_packs)];
    return familyWords({ texts, packs, entities, ...wordSpell(await familySpeller({ familyId: family.id })) }).words;
  } catch (e) {
    console.warn(`[book] ${family.id.slice(0, 8)}: слова семьи главы — ${e instanceof Error ? e.message : e}`);
    return [];
  }
}

/** #1963: правки словаря имён — для «Слов нашей семьи»; правок нет — поля нет (как раньше). */
const wordSpell = (sp: Spell): { spell?: (text: string) => string } => (sp.active ? { spell: (text) => sp.text(text, "ru") } : {});

/** #1963: строка «Наказа» и карточка рецепта на экране — с правками словаря имён, на каждом языке. */
const spellBehestLine = (l: BehestLine, sp: Spell): BehestLine => ({ ...l, text: sp.text(l.text, "ru"), tr: spellAll(l.tr, (t, lang) => sp.text(t, lang)) });
const spellStoredBehest = (b: StoredBehest | null, sp: Spell): StoredBehest | null =>
  b && sp.active ? { ...b, phrases: b.phrases.map((p) => ({ ...p, text: sp.text(p.text, b.origin), tr: spellAll(p.tr, (t, lang) => sp.text(t, lang)) })) } : b;
const spellRecipeCard = (c: RecipeCard, sp: Spell): RecipeCard => {
  const fix = <T extends Pick<RecipeCard, "dish" | "cook" | "ingredients" | "steps">>(r: T, lang: string): T => ({
    ...r,
    dish: sp.text(r.dish, lang),
    cook: sp.text(r.cook, lang),
    ingredients: r.ingredients.map((x) => sp.text(x, lang)),
    steps: r.steps.map((x) => sp.text(x, lang)),
  });
  return { ...fix(c, c.lang ?? "ru"), storyTitle: sp.text(c.storyTitle, c.lang ?? "ru"), tr: spellAll(c.tr, fix) };
};
const spellAll = <T extends object>(tr: T, fix: (v: never, lang: string) => unknown): T =>
  Object.fromEntries(Object.entries(tr).map(([lang, v]) => [lang, v == null ? v : fix(v as never, lang)])) as T;

export interface BookLevelView extends BookLevel {
  /** Путь страницы голосов «Наказа внукам» (одна история — её голос; несколько — голоса главы «Слова внукам»); нет фраз — null */
  behestVoicePath: string | null;
  /** #452: рецепты, которые идут в книгу (семья не сняла их в «Решениях»), с годными переводами на языки книги */
  recipeCards: RecipeCard[];
  /** Д8b (флаг family_recipe_v2): рецепты блока «Рецепт семьи» с карточкой — все (для «Решений» и перевода) */
  voiceRecipes: VoiceRecipe[];
  /** Д8b: рецепты блока, которые идут в книгу (раздел «Рецепты нашей семьи»), с годными переводами */
  voiceRecipeCards: VoiceRecipeCard[];
  /**
   * Х3 (#1498, флаг book_editions, только Полная): «Внуки спрашивают» в онлайн-книге — пары «вопрос родных → ответ рассказчика»,
   * как в PDF (kinPages); voiceUrl — путь страницы голоса ответа (/listen/…). Не Полная, флаг выключен, сбой — пусто.
   */
  kinPairs: ReturnType<typeof kinPages>;
}

/** Д8b: карточка рецепта блока «Рецепт семьи» в книге — номер рецепта и чей голос по QR. */
export interface VoiceRecipeCard extends RecipeCard {
  n: number;
  voiceStoryId: string;
  /** Л3a: язык карточки, если не русский */
  lang?: VoiceRecipe["lang"];
}

const ctxOf = (src: BookSource) => ({ familyId: src.family.id, labs: src.family.labs, source: src.family.source });

/** Ф3 (#2170): фото глав — в книге вида v3; флаг выключен — ни запроса, ни поля во входе. */
const photosOn = (src: BookSource): boolean => flagFor("design_v3", ctxOf(src)) && photosOnFor(src.family);
const chapterPhotos = async (src: BookSource) => (photosOn(src) ? bookPhotos(src.family, effectiveBookLangs(src.family, showLangFlags(ctxOf(src)))) : []);

/** Ф3: переводы описаний фото, которых ещё нет, — перед сборкой экранной книги (коротко: не успели — печатаем слова семьи). */
export async function preparePhotoCaptions(src: BookSource, deadline = Date.now() + 20_000): Promise<void> {
  if (photosOn(src)) await translatePhotoCaptions(src.family, effectiveBookLangs(src.family, showLangFlags(ctxOf(src))), deadline);
}

/**
 * В1b (#1493, флаг book_editions): версия книги семьи — главы из нескольких разделов (Короткая — 5 глав), строки глав нужного
 * состава, допы версии. Флаг выключен / версии нет — null: книга как раньше (байт в байт).
 */
async function bookEdition(src: BookSource): Promise<{ edition: Edition; profile: EditionProfile } | null> {
  const edition = await familyEdition(src.family);
  const profile = profileOf(edition);
  return edition && profile ? { edition, profile } : null;
}

/** В1b: рассказы разделов, вошедших в главу другого раздела, — в главе «головы» (оглавление и счёт глав — по версии). */
function foldStories<S extends BookSource>(src: S, profile: EditionProfile | null | undefined): S {
  return hasMerged(profile) ? { ...src, stories: src.stories.map((s) => foldBlock(profile, s)) } : src;
}

/**
 * Ф2 (#1614, флаг book_editions): другие рассказчики книги, у которых есть главы в книге, — по порядку добавления. Решение
 * Данила по #1537: версия на книгу, все рассказчики пользуются ею. Флаг выключен, рассказчик один или сбой чтения — пусто
 * (книга одного рассказчика, как раньше).
 */
async function otherNarrators(src: BookSource, st: Storyteller): Promise<Storyteller[]> {
  if (!flagFor("book_editions", ctxOf(src))) return [];
  try {
    const view = await getFamilyStore().getFamilyById(src.family.id);
    return bookNarrators(st, view?.storytellers ?? [], src.stories.filter(isBookChapter)).slice(1);
  } catch (e) {
    console.warn(`[book] ${src.family.id.slice(0, 8)}: рассказчики книги — ${e instanceof Error ? e.message : e}`);
    return [];
  }
}

/** Ф2 (#1614): рассказчик для части книги — имя, годы, пол (поле рассказчика, иначе человек древа). */
async function narratorInput(n: Storyteller, familyId: string, sections: SectionInput[], gender?: NarratorGender): Promise<NarratorInput> {
  const repo = bookRepoOrNull();
  const g = n.gender === "f" || n.gender === "m" ? n.gender : (gender ?? (repo ? await entityGender(repo, familyId, n.entity_id).catch(() => null) : null));
  return { id: n.id, name: n.name, name_ko: n.name_ko ?? null, birth_year: n.birth_year ?? null, death_year: n.death_year ?? null, birth_place: n.birth_place ?? null, ...(g ? { gender: g } : {}), sections };
}

/**
 * Главы сборщика рассказчика (#464) и куски, унесённые из его глав в разделы, которые печатаются рассказами (#685 / #735).
 * Ф2 (#1614): то же правило для каждого рассказчика книги.
 */
function narratorSections(src: BookSource, rows: readonly BookChapter[], storytellerId: string, origin: string): { sections: SectionInput[]; moved: ReturnType<typeof orphanStories> } {
  const ready = readyChapters(rows, storytellerId);
  const mine = src.stories.filter((s) => s.storyteller_id === storytellerId && isBookChapter(s));
  // Л5b (#1375): у истории на языке рассказа кусок — из её оригинала (глава на её языке считает предложения по нему)
  const moved = orphanStories(orphanPieces(rows, storytellerId, mine.map((s) => ({ ...s, original: nativeOriginal(s, src.texts ?? []) }))), mine);
  const piecesOf = (c: { block: string; storyOrder: readonly string[] }) => c.storyOrder.filter((id) => mine.some((s) => s.id === id && s.block !== c.block));
  const sections = [...ready.values()].map((c) => {
    const pieces = piecesOf(c);
    return { block: c.block, texts: c.texts, storyOrder: c.storyOrder, voiceUrl: chapterListenUrl(origin, storytellerId, c.block), ...(pieces.length ? { pieces } : {}) };
  });
  return { sections, moved };
}

/** Д8b: рецепты блока «Рецепт семьи» (флаг family_recipe_v2) — сохранённые карточки; `run` — разложить новые (ИИ). */
export async function loadVoiceRecipes(src: BookSource, opts: { run?: boolean } = {}): Promise<VoiceRecipe[]> {
  if (!src.storyteller || !flagFor("family_recipe_v2", ctxOf(src))) return [];
  try {
    // ответы блока — только расшифровка (в readyBookStories их нет): сводка историй семьи, расшифровки дочитает блок
    const view = await getFamilyStore().getFamilyById(src.family.id);
    // Л3a (#1334, флаг book_any_lang): рассказ не по-русски — карточка на языке рассказа (тот же ключ, что у ручки блока)
    // П3 (#1474): после отката флага сохранённая карточка на языке рассказа остаётся в PDF и на странице (keptLang)
    const langs = recipeLangs(src.storyteller.spoken_langs, flagFor("book_any_lang", ctxOf(src)));
    return await voiceRecipes(src.family.id, view?.stories ?? [], src.storyteller.id, { ...opts, ...langs });
  } catch (e) {
    console.warn(`[book] ${src.family.id.slice(0, 8)}: рецепты блока — ${e instanceof Error ? e.message : e}`);
    return [];
  }
}

/** Д8b: карточки блока, которые печатаем (семья не сняла в «Решениях»), с переводами на языки книги. */
async function loadVoiceRecipeCards(src: BookSource, list: readonly VoiceRecipe[]): Promise<VoiceRecipeCard[]> {
  if (!list.length) return [];
  // Л4b (#1353): с book_any_lang — языки книги как у показа (en / uk тоже), иначе как раньше
  const langs = effectiveBookLangs(src.family, showLangFlags(ctxOf(src)));
  const cards = recipeCards(list, await loadDecisions(src.family.id).catch(() => []), langs);
  return cards.map((c) => {
    const r = list.find((x) => x.storyId === c.storyId)!;
    // Л3a (#1337): язык карточки (рассказ не по-русски, book_any_lang) — для PDF книги на любом языке
    return { ...c, n: r.n, voiceStoryId: r.voiceStoryId, ...(r.lang ? { lang: r.lang } : {}) };
  });
}

/** #452: карточки рецептов книги — решения семьи и переводы из family_decisions; сбой чтения — рецепты без переводов. */
/** В2a (#1487): пары «вопрос родных → ответ» рассказчика. Флаг выключен / таблицы нет / сбой — пусто (книга как раньше). */
async function loadKinPages(src: BookSource, storytellerId: string, origin: string) {
  try {
    const { kinOn, kinQuestions } = await import("@/lib/db/kin");
    if (!(await kinOn(src.family))) return [];
    return kinPages(await kinQuestions(src.family.id), src.stories, storytellerId, (id) => listenUrl(origin, id));
  } catch (e) {
    console.warn(`[book] вопросы родных: ${e instanceof Error ? e.message : e}`);
    return [];
  }
}

async function loadRecipeCards(src: BookSource, level: BookLevel): Promise<RecipeCard[]> {
  if (!level.recipes.length) return [];
  const langs = effectiveBookLangs(src.family, showLangFlags(ctxOf(src))); // Л8a (A-02): книга en / uk — без корейских карточек
  return recipeCards(level.recipes, await loadDecisions(src.family.id).catch(() => []), langs);
}

/**
 * Л6a (#1382, флаг book_any_lang): уровень книги по тексту истории на её языке — оригиналы (story_texts) и главы на языках
 * книги (readyChaptersAny). Без флага — пусто: уровень как раньше (только text_ru, русские главы).
 */
function levelLangs(
  src: BookSource,
  rows: readonly BookChapter[],
  storytellerId: string,
  ready: Parameters<typeof bookLevel>[0]["chapters"],
): Pick<Parameters<typeof bookLevel>[0], "anyLang" | "texts" | "chapters"> {
  const ctx = ctxOf(src);
  const langs = effectiveBookLangs(src.family, showLangFlags(ctx));
  // [Л11a] #1466: показ не зависит от флага — уровень по оригиналам и у книги, у которой они уже есть (истории на языке
  // рассказа или пара не прежняя); старые семьи без строк-оригиналов — как раньше
  if (!flagFor("book_any_lang", ctx) && !hasNativeRows(src.texts) && !anyView(bookDisplay(langs, true))) return { chapters: ready };
  return { anyLang: true, texts: src.texts ?? [], chapters: readyChaptersAny(rows, storytellerId, langs) };
}

/** Откуда слушать «Наказ внукам»: одна история — её страница голоса, несколько — страница голосов главы «Слова внукам». */
function behestVoice(level: BookLevel, storytellerId: string): string | null {
  const ids = [...new Set(level.behestLines.map((p) => p.storyId).filter(Boolean))];
  if (!ids.length) return null;
  return ids.length === 1 ? listenPath(ids[0]!) : chapterListenPath(storytellerId, "legacy");
}

/**
 * Волна 3a: уровень книги семьи — противоречия между главами, «Слова нашей семьи», «Наказ внукам», «Рецепт семьи» (#452).
 * Нет рассказчика или сбой чтения — null (страница книги и PDF без вставок).
 */
export async function getBookLevel(familyId: string, opts: { admin?: boolean } = {}): Promise<BookLevelView | null> {
  try {
    const raw = await loadSource(familyId);
    const st = raw?.storyteller;
    if (!raw || !st) return null;
    // В1b (флаг book_editions): уровень книги версии — главы версии, допы версии (в Короткой нет «Слов», «Рецепта», «Решений»)
    const ed = await bookEdition(raw);
    const src = foldStories(raw, ed?.profile);
    const [allRows, entities] = await Promise.all([loadChapterRows(familyId), loadEntities(familyId)]);
    const rows = ed ? editionRows(allRows, ed.profile) : allRows;
    const inputOf = (from: BookSource, chapterRows: readonly BookChapter[]) => ({
      stories: from.stories,
      ...levelLangs(from, chapterRows, st.id, readyChapters(chapterRows, st.id)),
      packs: [...recordedPacks(from.family.culture_packs)],
      entities,
      behestStored: storedBehestOf(rows, st.id),
    });
    const base = bookLevel({
      ...inputOf(src, rows),
      recipes: flag("family_recipe", { familyId: src.family.id, labs: src.family.labs }),
      profile: await loadProfile(familyId, st),
    });
    // #1963: правки словаря имён — и в уровне книги на экране, как в PDF: «Слова нашей семьи» ищем в текстах с новым
    // написанием; рецепт и «Наказ» ниже показываем с ним же (ищем их по тексту рассказа — ключи переводов и ответов прежние)
    const { src: named, spell } = await spelled(raw);
    const full: BookLevel = spell.active
      ? { ...base, words: bookLevel({ ...inputOf(foldStories(named, ed?.profile), rows.map((r) => spellChapterRow(r, spell))), ...wordSpell(spell) }).words }
      : base;
    // В3a: «Неясные места» Короткой — только админам (/admin/chapters), семье — нет
    const level = ed ? editionLevel(full, ed.edition, opts) : full;
    const voice = !ed || extrasOf(ed.edition).recipe ? await loadVoiceRecipes(src) : [];
    const cards = await loadRecipeCards(src, level);
    return {
      ...level,
      ...(spell.active ? { behestLines: level.behestLines.map((l) => spellBehestLine(l, spell)) } : {}),
      behestVoicePath: behestVoice(level, st.id),
      recipeCards: spell.active ? cards.map((c) => spellRecipeCard(c, spell)) : cards,
      voiceRecipes: voice,
      voiceRecipeCards: await loadVoiceRecipeCards(src, voice),
      kinPairs: await loadKinPages(src, st.id, ""), // Х3 (#1498): пути /listen/… — относительные, как behestVoicePath
    };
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
  // #517: главы сборщика изменились после последнего PDF — только если PDF уже есть
  let chapters_updated = false;
  if (src?.storyteller && book?.pdf_url && book.status !== "building") {
    const stored = (book.cover as { assembled?: unknown } | null)?.assembled;
    const signature = splitPhotos(typeof stored === "string" ? stored : null);
    // #1959: правка абзаца семьёй — тоже новая версия главы: подпись — по тексту с правками, как в сборке PDF
    const [chapterRows, edits] = await Promise.all([loadChapterRows(familyId), loadFamilyEdits(familyId)]);
    chapters_updated = chaptersUpdated(applyFamilyEdits(chapterRows, edits), src.storyteller.id, { builtAt: book.built_at, signature: signature.chapters });
    // Ф3 (#2170, флаг book_photos_v1): добавили, сменили или убрали фото главы — PDF тоже пора пересобрать
    if (!chapters_updated && photosOn(src)) chapters_updated = await chapterPhotos(src).then((p) => photosSignature(p) !== signature.photos, () => false);
  }
  // #784: глава из одних перенесённых кусков (#735) — в PDF она есть, значит и в числе глав экрана
  // В1b (флаг book_editions): глава версии из нескольких разделов — одна глава и на экране
  const ed = src ? await bookEdition(src) : null;
  const bookStories = src ? foldStories(src, ed?.profile).stories.filter(isBookChapter) : [];
  const extra = src?.storyteller ? await piecesOnlyChapters(familyId, src.storyteller.id, bookStories, ed?.profile) : [];
  // «Повисшая» сборка (функция упала по таймауту) — показываем как неудачную, кнопка снова доступна
  // Фоновая сборка (А2д) ждёт очередь дольше 2 минут — это нормально: у неё своя отметка прогресса (15 минут без движения)
  // Ф2 (#1614, флаг book_editions): у каждого рассказчика книги свои главы — «Детство» двух рассказчиков — две главы
  const owners = src && flagFor("book_editions", ctxOf(src)) ? [...new Set(bookStories.map((s) => s.storyteller_id ?? null))] : [];
  const byOwner = (count: (list: typeof bookStories) => number) =>
    owners.length > 1 ? owners.reduce((n, id) => n + count(bookStories.filter((s) => (s.storyteller_id ?? null) === id)), 0) : count(bookStories);
  const progress = bookProgress(book);
  const stale = book?.status === "building" && !progress.active && (buildStalled(book) || Date.now() - Date.parse(book.updated_at) > BUILDING_STALE_MS);
  return {
    status: stale ? "failed" : (book?.status ?? "draft"),
    title: book?.title ?? null,
    page_count: book?.page_count ?? null,
    built_at: book?.built_at ?? null,
    error: stale ? "сборка прервалась" : (book?.error ?? null),
    has_pdf: Boolean(book?.pdf_url),
    chapters_ready: bookStories.length,
    sections_ready: byOwner(countBookSections) + extra.length,
    updated_at: book?.updated_at ?? null,
    outdated: !stale && book?.status === "draft" && Boolean(book?.pdf_url),
    // #623: главы-разделы с новыми рассказами и число самих рассказов
    added_since_build: book?.pdf_url ? byOwner((list) => countAddedSections(list, book.built_at)) + (extra.length ? countAddedSince(extra, book.built_at) : 0) : 0,
    added_stories_since_build: book?.pdf_url ? countAddedSince(bookStories, book.built_at) : 0,
    chapters_updated,
    progress,
  };
}

/** #784: показанные главы разделов без своих рассказов (строка RU главы — её created_at). Сбой чтения — нет таких. */
async function piecesOnlyChapters(familyId: string, storytellerId: string, stories: readonly Pick<Story, "block">[], profile?: EditionProfile | null): Promise<{ block: string; created_at: string }[]> {
  try {
    const rows = editionRows(await loadChapterRows(familyId), profile);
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

type Spell = Awaited<ReturnType<typeof familySpeller>>;

/**
 * Л2c (#1336, флаг book_any_lang): вход PDF книги на любом языке — языки показа (основной первым) и готовые главы на них
 * (readyChaptersAny, с ручными правками семьи). Флаг выключен или пара прежняя (ru,ko / ru,kk / ru) — пусто: PDF как раньше.
 */
async function anyBookInput(
  src: BookSource,
  storytellerId: string,
  origin: string,
  spell: Spell,
  behest?: AnyBookInput["behest"],
  profile?: EditionProfile | null,
  narrators?: readonly NarratorInput[] | null,
): Promise<{ any: AnyBookInput } | Record<string, never>> {
  const ctx = { familyId: src.family.id, labs: src.family.labs, source: src.family.source };
  // [Л11a] #1466: без проверки book_any_lang — PDF книги на любом языке и после отката флага; прежние пары — {} (anyView)
  const display = bookDisplay(effectiveBookLangs(src.family, showLangFlags(ctx)), true);
  if (!anyView(display)) return {};
  // В1b (флаг book_editions): строки глав нужного состава версии; без версии — все, как было
  const raw = editionRows(await loadChapterRows(src.family.id), profile);
  // чат U: правки имён семьи — в тексты глав, как у прежней книги
  const rows = spell.active ? raw.map((r) => spellChapterRow(r, spell)) : raw;
  const repo = bookRepoOrNull();
  // главы рассказчика на языках книги — с ручными правками семьи (у каждого рассказчика свои)
  const readyOf = async (id: string) => {
    const blocks = [...new Set(rows.filter((r) => r.storyteller_id === id).map((r) => r.block))];
    const manual = new Map<string, Partial<Record<string, unknown>>>();
    if (repo)
      await Promise.all(
        blocks.map(async (block) => {
          const m = await repo.chapterManual({ familyId: src.family.id, storytellerId: id, block }).catch(() => ({}));
          manual.set(block, m);
        }),
      );
    const ready = readyChaptersAny(rows, id, display.langs, (row, mains) => withManual(manual.get(row.block) ?? {}, row, mains));
    return [...ready.values()].map((c) => ({ block: c.block, texts: c.texts, storyOrder: c.storyOrder, voiceUrl: chapterListenUrl(origin, id, c.block) }));
  };
  const sections = await readyOf(storytellerId);
  // Ф2 (#1614, флаг book_editions): другие рассказчики книги — свои главы на языках книги
  const parts = narrators && narrators.length > 1 ? await Promise.all(narrators.map(async (n, i) => ({ ...n, sections: i === 0 ? sections : await readyOf(n.id) }))) : null;
  // Л4b (#1348): написания имён на языке книги — для названия и имени рассказчика на обложке; сбой — как вписала семья
  const names = repo ? await repo.sourceEntities(src.family.id).catch(() => []) : [];
  return {
    any: {
      langs: display.langs,
      sections,
      ...(parts ? { narrators: parts.map((n) => ({ id: n.id, name: n.name, name_ko: n.name_ko, birth_year: n.birth_year, death_year: n.death_year, birth_place: n.birth_place, sections: n.sections })) } : {}),
      // Л3a (#1337): «Наказ внукам» на языке рассказа с переводами на языки книги
      ...(behest ? { behest } : {}),
      ...(names.length ? { names: names.filter((e) => !e.same_as).map((e) => ({ name_ru: e.name_ru, name_ko: e.name_ko, name_kk: e.name_kk ?? null })) } : {}),
    },
  };
}

/** Правки имён семьи (чат U, флаг name_spelling) — в тексты PDF; без флага — как есть. */
export async function spelled(raw: BookSource): Promise<{ src: BookSource; spell: Spell }> {
  const spell = await familySpeller({ familyId: raw.family.id, labs: raw.family.labs });
  const src: BookSource = spell.active
    ? { ...raw, stories: raw.stories.map((s) => spellStory(s, spell)), ...(raw.texts ? { texts: raw.texts.map((r) => spellStoryText(r, spell)) } : {}) }
    : raw;
  return { src, spell };
}

/** Название и дед / бабушка книги из books.cover (задаются в базе — демо) и названия семьи. */
export function bookHead(src: BookSource, book: Book | null): { title: string; elder: Elder | undefined } {
  const cover = (book?.cover ?? {}) as { title?: unknown; elder?: unknown };
  const title = typeof cover.title === "string" && cover.title.trim() ? cover.title.trim() : bookTitle(src.family.name);
  const elder: Elder | undefined = cover.elder === "grandmother" || cover.elder === "grandfather" ? cover.elder : undefined;
  return { title, elder };
}

/**
 * Вход вёрстки: готовые главы, древо, вставки, фото — всё, что печатает renderBook. Чтения из базы и хранилища, без вёрстки
 * (она — самая тяжёлая часть). Сюда же ходит фоновое задание book.pdf (lib/book/background.ts): хэш этого входа — «состав книги».
 * assembled — подпись глав сборщика для books.cover.assembled (#517).
 */
export async function composeInput(
  given: BookSource,
  spell: Spell,
  familyId: string,
  o: {
    origin: string;
    title: string;
    elder: Elder | undefined;
    /** Р4б (флаг family_names, lib/book/family-pdf.ts): древо вместо древа этой книги. Сбой — исключение: книга без древа тут не нужна */
    tree?: (ctx: { langs: string[]; viewer: string | null }) => Promise<BookTree>;
  },
): Promise<{ input: BookInput; assembled: string | null }> {
  const { title, elder } = o;
    // В1b (флаг book_editions): книга версии — главы из нескольких разделов (рассказы вошедших разделов — в главе «головы»),
    // строки глав нужного состава, допы версии. Нет версии — всё как было (вход и хэш состава книги прежние)
    const ed = given.storyteller ? await bookEdition(given) : null;
    const extras = extrasOf(ed?.edition);
    const src = foldStories(given, ed?.profile);
    const origin = env.prodUrl() ?? o.origin;
    const st = src.storyteller;
    // #231: казахский — только с флагом lang_kk (семье выключили — книга как сейчас, ru + ko); Л8a (A-02): en / uk — с book_any_lang
    const langs = effectiveBookLangs(src.family, showLangFlags(ctxOf(src)));
    // #340 (флаг lang_change): докупленный язык («Добавить язык», третий в book_langs) — отдельной частью книги;
    // флаг выключен — печатаем только базовую пару, как раньше
    const extraLangs = flagFor("lang_change", { familyId: src.family.id, labs: src.family.labs, source: src.family.source }) ? langs.slice(2) : [];
    // #235: страница древа; сбой древа книгу не роняет
    let tree: BookTree | null = null;
    if (o.tree) tree = await o.tree({ langs, viewer: st?.id ?? null });
    else if (extras.tree) try {
      // #415: вариант 4 «ядро + ветви + лесенка» — печатные карточки без фото
      const { model, source } = await loadTree(familyId, { write: true, viewer: st?.id ?? null });
      tree = treeForBook(model, langs, { source });
    } catch (e) {
      console.warn(`[book] ${familyId}: древо не собралось — ${e instanceof Error ? e.message : e}`);
    }
    // #464: готовые главы сборщика — раздел одним связным текстом, один QR на голоса главы. Глава не готова или сбой
    // чтения — раздел печатается рассказами.
    let sections: SectionInput[] = [];
    // волна 3a: вставки уровня книги («Слова нашей семьи», «Наказ внукам») и подпись состава глав (#517)
    let inserts: BookInserts | null = null;
    let assembled: string | null = null;
    // #685: кусок, унесённый из главы в раздел, который печатается рассказами, — записью этого раздела
    let moved: ReturnType<typeof orphanStories> | null = null;
    // чат D (#850): хотя бы одна глава книги — литературная запись → строка под названием книги
    let literary: string | null = null;
    // Л3a (#1337): «Наказ» для книги на любом языке — фразы на языке рассказа и переводы (behestView)
    let anyBehest: AnyBookInput["behest"] = null;
    // Ф2 (#1614, флаг book_editions): другие рассказчики книги с главами; пусто — книга одного рассказчика (как раньше)
    const others = st ? await otherNarrators(src, st) : [];
    let narrators: NarratorInput[] | null = null;
    const otherMoved: (OrphanStory & { storyteller_id: string })[] = [];
    const otherSource = new Map<string, string>();
    if (st) {
      const [allRows, edits] = await Promise.all([loadChapterRows(familyId), loadFamilyEdits(familyId)]);
      const baseRows = editionRows(allRows, ed?.profile);
      // подпись сборки (#517) — по главам как в базе: правка имён главы не «обновляет», правка абзаца семьёй — обновляет (#1959)
      const rawRows = applyFamilyEdits(baseRows, edits);
      // «слова», «наказ», рецепт — по тексту сборщика, как на экране (getBookLevel)
      const rows = spell.active ? baseRows.map((r) => spellChapterRow(r, spell)) : baseRows;
      // #1959: печатаем то, что на экране, — главы с ручными правками семьи
      const shownRows = applyFamilyEdits(rows, edits);
      const ready = readyChapters(rows, st.id);
      // #1963: перевод «Наказа» ищется по фразе — сохранённые фразы с теми же правками имён, иначе перевод терялся бы
      const behestStored = spellStoredBehest(storedBehestOf(rows, st.id), spell);
      if (rows.some((r) => r.storyteller_id === st.id && r.lang === "ru" && ready.has(r.block) && isPolished(r))) {
        literary = literaryLine(st.name, st.gender || src.entityGender || null);
      }
      // #735: рассказы других разделов, чьи куски вошли в главу, — по ним книга печатает и главу из одних кусков (своих
      // рассказов у раздела нет)
      ({ sections, moved } = narratorSections(src, shownRows, st.id, origin));
      assembled = chaptersSignature(rawRows, st.id);
      // Ф2 (#1614, флаг book_editions): у других рассказчиков книги — свои главы по той же версии (строки rows — уже её
      // состава) и свои куски; подпись сборки — по главам всех рассказчиков
      if (others.length) {
        const parts = others.map((n) => ({ n, ...narratorSections(src, shownRows, n.id, origin) }));
        narrators = [
          await narratorInput(st, familyId, sections, st.gender || src.entityGender || null),
          ...(await Promise.all(parts.map((p) => narratorInput(p.n, familyId, p.sections)))),
        ];
        for (const p of parts) {
          otherMoved.push(...p.moved.stories.map((x) => ({ ...x, storyteller_id: p.n.id })));
          for (const [k, v] of p.moved.sourceOf) otherSource.set(k, v);
        }
        assembled = [assembled, ...others.map((n) => chaptersSignature(rawRows, n.id))].join("|");
      }
      try {
        const full = bookLevel({
          stories: src.stories,
          ...levelLangs(src, rows, st.id, ready),
          packs: [...recordedPacks(src.family.culture_packs)],
          entities: await loadEntities(familyId),
          behestStored,
          recipes: flag("family_recipe", { familyId: src.family.id, labs: src.family.labs }),
          ...wordSpell(spell),
        });
        // В1b: в Короткой нет «Слов нашей семьи» и «Рецепта» (content/editions.ts extras)
        const level = ed ? editionLevel(full, ed.edition) : full;
        // #452: «Рецепт семьи» — рядом с главой о блюде; семья сняла рецепт в «Решениях» или рецепта нет — карточки нет
        const recipes = await loadRecipeCards(src, level);
        // Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — после «Наказа внукам», страница на рецепт, QR — голос рецепта
        const own = extras.recipe ? await loadVoiceRecipeCards(src, await loadVoiceRecipes(src)) : [];
        // В2a (флаг book_editions, Полная): «Внуки спрашивают» — ответы рассказчика на вопросы родных, QR на голос ответа
        const kin = await loadKinPages(src, st.id, origin);
        const voice = behestVoice(level, st.id);
        const lines = level.behestLines;
        if (voice) {
          const view = behestView(level.behest, behestStored, level.behestLang);
          if (view.phrases.length) anyBehest = { lang: view.lang, phrases: view.phrases.map((p) => ({ text: p.text, tr: { ...p.tr } })), voiceUrl: `${origin.replace(/\/+$/, "")}${voice}` };
        }
        // #548: переводы фраз на языки книги — только если хотя бы одна фраза переведена (иначе модель как раньше)
        const translated = lines.some((l) => Object.keys(l.tr).length > 0);
        inserts = {
          words: level.words.words,
          behest: voice && lines.length ? { phrases: lines.map((p) => p.text), voiceUrl: `${origin.replace(/\/+$/, "")}${voice}`, ...(translated ? { translations: lines.map((l) => ({ ...l.tr })) } : {}) } : null,
          ...(recipes.length ? { recipes } : {}),
          ...(own.length ? { familyRecipes: own.map((r) => ({ ...r, voiceUrl: listenUrl(origin, r.voiceStoryId) })) } : {}),
          ...(kin.length ? { kinAsks: kin } : {}),
        };
      } catch (e) {
        console.warn(`[book] ${familyId}: вставки не собрались — ${e instanceof Error ? e.message : e}`);
      }
    }
    // В2b (#1485, флаг book_editions): «Голоса семьи» — готовые голоса родных; флаг выключен или голосов нет — как раньше
    const familyVoices = await familyVoicesInsert(src.family, langs[0] ?? "ru", origin);
    if (familyVoices) inserts = { ...(inserts ?? { words: [], behest: null }), familyVoices };
    // А3 (#1552, флаг audiobook_v1): QR «Аудиокнига» на обложке — только когда аудиокнига куплена; нет — поля нет (как раньше)
    const audiobook = await coverAudiobook(src.family, langs[0] ?? "ru", origin);
    // Ф3 (#2170, флаг book_photos_v1): фото в начале глав; фото нет — поля нет (вход и хэш прежние)
    const photos = await chapterPhotos(src);
  const input: BookInput = {
      title,
      storyteller: {
        name: st?.name ?? src.family.name,
        name_ko: st?.name_ko ?? null,
        birth_year: st?.birth_year ?? null,
        death_year: st?.death_year ?? null,
        birth_place: st?.birth_place ?? null,
      },
      // #454: фото человека древа рассказчика, иначе фото со /start
      photo: await loadPhoto(await storytellerPhotoPath(src.family, st)),
      stories: moved?.stories.length || otherMoved.length ? [...src.stories, ...(moved?.stories ?? []), ...otherMoved] : src.stories,
      voiceUrl: (id) => listenUrl(origin, moved?.sourceOf.get(id) ?? otherSource.get(id) ?? id),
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
      // Ф2 (флаг accounts_v1): выноска истории по правилу вёрстки (lib/book/layout.ts)
      ...(flagFor("accounts_v1", { familyId: src.family.id, labs: src.family.labs, source: src.family.source }) ? { pullQuotes: true } : {}),
      // Д4b (флаг design_v3): PDF в стиле v3; выключен — поля нет, книга и хэш состава как раньше
      ...(flagFor("design_v3", { familyId: src.family.id, labs: src.family.labs, source: src.family.source }) ? { design: "v3" as const } : {}),
      // Л2c (флаг book_any_lang): книга на любых 1–2 языках, которую прежняя модель не умеет, — своим документом
      ...(st ? await anyBookInput(src, st.id, origin, spell, anyBehest, ed?.profile, narrators) : {}),
      // В1b: названия глав версии из нескольких разделов; без таких глав поля нет (хэш состава книги прежний)
      ...(hasMerged(ed?.profile) ? { chapterTitles: mergedTitles(ed!.profile) } : {}),
      ...(audiobook ? { audiobook } : {}),
      // Ф2 (#1614, флаг book_editions): книга нескольких рассказчиков — частями; один — поля нет (вход и хэш прежние)
      ...(narrators ? { narrators } : {}),
      ...(photos.length ? { photos } : {}),
    };
  return { input, assembled: withPhotos(assembled, photosSignature(photos)) };
}

/**
 * Собрать книгу. origin — для абсолютных QR-ссылок (если задан PROD_URL — берём его: PDF живёт дольше превью).
 * Ошибка сборки пишется в books.error и возвращается как status: "failed" (не исключение).
 */
export async function buildBook(familyId: string, opts: { origin: string }): Promise<BuildResult> {
  const raw = await loadSource(familyId);
  if (!raw) throw new Error("Семья не найдена");
  const { src, spell } = await spelled(raw);

  let book = await latestBook(familyId);
  if (isBuilding(book)) throw new BookBusyError();

  const { title, elder } = bookHead(src, book);
  book = await saveBook(familyId, book, { status: "building", error: null, title });

  const started = Date.now();
  try {
    await preparePhotoCaptions(src);
    const { input, assembled } = await composeInput(src, spell, familyId, { origin: opts.origin, title, elder });
    const rendered = await renderBook(input);
    if (rendered.missingKorean.length) console.warn(`[book] ${familyId}: нет в шрифте слогов ${rendered.missingKorean.join("")}`);

    const store = objectStoreOrNull();
    let pdfUrl: string;
    if (store) {
      pdfUrl = `${familyId}/kniga-${Date.now()}.pdf`;
      await store.put(BUCKETS.books, pdfUrl, rendered.pdf, { contentType: "application/pdf", upsert: true }).catch((e: unknown) => {
        throw new Error(`загрузка PDF: ${e instanceof Error ? e.message : String(e)}`);
      });
      const old = book.pdf_url;
      if (old && old !== pdfUrl) void store.delete(BUCKETS.books, [old]).then(() => undefined, () => undefined);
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
    // #623: глава = раздел (одна цифра с экраном книги и страницей семьи), рассказы — отдельно
    const chapters = rendered.sections;
    console.info(`[book] ${familyId}: ${chapters} глав (рассказов ${rendered.stories}), ${rendered.pageCount} стр., ${Math.round(rendered.pdf.length / 1024)} КБ, ${ms} мс`);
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
  const store = objectStoreOrNull();
  if (!store) {
    const pdf = memory().get(familyId)?.pdf;
    return pdf ? { pdf } : null;
  }
  try {
    return { url: await store.signGet(BUCKETS.books, book.pdf_url, 60 * 60, opts.download ? { downloadName: "kniga-semyi.pdf" } : undefined) };
  } catch (e) {
    console.error("[book] ссылка на PDF:", e instanceof Error ? e.message : e);
    return null;
  }
}

const demoCache = new Map<string, Promise<Buffer>>();

/** Демо-книга (lib/book/pdf/demo.ts) — QR ведут на /start. Кэш на процесс по origin. */
export function demoBookPdf(origin: string): Promise<Buffer> {
  const base = (env.prodUrl() ?? origin).replace(/\/+$/, "");
  let p = demoCache.get(base);
  if (!p) {
    // Д4d: образец книги на сайте — в том же виде, что и книги семей (design_v3). Кэш на процесс, флаг в деплое не меняется.
    p = renderBook({ ...DEMO_BOOK, builtAt: new Date(), voiceUrl: () => `${base}/start`, ...(flag("design_v3") ? { design: "v3" as const } : {}) }).then((r) => r.pdf);
    p.catch(() => demoCache.delete(base));
    demoCache.set(base, p);
  }
  return p;
}

/**
 * В2b (#1485, флаг book_editions): глава «Голоса семьи» для книги — готовые голоса родных (до лимита, по времени записи),
 * подписи на основном языке книги, QR — страница голоса. Флаг выключен, голосов нет или сбой чтения — null (книга как раньше).
 */
/**
 * А3 (#1552, флаг audiobook_v1): QR аудиокниги на обложке — подписанная ссылка для родных (/listen/audiobook/<семья>?s=) и
 * подпись на основном языке книги. Флаг выключен, аудиокнига не куплена или сбой чтения — null (обложка как раньше).
 */
async function coverAudiobook(family: import("@/lib/voices/flag").FamilyCtx, lang: string, origin: string): Promise<{ url: string; label: string } | null> {
  if (!flagFor("audiobook_v1", { familyId: family.id, labs: family.labs, source: family.source })) return null;
  try {
    const { status } = await import("@/lib/audiobook");
    const rows = await status(family.id);
    // Х1 (#1526): после возврата QR аудиокниги на обложке нет
    if (!rows.some((r) => r.status !== "awaiting_payment" && !(r.status === "failed" && r.error === "refunded"))) return null;
    const { shareRev } = await import("@/lib/audiobook");
    return { url: audiobookListenUrl(origin, family.id, undefined, await shareRev(family.id)), label: makeT(lang as Locale)("abu.qr.pdf") };
  } catch (e) {
    console.warn(`[book] ${family.id.slice(0, 8)}: аудиокнига для обложки не прочиталась — ${e instanceof Error ? e.message.slice(0, 80) : e}`);
    return null;
  }
}

async function familyVoicesInsert(family: import("@/lib/voices/flag").FamilyCtx, lang: string, origin: string): Promise<FamilyVoicesInsert | null> {
  const max = await voiceLimit(family);
  if (!max) return null;
  try {
    const { listVoices, voiceListenUrl } = await import("@/lib/voices/server");
    const { familyVoicesChapter } = await import("@/lib/voices/core");
    const t = makeT(lang as Locale);
    const voices = familyVoicesChapter(await listVoices(family.id), {
      relationLabel: (r) => t(`fv.rel.${r}`),
      voiceUrl: (id) => voiceListenUrl(origin, family.id, id),
      max,
    });
    if (!voices.length) return null;
    return { title: t("fv.chapter.title"), lead: t("fv.chapter.lead"), qrLabel: t("fv.qr"), voices: voices.map((v) => ({ id: v.id, text: v.text, signature: v.signature, lang: v.lang, voiceUrl: v.voiceUrl })) };
  } catch (e) {
    console.warn(`[book] ${family.id.slice(0, 8)}: голоса семьи не собрались — ${e instanceof Error ? e.message.slice(0, 80) : e}`);
    return null;
  }
}
