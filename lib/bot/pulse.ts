// #907 (P1c): внешний пульс pg_cron — чистая функция. Тревоги бота (lib/bot/alerts.ts) заходят из /api/cron/kick,
// то есть сами живут на pg_cron: если он умер целиком, ни «сводка не ушла», ни остальные тревоги не придут.
// Пульс смотрит на то же снаружи (GitHub Actions раз в час → GET /api/cron/pulse) и от флага bot_v2 не зависит.
// Только числа и фиксированные тексты: без ПД, id, токенов и ссылок.
import { ALERTS } from "./config";
import { almatyDayStart, almatyMinutes } from "./alerts";

/** Пороги пульса. kick бьёт раз в 5 минут — 20 минут тишины это четыре пропущенных запуска подряд. */
export const PULSE = {
  kickMaxMin: 20,
  /** Т7б (#907): при jobs_v2 фон ведёт тик /api/cron/tick, а не pg_cron: заданий не выполнялось дольше — тик не приходит (2 часа). */
  tickMaxMin: 120,
} as const;

/** Что вернул public.cron_kick_status() — только нужное пульсу. */
export type KickStatus = {
  pg_cron?: boolean;
  scheduled?: boolean;
  last_run?: { at?: string | null; status?: string | null } | null;
} | null;

/** Состояние задания bot-digest (DigestStats.cron). */
export type DigestCron = { scheduled: boolean; last_run?: { at: string; status: string } | null } | null | undefined;

export type PulseInput = {
  now: Date;
  /** Прод: нет задания kick-stuck — тревога. На staging pg_cron может не быть — это не сбой. */
  isProd: boolean;
  kick: KickStatus;
  digestCron: DigestCron;
  lastDigestAt: string | null;
  /** Сводка включена в 🔔 (bot_settings.prefs.digest); по умолчанию включена. */
  digestOn?: boolean;
};

export type PulseIssue = { key: "kick_missing" | "kick_stale" | "digest_late" | "tick_silent" | "tick_unreadable"; text: string };

/**
 * Т7б (#907): пульс тика очереди jobs (флаг jobs_v2) — без pg_cron. Тик жив, пока что-то выполнялось в последние
 * PULSE.tickMaxMin минут: задания расписания (раз в 5 минут) встают в очередь каждым тиком, так что тишина дольше порога — тик не приходит
 * (pg_cron kick, Vercel Cron или планировщик контейнера умерли). Ровно на пороге — ещё не тревога. jobs = null — очередь не читается.
 */
export function evaluateTickPulse(jobs: { lastFinishedAt: number | null } | null, now: Date): { issue: PulseIssue | null; age: number | null } {
  if (!jobs) return { issue: { key: "tick_unreadable", text: "Очередь jobs: таблица не читается (миграция 20261210010000 не применена?)" }, age: null };
  const age = jobs.lastFinishedAt === null ? null : Math.max(0, Math.round((now.getTime() - jobs.lastFinishedAt) / 60_000));
  if (age !== null && age <= PULSE.tickMaxMin) return { issue: null, age };
  const text = `Тик /api/cron/tick: заданий не выполнялось ${age === null ? "ни разу" : `${age} мин`} (норма — раз в 5 мин, порог ${PULSE.tickMaxMin})`;
  return { issue: { key: "tick_silent", text }, age };
}

export type PulseResult = {
  /** Нет ни одной просрочки. */
  ok: boolean;
  issues: PulseIssue[];
  /** Минут с последнего запуска kick-stuck; null — запусков нет или задания нет. */
  kick_age_min: number | null;
  kick_scheduled: boolean;
  digest_scheduled: boolean;
  /** Сводка 09:00 просрочена (после 09:15 Алматы сегодняшней нет); null — не проверяли. */
  digest_late: boolean | null;
};

export function evaluatePulse(i: PulseInput): PulseResult {
  const issues: PulseIssue[] = [];

  const kickScheduled = Boolean(i.kick?.pg_cron && i.kick.scheduled);
  const lastRunAt = i.kick?.last_run?.at ? new Date(i.kick.last_run.at).getTime() : null;
  const kickAge = lastRunAt !== null && Number.isFinite(lastRunAt) ? Math.max(0, Math.round((i.now.getTime() - lastRunAt) / 60_000)) : null;

  if (!kickScheduled) {
    if (i.isProd) issues.push({ key: "kick_missing", text: "pg_cron: задание kick-stuck не запланировано (или pg_cron выключен)" });
  } else if (kickAge === null) {
    issues.push({ key: "kick_stale", text: "pg_cron: задание kick-stuck запланировано, но ни разу не запускалось" });
  } else if (kickAge > PULSE.kickMaxMin) {
    issues.push({ key: "kick_stale", text: `pg_cron: kick-stuck не запускался ${kickAge} мин (норма — раз в 5 мин, порог ${PULSE.kickMaxMin})` });
  }

  // Сводка 09:00 (pg_cron bot-digest) — то же правило, что у тревоги «сводка не ушла» в lib/bot/alerts.ts.
  const digestScheduled = Boolean(i.digestCron?.scheduled);
  let digestLate: boolean | null = null;
  if (i.digestOn !== false && digestScheduled && almatyMinutes(i.now) >= ALERTS.digestDeadlineMin) {
    const due = almatyDayStart(i.now).getTime() + 9 * 3_600_000 - 5 * 60_000; // 08:55 — запас на ранний запуск
    const sent = i.lastDigestAt ? new Date(i.lastDigestAt).getTime() : 0;
    digestLate = sent < due;
    if (digestLate) issues.push({ key: "digest_late", text: "Сводка 09:00 не ушла к 09:15 (pg_cron bot-digest)" });
  }

  return { ok: issues.length === 0, issues, kick_age_min: kickAge, kick_scheduled: kickScheduled, digest_scheduled: digestScheduled, digest_late: digestLate };
}
