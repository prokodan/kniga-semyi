// Волна 3a (docs/v2/BOOK_ASSEMBLER.md §3.7–3.8, флаг book_assembler): уровень книги одним местом — что книга знает о
// себе целиком, поверх глав: противоречия между главами (семье «Проверьте: …»), вставки «Слова нашей семьи» и «Наказ
// внукам», и подпись состава глав (чтобы PDF знал, что главы с тех пор собраны заново, #517).
// Чистые функции без сервера: их вызывают сборка PDF (lib/book/build.ts), страница книги, /admin/chapters и тесты.
import { sha256, stableStringify } from "@/lib/ai/util";
import type { BookChapter as ChapterRow, BookLang, FamilyEntity, LifeBlock, Story } from "@/lib/types";
import { isChapterLang } from "../assemble/lang-rules";
import { readyChapters, type ChapterText, type ReadyChapter } from "../chapters";
import { storyOriginal, type StoryTextRow } from "../texts";
import { orderByLife } from "../order";
import { behestLines, behestView, legacyBehest, type BehestLine, type BehestPhrase, type StoredBehest } from "./behest";
import { factConflicts, type FactConflict } from "./conflicts";
import { profileConflicts, type Profile, type ProfileConflict } from "./profile";
import { familyRecipes, type FamilyRecipe } from "./recipe";
import { unclearPlaces, type UnclearPlace } from "./unclear";
import { byAlphabet } from "./alphabet";
import { familyWords, type FamilyWords } from "./words";
import { sameAny } from "@/lib/i18n/case";

export type LevelStory = Pick<Story, "id" | "block" | "title" | "quote" | "text_ru" | "facts" | "status" | "parent_story_id" | "created_at"> &
  // волна 5 (чат E): вопрос банка — для «Рецепта семьи», расшифровка и ответы на уточнения — для «неразборчивого места»
  Partial<Pick<Story, "question_id" | "transcript" | "followups">>;

export interface BookLevel {
  /** Один человек или событие — разные годы или места в разных главах */
  conflicts: FactConflict[];
  /** «Слова нашей семьи»: слова со значением и слова без значения (для админки) */
  words: FamilyWords;
  /** «Наказ внукам»: дословные фразы из раздела «Слова внукам» */
  behest: BehestPhrase[];
  /**
   * #548 (флаг book_assembler): «Наказ» для книги — строки основной части с переводами на языки книги (сохранённый
   * перевод главы «Слова внукам»). Перевода нет — те же фразы без переводов (как раньше).
   */
  behestLines: BehestLine[];
  /**
   * Волна 5 (чат E, #452): «Рецепт семьи» — до двух рецептов из историй с блюдом, словами рассказчика. Рецепта в
   * историях нет — пусто (блока нет).
   */
  recipes: FamilyRecipe[];
  /** #548: расхождения рассказов с анкетой (год и место рождения, имена родителей) — семье в «Решения» */
  profile: ProfileConflict[];
  /** #428: истории, где расшифровка не расслышала место, — семье в «Решения», команде в /admin/chapters */
  unclear: UnclearPlace[];
  /**
   * Л6a (#1382, флаг book_any_lang): язык фраз «Наказа» (язык рассказа историй «Слова внукам»), если не русский — для
   * behestView. Нет поля — фразы русские, как было.
   */
  behestLang?: BookLang;
}

export const EMPTY_LEVEL: BookLevel = { conflicts: [], words: { words: [], missing: [] }, behest: [], behestLines: [], recipes: [], profile: [], unclear: [] };

const inBook = (s: LevelStory) => s.status === "ready" && !s.parent_story_id && Boolean(s.text_ru?.trim());
const piecesText = (c: ReadyChapter) => c.texts.ru.pieces.map((p) => (p.kind === "ladder" ? p.lines.join("\n") : p.text)).join("\n\n");

/** Глава для уровня книги: порядок историй и тексты по языкам (readyChapters или readyChaptersAny). */
export type LevelChapter = Pick<ReadyChapter, "storyOrder"> & { texts: Partial<Record<BookLang, ChapterText>> };

export interface BookLevelInput {
  /** Истории семьи (берём готовые, как книга) */
  stories: readonly LevelStory[];
  /** Главы, которые показываются главами (readyChapters; с anyLang — readyChaptersAny) */
  chapters: ReadonlyMap<LifeBlock, ReadyChapter | LevelChapter>;
  packs: readonly string[];
  entities: readonly Pick<FamilyEntity, "kind" | "name_ru" | "description">[];
  /** #548: сохранённый перевод «Наказа» (storedBehestOf) */
  behestStored?: StoredBehest | null;
  /** #452: подфлаг family_recipe у семьи — искать ли «Рецепт семьи» */
  recipes?: boolean;
  /** #548: анкета рассказчика (год и место рождения, имена родителей, вписанные семьёй) — для сверки */
  profile?: Profile | null;
  /**
   * Л6a (#1382, флаг book_any_lang): уровень книги по тексту истории на её языке. Истории читаются через storyOriginal
   * (lib/book/texts.ts, строки story_texts — `texts`): у истории на языке рассказа — оригинал, у старой — русский текст.
   * Нет флага — как было (только text_ru), байт в байт.
   */
  anyLang?: boolean;
  /** story_texts историй семьи (для anyLang) */
  texts?: readonly StoryTextRow[];
  /** #1963: правки словаря имён семьи — и для «Слов нашей семьи» (familyWords); нет — без правок */
  spell?: (text: string) => string;
}

