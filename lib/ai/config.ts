// Значения роутера по умолчанию. Источник правды в проде — таблицы ai_routes / ai_providers
// (меняются в админке /admin/ai без деплоя). Эти значения используются, если строки в базе нет
// или база не настроена, и должны совпадать с сидом в supabase/migrations/20261122000000_init.sql.
import type { AiProviderName, AiStep } from "./types";

export interface RouteEntry {
  provider: AiProviderName;
  model: string;
  /** Бесплатная квота запросов в сутки для этой модели (нет — без лимита) */
  daily_limit?: number;
  /** Доля квоты, после которой роутер переходит к следующему (0.9 = 90%) */
  threshold?: number;
}

export interface Route {
  step: AiStep;
  providers: RouteEntry[];
  pinned_provider: AiProviderName | null;
  timeout_ms: number;
  enabled: boolean;
}

export interface ProviderSettings {
  provider: AiProviderName;
  enabled: boolean;
  paid: boolean;
  daily_budget_usd: number | null;
  monthly_budget_usd: number | null;
  cooldown_minutes: number;
}

export const DEFAULT_THRESHOLD = 0.9;

// Живые модели прода (миграции маршрутов: restore 25.11, tale_v2, assemble, pronounce, quality_bank_check, tale_plan — «прод и
// staging: gemini-3.5-flash-lite / gemini-3.6-flash / gpt-5.4-mini»). gemini-2.5-* Google снял: eval без EVAL_DB_URL падал на
// HTTP 404 (persona_reply). Сид новой базы в миграциях ещё называет 2.5 — config.test сводит их к живым именам (LIVE_MODELS).
const FLASH_LITE: RouteEntry = { provider: "gemini", model: "gemini-3.5-flash-lite", daily_limit: 500, threshold: 0.9 };
const FLASH: RouteEntry = { provider: "gemini", model: "gemini-3.6-flash", daily_limit: 20, threshold: 0.9 };
// #105: gpt-5-mini OpenAI помечает устаревающим → резерв gpt-5.4-mini (быстрее, дороже: $0.75 / $4.50 за 1M)
const OPENAI_TEXT: RouteEntry = { provider: "openai", model: "gpt-5.4-mini" };

const route = (step: AiStep, providers: RouteEntry[], timeout_ms: number): Route => ({
  step,
  providers,
  pinned_provider: null,
  timeout_ms,
  enabled: true,
});

