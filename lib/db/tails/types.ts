// А3-9: «хвосты» lib/* — четыре маленьких обращения к базе, которые не входят в большие области: согласия семьи (family_consents),
// правки написания имён (family_spellings), отметки приветствия (families.welcome_*) и поиск истории для режима сцены (stories).
// Интерфейсы — здесь; логика (память без базы, «нет таблицы до migrate», тексты ошибок) осталась в lib/consent, lib/spelling,
// lib/welcome и lib/stage. Без server-only.
import type { FamilySpelling } from "@/lib/types";

/** Правка написания без id / family_id / времени: что пишем в family_spellings. */
export type SpellingValues = Pick<FamilySpelling, "entity_id" | "from_ru" | "to_ru" | "from_ko" | "to_ko" | "source">;

/** Ошибка базы с кодом (Postgres / PostgREST): код нужен вызывающему, чтобы отличить «таблицы ещё нет» от сбоя. */
export class DbError extends Error {
  constructor(
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

export interface SpellingDb {
  /** Правки семьи по времени (старые первыми), при равенстве — по id. Ошибка базы — DbError. */
  list(familyId: string): Promise<FamilySpelling[]>;
  /** Добавить правку. Ошибка базы — DbError. */
  add(familyId: string, values: SpellingValues): Promise<void>;
}

export type WelcomeColumn = "welcome_autoplayed_at" | "welcome_done_at";

export interface WelcomeDb {
  /** Поставить время в колонку, только если она ещё пустая (первый раз). Ошибка базы — DbError. */
  markOnce(familyId: string, column: WelcomeColumn, at: string): Promise<void>;
}

/** Что нужно знать об истории, чтобы выбрать готовый результат сцены (= StageStoryRef из lib/stage.ts). */
export type StageRow = {
  family_id: string;
  question_id: string | null;
  block: string | null;
  parent_story_id: string | null;
};

export interface StageDb {
  /** История по id или null (нет / ошибка базы). Не бросает. */
  story(storyId: string): Promise<StageRow | null>;
}

// Т8: пробный PR для замера CI (будет закрыт без слияния)