export function bookLevel(o: BookLevelInput): BookLevel {
  if (o.anyLang) return bookLevelAny(o);
  const stories = orderByLife(o.stories.filter(inBook));
  if (!stories.length) return EMPTY_LEVEL;
  // тексты книги: главы-разделы и истории (история, вошедшая в главу, даёт те же слова семьи — проверка «слова семьи как в историях»)
  const texts = [...[...o.chapters.values()].map((c) => piecesText(c as ReadyChapter)), ...stories.map((s) => s.text_ru ?? "")];
  // «Слова внукам»: порядок главы, если она собрана; остальные истории раздела — по времени записи
  const legacy = stories.filter((s) => s.block === "legacy");
  const order = o.chapters.get("legacy")?.storyOrder ?? [];
  const ordered = [...order.map((id) => legacy.find((s) => s.id === id)).filter((s): s is LevelStory => Boolean(s)), ...legacy.filter((s) => !order.includes(s.id))];
  const behest = legacyBehest(ordered.map((s) => ({ id: s.id, text: s.text_ru ?? "", quote: s.quote })));
  const withFacts = stories.map((s) => ({ id: s.id, block: s.block, title: s.title, facts: Array.isArray(s.facts) ? s.facts : [] }));
  return {
    conflicts: factConflicts(withFacts),
    words: familyWords({ texts, packs: o.packs, entities: o.entities, ...(o.spell ? { spell: o.spell } : {}) }),
    behest,
    behestLines: behestLines(behestView(behest, o.behestStored ?? null)),
    recipes: o.recipes ? familyRecipes(stories.map((s) => ({ id: s.id, block: s.block, questionId: s.question_id ?? null, title: s.title, text: s.text_ru ?? "" }))) : [],
    profile: o.profile ? profileConflicts(o.profile, withFacts) : [],
    unclear: unclearPlaces(stories.map((s) => ({ id: s.id, block: s.block, title: s.title, transcript: s.transcript ?? null, followups: s.followups ?? [], text: s.text_ru }))),
  };
}

// ── Л6a (#1382, флаг book_any_lang): уровень книги на языке рассказа ────────────────────────────────────────────────

const textOfChapter = (t: ChapterText | undefined) => (t ? t.pieces.map((p) => (p.kind === "ladder" ? p.lines.join("\n") : p.text)).join("\n\n") : "");

/** История уровня книги на её языке: оригинал (история на языке рассказа) или русский текст (старая история). */
interface NativeStory {
  s: LevelStory;
  lang: BookLang;
  title: string | null;
  quote: string | null;
  text: string;
}

function nativeOf(s: LevelStory, rows: readonly StoryTextRow[]): NativeStory | null {
  const o = storyOriginal({ ...s, text_ko: null, title_ko: null, quote_ko: null }, rows);
  if (!o?.text?.trim()) return null;
  return { s, lang: o.lang, title: o.title ?? s.title, quote: o.quote ?? (o.lang === "ru" ? s.quote : null), text: o.text };
}

/** Языки историй по порядку первого появления в книге. */
function langsOf(list: readonly NativeStory[]): BookLang[] {
  return [...new Set(list.map((n) => n.lang))];
}

/**
 * Уровень книги по тексту каждой истории на её языке. Правила, заточенные под русский текст, — по языку истории:
 *  • «Слова нашей семьи» — по текстам каждого языка отдельно (главы — их текст на этом языке); слова самого языка в его
 *    тексте не поясняются (familyWords `lang`), словарь семьи и корё мар — как в русском;
 *  • «Наказ внукам» — обращение по правилам языка историй «Слова внукам» (legacyBehest `lang`, Л2b-2);
 *  • «Рецепт семьи» — списки продуктов, блюд и слов готовки языка истории (recipe-native.ts);
 *  • «неразборчивое место» — пометка расшифровки одна на все языки; текст — оригинал истории;
 *  • противоречия и анкета — по facts (от языка не зависят), заголовок — оригинала.
 */
