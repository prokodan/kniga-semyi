// P1a (флаг bot_v2): тревоги сервиса — чистые функции. Что считать тревогой — evaluateAlerts; что из этого отправить
// сейчас (новые, повтор раз в ALERTS.repeatHours, «прошло») — planAlerts. Сеть и база — в handler / ops.
// Все тексты обезличены: только числа, проценты и время.
import { ALERTS, KZT_PER_USD } from "./config";
import type { DigestStats } from "./digest";
import { almatyHour } from "./notify";
import type { AiHour, Limits, PaymentsStuck, QueueStats } from "./ops";
import type { JobStats } from "@/lib/jobs/types";
import type { MoveAlertStats } from "@/lib/regions/move/alerts";
import type { AlertState, TrendSample } from "./store";
import { escapeHtml as e } from "./telegram";
import type { HealthResult } from "./texts";
import { voiceAlertText, voiceIsAlarming, type VoiceDay } from "./voice";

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
  queue?: QueueStats | null;
  /** Т3 (#984): зависшие платежи; undefined / null — не проверяли (payments_v2 выключен). */
  payments?: PaymentsStuck | null;
  ai?: AiHour | null;
  /** Т7б (#1033): закрытия предохранителя пересборки глав — всего и рост за сутки (refreshClosedGrowth). undefined / null — нет данных. */
  refreshClosed?: { total: number; growthDay: number } | null;
  /** Т7б (#1048): очередь jobs — упавшие насовсем за сутки по видам (JobStats.deadKinds). undefined / null — нет данных. */
  jobs?: Pick<JobStats, "deadKinds"> | null;
  /** А6-2 (#1116): переезды семей между регионами — только числа. undefined / null — нет данных (regions_v1 выключен). */
  moves?: MoveAlertStats | null;
  /** Т11 (#1087): озвучки за сутки — всего и голосом браузера. undefined / null — нет данных. */
  voice?: VoiceDay | null;
  /** #1719: сайты других регионов (REGION_HOSTS). undefined / null / [] — их нет. */
  regions?: readonly RegionHealthRow[] | null;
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

const DAY_MS = 24 * 3_600_000;
/** Отсчёт счётчика пишем не чаще раза в N минут (тик тревог — раз в 5): за сутки их ≤ 25. */
const TREND_STEP_MS = 3_600_000;

/**
 * Т7б (#1033): рост счётчика за сутки. База — последний отсчёт не позже «сутки назад»; пока такого нет (отсчёты начались
 * недавно) — самый старый, то есть рост считается за то время, что есть. Нет отсчётов — 0 (тик тревог их заведёт).
 * Счётчик уменьшился (сбросили вручную) — 0: это не закрытия.
 */
export function refreshClosedGrowth(samples: readonly TrendSample[] | undefined, total: number, now: Date): number {
  const list = [...(samples ?? [])].filter((x) => Number.isFinite(Date.parse(x.at))).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  if (!list.length) return 0;
  const from = now.getTime() - DAY_MS;
  const base = [...list].reverse().find((x) => Date.parse(x.at) <= from) ?? list[0]!;
  return Math.max(0, total - base.total);
}

