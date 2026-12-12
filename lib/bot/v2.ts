// P1a (флаг bot_v2): тексты пульта сервиса — /status, /costs, /flags, /work, команды метрик продукта (P1b — lib/bot/product.ts) и сводка 09:00 новой
// структуры. Чистые функции из уже собранных данных. Только обезличенное: числа, коды чатов, номера PR, имена флагов.
import { FLAG_NAMES, FLAGS, type FlagName } from "@/lib/flags/registry";
import { almatyDayStart, almatyMonthStart, bytes, money, usd, kzt, type Alert } from "./alerts";
import { ALERTS, KZT_PER_USD, K_MIN } from "./config";
import { greeting, redChecks, type DigestStats } from "./digest";
import type { Checks, GhRun } from "./github";
import type { CostRow, Limits, QueueStats, AiHour } from "./ops";
import type { RefreshClosed } from "./ops-data";
import { kCount } from "./privacy";
import type { GhPull } from "./tasks";
import { escapeHtml as e } from "./telegram";
import type { HealthResult } from "./texts";
import type { JobStats } from "@/lib/jobs/types";
import { voiceLine, type VoiceDay } from "./voice";

// ---------- /work ----------

/** Код чата из заголовка PR: «[P1a] Бот…» → «P1a», «[1B] …» → «1B». Нет кода — null. */
export function chatCode(title: string): string | null {
  return /^\s*\[([^\]\s]{1,8})\]/.exec(title)?.[1] ?? null;
}

export type WorkItem = { number: number; url: string; code: string | null; hours: number | null; draft: boolean; checks: Checks | null };

export function workItems(pulls: GhPull[], now: Date): Omit<WorkItem, "checks">[] {
  return pulls
    .filter((p) => p.state === "open")
    .sort((a, b) => b.number - a.number)
    .map((p) => ({
      number: p.number,
      url: p.html_url,
      code: chatCode(p.title),
      draft: Boolean(p.draft),
      hours: p.created_at ? Math.max(0, Math.floor((now.getTime() - new Date(p.created_at).getTime()) / 3_600_000)) : null,
    }));
}

const age = (h: number | null) => (h === null ? "?" : h < 48 ? `${h} ч` : `${Math.floor(h / 24)} дн`);

export function checksBadge(c: Checks | null): string {
  if (!c) return "⚪️ статус недоступен";
  const total = c.success + c.failure + c.pending;
  if (!total) return "⚪️ нет данных";
  if (c.failure) return `🔴 ${c.success}/${total} · ${c.failed.slice(0, 4).map(e).join(", ")}`;
  if (c.pending) return `⏳ ${c.success}/${total}`;
  return `🟢 ${c.success}/${total}`;
}

/** Строка PR без заголовка (заголовок — свободный текст, мог бы нести лишнее): код, номер, возраст, проверки. */
function workLine(w: WorkItem): string {
  return `• <b>${e(w.code ?? "—")}</b> <a href="${e(w.url)}">#${w.number}</a> · ${age(w.hours)}${w.draft ? " · черновик" : ""} · ${checksBadge(w.checks)}`;
}

export function workText(items: WorkItem[], repo: string): string {
  if (!items.length) return "<b>🛠 Работа</b>\nОткрытых PR нет.";
  return [
    `<b>🛠 Работа · открытые PR (${items.length})</b>`,
    "Код чата — из заголовка «[P1a] …».",
    ...items.map(workLine),
    `<a href="https://github.com/${e(repo)}/pulls">все PR</a>`,
  ].join("\n");
}

// ---------- /costs ----------

export type CostTable = { steps: { step: string; day: number; week: number; month: number }[]; total: { day: number; week: number; month: number }; staging: number };

/** Расход по шагам: сегодня (Алматы), 7 дней с сегодняшним, месяц с 1-го. Строки staging — отдельной суммой за месяц. */
export function costTable(rows: CostRow[], now: Date): CostTable {
  const day = almatyDayStart(now).getTime();
  const week = almatyDayStart(now, 6).getTime();
  const month = almatyMonthStart(now).getTime();
  const by = new Map<string, { day: number; week: number; month: number }>();
  const total = { day: 0, week: 0, month: 0 };
  let staging = 0;
  for (const r of rows) {
    const t = new Date(r.at).getTime();
    if (r.env === "staging") {
      if (t >= month) staging += r.cost;
      continue;
    }
    const s = by.get(r.step) ?? { day: 0, week: 0, month: 0 };
    if (t >= day) {
      s.day += r.cost;
      total.day += r.cost;
    }
    if (t >= week) {
      s.week += r.cost;
      total.week += r.cost;
    }
    if (t >= month) {
      s.month += r.cost;
      total.month += r.cost;
    }
    by.set(r.step, s);
  }
  const steps = [...by].map(([step, v]) => ({ step, ...v })).filter((s) => s.week > 0 || s.month > 0).sort((a, b) => b.month - a.month || b.week - a.week);
  return { steps, total, staging };
}

