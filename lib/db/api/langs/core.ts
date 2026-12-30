// Запросы «Языки книги» (#231 / #306): запись языков семьи, готовые главы под перевод, согласие галочкой, демо-заказ языка.
// Логика (какие главы переводить, story_texts) — app/api/families/[token]/langs/change.ts и lib/pipeline/langs.ts.
import type { SaveLangOrder } from "@/lib/payments";
import type { BookLang, BookLangConsent, SpokenLang, Story } from "@/lib/types";

export interface LangsRepo {
  /** families.book_langs := langs */
  setBookLangs(familyId: string, langs: BookLang[]): Promise<void>;
  /** Л1d (флаг lang_live): storytellers.spoken_langs := langs — язык вопросов рассказчика; только внутри своей семьи. Записанные истории не трогает. */
  setSpokenLangs(familyId: string, storytellerId: string, langs: SpokenLang[]): Promise<void>;
  /** Готовые основные главы семьи: id и наличие русского / корейского текста */
  readyStories(familyId: string): Promise<Pick<Story, "id" | "text_ko" | "text_ru">[]>;
  /** Готовые главы из списка → «переводится» (ошибка сбрасывается). Остальные статусы не трогаем. */
  markTranslating(ids: string[]): Promise<void>;
  saveConsent(row: Omit<BookLangConsent, "id" | "agreed_at">): Promise<void>;
  /** #1932: какими были языки книги до смены семьёй (reason = change), последние первыми */
  earlierLangs(familyId: string): Promise<BookLang[][]>;
  saveOrder: SaveLangOrder;
}
