// P1a (флаг bot_v2): тревоги сервиса — чистые функции. Что считать тревогой — evaluateAlerts; что из этого отправить
// сейчас (новые, повтор раз в ALERTS.repeatHours, «прошло») — planAlerts. Сеть и база — в handler / ops.
// Все тексты обезличены: только числа, проценты и время.
import { ALERTS, KZT_PER_USD } from "./config";
import type { DigestStats } from "./digest";
import { almatyHour } from "./notify";
import type { AiHour, Limits, PaymentsStuck, QueueStats } from "./ops";
import type { AlertState } from "./store";
import { escapeHtml as e } from "./telegram";
import type { HealthResult } from "./texts";

export type Alert = { key: string; critical: boolean; text: string };

export type AlertInput = {
  now: Date;
  /** undefined — не проверяли; null — адрес не задан. */
  health?: HealthResult | null;
  stats?: DigestStats | null;
  /** Когда ушла последняя сводка (bot_settings, строка 0). */
  lastDigestAt?: string | null;
  /** Сводка включена в 🔔 — иначе «не ушла» не тревога. */
  digestOn?: boolean;
  /** #966: сводку ведёт задание `bot.digest` очереди jobs (jobs_v2) — тогда pg_cron bot-digest не нужен и «запланирована» всегда. */
  digestViaJobs?: boolean;
  queue?: QueueStats | null;
  /** Т3 (#984): зависшие платежи; undefined / null — не проверяли (payments_v2 выключен). */
  payments?: PaymentsStuck | null;
  ai?: AiHour | null;
  limits?: Limits;
  limitCfg: { dbBytes: number; storageBytes: number };
};

export const usd = (n: number) => `$${n < 10 ? n.toFixed(2) : n.toFixed(0)}`;
export const kzt = (n: number) => `${Math.round(n * KZT_PER_USD).toLocaleString("ru-RU")} ₸`;
export const money = (n: number) => `${usd(n)} (≈ ${kzt(n)})`;
export const bytes = (n: number) => (n >= 1024 ** 3 ? `${(n / 1024 ** 3).toFixed(2)} ГБ` : `${Math.round(n / 1024 ** 2)} МБ`);

/** Минуты от полуночи Алматы (UTC+5 круглый год). */
export function almatyMinutes(now: Date): number {
  return almatyHour(now) * 60 + now.getUTCMinutes();
}

/** Начало суток по Алматы, со сдвигом на days дней назад. */
export function almatyDayStart(now: Date, daysAgo = 0): Date {
  const local = new Date(now.getTime() + 5 * 3_600_000);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - daysAgo) - 5 * 3_600_000);
}

export function almatyMonthStart(now: Date): Date {
  const local = new Date(now.getTime() + 5 * 3_600_000);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - 5 * 3_600_000);
}

function limitAlerts(kind: "db" | "storage", used: number, cap: number): Alert[] {
  if (!cap) return [];
  const share = used / cap;
  const name = kind === "db" ? "База Supabase" : "Хранилище Supabase";
  const text = (icon: string) => `${icon} ${name}: ${bytes(used)} из ${bytes(cap)} (${Math.round(share * 100)}%)`;
  if (share >= ALERTS.limitCrit) return [{ key: `${kind}:90`, critical: true, text: text("🔴") }];
  if (share >= ALERTS.limitWarn) return [{ key: `${kind}:80`, critical: false, text: text("🟠") }];
  return [];
}