const cell = (n: number) => (n === 0 ? "—" : n < 10 ? n.toFixed(2) : n.toFixed(0)).padStart(6);

export function costsText(t: CostTable | null): string {
  if (!t) return "<b>💸 Расход ИИ</b>\nБаза не ответила.";
  const lines = [
    "<b>💸 Расход ИИ по шагам, $</b>",
    `Курс: $1 = ${KZT_PER_USD} ₸. День и неделя — по Алматы, месяц — с 1-го числа. Только прод.`,
    "<pre>",
    `${"шаг".padEnd(16)}${"день".padStart(6)}${"нед".padStart(6)}${"мес".padStart(6)}`,
    ...t.steps.slice(0, 20).map((s) => `${e(s.step.slice(0, 15)).padEnd(16)}${cell(s.day)}${cell(s.week)}${cell(s.month)}`),
    `${"итого".padEnd(16)}${cell(t.total.day)}${cell(t.total.week)}${cell(t.total.month)}`,
    "</pre>",
    `Итого в тенге: день ${kzt(t.total.day)} · неделя ${kzt(t.total.week)} · месяц ${kzt(t.total.month)}`,
  ];
  if (t.steps.length > 20) lines.splice(lines.indexOf("</pre>"), 0, `…и ещё шагов: ${t.steps.length - 20}`);
  if (t.staging > 0) lines.push(`🧪 staging за месяц (в базе прода): ${money(t.staging)}`);
  return lines.join("\n");
}

// ---------- /flags ----------

export type FlagsEnv = { on: readonly string[]; source: string; env: string };

export function flagsText(f: FlagsEnv): string {
  const on = new Set(f.on);
  const code = (n: string) => `<code>${e(n)}</code>`;
  const everyone = FLAG_NAMES.filter((n) => FLAGS[n].everyone);
  const global = FLAG_NAMES.filter((n) => FLAGS[n].scope === "global");
  // чат 2C-7: флагов v2+ и режимов нет; `v2plus` — только языки (включены всем, киоск и центр закрывает правило по источнику)
  const byDefault = FLAG_NAMES.filter((n) => FLAGS[n].v2plus && !FLAGS[n].everyone);
  const family = FLAG_NAMES.filter((n) => !FLAGS[n].everyone && !FLAGS[n].v2plus && FLAGS[n].scope !== "global");
  const famOn = family.filter((n) => on.has(n));
  const list = (xs: readonly FlagName[]) => (xs.length ? xs.map(code).join(", ") : "—");
  return [
    "<b>🚩 Флаги</b>",
    `Окружение: <b>${e(f.env)}</b> · решает ${e(f.source === "FLAGS_ON" ? "FLAGS_ON" : "значение по умолчанию")}`,
    "",
    `<b>Глобальные</b> (окружение): ${global.map((n) => `${code(n)} ${on.has(n) ? "✅" : "⬜️"}`).join(" · ") || "—"}`,
    `<b>Всем</b> (everyone): ${list(everyone)}`,
    `<b>Всем по умолчанию</b> (языки; киоск и центр — по источнику): ${list(byDefault)}`,
    `<b>Флаги семьи, включённые окружением</b> (${famOn.length} из ${family.length}): ${famOn.length === family.length ? "все" : list(famOn)}`,
    "Остальные флаги семьи включаются через labs в /admin/families.",
  ].join("\n");
}

// ---------- /status ----------

export type StatusInput = {
  now: Date;
  health: HealthResult | null;
  mainHead: { sha: string; at: string | null } | null;
  queue: QueueStats | null;
  ai: AiHour | null;
  limits: Limits;
  limitCfg: { dbBytes: number; storageBytes: number };
  alerts: Alert[];
  lastDigestAt: string | null;
  /** А2б: очередь фоновых заданий (флаг jobs_v2); нет — строки нет */
  jobs?: JobStats | null;
  /** #913: счётчик закрытий предохранителя очереди пересборки; undefined — не запрашивали, null — база не ответила */
  refreshClosed?: RefreshClosed | null;
  /** Т11 (#1087): озвучки за сутки; undefined — замер не подключён (строки нет), null — база не ответила */
  voice?: VoiceDay | null;
};

