// Ц4 (docs/v3/CENTERS.md §5.6, §12.3): запись на планшете центра без ссылки семьи. Экран записи шлёт ключ книги в каждый запрос; у планшета
// вместо ключа — «tablet:<id книги>». Это не секрет и сам ничего не открывает: такой запрос идёт в /api/kiosk/tablet/do/…, где сервер
// проверяет планшет, открытый день и книгу и только у себя подставляет настоящий ключ. Чистый модуль: его зовут и экран, и сервер.
const PASS = "tablet:";
const FROM = "/api/";
const TO = "/api/kiosk/tablet/do/";

export const tabletPass = (familyId: string): string => `${PASS}${familyId}`;

/** Книга из ключа планшета; обычная ссылка семьи — null. */
export const passFamily = (token: string | null | undefined): string | null => (token?.startsWith(PASS) ? token.slice(PASS.length) || null : null);

/** Куда слать запрос с этим ключом: обычная ссылка — прежний адрес. */
export const viaTablet = (url: string, token: string): string => (passFamily(token) && url.startsWith(FROM) ? TO + url.slice(FROM.length) : url);

/** Недоговорённая запись на планшете: только на нём и только для той же книги того же центра. */
export const TABLET_DRAFT = "tablet:";
export const tabletDraft = (orgId: string, familyId: string, question: string): string => `${TABLET_DRAFT}${orgId}:${familyId}:${question}`;
