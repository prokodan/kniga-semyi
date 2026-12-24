// Контракты домена. Владелец — Z6. Меняется только вместе с миграцией в supabase/migrations.
// Поля в snake_case, как в базе, чтобы строки Supabase типизировались без маппинга.
import type { ListedLang } from "@/lib/i18n/languages";

export * from "./centers";

export type Uuid = string;
export type IsoDate = string; // YYYY-MM-DD
export type IsoDateTime = string;

/** 8 блоков карты жизни. Тексты блоков и вопросы — content/questions (V0). */
export const LIFE_BLOCKS = [
  "roots", // Корни: родители, деды, откуда семья
  "childhood", // Детство: дом, игры, еда, первые воспоминания
  "youth", // Школа и юность
  "work", // Работа и дело жизни
  "love", // Любовь и своя семья
  "hardship", // Трудные времена и как их пережили
  "traditions", // Традиции, праздники, кухня, язык (корё мар)
  "legacy", // Наказ потомкам — «Слова деда»
] as const;
export type LifeBlock = (typeof LIFE_BLOCKS)[number];

/** skipped — ответ-отказ («не хочу отвечать»): запись сохранена, вопрос пропущен, главой не становится. */
export type StoryStatus = "uploaded" | "transcribing" | "editing" | "translating" | "ready" | "failed" | "skipped";
export type BookStatus = "draft" | "building" | "ready" | "failed";
export type SessionMode = "family" | "kiosk";
export type DemoOrderStatus = "created" | "paid_demo" | "cancelled";

// ── Языки (#230, docs/v2/LANGUAGES.md §1; реестр — lib/i18n/languages.ts, Д1c) ────────────────
/** Язык текста главы / книги (ISO 639-1): слой book реестра языков, сейчас "ru" | "ko" | "kk". */
export type BookLang = ListedLang<"book">;
/** Язык рассказа: слой spoken реестра, сейчас "ru" | "kk" | "koryo" (koryo — корё мар, вместе с ru — как сейчас). */
export type SpokenLang = ListedLang<"spoken">;
/** Значения по умолчанию = сегодняшний продукт (как в миграции 20261127180000). */
export const DEFAULT_BOOK_LANGS: readonly BookLang[] = ["ru", "ko"];
export const DEFAULT_SPOKEN_LANGS: readonly SpokenLang[] = ["ru", "koryo"];
export const DEFAULT_CULTURE_PACKS: readonly string[] = ["general", "koryo"];

export type StoryTextOrigin = "ai" | "family" | "proofread";
export type StoryTextStatus = "ready" | "review" | "approved";

/** Текст главы на одном языке (story_texts). Колонки stories (text_ru / *_ko) — зеркало для ru и ko. */
export interface StoryText {
  story_id: Uuid;
  lang: BookLang;
  title: string | null;
  text: string | null;
  quote: string | null;
  origin: StoryTextOrigin;
  status: StoryTextStatus;
  /** Л4e (#1323): строка — оригинал истории на языке рассказа (после редактора). Нет / false — перевод или правка. */
  is_original?: boolean;
  /** Л4e (#1322): хэш оригинала, с которого сделана строка (перевод / правка); null — до Л4e. */
  source_hash?: string | null;
  updated_at: IsoDateTime;
}

/** Порядок статусов конвейера истории (failed — терминальный из любого шага). */
export const STORY_PIPELINE: readonly StoryStatus[] = ["uploaded", "transcribing", "editing", "translating", "ready"];