export const DEFAULT_ROUTES: Record<AiStep, Route> = {
  transcribe: route("transcribe", [FLASH_LITE, FLASH, { provider: "openai", model: "gpt-4o-transcribe" }], 45_000),
  edit: route("edit", [FLASH_LITE, FLASH, OPENAI_TEXT], 30_000),
  translate: route("translate", [FLASH_LITE, FLASH, OPENAI_TEXT], 30_000),
  // #178: ответ интервью ждёт эти два шага — второй моделью Flash (1–2 с), не gpt (медиана 8 с); таймаут 7 с вместо 12
  completeness: route("completeness", [FLASH_LITE, FLASH, OPENAI_TEXT], 7_000),
  next_question: route("next_question", [FLASH_LITE, FLASH, OPENAI_TEXT], 7_000),
  tale: route("tale", [FLASH_LITE, FLASH, OPENAI_TEXT], 40_000),
  // «Сказка 2.0» (TALES §4): аллегория на 10 страниц с героями и моралью — сначала Flash (сочиняет связный сюжет и держит
  // структуру ответа), Flash-Lite — запасной, потом платный резерв. 35 с на попытку: функция живёт 60 с, сказка зовёт шаг
  // с deadline 55 с — если Flash не успел, Flash-Lite ещё успевает ответить (≈ 12 с на 10 страниц).
  tale_v2: route("tale_v2", [FLASH, FLASH_LITE, OPENAI_TEXT], 35_000),
  // gpt-image-1 OpenAI снял («The model 'gpt-image-1' does not exist», seed-fixture 23.11) → gpt-image-2, резерв gpt-image-1.5.
  // 45 с < лимита функции 60 с: если художник не успел, сказка успевает поставить картинку из набора.
  illustrate: route("illustrate", [{ provider: "openai", model: "gpt-image-2" }, { provider: "openai", model: "gpt-image-1.5" }], 45_000),
  persona_reply: route("persona_reply", [FLASH_LITE, OPENAI_TEXT], 20_000),
  // #498 (решение Данила 01.12): судья «Связности» главы — gpt-5.4-mini: главу теперь собирает Flash, а оценщик — не та
  // модель, что собирала (§3.5). Дальше по маршруту — Flash и Flash-Lite; ту, что собирала главу, сборщик исключает сам
  // (RunOptions.avoidModels, lib/book/assemble/job.ts). eval голоса (scripts/eval.ts) берёт из маршрута только Flash-Lite
  // (eval/store.ts) — его судья и «до / после» не меняются.
  judge: route("judge", [OPENAI_TEXT, FLASH, FLASH_LITE], 40_000),
  // ОТК #609 (решение Данила 03.12): попарный судья «глава против рассказов» — gpt-5.4 первым, gpt-5.4-mini запасным.
  // Замер 03.12 (72 захода на судью): gpt-5.4 втрое тише (σ 0,08–0,12 против 0,24–0,26) и почти не голосует за
  // рассказы по шуму (1 из 72 против 11 из 72) — а ответ «рассказы» под judge_pairwise скрывает главу. Gemini в
  // маршруте нет нарочно: Flash — семья сборщика. Оба недоступны — глава «ждёт оценщика», шаг повторит таймер.
  judge_pairwise: route("judge_pairwise", [{ provider: "openai", model: "gpt-5.4" }, OPENAI_TEXT], 40_000),
  // #677 C.5 (флаг multi_topic): секунды кусков — метки слов whisper-1 (≈ $0,006 / мин), только истории с перенесёнными
  // кусками, ответ кэшируется по аудио (ai_cache). 50 с — запись до 20 минут; функция сборки живёт 60 с.
  align: route("align", [{ provider: "openai", model: "whisper-1" }], 50_000),
  // I11: обратный перевод — сначала ДРУГАЯ модель (Flash), чем у translate.
  back_translate: route("back_translate", [FLASH, OPENAI_TEXT, FLASH_LITE], 60_000),
  // #352: банк проверок — самая сильная модель OpenAI, которую видит ключ (gpt-5.5 → 404 → gpt-5.4 → gpt-5.4-mini).
  // Только /admin/quality на staging; 50 с — чтобы «Сгенерировать N» уложилась в лимит функции 60 с.
  quality_generate: route(
    "quality_generate",
    [{ provider: "openai", model: "gpt-5.5" }, { provider: "openai", model: "gpt-5.4" }, OPENAI_TEXT],
    50_000,
  ),
  // #354: разбор отзывов — та же самая сильная модель; 45 с — несколько вызовов «Разобрать сейчас» в лимит функции 60 с
  quality_analyze: route(
    "quality_analyze",
    [{ provider: "openai", model: "gpt-5.5" }, { provider: "openai", model: "gpt-5.4" }, OPENAI_TEXT],
    45_000,
  ),
  // #478: оценщик «живая речь» текстов банка — дёшево: Flash-Lite → Flash → платный резерв (как pronounce). Только
  // /admin/quality и quality-run на staging; 20 с — «Сгенерировать N» зовёт его после quality_generate в той же функции.
  quality_bank_check: route("quality_bank_check", [FLASH_LITE, FLASH, OPENAI_TEXT], 20_000),
  // #524 (решение Данила 01.12, вечер): сборка главы — Flash-Lite первым, Flash — резерв, потом платный резерв. По eval
  // #511 / #524 Flash и GPT-5.4 не лучше Flash-Lite сверх шума оценщика (±0,25), а дороже в 2–5 раз (было: Flash первым, #498).
  // Оценщик (judge) — gpt-5.4-mini и никогда не та модель, что собрала главу. 50 с — один вызов в своей функции
  // (лимит 60 с), повтор с замечанием проверок — отдельным заходом.
  assemble: route("assemble", [FLASH_LITE, FLASH, OPENAI_TEXT], 50_000),
  // #572 (флаг question_voice): озвучка вопросов. Gemini 3.8 Flash TTS (Interactions API, 130+ языков, русский — в списке),
  // запасной — 3.1 Flash TTS Preview (generateContent). OpenAI TTS (gpt-4o-mini-tts, tts-1) в маршрут не ставим: OpenAI
  // закрывает их 06.01.2027, замены для /v1/audio/speech нет. Голос другого провайдера посреди интервью — хуже, чем голос
  // браузера: его и играет клиент, если синтез не успел (1,5 с). 25 с — библиотека и живой синтез идут в фоне.
  // #593: в маршруте — все модели кандидатов голоса; lib/voice зовёт только выбранную (avoidModels), без смешивания голосов
  // #632: первой — та же gemini-3.8-flash-tts через Vertex AI (провайдер vertex): у ключа AI Studio (Tier 1) суточный лимит
  // 100 запросов к модели TTS, у проекта Vertex его нет (проба 03.12: 130 из 130). Модель и голос те же → хэши клипов
  // библиотеки не меняются; Vertex не настроен / упал / остывает — следующая запись, тот же голос через ключ Gemini API.
  tts: route(
    "tts",
    [
      { provider: "vertex", model: "gemini-3.8-flash-tts" },
      { provider: "gemini", model: "gemini-3.8-flash-tts" },
      { provider: "gemini", model: "gemini-3.8-flash-lite-tts" },
      { provider: "openai", model: "gpt-4o-mini-tts" },
      { provider: "gemini", model: "gemini-3.1-flash-tts-preview" },
    ],
    25_000,
  ),
  // #572: ударение в именах и местах — дешёвый текстовый шаг, как completeness: Flash-Lite → Flash → платный резерв.
  pronounce: route("pronounce", [FLASH_LITE, FLASH, OPENAI_TEXT], 15_000),
  // #711 (флаг multi_topic): разметка длинного ответа по всем главам — модель сильнее Flash-Lite (та на монолог размечала
  // треть пунктов золота #677 E). Замер 03.12 на kim-talker (PR #724): Gemini 3.6 Flash и gpt-5.4-mini равны по воротам и
  // по разметке (61–64 % и 59 %); у Flash куски ложатся в свои главы (86–100 % против 38 %), и до 31.12.2026 он дешевле —
  // он первым, gpt-5.4-mini — запасной. С 01.01.2027 Flash дорожает вдвое (PRICING_FROM) — порядок пересмотреть (#734).
  // Flash-Lite в маршруте нет нарочно: его разметку и так даёт проверка полноты — она же запасной путь, если шаг не
  // ответил. Идёт параллельно с completeness и ответа интервью не задерживает; 10 с на попытку. Имена моделей — живые
  // (как у tts и judge_pairwise): строки шага в ai_routes до migrate нет.
  touch: route("touch", [{ provider: "gemini", model: "gemini-3.6-flash" }, OPENAI_TEXT], 10_000),
  // #614: план «Сказки 2.0» — те же модели и те же 35 с на попытку, что у tale_v2 (Flash сочиняет сюжет, Flash-Lite —
  // запасной, потом платный резерв). План и текст — разные шаги задания, каждый в своей функции (лимит 60 с): шаг зовёт
  // роутер с deadline 50 с — если Flash не успел за 35 с, Flash-Lite ещё успевает ответить.
  tale_plan: route("tale_plan", [FLASH, FLASH_LITE, OPENAI_TEXT], 35_000),
  // asr_v2 (флаг asr_v2): вторая расшифровка для книги — Gemini 3.6 Flash (лучше различает похожие слова по контексту),
  // запасной — Gemini 3.5 Flash-Lite (та же модель, что живая расшифровка, но с контекстом книги). 40 с на попытку: дольше
  // конвейер не ждёт — остаётся живая (шаг ставит deadline 40 с на все попытки). Имена моделей — живые (как у touch).
  transcribe_book: route("transcribe_book", [{ provider: "gemini", model: "gemini-3.6-flash" }, { provider: "gemini", model: "gemini-3.5-flash-lite" }], 40_000),
  // Чат D (флаг chapter_polish): литературная запись главы — модель сильнее сборки (assemble — Flash-Lite первым): Gemini
  // 3.6 Flash, запасная — gpt-5.4-mini. Flash-Lite в маршруте нет нарочно: переписать главу «свободно по форме, строго по
  // фактам» — задача сильнее склейки. Судья фактов — шаг judge (gpt-5.4-mini первым) без модели, которая редактировала
  // (avoidModels). 50 с — один вызов в своём заходе (лимит функции 60 с). Имена моделей — живые (как у touch).
  polish: route("polish", [{ provider: "gemini", model: "gemini-3.6-flash" }, OPENAI_TEXT], 50_000),
  // Д8b (флаг family_recipe_v2): карточка «Рецепта семьи» из ответов блока — дешёвая модель, как у сборщика (Flash-Lite
  // первым, Flash — резерв, потом платный резерв). Один вызов на рецепт, ответ в ai_cache по хэшу входа; 20 с на попытку.
  recipe_extract: route("recipe_extract", [FLASH_LITE, FLASH, OPENAI_TEXT], 20_000),
  // Г4 (#1634): судья голоса — дубль библиотеки озвучки на вход (аудио). Gemini 3.6 Flash (не Lite: акцент при верных словах
  // — тонкая оценка). Запасного нет нарочно: у OpenAI в роутере нет чат-модели с аудио на входе (только /audio/transcriptions),
  // а Flash-Lite — другая шкала (калибровка порога — на одной модели). Без суточного лимита: daily_limit Flash (20) — на всё
  // окружение по всем шагам, а оценка библиотеки — тысячи коротких клипов; расход виден в ai_usage (шаг voice_judge).
  // 30 с на попытку (клип ≤ 60 с, обычно 2–8 с). Имя модели — живое (как у touch и polish).
  voice_judge: route("voice_judge", [{ provider: "gemini", model: "gemini-3.6-flash" }], 30_000),
};

