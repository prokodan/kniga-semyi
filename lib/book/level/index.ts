// Волна 3a (docs/v2/BOOK_ASSEMBLER.md §3.7–3.8, флаг book_assembler): уровень книги одним местом — что книга знает о
// себе целиком, поверх глав: противоречия между главами (семье «Проверьте: …»), вставки «Слова нашей семьи» и «Наказ
// внукам», и подпись состава глав (чтобы PDF знал, что главы с тех пор собраны заново, #517).
// Чистые функции без сервера: их вызывают сборка PDF (lib/book/build.ts), страница книги, /admin/chapters и тесты.
import { sha256, stableStringify } from "@/lib/ai/util";
import type { BookChapter as ChapterRow, FamilyEntity, LifeBlock, Story } from "@/lib/types";
import { readyChapters, type ReadyChapter } from "../chapters";
import { orderByLife } from "../order";
import { behestLines, behestView, legacyBehest, type BehestLine, type BehestPhrase, type StoredBehest } from "./behest";
import { factConflicts, type FactConflict } from "./conflicts";
import { profileConflicts, type Profile, type ProfileConflict } from "./profile";
import { familyRecipes, type FamilyRecipe } from "./recipe";
import { unclearPlaces, type UnclearPlace } from "./unclear";
import { familyWords, type FamilyWords } from "./words";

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
   * Волна 5 (чат E, #452, подфлаг family_recipe): «Рецепт семьи» — до двух рецептов из историй с блюдом, словами
   * рассказчика. Подфлаг выключен или рецепта в историях нет — пусто (блока нет).
   */
  recipes: FamilyRecipe[];
  /** #548: расхождения рассказов с анкетой (год и место рождения, имена родителей) — семье в «Решения» */
  profile: ProfileConflict[];
  /** #428: истории, где расшифровка не расслышала место, — семье в «Решения», команде в /admin/chapters */
  unclear: UnclearPlace[];
}

export const EMPTY_LEVEL: BookLevel = { conflicts: [], words: { words: [], missing: [] }, behest: [], behestLines: [], recipes: [], profile: [], unclear: [] };

const inBook = (s: LevelStory) => s.status === "ready" && !s.parent_story_id && Boolean(s.text_ru?.trim());
const piecesText = (c: ReadyChapter) => c.texts.ru.pieces.map((p) => (p.kind === "ladder" ? p.lines.join("\n") : p.text)).join("\n\n");

export interface BookLevelInput {
  /** Истории семьи (берём готовые, как книга) */
  stories: readonly LevelStory[];
  /** Главы, которые показываются главами (readyChapters) */
  chapters: ReadonlyMap<LifeBlock, ReadyChapter>;
  packs: readonly string[];
  entities: readonly Pick<FamilyEntity, "kind" | "name_ru" | "description">[];
  /** #548: сохранённый перевод «Наказа» (storedBehestOf) */
  behestStored?: StoredBehest | null;
  /** #452: подфлаг family_recipe у семьи — искать ли «Рецепт семьи» */
  recipes?: boolean;
  /** #548: анкета рассказчика (год и место рождения, имена родителей, вписанные семьёй) — для сверки */
  profile?: Profile | null;
}

export function bookLevel(o: BookLevelInput): BookLevel {
  const stories = orderByLife(o.stories.filter(inBook));
  if (!stories.length) return EMPTY_LEVEL;
  // тексты книги: главы-разделы и истории (история, вошедшая в главу, даёт те же слова семьи — проверка «слова семьи как в историях»)
  const texts = [...[...o.chapters.values()].map(piecesText), ...stories.map((s) => s.text_ru ?? "")];
  // «Слова внукам»: порядок главы, если она собрана; остальные истории раздела — по времени записи
  const legacy = stories.filter((s) => s.block === "legacy");
  const order = o.chapters.get("legacy")?.storyOrder ?? [];
  const ordered = [...order.map((id) => legacy.find((s) => s.id === id)).filter((s): s is LevelStory => Boolean(s)), ...legacy.filter((s) => !order.includes(s.id))];
  const behest = legacyBehest(ordered.map((s) => ({ id: s.id, text: s.text_ru ?? "", quote: s.quote })));
  const withFacts = stories.map((s) => ({ id: s.id, block: s.block, title: s.title, facts: Array.isArray(s.facts) ? s.facts : [] }));
  return {
    conflicts: factConflicts(withFacts),
    words: familyWords({ texts, packs: o.packs, entities: o.entities }),
    behest,
    behestLines: behestLines(behestView(behest, o.behestStored ?? null)),
    recipes: o.recipes ? familyRecipes(stories.map((s) => ({ id: s.id, block: s.block, questionId: s.question_id ?? null, title: s.title, text: s.text_ru ?? "" }))) : [],
    profile: o.profile ? profileConflicts(o.profile, withFacts) : [],
    unclear: unclearPlaces(stories.map((s) => ({ id: s.id, block: s.block, title: s.title, transcript: s.transcript ?? null, followups: s.followups ?? [], text: s.text_ru }))),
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
