// А2 (#1553, флаг audiobook_v1): деньги и скорость синтеза дорожки A — чистые решения и порт хранилища суток.
//
// Правила (Данил, волна А): синтез A не срочный. 1) Отдельный дневной бюджет на аудиокниги (сутки UTC) — исчерпан → пауза
// до следующих суток, голос тот же. 2) При 80 % — одна тревога в бот за сутки. 3) Живой голос интервью всегда приоритетнее:
// аудиокнига берёт только остаток минутной квоты Vertex сверх резерва (LIVE_RESERVE_PER_MIN), а после 429 у провайдера —
// пауза. Ничего из этого не меняет голос и не переключает провайдера: отказ → пауза и продолжение позже.
// Без id семей, текстов и голосов: в таблице audiobook_tts_days и в тревоге — только числа.
import { estimateCostUsd } from "@/lib/ai/util";

export interface TtsDay {
  /** Сутки UTC «YYYY-MM-DD» */
  day: string;
  spent_usd: number;
  calls: number;
  chars: number;
  alerted_at: string | null;
}

/** Порт суток бюджета (реализации: память — тесты и локально; Kysely — lib/db/audiobook/budget.ts). */
export interface TtsBudgetStore {
  get(day: string): Promise<TtsDay>;
  /** Атомарно прибавить расход вызова (insert … on conflict do update). */
  add(day: string, usd: number, chars: number): Promise<TtsDay>;
  /** Отметить тревогу; true — только у первого (ровно одна тревога в сутки). */
  markAlerted(day: string, at: Date): Promise<boolean>;
  /** П1 (#1596): отметить тревогу «бюджет провайдера исчерпан»; true — только у первого (одна в сутки). */
  markProviderAlerted(day: string, at: Date): Promise<boolean>;
  /**
   * Х1 (#1570): атомарно занять usd под вызов, только если расход суток после этого не больше limitUsd (одним
   * insert … on conflict do update … where): параллельные сборки разных семей не превысят дневной лимит. false — не влезло.
   */
  reserve(day: string, usd: number, limitUsd: number): Promise<boolean>;
  /**
   * Х1 (#1568, #1570): досчитать вызов после ответа: deltaUsd = факт − занятое (может быть < 0, расход не уходит ниже 0),
   * плюс символы и один вызов (неудачный вызов тоже считается: calls растёт).
   */
  settle(day: string, deltaUsd: number, chars: number): Promise<TtsDay>;
}

export class MemoryTtsBudgetStore implements TtsBudgetStore {
  readonly days = new Map<string, TtsDay>();
  private row(day: string): TtsDay {
    let r = this.days.get(day);
    if (!r) this.days.set(day, (r = { day, spent_usd: 0, calls: 0, chars: 0, alerted_at: null }));
    return r;
  }
  async get(day: string) {
    return { ...this.row(day) };
  }
  async add(day: string, usd: number, chars: number) {
    const r = this.row(day);
    r.spent_usd = Math.round((r.spent_usd + Math.max(0, usd)) * 1e4) / 1e4;
    r.calls += 1;
    r.chars += Math.max(0, Math.round(chars));
    return { ...r };
  }
  async markAlerted(day: string, at: Date) {
    const r = this.row(day);
    if (r.alerted_at) return false;
    r.alerted_at = at.toISOString();
    return true;
  }
  readonly providerAlerted = new Set<string>();
  async markProviderAlerted(day: string) {
    if (this.providerAlerted.has(day)) return false;
    this.providerAlerted.add(day);
    return true;
  }
  async reserve(day: string, usd: number, limitUsd: number) {
    // без await между проверкой и записью — как одно условное обновление в базе
    const r = this.row(day);
    const add = Math.max(0, Math.round(usd * 1e4) / 1e4);
    if (r.spent_usd + add > limitUsd + 1e-9) return false;
    r.spent_usd = Math.round((r.spent_usd + add) * 1e4) / 1e4;
    return true;
  }
  async settle(day: string, deltaUsd: number, chars: number) {
    const r = this.row(day);
    r.spent_usd = Math.max(0, Math.round((r.spent_usd + deltaUsd) * 1e4) / 1e4);
    r.calls += 1;
    r.chars += Math.max(0, Math.round(chars));
    return { ...r };
  }
}

export const utcDay = (now: Date): string => now.toISOString().slice(0, 10);