export const DEFAULT_PROVIDERS: Record<AiProviderName, ProviderSettings> = {
  mock: { provider: "mock", enabled: true, paid: false, daily_budget_usd: null, monthly_budget_usd: null, cooldown_minutes: 0 },
  gemini: { provider: "gemini", enabled: true, paid: false, daily_budget_usd: null, monthly_budget_usd: null, cooldown_minutes: 10 },
  openai: { provider: "openai", enabled: true, paid: true, daily_budget_usd: 2, monthly_budget_usd: 10, cooldown_minutes: 10 },
  // #632: Vertex всегда платный (квоты проекта Google Cloud). Вся библиотека (≈ 320 дублей) ≈ $0,4; бюджет исчерпан —
  // роутер идёт к следующей записи маршрута (gemini, тот же голос).
  vertex: { provider: "vertex", enabled: true, paid: true, daily_budget_usd: 2, monthly_budget_usd: 10, cooldown_minutes: 10 },
};

export interface Price {
  inPerM?: number;
  outPerM?: number;
  perAudioMin?: number;
  perImage?: number;
}

/**
 * Цены, USD (для оценки стоимости в ai_usage и бюджета роутера). Считаются только у платных провайдеров (paid).
 *
 * Gemini (#194) — официальная страница Google, Standard, Paid Tier, за 1M токенов, по состоянию на 27.11.2026:
 * https://ai.google.dev/gemini-api/docs/pricing
 *   gemini-3.5-flash-lite: вход $0.30 (текст / картинка / видео / аудио — одна цена), выход $2.50 (вместе с thinking);
 *   gemini-3.6-flash: вход $0.75, выход $3.75 по 31.12.2026 (акция), с 01.01.2027 — $1.50 / $7.50 (PRICING_FROM).
 * Аудио Gemini считается токенами во входе (promptTokenCount), поэтому perAudioMin у Gemini не задаём — иначе двойной счёт.
 * Выход Gemini = candidates + thoughts (lib/ai/providers/gemini.ts → outputTokens).
 */
