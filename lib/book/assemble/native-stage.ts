// Л2b-1 (#1307, решения Данила 16.12): лестница языка для сборки главы на языке рассказа.
//   off → eval → review (носители) → pilot → on.
// Пока язык ниже on (а на pilot — у семьи без флага book_native_lang в labs), глава собирается через русский, как сейчас.
// Ступени хранит app_settings, ключ lang_stages: {<язык>: {book_native, updated_by, updated_at}}; журнал изменений —
// ключ lang_stages_log (последние LOG_MAX записей). Реестр в коде (lib/i18n/languages.ts → layers.book.native) —
// умолчание (строки нет) и потолок (выше админка не поднимет). Включает и откатывает Данил в админке (UI — Л2e).
// Чистые функции + чтение / запись через порт PlatformStore (lib/staff/types): без supabase-js и без server-only — их зовут
// сервер (job.ts), eval и тесты; хранилище передаёт вызывающий (на сервере — platformStore() из lib/db/staff).
import { can, type Actor } from "@/lib/authz";
import { LANG_STAGES, nativeStageDef, type LangStage } from "@/lib/i18n/languages";
import type { PlatformStore } from "@/lib/staff/types";
import type { BookLang } from "@/lib/types";

export { LANG_STAGES, type LangStage };

export const LANG_STAGES_KEY = "lang_stages";
export const LANG_STAGES_LOG_KEY = "lang_stages_log";
/** Сколько последних изменений держит журнал. */
export const LOG_MAX = 200;

export interface StoredStage {
  book_native: LangStage;
  /** Кто поменял: id сотрудника (staffId), не имя */
  updated_by: string;
  updated_at: string;
}

export type StoredStages = Partial<Record<string, StoredStage>>;

export interface StageLogEntry {
  lang: string;
  from: LangStage;
  to: LangStage;
  by: string;
  at: string;
}

type Settings = Pick<PlatformStore, "getSetting" | "setSetting">;

const RANK: Readonly<Record<LangStage, number>> = { off: 0, eval: 1, review: 2, pilot: 3, on: 4 };

export function isLangStage(v: unknown): v is LangStage {
  return typeof v === "string" && (LANG_STAGES as readonly string[]).includes(v);
}

/** Ступень не выше потолка. */
export function clampStage(stage: LangStage, ceiling: LangStage): LangStage {
  return RANK[stage] > RANK[ceiling] ? ceiling : stage;
}

export function stageAtLeast(stage: LangStage, min: LangStage): boolean {
  return RANK[stage] >= RANK[min];
}

