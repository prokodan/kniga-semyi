// U1 (#770, флаг book_nav): что видно и доступно каждой аудитории книги. Одна модель (./types.ts) — три аудитории:
//   семья  — всё: правка рассказов, решения, голоса, ссылки с токеном, свои действия;
//   центр  — чтение + действия центра (кабинет АКНЦ: голоса и ссылки на книгу семьи, без правки и решений за семью);
//   киоск  — только чтение: без голосов и без ссылок с токеном семьи (планшет на сцене, архив).
// Компоненты components/book/* смотрят только сюда, а не на то, кто их открыл. Чистые данные, без server-only.

export type BookAudience = "family" | "center" | "kiosk";

export interface BookCapabilities {
  /** Править: открыть рассказ на правку, «Исправить» в «Решениях», записать ещё */
  canEdit: boolean;
  /** Отвечать на вопросы «Решений» и переключать показ глав */
  canDecide: boolean;
  /** Голоса: «Послушать главу», плитка «Голоса» */
  showVoices: boolean;
  /** Ссылки, в которых есть токен семьи (страницы рассказов, книга PDF, пригласить родных) */
  showTokens: boolean;
  /** Действия аудитории сверх чтения (у центра — его кнопки; у семьи — её плитки: допы, приглашение) */
  adminActions: boolean;
}

export const CAPABILITIES: Readonly<Record<BookAudience, Readonly<BookCapabilities>>> = {
  family: { canEdit: true, canDecide: true, showVoices: true, showTokens: true, adminActions: true },
  center: { canEdit: false, canDecide: false, showVoices: true, showTokens: true, adminActions: true },
  kiosk: { canEdit: false, canDecide: false, showVoices: false, showTokens: false, adminActions: false },
};

export function capabilitiesFor(audience: BookAudience): BookCapabilities {
  return { ...CAPABILITIES[audience] };
}
