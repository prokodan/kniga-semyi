// А6-1 (ADR 0001 §4, docs/REGIONS.md §2): какие строки — «строки семьи» и в каком порядке их копировать между базами регионов.
// Чистый модуль: список таблиц в порядке внешних ключей (родители раньше детей) и как выбрать строки одной семьи. Сторож —
// lib/db/move/tables.test.ts: каждая таблица public с family_id или внешним ключом на таблицу семьи — либо здесь, либо в
// EXCLUDED с причиной; порядок не нарушает ни один внешний ключ. Новая таблица семьи без строки здесь ломает тест.

/**
 * Как выбрать строки семьи (алиас таблицы — `t`, id семьи — параметр):
 *  · family   — `t.<column> = семья`;
 *  · via      — `t.<column> in (select id from <parent> where family_id = семья)` (тексты историй, события оплаты);
 *  · accounts — аккаунты, на которые ссылаются строки семьи (участники, ссылки участников, приглашения, заказы).
 */
export type Selector =
  | { kind: "family"; column: string }
  | { kind: "via"; column: string; parent: string }
  | { kind: "accounts" };

export interface MoveTable {
  name: string;
  /** Первичный ключ (порядок пачек и `on conflict`). */
  key: readonly string[];
  select: Selector;
  /**
   * Счётчик-id (bigint identity / serial): в базе приёмника свой счётчик, id не переносится — строка встаёт с новым id.
   * Сверка — без id. Копия таблицы целиком одной операцией с заменой (повтор не размножит строки).
   */
  dropId?: boolean;
  /** Ссылки на строки той же таблицы (stories.parent_story_id, family_entities.same_as): одной операцией, порядок строк не важен. */
  single?: boolean;
  /** Перед первой пачкой убрать строки семьи в приёмнике: их могли создать триггеры (зеркало stories → story_texts). */
  replace?: boolean;
  /** Колонки, которые меняются при чтении (вход по ссылке, вход в аккаунт) — не участвуют в сверке. */
  hashExclude?: readonly string[];
  /** Ссылка не на семью (волонтёр центра): нет такой строки в приёмнике — null; в сверке колонки нет. */
  nullIfMissing?: readonly { column: string; table: string }[];
  /** А6-2: строка копируется, только если в приёмнике есть строка, на которую она ссылается (плательщик); сверка — по тем же строкам. */
  onlyIfPresent?: { column: string; table: string };
}

/** Колонки строк семьи с почтой шифртекстом (ACCOUNT_KEY региона, AAD — emailAad(email_hmac)): перешифровка при переезде (#1105). */
export const EMAIL_FIELDS: Readonly<Record<string, { hmac: string; enc: string }>> = {
  accounts: { hmac: "email_hmac", enc: "email_enc" },
  family_invites: { hmac: "email_hmac", enc: "email_enc" },
};

