// К1 «Показ 2.0» (#1145): что сервер отдаёт витрине. Только то, что можно показать залу: имя рассказчика, годы, место и
// тексты глав. Без токенов, ссылок на страницы семьи, голоса и фото (app/api/kiosk/_lib/show2-core.ts).

export interface ShowBookChapter {
  id: string;
  section: string;
  /** Раздел на корейском — только у книги RU | KR */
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
  /** Второй язык книги: корейский, казахский или нет */
  lang2: "ko" | "kk" | null;
  chapters: ShowBookChapter[];
}
