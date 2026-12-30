// П0 (docs/v3/PRINT.md §9): фото у главы — строка book_photos. Хранилище, загрузку и показ делает Ф1 (lib/db/book-photos, lib/photos).
export interface BookPhoto {
  id: string;
  family_id: string;
  /** Глава или раздел (./slots.ts); null — фото к рассказу, глава ещё не известна (Ф2) */
  slot: string | null;
  /** Печатается в главе. На главу одно; второе фото остаётся в книге на сайте при своём рассказе */
  in_print: boolean;
  story_id: string | null;
  session_id: string | null;
  storyteller_id: string | null;
  screen_path: string;
  print_path: string;
  width: number;
  height: number;
  bytes: number;
  sha256: string;
  caption: string | null;
  caption_lang: string | null;
  captions: Record<string, string>;
  created_at: string;
  updated_at: string;
  removed_at: string | null;
}

export const CAPTION_MAX = 200;
/** Длинная сторона после сжатия на телефоне */
export const PHOTO_MAX_SIDE = 2_500;