/** Порядок копирования (родители раньше детей). Удаление — в обратном порядке. */
export const MOVE_TABLES: readonly MoveTable[] = [
  // аккаунты участников переезжают вместе с семьёй (#982: аккаунт живёт в регионе своих семей); сессии — нет (вход заново)
  // А6-2: почта перешифровывается ключом приёмника (#1105) — шифртекст не сверяется хэшем, сверка открытого текста — verifyEmails;
  // почта уже есть в приёмнике (тот же email_hmac) — аккаунт не копируется, строки книги ссылаются на аккаунт приёмника (#1114 п. 2)
  { name: "accounts", key: ["id"], select: { kind: "accounts" }, hashExclude: ["last_login_at", "email_enc"] },
  // К1: отметку «переехала» ставит и снимает только переключение указателя — в сверку она не входит (при откате копия носит её до него)
  { name: "families", key: ["id"], select: { kind: "family", column: "id" }, hashExclude: ["moved_to", "moved_at"] },
  { name: "family_entities", key: ["id"], select: { kind: "family", column: "family_id" }, single: true },
  { name: "storytellers", key: ["id"], select: { kind: "family", column: "family_id" } },
  {
    name: "sessions",
    key: ["id"],
    select: { kind: "family", column: "family_id" },
    nullIfMissing: [{ column: "volunteer_id", table: "kiosk_volunteers" }],
  },
  { name: "stories", key: ["id"], select: { kind: "family", column: "family_id" }, single: true },
  { name: "story_texts", key: ["story_id", "lang"], select: { kind: "via", column: "story_id", parent: "stories" }, replace: true },
  { name: "book_chapters", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "book_lang_consents", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "books", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "chapter_refresh", key: ["family_id", "storyteller_id", "block"], select: { kind: "family", column: "family_id" } },
  { name: "extras", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "demo_orders", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "tale_access", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "family_consents", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "family_decisions", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "family_relations", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "family_spellings", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "family_tokens", key: ["id"], select: { kind: "family", column: "family_id" }, hashExclude: ["last_used_at"] },
  // В2a (#1487): ссылки родных и их вопросы (текст и имя — шифртекст ключом семьи, ключ переезжает вместе с семьёй)
  { name: "kin_links", key: ["id"], select: { kind: "family", column: "family_id" }, hashExclude: ["last_used_at"] },
  { name: "kin_questions", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "family_word_voice", key: ["id"], select: { kind: "family", column: "family_id" } },
  // А6-2: участник, объединённый с аккаунтом приёмника, — merge_pending_at (роль действует после подтверждения кодом)
  { name: "family_members", key: ["family_id", "account_id"], select: { kind: "family", column: "family_id" }, hashExclude: ["merge_pending_at"] },
  // S4 (#1167): отметки «письмо отправлено» (идемпотентность писем по пути семьи) переезжают с семьёй — иначе в новом регионе письмо уйдёт второй раз
  { name: "mail_lifecycle", key: ["account_id", "family_id", "type"], select: { kind: "family", column: "family_id" } },
  { name: "family_invites", key: ["id"], select: { kind: "family", column: "family_id" }, hashExclude: ["email_enc"] },
  // связь с книгой другой семьи (−20 %, #1114 п. 4): строка копируется, только если плательщик уже в приёмнике; иначе связь
  // живёт в глобальном индексе плательщиков (payer_index, HMAC группы) — переезд не блокируется
  { name: "family_payers", key: ["family_id"], select: { kind: "family", column: "family_id" }, onlyIfPresent: { column: "payer_family_id", table: "families" } },
  // Л3 (#1185): книга создана по ссылке-приглашению центра — связь переезжает с семьёй
  { name: "org_families", key: ["family_id"], select: { kind: "family", column: "family_id" } },
  { name: "orders", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "entitlements", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "payment_events", key: ["id"], select: { kind: "via", column: "order_id", parent: "orders" }, dropId: true },
  // Т12 (#1126): возвраты заказа — копируются вместе с заказом (id строки неизменен: provider_refund_id уникален по заказу)
  { name: "refunds", key: ["id"], select: { kind: "via", column: "order_id", parent: "orders" } },
  // 2А (#1910): адреса печати — шифртекст ключом семьи (переезжает вместе с ним)
  { name: "print_deliveries", key: ["order_id"], select: { kind: "family", column: "family_id" } },
  { name: "ai_usage", key: ["id"], select: { kind: "family", column: "family_id" }, dropId: true },
  { name: "access_log", key: ["id"], select: { kind: "family", column: "family_id" }, dropId: true },
  { name: "product_events", key: ["id"], select: { kind: "family", column: "family_id" }, dropId: true },
  { name: "voice_clips", key: ["hash"], select: { kind: "family", column: "family_id" } },
  { name: "voice_events", key: ["id"], select: { kind: "family", column: "family_id" } },
  // В2b (#1485, флаг book_editions): «Голоса семьи» — ссылка для родных и их записи (содержимое — зашифрованные файлы в папке семьи)
  { name: "voice_links", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "family_voices", key: ["id"], select: { kind: "family", column: "family_id" } },
  // А1 (#1519, флаг audiobook_v1): аудиокниги семьи — строки; файлы — зашифрованные в папке семьи (audio/<семья>/audiobook/…)
  { name: "audiobooks", key: ["id"], select: { kind: "family", column: "family_id" } },
  // Р5а: «скрыть от Рода», согласия и просьбы «уберите меня» — решения о людях книги, переезд их не отменяет (иначе скрытый человек
  // станет виден новому Роду). Само участие в Роде не копируется — см. EXCLUDED
  { name: "rod_hidden", key: ["family_id", "person_id"], select: { kind: "family", column: "family_id" } },
  { name: "rod_consents", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "person_requests", key: ["id"], select: { kind: "family", column: "family_id" } },
  // Р5е: где остался Род книги — объяснение владельцу и слова родства до возвращения
  { name: "rod_away", key: ["family_id", "home_region"], select: { kind: "family", column: "family_id" } },
  // П0 (docs/v3/PRINT.md §4, §9): файлы печати, «Сообщить мне» и фото у глав
  { name: "print_files", key: ["id"], select: { kind: "family", column: "family_id" } },
  { name: "print_interest", key: ["country", "family_id"], select: { kind: "family", column: "family_id" } },
  { name: "book_photos", key: ["id"], select: { kind: "family", column: "family_id" } },
];

/**
 * Таблицы с family_id (или ссылкой на таблицу семьи), которые НЕ копируются. purge — строки семьи удаляются вместе со старой
 * копией (и при очистке приёмника); иначе таблица не трогается вовсе.
 */
