// А3-6: порт доступа к данным «Решений» (lib/decisions): решения семьи (family_decisions), карточки «Проверьте слово»
// (stories.asr_unsure), показ главы (book_chapters.review), анкета рассказчика и родители на древе. Реализации — supabase.ts
// (прежние запросы без изменений) и sql.ts (Kysely); выбор — index.ts. Логика «Решений» остаётся в lib/decisions.
import type { WordStory } from "@/lib/decisions/words";
import type { DecisionKind } from "@/lib/decisions/shared";
import type { BookChapter, FamilyEntity } from "@/lib/types";

export interface StoredDecision {
  kind: DecisionKind;
  key: string;
  choice: string | null;
  payload: Record<string, unknown>;
  decided_at: string | null;
}

export type DecisionPatch = { choice?: string | null; payload?: Record<string, unknown> };

/** Колонки главы книги, которые читает planReview (lib/book/level/review.ts). */
export type ReviewRow = Pick<BookChapter, "id" | "family_id" | "storyteller_id" | "block" | "lang" | "status" | "text" | "checks" | "source_hash" | "scores" | "review">;

export type WordStoryFull = WordStory & { quote: string | null };

export interface ParentCandidate {
  id: string;
  name_ru: string;
  gender?: string | null;
  source: string;
}

export interface DecisionsDb {
  /** Решения семьи. Нет таблицы (до migrate) / сбой — пусто, как раньше. */
  loadDecisions(familyId: string): Promise<StoredDecision[]>;
  /** Записать решение и / или данные; false — не получилось. Поля, которых нет в patch, не трогаем. */
  saveDecision(familyId: string, kind: DecisionKind, key: string, patch: DecisionPatch): Promise<boolean>;
  /** Рассказы семьи с неуверенными словами (карточки «Проверьте слово»). Сбой — пусто. */
  wordStories(familyId: string): Promise<WordStory[]>;
  wordStory(familyId: string, storyId: string): Promise<WordStoryFull | null>;
  /** story_texts.origin = family у ru-текста (отметка «правила семья»). Нет таблицы — молча. */
  markFamilyEdited(storyId: string): Promise<void>;
  /** Строка главы книги для решения о показе; нет / сбой — null. */
  chapterRow(familyId: string, id: string): Promise<ReviewRow | null>;
  /** book_chapters.review; null — снять решение. Возвращает текст ошибки базы или null. */
  setChapterReview(familyId: string, id: string, review: unknown): Promise<string | null>;
  /** Анкета рассказчика: год или место рождения. Возвращает текст ошибки базы или null. */
  setStorytellerProfile(familyId: string, storytellerId: string, patch: { birth_year: number } | { birth_place: string }): Promise<string | null>;
  /** storytellers.entity_id рассказчика (человек древа); нет / сбой — null. */
  storytellerEntityId(familyId: string, storytellerId: string): Promise<string | null>;
  /** Родители человека древа: from_entity_id связей kind = parent. Сбой — пусто. */
  parentIds(familyId: string, childId: string): Promise<string[]>;
  entitiesByIds(familyId: string, ids: readonly string[]): Promise<ParentCandidate[]>;
  /** Словарь семьи целиком (для перевода рецептов); сбой — пусто. */
  familyEntities(familyId: string): Promise<FamilyEntity[]>;
}