/** Сколько часов назад — для строки счётчика: «5 ч назад», «3 дн назад». */
const agoLabel = (iso: string, now: Date) => {
  const h = Math.max(0, Math.round((now.getTime() - Date.parse(iso)) / 3_600_000));
  return h < 48 ? `${h} ч назад` : `${Math.floor(h / 24)} дн назад`;
};

/**
 * #913: предохранитель очереди пересборки (CHAPTER_REFRESH_MAX_AGE_H, 6 ч) закрывает «вечные» отметки — каждое закрытие
 * пишет строку лога и прибавляет счётчик. /status: всего и когда последний раз; 🟠, если закрывал за последние сутки
 * (значит, сборка глав где-то застревает — смотреть строки «[chapter_fast] отметка закрыта предохранителем» в логах Vercel).
 * Только числа и время: ни семей, ни разделов.
 */
export function refreshClosedLine(c: RefreshClosed, now: Date): string {
  const recent = c.lastAt !== null && now.getTime() - Date.parse(c.lastAt) < 24 * 3_600_000;
  if (c.total === 0) return "🧹 Предохранитель пересборки глав: ни разу не закрывал отметки";
  return `${recent ? "🟠" : "🧹"} Предохранитель пересборки глав: закрыл отметок <b>${c.total}</b>${c.lastAt ? `, последний раз ${agoLabel(c.lastAt, now)}` : ""}`;
}

/** А2б: строка очереди фона для /status — длина очереди, старейшее ожидание, упавшие за сутки по видам, когда тик работал. */
export function jobsLine(j: JobStats, now: Date): string {
  const tickMin = j.lastFinishedAt === null ? null : Math.max(0, Math.round((now.getTime() - j.lastFinishedAt) / 60_000));
  const stale = tickMin === null || tickMin > 20;
  const dead = Object.entries(j.deadKinds)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, n]) => `${e(k)} ×${n}`)
    .join(", ");
  const parts = [
    `в очереди <b>${j.ready}</b>${j.oldestReadyMin ? ` (старейшее ${j.oldestReadyMin} мин)` : ""}`,
    j.running ? `идёт ${j.running}` : null,
    j.delayed ? `отложено ${j.delayed}` : null,
    `упало за сутки <b>${j.deadDay}</b>${dead ? ` (${dead})` : ""}`,
    `выполнено ${j.doneDay}`,
    `тик ${tickMin === null ? "ещё не работал" : `${tickMin} мин назад`}`,
  ].filter(Boolean);
  return `${j.deadDay || stale ? "🟠" : "⚙️"} Фон (jobs): ${parts.join(" · ")}`;
}

function limitLine(name: string, used: number, cap: number): string {
  const share = cap ? used / cap : 0;
  const icon = share >= ALERTS.limitCrit ? "🔴" : share >= ALERTS.limitWarn ? "🟠" : "🟢";
  return `${icon} ${name}: ${bytes(used)} из ${bytes(cap)} (${Math.round(share * 100)}%)`;
}

