// А3в: области, переведённые с supabase-js на Kysely, и правило выбора пути — чистая логика (без окружения), под тесты.
//
// Область начинает «за флагом»: prod: false → Kysely только где включён флаг repo_sql (Preview / staging: FLAGS_ON=*,
// локально, CI). Перевод в проде — отдельный PR «repo_sql: <область> в проде» (prod: true) после проверки на staging.
// Kysely берётся, только если задан DATABASE_URL; иначе — прежний путь supabase-js (e2e в CI, Preview до настройки env).
// Флаг repo_sql в FLAGS_ON Production не ставить: он включил бы разом все области «за флагом».
// В1 (11.12): служебные области — prod: true; В2: области с данными семей — prod: true. Новая область начинает с prod: false.
// Когда все области prod: true и supabase-js нигде не нужен — PR «убрать флаг repo_sql» (docs/REPOSITORY.md §6).

export type SqlArea = keyof typeof SQL_AREAS;

export const SQL_AREAS = {
  /** А3в, пилот: хранилище бота — bot_users, bot_settings (lib/db/bot). Содержимого семей нет. */
  bot: { prod: true, chat: "А3в" }, // В1: служебная, без данных семей; откат — prod: false
  /** А3б, § 7 №1: доступ семьи — families, storytellers, stories (сводка), family_tokens, access_log, ai_cache, chapter_refresh (lib/db/family, lib/db/cache). */
  family: { prod: true, chat: "А3б" }, // В2: данные семей; откат — prod: false
  /** А3б, § 7 №2: ручки семьи app/api/* — киоск, центр, архивы, checkout (demo_orders), языки книги, followup, служебные (lib/db/api). */
  api: { prod: true, chat: "А3б" }, // В2: данные семей; откат — prod: false
  /** А3-4, § 7 №4: хранилище интервью — sessions (state jsonb), stories интервью, карточка рассказчика, словарь для подсказок, оплата книги (lib/db/interview). */
  interview: { prod: true, chat: "А3-4" }, // В2: данные семей; откат — prod: false
  /**
   * S1б: вход и аккаунты (accounts, auth_codes, auth_sessions, auth_rate, family_members) — lib/db/auth. Новая область:
   * прежнего пути нет, поэтому сразу prod: true (флаг repo_sql не нужен). Сама функция закрыта флагом accounts_v1.
   */
  auth: { prod: true, chat: "S1б" },
  /** А3-3, § 7 №3: конвейер истории — stories (шаги, kick, heal), словарь семьи, story_texts, сессии интервью, языки книги (lib/db/pipeline). Тексты семей. */
  pipeline: { prod: true, chat: "А3-3" }, // В2: данные семей; откат — prod: false
  /** А3-8, § 7 №8: контур качества — банк проверок и разбор отзывов: quality_* (+ чтение review_*, ai_usage) (lib/db/quality). Тексты банка и отзывов проверяющих, не семей. */
  quality: { prod: true, chat: "А3-8" }, // В1: служебная, без данных семей; откат — prod: false
  /** А3-8, § 7 №8: данные бота для /status, сводки и тревог — ai_usage, families, stories, chapter_refresh (счётчики) и функции bot_digest_stats / bot_limits / cron_kick_status (lib/db/bot/ops-*). Только числа и время. */
  botops: { prod: true, chat: "А3-8" }, // В1: служебная, без данных семей; откат — prod: false
  /** А3-8, § 7 №8: хранилище роутера ИИ — ai_routes, ai_providers, ai_usage, кэш ai_cache (lib/db/ai). Тексты семей — только в кэше (строки через lib/db/cache). */
  ai: { prod: true, chat: "А3-8" }, // В1: служебная, без данных семей; откат — prod: false
  /** S1а: заказы и права — orders, entitlements, prices, org_prices, payment_events (lib/db/payments). Без ПД. */
  payments: { prod: true, chat: "S1а" }, // В2: данные семей; откат — prod: false
  /**
   * А3-5, § 7 №5: книга — главы сборщика (book_chapters), строка books, очередь пересборки (chapter_refresh, захват и конец
   * сборки — транзакции вместо rpc), глава и страница голоса, веха, анкета, модуль центра / киоска, правка черновика (lib/db/book).
   */
  book: { prod: true, chat: "А3-5" }, // В2: данные семей; откат — prod: false
  /**
   * S2d: кабинет книги — заказы семьи и заявка на возврат, удаление с отменой, экспорт, журнал доступа семьи (lib/db/cabinet)
   * и ядро удаления семьи (lib/db/family-delete). Новая область без прежнего пути — сразу prod: true; закрыта флагом accounts_v1.
   */
  cabinet: { prod: true, chat: "S2d" },
  /** А3-6, § 7 №6: древо семьи — family_relations, family_entities, storytellers.entity_id / gender, stories.facts (чтение) (lib/db/tree). Тексты и имена семей. */
  tree: { prod: true, chat: "А3-6" }, // В2: данные семей; откат — prod: false
  /** А3-6, § 7 №6: словарь имён — family_entities, главы stories (правка текста при замене имени), story_texts (чтение) (lib/db/entities). Тексты и имена семей. */
  entities: { prod: true, chat: "А3-6" }, // В2: данные семей; откат — prod: false
  /** А3-6, § 7 №6: «Решения» — decision_events (журнал), слова семьи (family_words), рецепты (lib/db/decisions). */
  decisions: { prod: true, chat: "А3-6" }, // В2: данные семей; откат — prod: false
  /** А3-6, § 7 №6: сказка — tale_*: страницы, картинки, доступ, пожар (lib/db/tale). Тексты семей. */
  tale: { prod: true, chat: "А3-6" }, // В2: данные семей; откат — prod: false
  /** А3-9, § 7 №6 / №9: хвосты lib/* — согласия семьи (family_consents), правки написания (family_spellings), отметки приветствия (families.welcome_*), поиск истории для режима сцены (lib/db/tails). Тексты имён — в правках написания. */
  tails: { prod: true, chat: "А3-9" }, // В1: служебная, без данных семей; откат — prod: false
  /** А3-9, § 7 №9: аналитика продукта — функции bot_product_metrics / bot_unit_costs (метрики бота) и product_track (события) (lib/db/analytics). Только числа, без id семей в ответе. */
  analytics: { prod: true, chat: "А3-9" }, // В1: служебная, без данных семей; откат — prod: false
  /** А3-6, § 7 №6: озвучка — voice_*: образцы голоса, библиотека, настройки, аудио глав, ожидание ответа (lib/db/voice). Голос семей. */
  voice: { prod: true, chat: "А3-6" }, // В2: данные семей; откат — prod: false
  /**
   * А3-7, § 7 №7: админка app/admin/** и app/api/admin/** — список семей и флаги (families.labs), главы и их решения (book_chapters.review),
   * настройки и расход ИИ (ai_routes, ai_providers, ai_usage), лимит PIN (pin_attempts), озвучка (расход, словарь), демо, вкладки
   * качества (quality_*, proposals), ссылки носителей (review_links / items / feedback) (lib/db/admin). Блоки S2d идут через cabinet.
   */
  admin: { prod: true, chat: "А3-7" }, // В1: служебная, без данных семей; откат — prod: false
  /**
   * А4-1: keystore ключей семей — keystore.family_keys (ADR 0002 §2; lib/db/keys). Новая область без прежнего пути (у PostgREST
   * схемы keystore нет и не будет) — сразу prod: true. Само шифрование файлов закрыто флагом files_enc.
   */
  keys: { prod: true, chat: "А4-1" },
  /**
   * А2г-2 (#981): глобальные индексы «где лежит» — family_index, token_index, account_index (lib/db/region-index). Только HMAC
   * и id, без ПД. Новая область без прежнего пути — сразу prod: true; сама функция закрыта флагом regions_v1.
   */
  regionIndex: { prod: true, chat: "А2г-2" },
  /**
   * А6-1: переезд семьи между регионами — family_moves и журнал (глобальная часть), копия, сверка и уничтожение строк семьи в
   * базах регионов, блокировка записи (families.write_locked_at) (lib/db/move). Новая область без прежнего пути — сразу
   * prod: true; сама функция закрыта флагом regions_v1. Без DATABASE_URL региона переезд невозможен (отказ preflight).
   */
  move: { prod: true, chat: "А6-1" },
  /**
   * А5-1: суперадминка — staff, break_glass_grants, support_email_changes (Ф9), выбор провайдеров (app_settings, ключи platform.*), запись region_defaults
   * (lib/db/staff). Без ПД (почта сотрудника — HMAC и шифртекст). Новая область без прежнего пути — сразу prod: true;
   * сама функция закрыта флагом staff_v1.
   */
  staff: { prod: true, chat: "А5-1" },
  /**
   * Л3 (12.12): книги по приглашению центра (org_families) и «Сообщить о проблеме» (feedback) — lib/db/community. Без ПД
   * (в feedback вместо семьи — 8 знаков id книги). Новая область без прежнего пути — сразу prod: true; закрыта флагом accounts_v1.
   */
  community: { prod: true, chat: "Л3" },
  /**
   * Л1f (16.12): промокоды — promo_campaigns, promo_codes, promo_redemptions, promo_attempts (lib/db/promo). Без ПД (коды,
   * почта, устройство и IP — HMAC). Новая область без прежнего пути — сразу prod: true; сама функция закрыта флагом promo_v1.
   */
  promo: { prod: true, chat: "Л1f" },
  /**
   * Л4d (17.12): «Языки» на живых данных — учёт наград носителям (review_rewards, review_reward_holders), обезличенные
   * агрегаты пилота и сигналов прода по языку (чтение sessions.state, voice_events, family_spellings, book_chapters —
   * наружу только числа и id вопросов), список демо-глав песочницы (только is_demo) (lib/db/langs). Новая область без
   * прежнего пути — сразу prod: true; сама функция закрыта флагом review_v2.
   */
  langs: { prod: true, chat: "Л4d" },
  /**
   * В2b (18.12): «Голоса семьи» — voice_links (ссылка для родных, только HMAC токена) и family_voices (служебные поля записи;
   * имена и тексты — зашифрованные файлы в папке семьи) — lib/db/voices. Новая область без прежнего пути — сразу prod: true;
   * сама функция закрыта флагом book_editions.
   */
  voices: { prod: true, chat: "В2b" },
  /**
   * А1 (19.12): аудиокнига — audiobooks (дорожка A | B на языке: статус, голос, версия, главы — номера, числа и пути в папке
   * семьи; файлы шифруются ключом семьи) — lib/db/audiobook. Новая область без прежнего пути — сразу prod: true; сама функция
   * закрыта флагом audiobook_v1.
   */
  audiobook: { prod: true, chat: "А1" },
  /**
   * С1 (22.12): счётчик показов экрана «пока не открылись» — country_gate_daily (страна и день, без ПД) (lib/db/country-gate).
   * Новая область без прежнего пути — сразу prod: true; сама функция закрыта флагом country_gate_v1.
   */
  countryGate: { prod: true, chat: "С1" },
  /**
   * Р3а (22.12): скрепки «это один человек» между книгами одного владельца — person_links (только id, без имён) (lib/db/links).
   * Новая область без прежнего пути — сразу prod: true; сама функция закрыта флагом family_tree.
   */
  links: { prod: true, chat: "Р3а" },
  /**
   * Р5а (23.12): Род — книги разных владельцев: участие, приглашения, скрепки rod_links, скрытые люди, согласия, журнал без имён
   * (только id) — lib/db/rod. Новая область без прежнего пути — сразу prod: true; сама функция закрыта флагом rod_v1.
   */
  rod: { prod: true, chat: "Р5а" },
  /**
   * Ц1 (24.12): центры — orgs и таблицы org_* (docs/v3/CENTERS.md §3): книги центров, согласия на показ, журнал. Имена и контакты —
   * только шифртекст. Новая область без прежнего пути — сразу prod: true; сама функция закрыта флагом centers_v1.
   */
  centers: { prod: true, chat: "Ц1" },
  /**
   * П0 (30.12): печать через партнёров — print_* (docs/v3/PRINT.md §4): партнёры, тарифы, правила цены, заказы, расчёты. Имён, адресов и
   * текстов в них нет. Новая область без прежнего пути — сразу prod: true; сама функция закрыта флагом print_partners_v1.
   */
  print: { prod: true, chat: "П0" },
  /**
   * П0 (30.12): фото у глав — book_photos (docs/v3/PRINT.md §9): файл лежит в хранилище семьи под её ключом, здесь подпись и место.
   * Новая область без прежнего пути — сразу prod: true; сама функция закрыта флагами book_photos_v1 и photo_story_v1.
   */
  bookPhotos: { prod: true, chat: "П0" },
} as const satisfies Record<string, { prod: boolean; chat: string }>;

export type SqlChoice = "sql" | "supabase";

/** Каким путём идёт область. configured — задан DATABASE_URL; flagOn — флаг repo_sql (окружение). */
export function chooseSqlPath(area: SqlArea, s: { configured: boolean; flagOn: boolean }): SqlChoice {
  if (!s.configured) return "supabase";
  return SQL_AREAS[area].prod || s.flagOn ? "sql" : "supabase";
}
