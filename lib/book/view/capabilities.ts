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

/**
 * А5-2 (#1108, флаг accounts_v1): аудитория «семья» для читателя (роль viewer, Т10) — книга читается и слушается, правок и решений нет:
 * ни «Исправить», ни «Это тот же человек», ни ответов в «Решениях», ни плиток покупок. Голоса и ссылки — как у семьи (читатель
 * слушает книгу). Сервер и так отказывает (lib/authz) — это про то, чтобы кнопок не было видно, а не про защиту.
 */
export function readerCapabilities(caps: BookCapabilities): BookCapabilities {
  return { ...caps, canEdit: false, canDecide: false, adminActions: false };
}

/** Права экрана для того, кто открыл ссылку: может записывать и править — как семья; читатель — только просмотр (#1108). */
export function pageCapabilities(canWrite: boolean): BookCapabilities {
  const family = capabilitiesFor("family");
  return canWrite ? family : readerCapabilities(family);
}