export interface Family {
  id: Uuid;
  name: string;
  access_token: string;
  gift_date: IsoDate | null;
  source: SessionMode;
  contact: string | null;
  archive_consent: boolean;
  is_demo: boolean;
  /** #223: флаги функций, включённые этой семье (имена из lib/flags/registry.ts). В базе `text[] not null default '{}'`;
   *  в типе необязательно — объекты в памяти и фикстуры демо его не задают (= пусто). */
  labs?: string[];
  /** #230: языки книги, первый — основной. В базе `text[] not null default '{ru,ko}'`; нет в объекте — DEFAULT_BOOK_LANGS. */
  book_langs?: BookLang[];
  /** #230: культурные пакеты вопросов (general + слои). В базе default '{general,koryo}'; нет — DEFAULT_CULTURE_PACKS. */
  culture_packs?: string[];
  /** Чат 2C-1 (флаг family_region): страна рассказчика, ISO 3166-1 alpha-2 (KZ…; ZZ — другое). Нет колонки / не указан — null или нет поля. */
  region?: string | null;
  /** А2г: регион данных (id из lib/regions: eu, kz1, ru1), где физически лежат данные семьи. До миграции — нет поля. */
  data_region?: string;
  /** Чат G3 (флаг welcome_intro, #840): звук приветствия рассказчика реально пошёл. Нет колонки / не было — null или нет поля. */
  welcome_autoplayed_at?: IsoDateTime | null;
  /** Чат G3 (#840): нажали «К первому вопросу» — приветствие больше не показывается. */
  welcome_done_at?: IsoDateTime | null;
  /**
   * Р3б (флаг family_tree): кто включил «показывать рассказчику древо семьи» (id аккаунта). Действует, пока он владелец книги;
   * null / нет поля — выключено. Читает и пишет только lib/db/links.
   */
  narrator_tree_by?: string | null;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

export interface Storyteller {
  id: Uuid;
  family_id: Uuid;
  name: string;
  name_ko: string | null;
  birth_year: number | null;
  death_year: number | null;
  birth_place: string | null;
  photo_url: string | null;
  consent_audio_url: string | null;
  consent_at: IsoDateTime | null;
  /** #230: язык рассказа. В базе `text[] not null default '{ru,koryo}'`; нет в объекте — DEFAULT_SPOKEN_LANGS. */
  spoken_langs?: SpokenLang[];
  /** #235: человек древа (family_entities), который этот рассказчик. Нет колонки / не связан — null или нет поля. */
  entity_id?: Uuid | null;
  /**
   * #415: пол рассказчика (`storytellers.gender`, миграция 20261201120000): f | m | null. Нет колонки / не указан — null или
   * нет поля; тогда подписи берут пол из сущности древа или из русских ответов (lib/book/narrator.ts), иначе нейтрально.
   */
  gender?: TreeGender | null;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

export interface InterviewState {
  current_question_id?: string;
  followups_asked?: number;
  covered_blocks?: LifeBlock[];
  skipped_question_ids?: string[];
  later_question_ids?: string[];
}

export interface Session {
  id: Uuid;
  family_id: Uuid;
  storyteller_id: Uuid;
  mode: SessionMode;
  volunteer_id: Uuid | null;
  state: InterviewState;
  started_at: IsoDateTime;
  ended_at: IsoDateTime | null;
}

/** Факт для карты жизни (и будущего древа). */
export interface StoryFact {
  type: "person" | "place" | "date" | "event";
  value: string;
  year?: number;
  relation?: string; // для person: «мать», «брат»…
}

export interface FollowUp {
  question: string;
  answer: string;
  /** #98: запись-уточнение (stories.id с parent_story_id), из которой пришёл ответ, — чтобы не приклеить её дважды */
  story_id?: Uuid;
  /**
   * #715 (флаг multi_topic): это ответ на экскурсию — уточнение о пункте ДРУГОЙ главы (id пункта костяка: «T1»). Пишет
   * интервью при записи ответа; сборщик по отметке переносит ответ в главу пункта (без неё — угадывает по тексту вопроса).
   */
  excursion_item?: string;
}

/**
 * #140: ответ засчитан до расшифровки (#107) — полноту проверяет конвейер после расшифровки.
 * pending — ждёт проверки; ask — минимума не хватает, интервью задаст `text` в конце раздела или в следующей сессии.
 * Проверено и хватает / уточнение задано — null.
 */
export interface DeferredFollowup {
  status: "pending" | "ask";
  question_id: string;
  /** Готовый текст уточнения (только для ask) */
  text?: string;
  checked_at?: IsoDateTime;
}

export interface Story {
  id: Uuid;
  family_id: Uuid;
  storyteller_id: Uuid;
  session_id: Uuid | null;
  /** Голосовой ответ на уточнение: ссылка на основную историю. Такая запись только расшифровывается
   *  (transcript уходит в followups основной), главой не становится. null — обычная история. */
  parent_story_id: Uuid | null;
  question_id: string | null;
  block: LifeBlock | null;
  audio_url: string | null;
  duration_sec: number | null;
  transcript: string | null;
  text_ru: string | null;
  text_ko: string | null;
  title: string | null;
  title_ko: string | null;
  quote: string | null;
  quote_ko: string | null;
  facts: StoryFact[];
  followups: FollowUp[];
  status: StoryStatus;
  error: string | null;
  sort_order: number | null;
  /** Сколько раз kick-stuck перезапускал историю (после 3 → failed). Нет в старых строках — 0. */
  kick_attempts?: number;
  /** #140: отложенная проверка полноты (stories.deferred_followup jsonb). Нет в старых строках / до миграции — null. */
  deferred_followup?: DeferredFollowup | null;
  /** Шаг конвейера сейчас выполняется с этого момента (аренда 65 с); null — никто не работает. */
  step_started_at?: IsoDateTime | null;
  /** #320: ответ на уточнение дописан в followups, а в тексте главы его ещё нет (снимает пересборка с edit). Нет до миграции — false. */
  addition_pending?: boolean;
  /**
   * #485 (флаг book_assembler): формулировка вопроса, которая прозвучала в интервью (с вплетённым именем, уточнение
   * вместо вопроса заново). Нет в старых строках / до миграции / без флага — null: вопрос банка по question_id.
   */
  question_text?: string | null;
  /**
   * #677 (флаг multi_topic): какие пункты костяка вне своего вопроса задел ответ (`touched` проверки полноты, основной ответ
   * и ответы на уточнения). Нет до миграции / без флага — null.
   */
  touched?: StoryTouched[] | null;
  /** #677 C (флаг multi_topic): куски ответа о других главах — для сборщика (M2) и секунды аудио. Нет — null. */
  fragments?: StoryFragment[] | null;
  /** #677 D (флаг long_record): части записи до 20 минут, по 5 минут (M4). Нет — null: запись одним файлом. */
  audio_parts?: StoryAudioPart[] | null;
  /**
   * asr_v2 (флаг asr_v2): живая расшифровка — её слышал диалог интервью; `transcript` тогда — книжная (вторая расшифровка,
   * шаг transcribe_book). Нет до миграции / без флага / книжная не удалась — null: расшифровка одна, в `transcript`.
   */
  transcript_live?: string | null;
  /** asr_v2: места книжной расшифровки, где модель не уверена (≤ 5). Нет — null. */
  asr_unsure?: AsrUnsure[] | null;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

/** asr_v2: сомнительное место книжной расшифровки (= элемент `unsure` ответа шага transcribe_book). */
export interface AsrUnsure {
  /** Как записано в расшифровке */
  heard: string;
  /** Что, вероятно, сказано («совхоз» при «Софрос»); пусто — догадки нет */
  suggestion: string;
  /** Почему сомнение — коротко, по-русски */
  reason: string;
  /** Предложение расшифровки с этим местом — чтобы найти его в тексте */
  sentence: string;
}

/** #677 A: пункт костяка вне текущего вопроса, задетый ответом (= элемент `touched` ответа completeness). */
export interface StoryTouched {
  /** Пункт костяка: «Y6» */
  item: string;
  /** Вопрос банка пункта: «youth-06» */
  questionId?: string;
  level: "full" | "partial";
  /** ≤ 3 пункта минимума, которых нет */
  missing: string[];
  /** ≤ 120 знаков словами рассказчика — для «Вы рассказывали: «…»» */
  cue: string;
  /** Первые и последние ≤ 8 слов куска дословно из ответа */
  quote: { start: string; end: string };
  /** Запись, в чьём ответе нашлось (уточнение — своя запись с parent_story_id); нет — сама история */
  story_id?: Uuid;
}

/**
 * #677 C (M2 уточняет поля своим PR через Z6): кусок рассказа о другой главе. Строится из `touched.quote` по расшифровке,
 * переносится на текст после редактора; не нашли надёжно — куска нет (остаётся в исходной главе).
 */
export interface StoryFragment {
  /** Пункт костяка, о котором кусок */
  item: string;
  /** Глава, куда кусок переносится */
  block: LifeBlock;
  quote: { start: string; end: string };
  /** Текст куска после редактора (то, что уходит в чужую главу) */
  text?: string;
  /** Секунды в исходном аудио (вторая очередь); нет — играем весь рассказ */
  start_sec?: number | null;
  end_sec?: number | null;
}

/** #677 D (M4 уточняет поля своим PR через Z6): часть длинной записи — кусок до 5 минут, грузится по ходу записи. */
export interface StoryAudioPart {
  /** Номер части с 0 */
  index: number;
  /** Путь в бакете audio */
  audio_url: string;
  duration_sec?: number | null;
  /** Расшифровка части (склейка частей = stories.transcript) */
  transcript?: string | null;
  status?: "uploaded" | "transcribing" | "ready" | "failed";
}

/** #447: статус главы сборщика (book_chapters.status). Показывать можно только ready. */
export type BookChapterStatus = "assembling" | "checking" | "translating" | "ready" | "rejected" | "failed";

/**
 * #447 (docs/v2/BOOK_ASSEMBLER.md §3.4, флаг book_assembler): глава = раздел карты жизни одним связным текстом из историй.
 * Строка на (семья, рассказчик, раздел, язык): ru — сборка, остальные языки книги — перевод главы целиком.
 */
export interface BookChapter {
  id: Uuid;
  family_id: Uuid;
  storyteller_id: Uuid;
  block: LifeBlock;
  lang: BookLang;
  /** Подзаголовок главы из слов рассказчика */
  title: string | null;
  /** Абзацы через пустую строку; абзац со строками через одиночный перевод строки — «лесенка» предков */
  text: string | null;
  /** Порядок историй в главе (stories.id) */
  story_order: Uuid[];
  /** Подзаголовки по пунктам костяка: перед абзацем № paragraph (с 0) */
  captions: { paragraph: number; text: string; item: string }[];
  epigraph: string | null;
  source_hash: string;
  scores: Record<string, unknown>;
  checks: { check: string; severity: string; detail: string }[];
  /** Пустые must-пункты костяка */
  gaps: { item: string; title: string; questions: string[] }[];
  status: BookChapterStatus;
  error: string | null;
  attempts: number;
  /**
   * Волна 3a (§3.7): связка с предыдущей главой — 1–2 фразы от первого лица перед текстом главы (у перевода — её перевод).
   * null / нет колонки (до миграции 20261201233000) — связки нет, глава показывается без неё.
   */
  link?: string | null;
  /** Из чего сделана связка (хэш предыдущей главы + этой + версия правил); у перевода — хэш русской связки */
  link_hash?: string | null;
  /** Проверка главы человеком в /admin/chapters; null — решения нет, показ по статусу */
  review?: ChapterReview | null;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

/**
 * Волна 3a: решение человека о показе главы (/admin/chapters). stories — готовую главу показывать рассказами;
 * chapter — отклонённую (только по связности или голосу) всё равно показать главой. Действует, пока глава не пересобрана
 * (hash = source_hash сборки, о которой решение).
 */
export interface ChapterReview {
  show: "stories" | "chapter";
  /** Кто решил (имя из формы админки) */
  by: string;
  at: IsoDateTime;
  hash: string;
  /** Статус главы в момент решения */
  was?: string;
}

export interface Book {
  id: Uuid;
  family_id: Uuid;
  status: BookStatus;
  title: string | null;
  cover: Record<string, unknown>;
  pdf_url: string | null;
  page_count: number | null;
  error: string | null;
  built_at: IsoDateTime | null;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

export interface Extra {
  id: Uuid;
  family_id: Uuid;
  type: "tale" | string;
  status: string;
  data: Record<string, unknown>;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

export interface DemoOrder {
  id: Uuid;
  family_id: Uuid;
  product: "digital" | "print";
  amount_kzt: number;
  extras: string[];
  status: DemoOrderStatus;
  provider: string;
  created_at: IsoDateTime;
  paid_at: IsoDateTime | null;
}

/** #306 (флаг lang_change): докупленный язык книги — строка demo_orders с product = "lang", extras = ["lang:kk"]. */
export type LangOrder = Omit<DemoOrder, "product"> & { product: "lang" };

/** #532 (флаг tales_v2): докупленная «Сказка 2.0» — строка demo_orders с product = "tale2", extras = ["tale2"]. */
export type TaleOrder = Omit<DemoOrder, "product"> & { product: "tale2" };

/**
 * #532 (флаги little_story / tales_v2): доступ семьи к сказке — таблица tale_access (миграция 20261201230000).
 * little — подарок за книгу целиком (gift) или доп, оплаченный с книгой (order); tale2 — отдельная демо-покупка (purchase).
 * rewrites_left — сколько раз ещё можно «Написать заново» (текст + картинки): после первой сказки — 1.
 */
export interface TaleAccess {
  id: Uuid;
  family_id: Uuid;
  kind: "little" | "tale2";
  source: "gift" | "order" | "purchase";
  order_id: Uuid | null;
  rewrites_left: number;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

/**
 * #306 (флаг lang_change): согласие галочкой при смене или добавлении языков книги (голос заново не пишем).
 * Таблица book_lang_consents (миграция 20261128170000): текст — ровно тот, что видела семья (consentText по новым языкам).
 */
export interface BookLangConsent {
  id: Uuid;
  family_id: Uuid;
  storyteller_id: Uuid | null;
  /** change — сменили языки до первой главы; add — докупили ещё один язык */
  reason: "change" | "add";
  from_langs: BookLang[];
  langs: BookLang[];
  text: string;
  agreed_at: IsoDateTime;
}

export interface KioskVolunteer {
  id: Uuid;
  name: string;
  active: boolean;
  created_at: IsoDateTime;
}

/** Словарь семьи (#102 / #104): люди, места, слова корё мар из глав книги. */
export type FamilyEntityKind = "person" | "place" | "word";
export type FamilyEntitySource = "auto" | "family";

/**
 * Флаг name_spelling: правка написания имени семьёй (древо / словарь) — «было → стало» (миграция 20261205150000).
 * Тексты в базе не меняются: замены применяются при показе глав, рассказов, PDF и сказок (lib/spelling).
 */
export interface FamilySpelling {
  id: Uuid;
  family_id: Uuid;
  /** Запись словаря / человек древа, у которого поменяли написание (удалили запись — null, замена остаётся) */
  entity_id: Uuid | null;
  from_ru: string | null;
  to_ru: string | null;
  from_ko: string | null;
  to_ko: string | null;
  /** Где поправили: names — словарь имён, tree — древо */
  source: "names" | "tree";
  created_at: IsoDateTime;
}

export interface FamilyEntity {
  id: Uuid;
  family_id: Uuid;
  kind: FamilyEntityKind;
  name_ru: string;
  name_ko: string | null;
  /**
   * #298 / #332: написание по-казахски (миграция 20261128140000): правит семья или учится по первой главе RU + KZ.
   * Необязательное — до миграции и в фикстурах его нет.
   */
  name_kk?: string | null;
  /** Кем ИИ его понял: «сосед, друг детства», «посёлок, где родился рассказчик» */
  description: string | null;
  /** В каких главах встречается */
  story_ids: Uuid[];
  /** auto — заполнила сборка глав; family — поправила семья (автоматика не перезаписывает) */
  source: FamilyEntitySource;
  updated_at: IsoDateTime;
  /** #235 древо: годы жизни (правит семья). Необязательные — до миграции и в фикстурах их нет. */
  birth_year?: number | null;
  death_year?: number | null;
  /** #235 древо: f / m — для подписей «мама / папа»; авто — из слова родства, семья — «он / она». */
  gender?: TreeGender | null;
  /** #235 древо: «это один человек» — на древе запись показывается как same_as (в словаре остаётся). */
  same_as?: Uuid | null;
  /** #269 древо: путь фото человека в бакете photos (`<family>/people/<entity>.jpg`); пусто — инициал. */
  photo_url?: string | null;
  /** #457 древо: где родился(-ась) — вписывает семья на листе человека (миграция 20261202010000). До миграции нет. */
  birth_place?: string | null;
  /**
   * Р5а (ROD.md §10.8): «умер, год неизвестен» (миграция 20261223000100). Нет ни отметки, ни года смерти — человек живой.
   * Чтение древа (lib/db/tree) колонку не берёт: отметки отдаёт lib/db/rod (только для показа Роду).
   */
  deceased?: boolean;
}

export type TreeGender = "f" | "m";
export type FamilyRelationKind = "parent" | "spouse" | "sibling";

/** #235: ребро древа. parent: from — родитель, to — ребёнок; spouse / sibling — без направления. */
export interface FamilyRelation {
  id: Uuid;
  family_id: Uuid;
  from_entity_id: Uuid;
  to_entity_id: Uuid;
  kind: FamilyRelationKind;
  /** auto — собрала автоматика; family — поправила семья (автоматика человека с такими рёбрами не трогает) */
  source: FamilyEntitySource;
  created_at: IsoDateTime;
}

/**
 * Р3а (флаг family_tree, ROD.md §3): скрепка «это один человек» между людьми двух книг. Книги не меняются. Пара хранится один раз
 * (person_a < person_b); rejected — «Нет, разные» или «Разъединить»: автоматика её не вернёт.
 */
export interface PersonLink {
  id: Uuid;
  /** Слой, для которого скрепка. Пока только «семья» — книги одного владельца. */
  scope: "family";
  family_a: Uuid;
  person_a: Uuid;
  family_b: Uuid;
  person_b: Uuid;
  /** auto — правила А, Б, В; manual — решил владелец */
  origin: "auto" | "manual";
  state: "active" | "rejected";
  /** Аккаунт, который связал или решил; аккаунт удалён — null */
  created_by: Uuid | null;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

// ---------------- Р5а: Род (флаг rod_v1, docs/v3/ROD.md §8, §9.1). Имён и текстов в этих строках нет, только id. ----------------

/** requested — ждёт «Да, это наши»; paused — книга в другом регионе (§8.6), связи хранятся, показа нет. */
export type RodMemberState = "requested" | "active" | "paused";
/** Что книга показывает Роду: всё древо или только линию общего предка (§3.3). В двух Родах — всегда anchor_line. */
export type RodMode = "all" | "anchor_line";

export interface RodMember {
  rod_id: Uuid;
  family_id: Uuid;
  state: RodMemberState;
  mode: RodMode;
  /** Поручитель — книга, которая подтвердила; своя же книга — основатель; null — поручителя не стало, назначит сервер. */
  sponsor_family: Uuid | null;
  hide_children: boolean;
  requested_at: IsoDateTime;
  /** null, пока не подтвердили */
  joined_at: IsoDateTime | null;
}

/** Скрепка Рода (rod_links): одна пара людей может быть скреплена в двух Родах, поэтому не person_links. anchor — общий предок, от него считается линия. */
export interface RodLink {
  id: Uuid;
  rod_id: Uuid;
  family_a: Uuid;
  person_a: Uuid;
  family_b: Uuid;
  person_b: Uuid;
  origin: "manual" | "anchor";
  /** pending — ждёт вторую семью; paused — человек вне линии предка, другой стороне не показываем */
  state: "active" | "pending" | "paused" | "rejected";
  /** Книга, которая предложила */
  proposed_family: Uuid | null;
  created_by: Uuid | null;
  confirmed_by: Uuid | null;
  created_at: IsoDateTime;
}

export interface RodInvite {
  id: Uuid;
  family_id: Uuid;
  /** Общий предок в книге пригласившего */
  anchor_person: Uuid;
  rod_id: Uuid | null;
  separate: boolean;
  created_by: Uuid | null;
  created_at: IsoDateTime;
  expires_at: IsoDateTime;
  revoked_at: IsoDateTime | null;
  used_at: IsoDateTime | null;
  used_by: Uuid | null;
}

/** «Кто он вашему рассказчику?» (случай 10) */
export interface RodKinClaim {
  id: Uuid;
  rod_id: Uuid;
  family_id: Uuid;
  storyteller_id: Uuid;
  target_family: Uuid;
  target_person: Uuid;
  kin: string;
  created_by: Uuid | null;
  created_at: IsoDateTime;
}

/**
 * Семью исключили из Рода (§8.5, #1766): вернуть её может только исключившая семья. account_id — владелец исключённой книги в тот день: с другой
 * своей книгой он тоже не вернётся. Имён и причин нет.
 */
export interface RodExclusion {
  rod_id: Uuid;
  family_id: Uuid;
  account_id: Uuid | null;
  by_family: Uuid;
  created_at: IsoDateTime;
}

/** Подсказка родни (логика — Р5д). text_enc — шифртекст ключом книги to_family. */
export interface RodHint {
  id: Uuid;
  rod_id: Uuid;
  from_family: Uuid;
  to_family: Uuid;
  person_id: Uuid;
  text_enc: string;
  state: "pending" | "accepted" | "rejected";
  created_by: Uuid | null;
  created_at: IsoDateTime;
  decided_at: IsoDateTime | null;
}

export type RodEventType =
  | "requested"
  | "confirmed"
  | "declined"
  | "expired"
  | "joined"
  | "left"
  | "excluded"
  | "split"
  | "two_rods"
  | "sponsor"
  | "line_only"
  | "owner_changed"
  | "paused"
  | "resumed"
  | "link_proposed"
  | "link_confirmed"
  | "link_removed"
  | "hint"
  | "reminded_24"
  | "reminded_72";

/** Журнал для уведомлений: family_id — кому, about_family — о какой книге. Имён и причин нет. */
export interface RodEvent {
  id: Uuid;
  type: RodEventType;
  rod_id: Uuid | null;
  family_id: Uuid;
  about_family: Uuid | null;
  /** Сколько людей стало не видно; null — не считали */
  people: number | null;
  created_at: IsoDateTime;
  notified_at: IsoDateTime | null;
}

/** Согласие для Рода с версией текста (§10.8): warning — владелец принял предупреждение, person — согласие человека. */
export interface RodConsent {
  id: Uuid;
  family_id: Uuid;
  person_id: Uuid | null;
  kind: "warning" | "person";
  text_version: string;
  account_id: Uuid | null;
  created_at: IsoDateTime;
  revoked_at: IsoDateTime | null;
}

/** «Уберите меня» (§10.5, логика — Р5е) */
export interface PersonRequest {
  id: Uuid;
  family_id: Uuid;
  person_id: Uuid | null;
  state: "open" | "hidden" | "removed" | "operator" | "closed";
  created_at: IsoDateTime;
  owner_due_at: IsoDateTime;
  reminded_at: IsoDateTime | null;
  decided_at: IsoDateTime | null;
  answered_at: IsoDateTime | null;
  /** Письмо владельцу о просьбе ушло */
  notified_at: IsoDateTime | null;
}

/** Счётчик скидок Рода (§11.1, логика — Р6а) */
export interface RodDiscount {
  id: Uuid;
  rod_id: Uuid;
  family_id: Uuid | null;
  order_id: Uuid | null;
  created_at: IsoDateTime;
  /** Кто пригласил и кому скидка — на день скидки: счёт идёт и по ним, не только по Роду (#1765) */
  sponsor_family: Uuid | null;
  sponsor_account: Uuid | null;
  account_id: Uuid | null;
  /** Пока семья платит, место занято до этого времени */
  held_until: IsoDateTime | null;
}

/** Зачёт Рода (§11.3, логика — Р6а): один на аккаунт. */
export interface RodCredit {
  id: Uuid;
  account_id: Uuid;
  family_id: Uuid;
  rod_id: Uuid | null;
  order_id: Uuid;
  amount_kzt: number;
  state: "pending" | "active" | "used" | "burned" | "expired";
  created_at: IsoDateTime;
  activated_at: IsoDateTime | null;
  expires_at: IsoDateTime | null;
  /** На что потрачен или где сейчас применён (state active и held_until впереди) */
  used_order_id: Uuid | null;
  held_until: IsoDateTime | null;
}

/** Вопрос из банка (V0 заполняет content/questions/bank.ts). */
export interface Question {
  id: string; // например "childhood-03"
  block: LifeBlock;
  ru: string;
  ko: string;
  /** #230: текст на казахском (пакеты с kk, после флага spoken_kk) */
  kk?: string;
  /** Минимум полноты ответа: «кто», «когда», «где», «что произошло», «живая деталь или чувство» */
  minimum: string[];
}

// ---------------- #232: проверка перевода носителем (/review/<токен>) ----------------

/** Языковая пара «откуда-куда», которую проверяет носитель. */
export type ReviewPair = "ru-ko" | "ru-kk";
export const REVIEW_PAIRS: readonly ReviewPair[] = ["ru-ko", "ru-kk"];
/** texts — главы бок о бок; questions — тексты вопросов банка. */
export type ReviewMode = "texts" | "questions";
export const REVIEW_AXES = ["meaning", "grammar", "natural", "respect", "names"] as const;
export type ReviewAxis = (typeof REVIEW_AXES)[number];
/** Оценки 1–5; нет оси — не оценено. */
export type ReviewRatings = Partial<Record<ReviewAxis, number>>;

// Л1e (#1273, флаг review_v2): проверка носителями v2 — задание проверяет СЛОЙ ЯЗЫКА (а не пару перевода).
// Исходник всегда ru; в review_links.pair — «ru-<целевой язык>», в review_links.kind — тип задания (docs/LANGUAGES.md §5).
/** Целевой язык задания v2 (реестр языков: ru, kk, ko, en, uk, tr — ТР4). */
export type ReviewTaskLang = "ru" | "kk" | "ko" | "en" | "uk" | "tr";
export const REVIEW_TASK_LANGS: readonly ReviewTaskLang[] = ["ru", "kk", "ko", "en", "uk", "tr"];
/** Что проверить: phrases — фразы (текст + голос), ui — строки интерфейса, book — перевод книги (исходник ru). */
export type ReviewTaskType = "phrases" | "ui" | "book";
export const REVIEW_TASK_TYPES: readonly ReviewTaskType[] = ["phrases", "ui", "book"];
/** Размер сессии: S — 10 карточек, M — 20, L — 40. */
export type ReviewTaskSize = "S" | "M" | "L";
export const REVIEW_TASK_SIZES: Readonly<Record<ReviewTaskSize, number>> = { S: 10, M: 20, L: 40 };
/** Ответ на карточку v2: 👍 «Звучит нормально» · ✏️ «Поправить» · ❓ «Не понял». */
export type ReviewVerdict = "ok" | "fix" | "unclear";
/** Отметки голоса: ударение · произношение · интонация · темп. */
export type ReviewVoiceMark = "stress" | "pronunciation" | "intonation" | "tempo";
export const REVIEW_VOICE_MARKS: readonly ReviewVoiceMark[] = ["stress", "pronunciation", "intonation", "tempo"];

/** Ссылка носителя. Токен — только в самой ссылке; в базе — sha256. */
export interface ReviewLink {
  id: Uuid;
  pair: ReviewPair;
  mode: ReviewMode;
  /** Инициалы проверяющего */
  reviewer_label: string;
  /** demo | bank | eval:<имя> */
  items_set: string;
  expires_at: IsoDateTime;
  revoked_at: IsoDateTime | null;
  created_at: IsoDateTime;
}

/** Что показали носителю: всегда вымышленный текст (eval-персонаж, демо, вопрос банка). */
export interface ReviewItem {
  id: Uuid;
  link_id: Uuid;
  position: number;
  /** Л1e (флаг review_v2): phrase — фраза (вопрос банка / фраза движка), ui_string — строка словаря интерфейса */
  kind: "chapter" | "question" | "phrase" | "ui_string";
  source_lang: BookLang;
  target_lang: BookLang;
  title: string | null;
  source_text: string;
  model_text: string;
  prompt_version: string | null;
  /** kim / demo:kim / bank:general — не семья */
  persona: string;
}

/** Отзыв: paragraph = -1 — на весь текст (оценки, комментарий, пропуск), 0… — правка абзаца. */
export interface ReviewFeedback {
  item_id: Uuid;
  paragraph: number;
  edited_text: string | null;
  ratings: ReviewRatings;
  comment: string | null;
  skipped: boolean;
  updated_at: IsoDateTime;
}
