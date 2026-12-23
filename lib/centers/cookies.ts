// Ц2 (docs/v3/CENTERS.md §5.1): имена cookie кабинета и планшета. Ни одна прав сама не даёт: ks_org только выбирает центр из тех, где
// человек сотрудник; ks_tablet — секрет планшета, в базе лежит его хэш; ks_org_support подписана и сверяется с сотрудником команды.
/** Какой центр открыт в кабинете — id центра. Чужой или неизвестный id ничего не открывает. */
export const ORG_COOKIE = "ks_org";
/** Секрет планшета (Ц4 ставит при подключении). */
export const TABLET_COOKIE = "ks_tablet";
/** Админский режим команды: подпись — ./support-token.ts. */
export const SUPPORT_COOKIE = "ks_org_support";
