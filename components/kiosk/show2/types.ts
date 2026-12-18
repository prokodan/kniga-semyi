// К1 «Показ 2.0» (#1145): что сервер отдаёт витрине. Только то, что можно показать залу: имя рассказчика, годы, место и
// тексты глав. Без токенов, ссылок на страницы семьи, голоса и фото (app/api/kiosk/_lib/show2-core.ts).

import type { BookLang } from "@/lib/types";

export interface ShowBookChapter {
  id: string;
  section: string;
  /** Раздел на втором языке: корейский у книги RU | KR; Л9a — на втором языке книги любого языка (book_any_lang) */
  section2: string | null;
  title: string;
  title2: string | null;
  quote: string | null;
  quote2: string | null;
  ru: string;
  /** Текст на втором языке книги; нет — разворот целиком по-русски */
  second: string | null;
}

export interface ShowBook {
  id: string;
  /** demo — «Пак», «Хан» (и фикстура вне прода); archive — семья центра с согласием на архив */
  kind: "demo" | "archive";
  /** Д1: вымышленная книга-пример (фикстура, примеры staging) — на обложке пометка «пример» */
  example?: boolean;
  /** Д1: фамилия для обложки книги-примера — «Книга семьи <фамилия>» */
  surname?: string | null;
  name: string;
  nameKo: string | null;
  meta: string;
  /** Второй язык книги: корейский, казахский или нет; Л9a (#1390): с book_any_lang — любой язык книги (en / uk / ru тоже) */
  lang2: BookLang | null;
  /** Л9a (#1390): основной язык книги, если не русский (книга на любом языке, display.main); нет — русский, как было */
  lang?: BookLang;
  chapters: ShowBookChapter[];
}
