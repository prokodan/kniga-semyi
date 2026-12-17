import "server-only";
// Л2e (#1306) → Л4d (17.12): источники карточки ворот и сигналов — на живых данных.
//   • отчёт eval «Языки двумя путями» (Л2b-2) — eval/baseline/langs-two-ways.json В РЕПОЗИТОРИИ (Л3b, #1313), формат LangReport
//     (model.ts); импорт JSON — файл уходит в бандл функции. Обновить отчёт — новый прогон eval (lang-paths) и коммит baseline;
//   • пилот языка (#1312) — порт lib/db/langs.pilotChapters: семьи с book_native_lang в labs (без демо), готовые главы на языке,
//     доля абзацев с правкой семьи; наружу — только агрегаты (< 5 семей — «мало данных», model.pilotGate / pilotPublic);
//   • сигналы прода (#1311) — порт lib/db/langs.signalRows за 30 дней: пропуски по id вопроса и переспросы услышанного
//     (sessions.state), доля browser в voice_events, правки имён (family_spellings) — по языку фраз семьи (последняя сессия).
// Всё обезличено: числа и id вопросов банка, без семей и текстов. Нет хранилища (DATABASE_URL) — null, экран говорит, что сделать.
import baseline from "@/eval/baseline/langs-two-ways.json";
import { langsStore, type LangsStore } from "@/lib/db/langs";
import type { ReviewTaskLang } from "@/lib/types";
import { parseLangReport, pilotFrom, signalsFrom, type LangReport, type LangSignals, type PilotStats } from "./model";

export const LANG_REPORT_PATH = "eval/baseline/langs-two-ways.json";
/** Метка пилота в families.labs (native-stage.ts: на ступени pilot — у семьи с этим флагом) */
export const PILOT_LABEL = "book_native_lang";
export const SIGNAL_DAYS = 30;

export async function loadLangReport(): Promise<LangReport | null> {
  return parseLangReport(baseline);
}

/** Агрегаты пилота языка. null — пилота нет или хранилище не настроено. */
export async function pilotStats(lang: ReviewTaskLang, store: LangsStore | null = langsStore()): Promise<PilotStats | null> {
  if (!store) return null;
  try {
    return pilotFrom(await store.pilotChapters(lang, PILOT_LABEL));
  } catch (e) {
    console.warn(`[languages] пилот ${lang}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    return null;
  }
}

/** Сигналы прода по языку. ready = false — хранилище не настроено или чтение упало (тогда все доли null). */
export async function langSignals(langs: readonly ReviewTaskLang[], store: LangsStore | null = langsStore()): Promise<{ ready: boolean; signals: LangSignals[] }> {
  const empty = langs.map((lang) => ({ lang, skipShare: null, reaskShare: null, browserShare: null, nameEdits: null }));
  if (!store) return { ready: false, signals: empty };
  try {
    return { ready: true, signals: signalsFrom(await store.signalRows(SIGNAL_DAYS), langs) };
  } catch (e) {
    console.warn(`[languages] сигналы: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    return { ready: false, signals: empty };
  }
}