function bookLevelAny(o: BookLevelInput): BookLevel {
  const rows = o.texts ?? [];
  const byId = new Map<string, NativeStory>();
  for (const s of o.stories) {
    if (s.status !== "ready" || s.parent_story_id) continue;
    const n = nativeOf(s, rows);
    if (n) byId.set(s.id, n);
  }
  const ordered = orderByLife([...byId.values()].map((n) => n.s));
  const stories = ordered.map((s) => byId.get(s.id)!);
  if (!stories.length) return EMPTY_LEVEL;
  const chapters = [...o.chapters.values()];

  // «Слова нашей семьи»: каждый язык — своими правилами, слово — один раз (первое появление в книге)
  const words: FamilyWords = { words: [], missing: [] };
  for (const lang of langsOf(stories)) {
    const texts = [...chapters.map((c) => textOfChapter(c.texts[lang])), ...stories.filter((n) => n.lang === lang).map((n) => n.text)];
    const one = familyWords({ texts, packs: o.packs, entities: o.entities, ...(lang !== "ru" ? { lang } : {}), ...(o.spell ? { spell: o.spell } : {}) });
    for (const w of one.words) if (!words.words.some((x) => sameAny(x.word, w.word))) words.words.push(w);
    for (const m of one.missing) if (!words.missing.includes(m)) words.missing.push(m);
  }
  // A-15 (#1407): алфавит языка книги — первого языка историй (книга одного языка — её язык; русская — как раньше)
  words.missing.sort(byAlphabet(langsOf(stories)[0]));

  // «Наказ внукам»: истории раздела по порядку главы; язык — самый частый среди них (при равенстве — первый)
  const legacy = stories.filter((n) => n.s.block === "legacy");
  const order = o.chapters.get("legacy")?.storyOrder ?? [];
  const inOrder = [...order.map((id) => legacy.find((n) => n.s.id === id)).filter((n): n is NativeStory => Boolean(n)), ...legacy.filter((n) => !order.includes(n.s.id))];
  const count = (l: BookLang) => inOrder.filter((n) => n.lang === l).length;
  const behestLang = langsOf(inOrder).sort((a, b) => count(b) - count(a))[0] ?? "ru";
  const behest = legacyBehest(
    inOrder.filter((n) => n.lang === behestLang).map((n) => ({ id: n.s.id, text: n.text, quote: n.quote })),
    undefined,
    isChapterLang(behestLang) ? behestLang : "ru",
  );

  const withFacts = stories.map((n) => ({ id: n.s.id, block: n.s.block, title: n.title, facts: Array.isArray(n.s.facts) ? n.s.facts : [] }));
  return {
    conflicts: factConflicts(withFacts),
    words,
    behest,
    behestLines: behestLines(behestView(behest, o.behestStored ?? null, behestLang)),
    recipes: o.recipes
      ? familyRecipes(stories.map((n) => ({ id: n.s.id, block: n.s.block, questionId: n.s.question_id ?? null, title: n.title, text: n.text, ...(n.lang !== "ru" ? { lang: n.lang } : {}) })))
      : [],
    profile: o.profile ? profileConflicts(o.profile, withFacts) : [],
    unclear: unclearPlaces(stories.map((n) => ({ id: n.s.id, block: n.s.block, title: n.title, transcript: n.s.transcript ?? null, followups: n.s.followups ?? [], text: n.text }))),
    ...(behestLang !== "ru" ? { behestLang } : {}),
  };
}

/**
 * Подпись состава глав книги (#517): какие главы показываются главами, на каких языках, из какой сборки и с какой
 * связкой. Сборка PDF кладёт её в books.cover.assembled; подпись изменилась — «Главы обновились — пересоберите книгу».
 * Нет глав — пустая строка.
 */
export function chaptersSignature(rows: readonly ChapterRow[], storytellerId: string | null | undefined): string {
  // ровно то, что напечатает PDF: главы, которые показываются главами, их тексты на языках книги и связки
  const shown = [...readyChapters(rows, storytellerId).values()].sort((a, b) => a.block.localeCompare(b.block));
  return shown.length ? sha256(stableStringify(shown.map((c) => [c.block, c.storyOrder, c.texts]))).slice(0, 16) : "";
}

/**
 * Главы обновились после последнего PDF (#517). Подпись в книге есть — сравниваем с ней; книга собрана до этой волны
 * (подписи нет) — по времени: есть ли показываемая глава, изменённая после сборки.
 */
export function chaptersUpdated(rows: readonly ChapterRow[], storytellerId: string | null | undefined, book: { builtAt: string | null; signature: string | null }): boolean {
  if (!storytellerId || !book.builtAt) return false;
  if (book.signature !== null) return chaptersSignature(rows, storytellerId) !== book.signature;
  return rows.some((r) => r.storyteller_id === storytellerId && r.status === "ready" && r.updated_at > book.builtAt!);
}

export type { BehestLine, BehestPhrase } from "./behest";
export type { FactConflict } from "./conflicts";
export type { Profile, ProfileConflict } from "./profile";
export type { FamilyRecipe } from "./recipe";
export type { UnclearPlace } from "./unclear";
export type { FamilyWord, FamilyWords } from "./words";