export const PRICING: Record<string, Price> = {
  "gemini-3.5-flash-lite": { inPerM: 0.3, outPerM: 2.5 },
  "gemini-3.6-flash": { inPerM: 0.75, outPerM: 3.75 },
  // #352: OpenAI Standard, за 1M токенов (openai.com/api/pricing, 28.11.2026) — quality_generate / quality_analyze
  "gpt-5.5": { inPerM: 5, outPerM: 30 },
  "gpt-5.4": { inPerM: 2.5, outPerM: 15 },
  "gpt-5.4-mini": { inPerM: 0.75, outPerM: 4.5 },
  "gpt-5-mini": { inPerM: 0.25, outPerM: 2 },
  "gpt-4o-mini": { inPerM: 0.15, outPerM: 0.6 },
  "gpt-4o-transcribe": { perAudioMin: 0.006 },
  // #677 C.5: метки слов (шаг align) — openai.com/api/pricing, 03.12.2026: $0,006 за минуту
  "whisper-1": { perAudioMin: 0.006 },
  // Картинки (#475): OpenAI считает токенами — текст промпта во входе, картинка в выходе (за 1M: gpt-image-2 — $5 / $30,
  // gpt-image-1.5 — $5 / $32; openai.com/api/pricing, 01.12.2026). Ответ API отдаёт usage → цена по токенам (medium:
  // gpt-image-2 квадрат ≈ $0.053, портрет 1024×1536 ≈ $0.041). perImage — оценка, если usage в ответе нет.
  "gpt-image-2": { inPerM: 5, outPerM: 30, perImage: 0.05 },
  "gpt-image-1.5": { inPerM: 5, outPerM: 32, perImage: 0.05 },
  // #572 TTS Gemini: вход — текст, выход — аудио-токены (25 токенов в секунду звука), за 1M. 3.8 Flash TTS — страница цен
  // Gemini-TTS Google Cloud (cloud.google.com/text-to-speech/pricing, 02.12.2026): $0.50 / $9 до 31.12.2026, с 01.01.2027 —
  // $1 / $18 (PRICING_FROM). 3.1 Flash TTS Preview — ai.google.dev/gemini-api/docs/pricing (02.12.2026): $1 / $20.
  "gemini-3.8-flash-tts": { inPerM: 0.5, outPerM: 9 },
  "gemini-3.8-flash-lite-tts": { inPerM: 0.5, outPerM: 6 },
  "gemini-3.1-flash-tts-preview": { inPerM: 1, outPerM: 20 },
  // #593: кандидат голоса OpenAI (снимается 06.01.2027): $0,60 текст / $12 аудио за 1M (≈ $0,015 за минуту звука)
  "gpt-4o-mini-tts": { inPerM: 0.6, outPerM: 12 },
};