export const EXCLUDED: Readonly<Record<string, { why: string; purge: boolean }>> = {
  audiobook_shares: { why: "Х1 (#1570): ревизия ссылки аудиокниги для родных — в регионе по умолчанию (страница по QR открывается без семьи); id семьи при переезде не меняется", purge: false },
  ai_cache: { why: "кэш ответов ИИ: пересчитывается; файлы кэша в папке семьи переезжают вместе с файлами", purge: true },
  break_glass_grants: { why: "журнал break-glass сотрудников (ADR 0003 §5, глобальная часть, ссылки на staff): id семьи не меняется при переезде — запись остаётся", purge: false },
  auth_codes: { why: "одноразовые коды (минуты жизни): после переезда — новый код в регионе семьи", purge: true },
  auth_sessions: { why: "сессии входа: после переезда — вход заново на хосте региона; уходят каскадом с аккаунтом-сиротой", purge: false },
  email_changes: { why: "заявки смены почты (сутки): уходят каскадом с аккаунтом-сиротой", purge: false },
  support_email_changes: { why: "Ф9 (#2042): смена почты через поддержку (сутки ожидания, ссылки на staff) — после переезда заявку начинают заново; уходит каскадом с аккаунтом-сиротой", purge: false },
  family_index: { why: "глобальный индекс: меняет только moveFamilyIndex (точка фиксации)", purge: false },
  family_moves: { why: "глобальная часть: сам журнал переезда", purge: false },
  person_links: { why: "Р3а: скрепки «это один человек» с книгами, которые остаются в прежнем регионе (между регионами книги не связываем, ROD.md §9.3) — уходят каскадом со строками семьи; пауза вместо потери — #1724", purge: false },
  rod_members: { why: "Р5е: Род живёт в одном регионе (ROD.md §9.3) и ждёт книгу: перед переключением её строка откладывается в rod_parked (lib/db/rod/away.ts), здесь остаётся разве что запрос — он гаснет", purge: true },
  rod_links: { why: "Р5е: скрепки Рода откладываются в rod_parked и возвращаются с книгой с теми же id; остаток уходит каскадом с книгой", purge: false },
  rod_invites: { why: "Р5е: использованные приглашения откладываются в rod_parked (по ним видна линия предка), открытые гаснут — ссылку владелец создаёт заново", purge: true },
  rod_kin_claims: { why: "Р5е: связь откладывается в rod_parked, слово родства едет с книгой (rod_away.kin) и возвращается вместе с ней", purge: true },
  rod_hints: { why: "Р5е: подсказок между регионами нет, при паузе ждущие гаснут; остальные уходят каскадом с книгой", purge: false },
  rod_hint_blocks: { why: "Р5д: «не получать подсказки от этой семьи» ссылается на книги, которые остаются. Подсказок между регионами нет; после возвращения отключают заново", purge: true },
  rod_exclusions: { why: "П1 (#1766): кого исключили из Рода — остаётся с Родом в его регионе и ждёт книгу: id тот же, вернётся — запрет в силе; только id и дата", purge: false },
  rod_events: { why: "Р5е: журнал уведомлений Рода остаётся в его регионе и уходит со старой копией; в новом регионе паузу объясняет rod_away", purge: true },
  rod_parked: { why: "Р5е: отложенные строки Рода книги, которая уехала, — остаются в регионе Рода и ждут её; только id и даты", purge: false },
  rod_discounts: { why: "Р5а: счётчик скидок Рода (§11.1) остаётся с Родом в его регионе: family_id → null, счётчик не обнуляется", purge: false },
  rod_credits: { why: "Р5а: зачёт Рода (§11.3) привязан к аккаунту, Роду и заказам прежнего региона и с книгой не едет (решено в Р6а, хвост — в docs/status/Р6а.md); уходит каскадом с заказом", purge: false },
  payer_index: { why: "глобальный индекс плательщиков (А6-2, #1114 п. 4): строки пишет переезд (регион книги), не копируются", purge: false },
  promo_redemptions: { why: "Л1f: активации промокодов — учёт лимита кода и бюджета кампании (без ПД: id семьи, хэши); остаются в базе кода, как и сами коды", purge: false },
  owner_transfers: { why: "А2 (#1667): передача владения книгой ждёт подтверждения ≤ 7 дней — после переезда владелец начинает её заново в регионе книги", purge: true },
  kiosk_volunteers: { why: "волонтёры центра — данные организации, не семьи: sessions.volunteer_id → null, если в приёмнике такого нет", purge: false },
  org_books: { why: "Ц1: строка центра (docs/v3/CENTERS.md §3.9) остаётся в регионе центра; со старой копией книги family_id → null, у центра — «Книга № N»", purge: false },
  org_tablets: { why: "Ц1: планшет центра — данные организации; книга, которую он записывал, → null", purge: false },
  org_members: { why: "Ц1: сотрудники центра — данные организации; их аккаунты при переезде книги не удаляются (ACCOUNT_KEEP)", purge: false },
  // К1: остальное, что записано за центром (docs/v3/CENTERS.md §3.9): остаётся в регионе центра и от переезда книги семьи не меняется
  orgs: { why: "сам центр: живёт в своём регионе; целиком переезжает своим путём (#1819, center-tables.ts)", purge: false },
  org_brand: { why: "оформление центра", purge: false },
  org_prices: { why: "цены для центров — справочник базы, в каждом регионе свой", purge: false },
  org_invites: { why: "приглашения сотрудников центра", purge: false },
  org_tablet_codes: { why: "коды подключения планшетов (10 минут)", purge: false },
  org_days: { why: "открытые дни планшетов", purge: false },
  org_show_consents: { why: "согласия на показ в этом центре — доказательство для центра; в новом регионе центра у книги нет, показывать её некому", purge: false },
  org_access_requests: { why: "просьбы центра о показе: ответить на них из нового региона нельзя, центр видит «Книга № N»", purge: false },
  org_handovers: { why: "передачи книг центром", purge: false },
  org_handover_books: { why: "состав передачи: ссылается на строку центра, а не на книгу", purge: false },
  org_elders: { why: "список «Ждём сегодня» — данные центра", purge: false },
  org_links: { why: "ссылки-подарки и ссылка сообщества — данные центра", purge: false },
  org_balance: { why: "остаток центра", purge: false },
  org_balance_log: { why: "журнал баланса: деньги центра, строки не меняются и не удаляются", purge: false },
  org_invoices: { why: "счета центра", purge: false },
  org_prints: { why: "заявки центра на печать", purge: false },
  org_tickets: { why: "обращения центра", purge: false },
  org_ticket_messages: { why: "сообщения обращений центра", purge: false },
  org_events: { why: "журнал центра", purge: false },
  // П0 (docs/v3/PRINT.md §4)
  print_quotes: { why: "расчёт цены печати на 7 дней: в новом регионе считается заново", purge: true },
  print_orders: { why: "тираж у партнёра остаётся в регионе, где его печатают: номер, суммы и сроки без имён; семью узнают только по id", purge: false },
  print_members: { why: "люди типографии — данные партнёра, а не семьи", purge: false },
};

