// #907 (P1c), #966 (А2е): внешний пульс фона — чистая функция. Тревоги бота (lib/bot/alerts.ts) заходят из тика
// (/api/cron/tick), то есть сами живут на нём: если тик умер целиком, ни «сводка не ушла», ни остальные тревоги не придут.
// Пульс смотрит на то же снаружи (GitHub Actions раз в час → GET /api/cron/pulse) и от флага bot_v2 не зависит.
// Источник «последнего тика» — таблица jobs (когда последний раз что-то выполнилось), а не pg_cron: после снятия заданий
// pg_cron (миграция А2е) функции cron_kick_status больше никто не читает. Только числа и фиксированные тексты: без ПД,
// id, токенов и ссылок.
import { ALERTS } from "./config";
import { almatyDayStart, almatyMinutes } from "./alerts";

/** Пороги пульса. Тик идёт раз в 5 минут — 20 минут тишины это четыре пропущенных запуска подряд. */
export const PULSE = {
  tickMaxMin: 20,
} as const;

/** Что известно о тике из таблицы jobs: null — данных нет (таблица не читается). */
export type TickState = { lastFinishedAt: number | null } | null;

export type PulseInput = {
  now: Date;
  /** Тик ведёт очередь jobs (флаг jobs_v2): только тогда тишина тика — сбой. Без флага фон идёт прежним путём, тик не проверяем. */
  tickRequired: boolean;
  tick: TickState;
  /** Сводка 09:00 запланирована: задание `bot.digest` реестра (jobs_v2) или прежнее pg_cron bot-digest (флаг выключен). */
  digestScheduled: boolean;
  lastDigestAt: string | null;
  /** Сводка включена в 🔔 (bot_settings.prefs.digest); по умолчанию включена. */
  digestOn?: boolean;
};

export type PulseIssue = { key: "tick_stale" | "digest_late"; text: string };

export type PulseResult = {
  /** Нет ни одной просрочки. */
  ok: boolean;
  issues: PulseIssue[];
  /** Минут с последнего выполненного задания в jobs; null — заданий не было или таблица не читается. */
  tick_age_min: number | null;
  digest_scheduled: boolean;
  /** Сводка 09:00 просрочена (после 09:15 Алматы сегодняшней нет); null — не проверяли. */
  digest_late: boolean | null;
};

export function evaluatePulse(i: PulseInput): PulseResult {
  const issues: PulseIssue[] = [];

  const last = i.tick?.lastFinishedAt ?? null;
  const tickAge = last !== null && Number.isFinite(last) ? Math.max(0, Math.round((i.now.getTime() - last) / 60_000)) : null;

  if (i.tickRequired) {
    if (!i.tick) issues.push({ key: "tick_stale", text: "Очередь jobs: таблица не читается (миграция 20261210010000 не применена?)" });
    else if (tickAge === null) issues.push({ key: "tick_stale", text: "Тик /api/cron/tick: заданий не выполнялось ни разу" });
    else if (tickAge > PULSE.tickMaxMin) issues.push({ key: "tick_stale", text: `Тик /api/cron/tick: заданий не выполнялось ${tickAge} мин (норма — раз в 5 мин, порог ${PULSE.tickMaxMin})` });
  }

  // Сводка 09:00 — то же правило, что у тревоги «сводка не ушла» в lib/bot/alerts.ts.
  let digestLate: boolean | null = null;
  if (i.digestOn !== false && i.digestScheduled && almatyMinutes(i.now) >= ALERTS.digestDeadlineMin) {
    const due = almatyDayStart(i.now).getTime() + 9 * 3_600_000 - 5 * 60_000; // 08:55 — запас на ранний запуск
    const sent = i.lastDigestAt ? new Date(i.lastDigestAt).getTime() : 0;
    digestLate = sent < due;
    if (digestLate) issues.push({ key: "digest_late", text: "Сводка 09:00 не ушла к 09:15 (задание bot.digest)" });
  }

  return { ok: issues.length === 0, issues, tick_age_min: tickAge, digest_scheduled: i.digestScheduled, digest_late: digestLate };
}