/** Плановые смены цен: с даты (UTC, включительно) действует новая цена модели. */
export const PRICING_FROM: { from: string; model: string; price: Price }[] = [
  // Google: акционная цена 3.6 Flash — по 31.12.2026
  { from: "2027-01-01", model: "gemini-3.6-flash", price: { inPerM: 1.5, outPerM: 7.5 } },
  // #572: TTS 3.8 — акционная цена по 31.12.2026
  { from: "2027-01-01", model: "gemini-3.8-flash-tts", price: { inPerM: 1, outPerM: 18 } },
  { from: "2027-01-01", model: "gemini-3.8-flash-lite-tts", price: { inPerM: 1, outPerM: 12 } },
];

/** Цена модели на момент `at` (последняя наступившая смена из PRICING_FROM, иначе PRICING, иначе FALLBACK). */
export function priceOf(model: string, at: Date = new Date()): Price {
  const changes = PRICING_FROM.filter((c) => c.model === model && Date.parse(`${c.from}T00:00:00Z`) <= at.getTime()).sort(
    (a, b) => a.from.localeCompare(b.from),
  );
  return changes.at(-1)?.price ?? PRICING[model] ?? FALLBACK_PRICING;
}

/** Для неизвестной платной модели считаем с запасом */
export const FALLBACK_PRICING: Price = { inPerM: 1, outPerM: 4, perAudioMin: 0.01, perImage: 0.08 };

/** Бесплатные квоты Gemini сбрасываются в полночь по Тихоокеанскому времени. */
export const QUOTA_TIMEZONE: Record<AiProviderName, string> = {
  mock: "UTC",
  gemini: "America/Los_Angeles",
  openai: "UTC",
  vertex: "America/Los_Angeles",
};

// ---------------- Кэш ответов (А1в) ----------------

/**
 * А1в: срок жизни ответа в ai_cache, если известна семья вызова (ai.run(..., { familyId })): тексты семей не лежат
 * бессрочно. Повтор в пределах срока не стоит денег (попадания в кэш — это повторы внутри семьи: пересборка главы,
 * «Написать заново» тем же входом), после срока ответ просто запросим у модели снова. Без семьи (озвучка библиотеки
 * вопросов, оценщик банка) срока нет — как раньше.
 */
export const CACHE_TTL_DAYS = 30;

/** Когда истекает ответ, записанный сейчас: семья известна — через CACHE_TTL_DAYS, иначе null (бессрочно). */
export function cacheExpiresAt(familyId: string | undefined, now: Date): Date | null {
  return familyId ? new Date(now.getTime() + CACHE_TTL_DAYS * 86_400_000) : null;
}

/** Сколько истёкших записей кэша убирает один заход cron-тика (порция; остальное — на следующих тиках). */
export const CACHE_PURGE_BATCH = 100;