/** Какие отсчёты хранить после этого тика: дописать текущий (не чаще раза в час), убрать всё, что старше базы «сутки назад»; счётчик уменьшился — начать заново. */
export function nextTrendSamples(samples: readonly TrendSample[] | undefined, total: number, now: Date): TrendSample[] {
  const list = [...(samples ?? [])].filter((x) => Number.isFinite(Date.parse(x.at))).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const last = list.at(-1);
  const t = now.getTime();
  if (last && total < last.total) return [{ at: now.toISOString(), total }];
  const fresh = !last || t - Date.parse(last.at) >= TREND_STEP_MS ? [...list, { at: now.toISOString(), total }] : list;
  // база «сутки назад» — последняя точка не позже этой границы (как в refreshClosedGrowth); всё, что старше неё, больше не нужно
  const base = fresh.findLastIndex((x) => t - Date.parse(x.at) >= DAY_MS);
  return base > 0 ? fresh.slice(base) : fresh;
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

/**
 * Т12 (#1128): тревоги по досылке записей глобального индекса. Источник — /api/health своей выкладки (`regions.index_retry`):
 *  · dead за сутки > 0 — запись так и не дошла: ссылка или вход этой семьи на глобальном хосте не работают (критично);
 *  · в очереди есть недосланное, и самому старому больше ALERTS.indexRetryMin минут — глобальный хост недоступен дольше часа.
 * Нет поля (флаг regions_v1 выключен, очередь не ответила) — молчим. Только числа, без семей.
 */
export function indexRetryAlerts(json: Record<string, unknown> | null | undefined): Alert[] {
  const r = (json?.regions as { index_retry?: { pending?: unknown; oldest_min?: unknown; dead_day?: unknown } | null } | undefined)?.index_retry;
  if (!r || typeof r !== "object") return [];
  const out: Alert[] = [];
  const dead = Number(r.dead_day ?? 0);
  const pending = Number(r.pending ?? 0);
  const oldest = typeof r.oldest_min === "number" ? r.oldest_min : null;
  if (dead > 0) {
    out.push({ key: "index_retry_dead", critical: true, text: `🧭 Запись глобального индекса так и не дошла (досылка сдалась) за сутки: <b>${dead}</b> — ссылка или вход этой семьи на глобальном хосте не работают` });
  }
  if (pending > 0 && oldest !== null && oldest >= ALERTS.indexRetryMin) {
    out.push({ key: "index_retry", critical: false, text: `🧭 Записи глобального индекса не дослано дольше ${ALERTS.indexRetryMin} мин: <b>${pending}</b>, самая старая — ${oldest} мин (глобальный хост недоступен?)` });
  }
  return out;
}

/** #1719: здоровье сайта другого региона (kz1 — свой контейнер, своего бота у него нет). */
export type RegionHealthRow = { region: string; health: HealthResult | null };

/** Сайт региона молчит, копия базы стара или её нет, фон стоит. Нет блока upkeep (прежняя версия, база Supabase) — молчим. */
export function regionAlerts(rows: readonly RegionHealthRow[] | null | undefined): Alert[] {
  const out: Alert[] = [];
  for (const { region, health: h } of rows ?? []) {
    const id = e(region);
    if (!h || !h.ok) {
      out.push({ key: `region_health:${region}`, critical: true, text: `🔴 Сайт региона ${id} не отвечает: ${h?.http ? `HTTP ${h.http}` : "нет ответа"}` });
      continue;
    }
    const u = (h.json?.regions as { upkeep?: { backup?: unknown; backup_h?: unknown; tick_min?: unknown } | null } | undefined)?.upkeep;
    if (!u || typeof u !== "object") continue;
    const hours = typeof u.backup_h === "number" ? u.backup_h : null;
    if (u.backup === "none") out.push({ key: `region_backup:${region}`, critical: true, text: `💾 Регион ${id}: копии базы нет ни одной — docs/KZ1_RUNBOOK.md, §7` });
    else if (hours !== null && hours > ALERTS.regionBackupHours) {
      out.push({ key: `region_backup:${region}`, critical: true, text: `💾 Регион ${id}: последней копии базы <b>${Math.floor(hours)} ч</b> (ждём раз в сутки) — docs/KZ1_RUNBOOK.md, §7` });
    } else if (u.backup === "error") out.push({ key: `region_backup_unknown:${region}`, critical: false, text: `💾 Регион ${id}: не удалось проверить копии базы — хранилище не ответило` });
    const tick = typeof u.tick_min === "number" ? u.tick_min : null;
    if (tick !== null && tick >= ALERTS.regionTickMin) out.push({ key: `region_tick:${region}`, critical: false, text: `⏱ Регион ${id}: фон не работает уже <b>${tick} мин</b> (служба tick)` });
  }
  return out;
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

  // Сводка 09:00 (pg_cron bot-digest) должна уйти к 09:15. Проверяем, только если задание вообще запланировано.
  const cron = i.stats?.cron;
  if (i.digestOn !== false && cron?.scheduled && almatyMinutes(i.now) >= ALERTS.digestDeadlineMin) {
    const due = almatyDayStart(i.now).getTime() + 9 * 3_600_000 - 5 * 60_000; // 08:55 — запас на ранний запуск
    const sent = i.lastDigestAt ? new Date(i.lastDigestAt).getTime() : 0;
    if (sent < due) {
      const last = cron.last_run ? ` · последний запуск задания: ${e(cron.last_run.status)}` : " · запусков задания нет";
      out.push({ key: "digest", critical: false, text: `⏰ Сводка 09:00 не ушла к 09:15 (pg_cron bot-digest)${last}` });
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
  // #1925: повторы раз в час ничего не дадут, пока не наступит новый день / месяц или бюджет не поднимут
  if (q?.budget && q.budget > 0) {
    out.push({
      key: "ai_budget",
      critical: true,
      text: `💰 Бюджет ИИ кончился: рассказов ждут <b>${q.budget}</b>. Семьям показано «Соберём чуть позже», продолжим сами, когда бюджет появится: в 05:00 по Алматы (дневной), 1-го числа (месячный) или сразу после подъёма в /admin/ai`,
    });
  }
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

  // Т7б (#1033): предохранитель закрыл «вечные» отметки очереди — глава где-то застревает. Только числа.
  const rc = i.refreshClosed;
  if (rc && rc.growthDay >= ALERTS.refreshClosedGrowthDay) {
    out.push({
      key: "refresh_closed",
      critical: false,
      text: `🧹 Предохранитель пересборки глав закрыл отметок за сутки: <b>${rc.growthDay}</b> (всего ${rc.total}) — глава застревает в очереди, смотреть логи «отметка закрыта предохранителем»`,
    });
  }

  // Т7б (#1048), #1896: PDF книги, архив семьи, сверка оплат — задание ушло в dead. По виду, без семей.
  for (const [kind, { label, meaning }] of Object.entries(ALERTS.deadKinds)) {
    const n = i.jobs?.deadKinds?.[kind] ?? 0;
    if (n > 0) out.push({ key: `jobs_dead:${kind}`, critical: false, text: `☠️ Задания «${label}» (${e(kind)}) ушли в dead за сутки: <b>${n}</b> — ${meaning}` });
  }

  // Т12 (#1128): запись глобального индекса из региона не дослана (health.regions.index_retry — только числа)
  out.push(...indexRetryAlerts(h?.json));
  out.push(...regionAlerts(i.regions)); // #1719

  // А6-2 (#1116): переезды семей — обезличенно, только числа; подробности — карточка семьи в суперадминке
  const mv = i.moves;
  if (mv?.rollbackFailed) {
    out.push({ key: "move_rollback_failed", critical: true, text: `🚚 Откат переезда не удался: <b>${mv.rollbackFailed}</b> за неделю — книги работают в новом регионе, нужен ручной разбор` });
  }
  if (mv?.failed) out.push({ key: "move_failed", critical: false, text: `🚚 Переезды семей не получились за сутки: <b>${mv.failed}</b> — книги остались на месте, запись открыта` });
  if (mv?.purgeLate) out.push({ key: "move_purge_late", critical: false, text: `🚚 Старая копия после переезда не уничтожена дольше 48 ч сверх срока: <b>${mv.purgeLate}</b>` });
  if (mv?.postSwitchStuck) out.push({ key: "move_stuck", critical: false, text: `🚚 Шаг переезда после переключения повторяется больше суток: <b>${mv.postSwitchStuck}</b>` });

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

  // Т11 (#1087): первый ответ «роботом» — голос браузера вместо синтеза; цель замера ≥ 95 % синтезом
  if (i.voice && voiceIsAlarming(i.voice)) out.push({ key: "voice_browser", critical: false, text: voiceAlertText(i.voice) });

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