/** Разбор значения app_settings.lang_stages (строка JSON — так хранит PlatformStore; объект — на всякий случай). Мусор — пусто. */
export function parseStages(raw: unknown): StoredStages {
  let v: unknown = raw;
  if (typeof raw === "string") {
    try {
      v = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  const out: StoredStages = {};
  for (const [lang, x] of Object.entries(v as Record<string, unknown>)) {
    const o = (x ?? {}) as Partial<StoredStage>;
    if (isLangStage(o.book_native)) out[lang] = { book_native: o.book_native, updated_by: String(o.updated_by ?? ""), updated_at: String(o.updated_at ?? "") };
  }
  return out;
}

export function parseLog(raw: string | null): StageLogEntry[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? (v.filter((e) => e && typeof e === "object" && isLangStage((e as StageLogEntry).to)) as StageLogEntry[]) : [];
  } catch {
    return [];
  }
}

/** Ступень языка по сохранённым значениям: строка есть — она (не выше потолка), нет — умолчание реестра. ru — всегда on. */
export function stageOf(lang: string, stored: StoredStages): LangStage {
  const def = nativeStageDef(lang);
  return clampStage(stored[lang]?.book_native ?? def.default, def.ceiling);
}

// ---------- чтение и запись ----------

let memo: { at: number; value: StoredStages } | null = null;
/** Сколько держим прочитанное в памяти процесса (сборка зовёт getLangStage на каждый заход раздела). */
const MEMO_MS = 30_000;

/** Сбросить кэш процесса (тесты; после setLangStage — сам). */
export function resetLangStageMemo(): void {
  memo = null;
}

/** Все ступени (сохранённые, без потолка и умолчаний). Хранилища нет или сбой чтения — пусто (умолчания реестра). */
export async function readStages(store: Settings | null): Promise<StoredStages> {
  if (!store) return {};
  if (memo && Date.now() - memo.at < MEMO_MS) return memo.value;
  try {
    const value = parseStages(await store.getSetting(LANG_STAGES_KEY));
    memo = { at: Date.now(), value };
    return value;
  } catch {
    return {};
  }
}

/** Ступень языка: app_settings.lang_stages (не выше потолка реестра), строки нет — умолчание реестра. */
export async function getLangStage(lang: BookLang | string, store: Settings | null): Promise<LangStage> {
  return stageOf(lang, await readStages(store));
}

export class LangStageError extends Error {
  constructor(
    readonly code: "forbidden" | "bad_lang" | "above_ceiling",
    message: string,
  ) {
    super(message);
  }
}

/**
 * Поменять ступень языка (включить, откатить). Только сотрудник с правом platform_manage (суперадмин; ручка админки —
 * requireActor("staff", { action: "platform_manage" }) и сюда тот же Actor). Выше потолка реестра — ошибка, а не тихое
 * «до потолка»: Данил должен видеть, что язык ещё не готов. Запись — в lang_stages и строкой в журнал lang_stages_log.
 */
export async function setLangStage(actor: Actor, lang: string, stage: LangStage, store: Settings, now: Date = new Date()): Promise<{ from: LangStage; to: LangStage }> {
  if (can(actor, { action: "platform_manage" }) !== "ok") throw new LangStageError("forbidden", "Менять ступень языка может только суперадмин");
  if (lang === "ru" || nativeStageDef(lang).ceiling === "off") throw new LangStageError("bad_lang", `У языка «${lang}» нет лестницы сборки`);
  const def = nativeStageDef(lang);
  if (RANK[stage] > RANK[def.ceiling]) throw new LangStageError("above_ceiling", `Выше «${def.ceiling}» язык «${lang}» пока не поднять: ${def.note ?? "так в реестре кода"}`);
  memo = null;
  const stored = parseStages(await store.getSetting(LANG_STAGES_KEY));
  const from = stageOf(lang, stored);
  const by = "staffId" in actor ? actor.staffId : actor.kind;
  const at = now.toISOString();
  const next: StoredStages = { ...stored, [lang]: { book_native: stage, updated_by: by, updated_at: at } };
  await store.setSetting(LANG_STAGES_KEY, JSON.stringify(next), at);
  const log = parseLog(await store.getSetting(LANG_STAGES_LOG_KEY));
  await store.setSetting(LANG_STAGES_LOG_KEY, JSON.stringify([...log, { lang, from, to: stage, by, at }].slice(-LOG_MAX)), at);
  memo = null;
  return { from, to: stage };
}

/** Журнал изменений ступеней — новые в конце. */
export async function langStageLog(store: Settings | null): Promise<StageLogEntry[]> {
  return store ? parseLog(await store.getSetting(LANG_STAGES_LOG_KEY).catch(() => null)) : [];
}

// ---------- решение для главы ----------

/** Где собирается глава: live — живая семья; eval — вымышленные персонажи eval; sandbox — песочница (is_demo). */
export type AssembleMode = "live" | "eval" | "sandbox";

export interface NativeCtx {
  /** Флаг book_any_lang у семьи */
  any: boolean;
  /** Флаг book_native_lang у семьи (пилот через labs) */
  pilot: boolean;
  mode: AssembleMode;
}

/**
 * Собирать ли живую главу на языке рассказа `lang` (ступень `stage`). ru — всегда (это и есть «как сейчас»). Живая семья:
 * book_any_lang и ступень on, или pilot и у семьи book_native_lang. eval / песочница — версия на языке рассказа идёт
 * вторым путём (twoPathWanted), главная строка — по тем же правилам, что у живой.
 */
export function nativeAllowed(lang: BookLang, stage: LangStage, ctx: NativeCtx): boolean {
  if (lang === "ru") return true;
  if (!ctx.any) return false;
  if (stage === "on") return true;
  return stage === "pilot" && ctx.pilot;
}

/** Язык главной строки главы: узнанный язык рассказа, если сборка на нём разрешена; иначе ru (через русский). */
export function effectiveOrigin(detected: BookLang, stage: LangStage, ctx: NativeCtx): BookLang {
  return nativeAllowed(detected, stage, ctx) ? detected : "ru";
}
