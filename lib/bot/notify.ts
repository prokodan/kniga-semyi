// События из GitHub Actions и фильтр по настройкам чата.
import { z } from "zod";
import { scrub } from "./privacy";
import { escapeHtml } from "./telegram";

export const EVENTS = ["ci_failed", "pr_opened", "pr_merged", "deploy", "smoke", "ai_models", "digest", "quality"] as const;
export type NotifyEventName = (typeof EVENTS)[number];

/** alerts — тревоги сервиса (bot_v2): приходят не из Actions, их собирает сам бот (lib/bot/alerts.ts). */
export type Prefs = Record<NotifyEventName | "alerts" | "quiet_hours", boolean>;

export const DEFAULT_PREFS: Prefs = {
  ci_failed: true,
  pr_opened: true,
  pr_merged: true,
  deploy: true,
  smoke: true,
  ai_models: true,
  digest: true,
  // #355: контур качества — «предложение готово, eval: …» и «одобрено / отклонено» (workflow eval)
  quality: true,
  alerts: true,
  quiet_hours: true,
};

export const PREF_LABELS: Record<keyof Prefs, string> = {
  ci_failed: "CI упал",
  pr_opened: "PR открыт",
  pr_merged: "PR слит",
  deploy: "Деплой прода",
  smoke: "Smoke",
  ai_models: "ai-models",
  digest: "Утренняя сводка 09:00",
  quality: "Контур качества",
  alerts: "Тревоги сервиса",
  quiet_hours: "Тихие часы 23:00–08:00",
};

export const notifySchema = z.object({
  event: z.enum(EVENTS),
  status: z.enum(["ok", "failed"]).optional(),
  text: z.string().max(3000).optional(),
  url: z.string().url().max(500).optional(),
});
export type NotifyEvent = z.infer<typeof notifySchema>;

/** Алматы — UTC+5 круглый год. */
export function almatyHour(now: Date): number {
  return (now.getUTCHours() + 5) % 24;
}

export function isQuietTime(now: Date): boolean {
  const h = almatyHour(now);
  return h >= 23 || h < 8;
}

export type Decision = { deliver: false; reason: string } | { deliver: true; silent: boolean };

/**
 * Выключенное событие не отправляется совсем. В тихие часы сообщение приходит без звука
 * (Telegram disable_notification) — чтобы утром было видно, что упало ночью.
 */
export function decide(event: NotifyEventName, prefs: Prefs, now: Date): Decision {
  if (!prefs[event]) return { deliver: false, reason: `уведомление «${PREF_LABELS[event]}» выключено` };
  return { deliver: true, silent: prefs.quiet_hours && isQuietTime(now) };
}

/**
 * Тревога (bot_v2): выключены «Тревоги сервиса» — не шлём; критичная — всегда со звуком; некритичная в тихие часы —
 * без звука (утром видно, что было ночью).
 */
export function decideAlert(critical: boolean, prefs: Prefs, now: Date): Decision {
  if (!prefs.alerts) return { deliver: false, reason: `уведомление «${PREF_LABELS.alerts}» выключено` };
  return { deliver: true, silent: !critical && prefs.quiet_hours && isQuietTime(now) };
}

const ICON: Record<NotifyEventName, string> = {
  ci_failed: "🔴",
  pr_opened: "👀",
  pr_merged: "✅",
  deploy: "🚀",
  smoke: "🩺",
  ai_models: "🤖",
  digest: "☀️",
  quality: "🧪",
};

/**
 * Текст из workflow — обычный, обезличиваем (P1a: токены, ссылки с токеном, id семей, контакты) и экранируем;
 * ссылку даём отдельной строкой.
 */
export function formatEvent(e: NotifyEvent, salt?: string): string {
  const icon = e.status === "failed" ? "🔴" : e.event === "smoke" && e.status === "ok" ? "🟢" : ICON[e.event];
  const raw = e.text ? scrub(e.text, salt) : "";
  const url = e.url ? scrub(e.url, salt) : "";
  const text = raw ? escapeHtml(raw) : PREF_LABELS[e.event];
  const startsWithIcon = /^\p{Extended_Pictographic}/u.test(raw);
  return `${startsWithIcon ? "" : `${icon} `}${text}${url && !raw.includes(url) ? `\n${escapeHtml(url)}` : ""}`;
}
