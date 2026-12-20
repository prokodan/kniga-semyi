// А3 (флаг audiobook_v1, #1552): что получают экраны аудиокниги — без путей хранилища, только ссылки на час и подписи.
import type { AudiobookStatus, AudiobookTrack } from "@/lib/audiobook/types";

export interface PlayerChapter {
  n: number;
  /** «Глава 1. Корни» на языке дорожки */
  title: string;
  durationSec: number | null;
  done: boolean;
  /** m4a главы (AAC) — для плеера; ссылка на час */
  src: string | null;
}

export interface PlayerTrack {
  id: string;
  track: AudiobookTrack;
  lang: string;
  langName: string;
  status: AudiobookStatus;
  chaptersDone: number;
  chaptersTotal: number;
  durationSec: number | null;
  chapters: PlayerChapter[];
  /** Ф1 (#1620): версия, которую слушают, готова целиком (скачивание .m4b и zip) — и пока рядом собирается новая */
  complete: boolean;
  /** .m4b целиком (с именем файла для скачивания) — только у готовой и только на странице семьи */
  book: string | null;
}

/** Строка прогресса для экрана семьи (то, что отдаёт GET /api/families/<токен>/audiobook). */
export interface ProgressRow {
  id: string;
  track: AudiobookTrack;
  lang: string;
  status: AudiobookStatus;
  chaptersDone: number;
  chaptersTotal: number;
  /** Х1: код строки для экрана (wait_book, synth:<код>, refunded, build:<код>) — без текста модели */
  error?: string | null;
  /** Ф1 (#1620): пока новая версия не готова, слушают прежнюю */
  prev?: boolean;
}