/** Что сейчас не так. Нет данных по пункту — пункт молчит (не гадаем). */
export function evaluateAlerts(i: AlertInput): Alert[] {
  const out: Alert[] = [];
  const h = i.health;
  if (h && !h.ok) {
    const db = h.json?.db !== undefined ? `, база: ${e(String(h.json.db))}` : "";
    out.push({
      key: "health",
      critical: true,
      text: h.http === null ? `🔴 /api/health не ответил: ${e(h.error ?? "нет ответа")}` : `🔴 /api/health не ok: HTTP ${h.http}${db}`,
    });
  }

  // Сводка 09:00 должна уйти к 09:15 — задание `bot.digest` (jobs_v2) или прежнее pg_cron bot-digest. Проверяем, только если оно вообще запланировано.
  const cron = i.stats?.cron;
  if (i.digestOn !== false && (i.digestViaJobs || cron?.scheduled) && almatyMinutes(i.now) >= ALERTS.digestDeadlineMin) {
    const due = almatyDayStart(i.now).getTime() + 9 * 3_600_000 - 5 * 60_000; // 08:55 — запас на ранний запуск
    const sent = i.lastDigestAt ? new Date(i.lastDigestAt).getTime() : 0;
    if (sent < due) {
      const last = i.digestViaJobs ? "" : cron?.last_run ? ` · последний запуск задания: ${e(cron.last_run.status)}` : " · запусков задания нет";
      out.push({ key: "digest", critical: false, text: `⏰ Сводка 09:00 не ушла к 09:15 (${i.digestViaJobs ? "задание bot.digest" : "pg_cron bot-digest"})${last}` });
    }
  }

  if (i.payments && i.payments.count > 0) {
    out.push({
      key: "payments_stuck",
      critical: true,
      text: `💳 Платежи без ответа провайдера дольше ${ALERTS.paymentStuckMin} мин: <b>${i.payments.count}</b>${i.payments.oldestMin !== null ? `, самый старый — ${i.payments.oldestMin} мин` : ""} — сверка их не закрыла`,
    });
  }

  const q = i.queue;
  if (q?.stuck && q.stuck.count > 0) {
    out.push({
      key: "stuck",
      critical: false,
      text: `⏳ Истории в обработке дольше ${ALERTS.storyStuckMin} мин: <b>${q.stuck.count}</b>${q.stuck.oldestMin !== null ? `, самая старая — ${q.stuck.oldestMin} мин` : ""}`,
    });
  }
  if (q?.failed && q.failed > 0) {
    out.push({ key: "failed", critical: false, text: `❌ Истории в failed за ${ALERTS.storyFailedWindowMin} мин: <b>${q.failed}</b>` });
  }
  if (q?.refresh && q.refresh.count > 0) {
    out.push({
      key: "refresh",
      critical: false,
      text: `📚 Главы в очереди пересборки дольше ${ALERTS.refreshStuckMin} мин: <b>${q.refresh.count}</b>${q.refresh.oldestMin !== null ? `, самая старая — ${q.refresh.oldestMin} мин` : ""}`,
    });
  }

  const ai = i.ai;
  if (ai && ai.calls >= ALERTS.aiErrorMinCalls && ai.failed / ai.calls >= ALERTS.aiErrorShare) {
    out.push({
      key: "ai_errors",
      critical: false,
      text: `🤖 Ошибки ИИ за час: <b>${Math.round((ai.failed / ai.calls) * 100)}%</b> (${ai.failed} из ${ai.calls} вызовов)`,
    });
  }
  if (ai && ai.costUsd >= ALERTS.aiSpendHourUsd) {
    out.push({ key: "ai_spend", critical: true, text: `💸 Всплеск расхода ИИ за час: <b>${money(ai.costUsd)}</b> (порог ${usd(ALERTS.aiSpendHourUsd)})` });
  }

  const l = i.limits;
  if (l && !("missing" in l)) {
    out.push(...limitAlerts("db", l.dbBytes, i.limitCfg.dbBytes), ...limitAlerts("storage", l.storageBytes, i.limitCfg.storageBytes));
  }
  return out;
}

export type AlertPlan = {
  /** Новые и повторные — отправить. */
  fire: (Alert & { repeat: boolean })[];
  /** Были, теперь нет — «✅ прошло». */
  resolved: { key: string; text: string }[];
  next: AlertState;
};

/** Новые — сразу; висящие — повтор не чаще ALERTS.repeatHours; пропавшие — «прошло». */
export function planAlerts(active: Alert[], state: AlertState, now: Date): AlertPlan {
  const iso = now.toISOString();
  const next: AlertState = {};
  const fire: AlertPlan["fire"] = [];
  for (const a of active) {
    const prev = state[a.key];
    if (!prev) {
      fire.push({ ...a, repeat: false });
      next[a.key] = { text: a.text, since: iso, sentAt: iso, critical: a.critical };
    } else if (now.getTime() - new Date(prev.sentAt).getTime() >= ALERTS.repeatHours * 3_600_000) {
      fire.push({ ...a, repeat: true });
      next[a.key] = { ...prev, text: a.text, sentAt: iso };
    } else next[a.key] = { ...prev, text: a.text };
  }
  // Лимит перешёл с 80 % на 90 % — «db:80» пропадает молча: это не «прошло».
  const escalated = (k: string) => k.endsWith(":80") && active.some((a) => a.key === k.replace(":80", ":90"));
  const resolved = Object.entries(state)
    .filter(([k]) => !next[k] && !escalated(k))
    .map(([key, v]) => ({ key, text: v.text }));
  return { fire, resolved, next };
}

/** Одно сообщение на заход: тревоги, повторы, прошедшие. null — слать нечего. */
export function alertMessage(plan: AlertPlan, envLabel: string | null): string | null {
  if (!plan.fire.length && !plan.resolved.length) return null;
  const head = envLabel ? `${envLabel} · ` : "";
  const lines: string[] = [];
  const fresh = plan.fire.filter((a) => !a.repeat);
  const again = plan.fire.filter((a) => a.repeat);
  if (fresh.length) lines.push(`<b>${head}🚨 Тревога</b>`, ...fresh.map((a) => a.text));
  if (again.length) lines.push(`${lines.length ? "\n" : ""}<b>${head}🔁 Всё ещё</b>`, ...again.map((a) => a.text));
  if (plan.resolved.length) lines.push(`${lines.length ? "\n" : ""}<b>${head}✅ Прошло</b>`, ...plan.resolved.map((r) => r.text.replace(/<\/?b>/g, "")));
  lines.push("", "Подробно — /status");
  return lines.join("\n");
}