export function statusText(s: StatusInput): string {
  const h = s.health;
  const commit = typeof h?.json?.commit === "string" ? String(h.json.commit) : null;
  const lines = ["<b>🟢 Статус сервиса</b>"];
  if (!h) lines.push("⚪️ Здоровье: PROD_URL не задан");
  else if (h.http === null) lines.push(`🔴 Здоровье: прод не ответил (${e(h.error ?? "нет ответа")})`);
  else lines.push(`${h.ok ? "🟢" : "🔴"} Здоровье: HTTP ${h.http} · база ${e(String(h.json?.db ?? "—"))} · ИИ ${e(String(h.json?.ai_mode ?? "—"))}`);

  const head = s.mainHead?.sha.slice(0, 7);
  if (head) {
    const same = commit && s.mainHead!.sha.startsWith(commit.slice(0, 7));
    lines.push(`📦 main <code>${e(head)}</code>${commit ? ` · на проде <code>${e(commit.slice(0, 7))}</code> ${same ? "✅" : "⏳ ещё не выкачен"}` : ""}`);
  } else lines.push(`📦 main: GitHub не ответил${commit ? ` · на проде <code>${e(commit.slice(0, 7))}</code>` : ""}`);

  const q = s.queue;
  if (q) {
    const parts = [
      q.stuck ? `в обработке > ${ALERTS.storyStuckMin} мин: <b>${q.stuck.count}</b>` : "в обработке: ?",
      q.failed !== null ? `failed за ${ALERTS.storyFailedWindowMin} мин: <b>${q.failed}</b>` : "failed: ?",
      q.refresh ? `главы в очереди > ${ALERTS.refreshStuckMin} мин: <b>${q.refresh.count}</b>` : null,
    ].filter(Boolean);
    lines.push(`📥 Очередь: ${parts.join(" · ")}`);
  } else lines.push("📥 Очередь: база не ответила");
  // очередь пуста и тик ни разу не работал — флаг jobs_v2 выключен: строки нет
  if (s.jobs && (s.jobs.lastFinishedAt !== null || s.jobs.ready || s.jobs.running || s.jobs.deadDay)) lines.push(jobsLine(s.jobs, s.now));
  if (s.refreshClosed) lines.push(refreshClosedLine(s.refreshClosed, s.now));

  if (s.ai) {
    const share = s.ai.calls ? Math.round((s.ai.failed / s.ai.calls) * 100) : 0;
    lines.push(`🤖 ИИ за час: ${s.ai.calls} вызовов · неудачных ${share}% · ${money(s.ai.costUsd)}`);
  } else lines.push("🤖 ИИ за час: база не ответила");
  if (s.voice !== undefined) lines.push(voiceLine(s.voice));

  const l = s.limits;
  if (l && "missing" in l) lines.push("💾 Лимиты: нужна функция bot_limits() в базе (миграция 20261207150000 не применена)");
  else if (l) lines.push(limitLine("База", l.dbBytes, s.limitCfg.dbBytes), limitLine("Хранилище", l.storageBytes, s.limitCfg.storageBytes));
  else lines.push("💾 Лимиты: база не ответила");

  const when = s.lastDigestAt
    ? new Date(s.lastDigestAt).toLocaleString("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "ещё не было";
  lines.push(`🗞 Последняя сводка: ${e(when)}`);

  lines.push("", s.alerts.length ? `<b>🚨 Тревоги (${s.alerts.length})</b>` : "✅ Тревог нет", ...s.alerts.map((a) => a.text));
  return lines.join("\n");
}

// ---------- метрики продукта (P1b), /help ----------

/** Команды метрик продукта (P1b, lib/bot/product.ts) — для /help. */
export const PRODUCT_COMMANDS: Record<string, string> = {
  "/today": "📅 Сегодня: новые семьи, активность, строка воронки, «застряли»",
  "/funnel": "🔻 Воронка: создана → согласие → история → «Корни» → стена → оплата → книга → PDF (day | 7 | 30)",
  "/unit": "🧮 Себестоимость записанной книги: медиана, p90, максимум, доля цены (day | week | month | quarter | year)",
  "/week": "🗓 Неделя: итоги к прошлой неделе, воронка, когорты, качество, деньги, центры",
};

export function helpText(v2: boolean): string {
  const base = ["<b>📖 Команды пульта</b>", "/menu — пульт кнопками", "/help — эта подсказка", "/iam login — привязать GitHub", "/akcc — 🧭 воронка теста семей АКНЦ (только числа)"];
  if (!v2) return [...base, "", "Остальное — кнопками в /menu."].join("\n");
  return [
    ...base,
    "",
    "<b>Сервис</b>",
    "/status — здоровье, версия main, очередь, ошибки ИИ за час, лимиты, тревоги",
    "/costs — расход ИИ по шагам: день / неделя / месяц, $ и ₸",
    "/flags — флаги окружения (без семей)",
    "/work — открытые PR: код чата, номер, сколько висит, проверки",
    "/runner — свой раннер: в сети / офлайн, HEAVY_RUNNER и LIGHT_RUNNER, кто переключил, очередь job",
    "",
    "<b>Продукт</b>",
    ...Object.entries(PRODUCT_COMMANDS).map(([c, t]) => `${c} — ${e(t.replace(/^\S+\s/, ""))}`),
    "",
    `🔒 В боте только обезличенное: без имён, текстов, токенов, контактов и ссылок семей; группы меньше ${K_MIN} — «&lt;${K_MIN}».`,
  ].join("\n");
}

// ---------- сводка 09:00, новая структура ----------

export type DigestV2Input = {
  now: Date;
  /** Новые семьи за сутки по источнику; null — база не ответила. */
  families: Record<string, number> | null;
  alerts: Alert[];
  stats: DigestStats | null;
  balance: string | null;
  runs: GhRun[] | null;
  work: WorkItem[];
  /** P1b: готовый блок «📈 Продукт» (lib/bot/product.ts). Нет — прежний блок из families. */
  product?: string[] | null;
  /** #913: счётчик закрытий предохранителя очереди пересборки; в сводке — только если закрывал за последние сутки */
  refreshClosed?: RefreshClosed | null;
  /** Т16: строка воронки теста АКНЦ (lib/bot/akcc.ts) — только пока включён test_banner; нет — без строки. */
  akcc?: string | null;
};

const SOURCES = ["family", "kiosk", "center"] as const;

/** «Продукт»: новые семьи по источнику с порогом k; итог тоже с порогом. 0 — блок пустой. «<3» — экранируем (HTML Telegram). */
export function productBlock(by: Record<string, number> | null): string[] {
  if (!by) return [];
  const total = Object.values(by).reduce((a, b) => a + b, 0);
  if (!total) return [];
  const keys = [...SOURCES, ...Object.keys(by).filter((k) => !(SOURCES as readonly string[]).includes(k))];
  const parts = keys.filter((k) => (by[k] ?? 0) > 0).map((k) => `${e(k)} ${e(kCount(by[k]!))}`);
  return ["<b>📈 Продукт</b>", `👪 Новые семьи за сутки: <b>${e(kCount(total))}</b>${parts.length > 1 ? ` (${parts.join(" · ")})` : parts.length ? ` (${parts[0]})` : ""}`];
}

export function buildDigestV2(d: DigestV2Input): string {
  const blocks: string[][] = [];
  blocks.push(d.product ?? productBlock(d.families));
  if (d.akcc) blocks.push([d.akcc]);
  if (d.alerts.length) blocks.push(["<b>🚨 Тревоги</b>", ...d.alerts.map((a) => a.text)]);

  const money: string[] = [];
  if (d.stats) {
    const yesterday = Object.values(d.stats.ai).reduce((acc, v) => acc + Number(v.yesterday ?? 0), 0);
    const month = Object.values(d.stats.ai).reduce((acc, v) => acc + Number(v.month ?? 0), 0);
    const budget = d.stats.budget?.month ? Number(d.stats.budget.month) : null;
    money.push(`🤖 ИИ вчера: <b>${usd(yesterday)}</b> (≈ ${kzt(yesterday)}) · месяц ${usd(month)}${budget ? ` из ${usd(budget)} (${Math.round((month / budget) * 100)}%)` : ""}`);
  }
  if (d.balance) money.push(d.balance);
  if (money.length) blocks.push(["<b>💰 Деньги</b>", ...money]);

  const dev: string[] = [];
  const rc = d.refreshClosed;
  if (rc?.lastAt && d.now.getTime() - Date.parse(rc.lastAt) < 24 * 3_600_000) dev.push(refreshClosedLine(rc, d.now) + " — /status");
  if (d.runs) {
    const { red } = redChecks(d.runs);
    if (red.length) dev.push(`🔴 Красные на main: ${red.map((r) => `<a href="${e(r.html_url)}">${e(r.name)}</a>`).join(", ")}`);
  } else dev.push("⚪️ Проверки на main: Actions не ответил");
  if (d.work.length) {
    dev.push(
      `🛠 Открытые PR (${d.work.length}): ` +
        d.work
          .slice(0, 6)
          .map((w) => `${e(w.code ?? "—")} <a href="${e(w.url)}">#${w.number}</a> ${age(w.hours)}${w.checks ? ` ${checksBadge(w.checks).split(" ")[0]}` : ""}`)
          .join(" · ") +
        " — /work",
    );
  }
  if (dev.length) blocks.push(["<b>🛠 Разработка</b>", ...dev]);

  const body = blocks.filter((b) => b.length);
  return [`<b>${greeting(d.now)}! Сводка «Книги семьи»</b>`, ...(body.length ? body.map((b) => b.join("\n")) : ["✅ Всё спокойно."]), "Пульт — /menu · /status"].join("\n\n");
}
