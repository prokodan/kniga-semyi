// А3б: строки витрин «Архив» (киоск, #200) и «Архив АКНЦ» (кабинет центра) — контракт выборки из базы. Сборка витрины, тексты глав
// (story_texts, #245 — область lib/book) и ссылки с токеном остаются в app/api/{kiosk,center}/_lib/archive.ts.
import type { Book, Family, Story, Storyteller } from "@/lib/types";

export type ShowFamilyRow = Pick<Family, "id" | "name" | "is_demo" | "created_at">;
/** К1 «Показ 2.0»: строка семьи с полями отбора (сторож — app/api/kiosk/_lib/show2-core.ts) */
export type Show2FamilyRow = Pick<Family, "id" | "name" | "is_demo" | "created_at" | "source" | "archive_consent">;
export type ShowStorytellerRow = Pick<Storyteller, "family_id" | "name" | "name_ko" | "birth_year" | "birth_place" | "created_at"> & { id?: string };
export type ShowStoryRow = Pick<Story, "id" | "family_id" | "storyteller_id" | "block" | "title" | "title_ko" | "quote" | "quote_ko" | "text_ru" | "text_ko" | "created_at">;

export type CenterFamilyRow = Pick<Family, "id" | "name" | "source" | "is_demo" | "created_at">;
export type CenterStorytellerRow = Pick<Storyteller, "family_id" | "name" | "name_ko" | "birth_year" | "birth_place" | "created_at">;
export type CenterStoryRow = Pick<Story, "id" | "family_id" | "block" | "title" | "title_ko" | "quote" | "duration_sec" | "audio_url" | "created_at">;
export type CenterBookRow = Pick<Book, "family_id" | "status" | "page_count" | "created_at">;

export interface ArchiveSource {
  /** Киоск: семьи киоска с archive_consent (до 500) */
  showFamilies(): Promise<ShowFamilyRow[]>;
  /**
   * К1 «Показ 2.0»: семьи киоска с archive_consent и демо-книги (is_demo И id из demoIds — «Пак», «Хан», фикстура вне прода), до 500.
   * Вызывающий фильтрует ещё раз чистым сторожем (show2-core.ts) — две проверки, а не одна.
   */
  show2Families(demoIds: readonly string[]): Promise<Show2FamilyRow[]>;
  /** Киоск: рассказчики и готовые основные истории этих семей (до 5000) */
  showContent(ids: string[]): Promise<{ storytellers: ShowStorytellerRow[]; stories: ShowStoryRow[] }>;
  /** Центр: те же семьи (без токена — его добавляет вызывающий по serviceLinkToken) */
  centerFamilies(): Promise<CenterFamilyRow[]>;
  /** Центр: рассказчики, готовые истории (название и цитата — колонки; тексты — story_texts у вызывающего) и книги семей */
  centerContent(ids: string[]): Promise<{ storytellers: CenterStorytellerRow[]; stories: CenterStoryRow[]; books: CenterBookRow[] }>;
}