/**
 * К1: строки центра, которые помнят книгу по внешнему ключу `on delete set null` и сами не переезжают. Откат сначала убирает старую копию
 * книги (вместе со строкой families) — эти ссылки он обязан вернуть, иначе центр теряет книгу, а отложенная за неё книга списывается с баланса.
 * Остальные такие ссылки (Род) при переезде гаснут по решению — причины в EXCLUDED. Сторож — tables.test.ts.
 */
export const KEPT_LINKS: readonly { table: string; column: string }[] = [
  { table: "org_books", column: "family_id" },
  { table: "org_books", column: "charge_family_id" }, // А2: отвязана до первой главы — списание ждёт главу
  { table: "org_tablets", column: "family_id" },
];

/** Ссылки на аккаунт из строк семьи: таблица и колонка (для выбора аккаунтов и проверки «аккаунт больше ни с кем не связан»). */
export const ACCOUNT_REFS: readonly { table: string; column: string }[] = [
  { table: "family_members", column: "account_id" },
  { table: "family_members", column: "invited_by" },
  { table: "family_tokens", column: "account_id" },
  { table: "family_invites", column: "invited_by" },
  { table: "family_invites", column: "accepted_by" },
  { table: "orders", column: "account_id" },
  { table: "mail_lifecycle", column: "account_id" },
  { table: "rod_consents", column: "account_id" },
];

/**
 * Ц1: аккаунт нужен не только семьям — сотрудник центра (org_members) или типографии (print_members). Такой аккаунт не «сирота»: переезд или очистка книги его не
 * удаляет, иначе вместе с последней личной книгой у центра пропал бы руководитель.
 */
export const ACCOUNT_KEEP: readonly { table: string; column: string }[] = [
  { table: "org_members", column: "account_id" },
  { table: "print_members", column: "account_id" }, // П0: сотрудник типографии
];

/** Пачка строк за один запрос (таблицы без single / dropId). */
export const ROW_BATCH = 500;

/** Не больше стольких строк в таблице с single / dropId (одна операция): больше — переезд не начинается (preflight). */
export const SINGLE_MAX_ROWS = 20_000;

export function moveTable(name: string): MoveTable {
  const t = MOVE_TABLES.find((x) => x.name === name);
  if (!t) throw new Error(`move: нет таблицы ${name}`);
  return t;
}
