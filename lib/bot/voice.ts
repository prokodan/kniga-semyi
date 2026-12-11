// Т11 (#1087): голос браузера вместо синтеза — строка в /status и тревога. Цель замера (#572) — ≥ 95 % синтезом, то есть доля
// «browser» за сутки не выше 5 %. Только числа: ни семей, ни текстов вопросов. Данные — voice_events через VoiceStore.eventStats.
import { ALERTS } from "./config";

/** Озвучек за сутки: всего и из них голосом браузера. */
export type VoiceDay = { total: number; browser: number };

/** Строки eventStats (outcome × kind → n) → итог за сутки. */
export function voiceDayFrom(rows: readonly { outcome: string; n: number }[]): VoiceDay {
  let total = 0;
  let browser = 0;
  for (const r of rows) {
    total += r.n;
    if (r.outcome === "browser") browser += r.n;
  }
  return { total, browser };
}

/** Доля голоса браузера, 0…1; озвучек не было — 0. */
export const voiceShare = (v: VoiceDay): number => (v.total > 0 ? v.browser / v.total : 0);

/** Тревожно ли: доля строго больше порога и озвучек достаточно, чтобы доля что-то значила (одна из четырёх — не тревога). */
export function voiceIsAlarming(v: VoiceDay): boolean {
  return v.total >= ALERTS.voiceBrowserMinEvents && voiceShare(v) > ALERTS.voiceBrowserShare;
}

const pct = (v: VoiceDay) => {
  const p = voiceShare(v) * 100;
  return p === 0 ? "0%" : `${p < 10 ? p.toFixed(1).replace(".", ",") : Math.round(p)}%`;
};

/** Строка /status: «🎙 Голос браузера за сутки: N из M». */
export function voiceLine(v: VoiceDay | null): string {
  if (!v) return "🎙 Голос браузера за сутки: база не ответила";
  const icon = voiceIsAlarming(v) ? "🟠" : "🎙";
  return `${icon} Голос браузера за сутки: <b>${v.browser}</b> из <b>${v.total}</b> (${pct(v)}, цель ≤ ${Math.round(ALERTS.voiceBrowserShare * 100)}%)`;
}

/** Текст тревоги. */
export function voiceAlertText(v: VoiceDay): string {
  return `🔈 Голос браузера вместо синтеза за сутки: <b>${v.browser}</b> из <b>${v.total}</b> (${pct(v)}) — выше ${Math.round(ALERTS.voiceBrowserShare * 100)}%; смотреть /admin/voice, события «browser / error» и server-timing у /api/media (#1087)`;
}
