import "server-only";
// Л2e (#1306): источники карточки ворот и сигналов, которых пока нет в коде (заглушки с issues):
//   • отчёт eval «Языки двумя путями» (Л2b-2, #1305 / #1313) — eval/reports/langs-two-ways.json, формат LangReport (model.ts);
//   • пилот языка (#1312) — агрегаты по семьям; пока null → «пилота ещё не было»;
//   • сигналы прода (#1311) — сейчас только доля browser в voice_events (по всем языкам: колонки языка нет).
// Всё обезличено: числа и id, без семей и текстов.
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ReviewTaskLang } from "@/lib/types";
import { parseLangReport, type LangReport, type LangSignals, type PilotStats } from "./model";

export const LANG_REPORT_PATH = "eval/reports/langs-two-ways.json";

export async function loadLangReport(): Promise<LangReport | null> {
  try {
    return parseLangReport(JSON.parse(await readFile(path.join(process.cwd(), LANG_REPORT_PATH), "utf8")));
  } catch {
    return null;
  }
}

/** ЗАГЛУШКА (#1312): агрегаты пилота языка. */
export async function pilotStats(lang: ReviewTaskLang): Promise<PilotStats | null> {
  void lang;
  return null;
}

/** Доля browser среди озвучек вопросов за 30 дней (все языки). null — нет данных. */
async function browserShareAll(): Promise<number | null> {
  try {
    const { getVoiceStore } = await import("@/lib/voice/store");
    const rows = await getVoiceStore().eventStats(30);
    const total = rows.reduce((s, r) => s + r.n, 0);
    if (total < 20) return null;
    return Number((rows.filter((r) => r.outcome === "browser").reduce((s, r) => s + r.n, 0) / total).toFixed(2));
  } catch {
    return null;
  }
}

/**
 * Сигналы прода по языку (#1311). Пока: доля browser по всем языкам — у ru (основной поток), у остальных языков — null,
 * пока в voice_events нет языка; пропуски, переспросы и правки имён — null.
 */
export async function langSignals(langs: readonly ReviewTaskLang[]): Promise<LangSignals[]> {
  const browser = await browserShareAll();
  return langs.map((lang) => ({ lang, skipShare: null, reaskShare: null, browserShare: lang === "ru" ? browser : null, nameEdits: null }));
}