/** Миллисекунды до начала следующих суток UTC (+1 мин запаса). */
export function msToNextUtcDay(now: Date): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return next - now.getTime() + 60_000;
}

/** Порог тревоги: доля дневного бюджета. */
export const ALERT_SHARE = 0.8;
/** Резерв минутной квоты TTS под живое интервью: аудиокнига не берёт последние N вызовов минуты. */
export const LIVE_RESERVE_PER_MIN = 10;
/** Пауза после 429 у провайдера (тот же голос, продолжение позже). */
export const RATE_LIMIT_PAUSE_MS = 3 * 60_000;
/** Пауза, когда минутная квота занята (интервью идёт): короткая. */
export const BUSY_PAUSE_MS = 30_000;

export type Gate = { ok: true } | { ok: false; why: "budget" | "rate_limited" | "busy"; retryInMs: number };

/** Х1 (#1570): занятое под вызов в сутках бюджета (досчитывается после ответа — settle). */
export interface Held {
  day: string;
  usd: number;
}

/** Х1 (#1570): оценка вызова до ответа — с запасом (речь чуть длиннее средней), чтобы занятое покрывало факт. */
export const EST_CHARS_PER_SEC = 12;

/**
 * Можно ли сейчас звать синтез аудиокниги. spent — расход суток; limitUsd — дневной бюджет (0 — синтез A выключен);
 * recentCalls — вызовов модели TTS у провайдера за последние 60 с (всех: интервью + аудиокнига); perMin — допустимо
 * в минуту всего; rateLimited — был 429 у провайдера за последние RATE_LIMIT_PAUSE_MS.
 */
export function gate(s: { spent: number; limitUsd: number; recentCalls: number; perMin: number; rateLimited: boolean; now: Date }): Gate {
  if (s.spent >= s.limitUsd) return { ok: false, why: "budget", retryInMs: msToNextUtcDay(s.now) };
  if (s.rateLimited) return { ok: false, why: "rate_limited", retryInMs: RATE_LIMIT_PAUSE_MS };
  const room = s.perMin - LIVE_RESERVE_PER_MIN;
  if (room <= 0 || s.recentCalls >= room) return { ok: false, why: "busy", retryInMs: BUSY_PAUSE_MS };
  return { ok: true };
}

/** Пора ли тревога: расход перешёл 80 % бюджета и тревоги за сутки ещё не было. */
export const needsAlert = (d: Pick<TtsDay, "spent_usd" | "alerted_at">, limitUsd: number): boolean =>
  limitUsd > 0 && !d.alerted_at && d.spent_usd >= ALERT_SHARE * limitUsd;

/** Текст тревоги в бот — только числа (без семей, текстов, голосов). */
export function alertText(d: Pick<TtsDay, "day" | "spent_usd" | "calls">, limitUsd: number): string {
  const pct = limitUsd > 0 ? Math.round((d.spent_usd / limitUsd) * 100) : 100;
  return (
    `🎧 Аудиокнига: потрачено ${pct} % дневного бюджета озвучки (${d.day} UTC): $${d.spent_usd.toFixed(2)} из $${limitUsd.toFixed(2)}, ` +
    `вызовов ${d.calls}. При 100 % синтез дорожки A встанет на паузу до следующих суток UTC (голос не меняется). ` +
    `Лимит — /admin/voice, настройка «audiobook» (daily_usd).`
  );
}

/** Токены текста ≈ 4 символа на токен (как оценка провайдера без usageMetadata). */
export const textTokens = (chars: number) => Math.ceil(chars / 4);
/** Токены звука у Gemini TTS: 25 в секунду (lib/ai/providers/gemini.ts TTS_TOKENS_PER_SEC). */
export const AUDIO_TOKENS_PER_SEC = 25;

/**
 * Оценка стоимости вызова TTS по цене модели на момент at (до / после 01.01.2027 — lib/ai/config.ts PRICING_FROM).
 * styleChars — длина инструкции стиля: она тоже идёт во вход каждого вызова.
 */
export function ttsCostUsd(model: string, o: { chars: number; styleChars: number; durationSec: number }, at: Date): number {
  return estimateCostUsd(model, true, { inputTokens: textTokens(o.chars + o.styleChars), outputTokens: Math.ceil(o.durationSec * AUDIO_TOKENS_PER_SEC) }, at);
}
