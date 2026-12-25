// Логика бота: апдейты Telegram, события из GitHub Actions, тревоги сервиса. Все внешние зависимости — через deps,
// поэтому тесты гоняют её без сети.
//
// P1a (07.12) — принцип приватности №1: в боте только обезличенное. Бот не читает из базы имён, токенов, текстов и
// контактов (ops.ts), внешний текст (события Actions, ошибки) проходит scrub(), ссылок /f/<токен> нет ни в одном чате.
// Новое (тревоги, /status /costs /flags /work, сводка «Продукт → Тревоги → Деньги → Разработка») — за флагом bot_v2.
import { alertMessage, evaluateAlerts, nextTrendSamples, planAlerts, refreshClosedGrowth, type Alert, type RegionHealthRow } from "./alerts";
import { almatyDayStart, almatyMonthStart } from "./alerts";
import type { BotConfig } from "./config";
import { accessBlock, summarizeAccess, withAccessBlock, type AccessRow } from "./access";
import { akccLine, akccText } from "./akcc";
import type { OrgFunnel } from "@/lib/community/store";
import { buildDigest } from "./digest";
import { GithubReadOnlyError, type GithubApi } from "./github";
import { BACK, BALANCE, DIGEST, HEALTH, HELP, HELP_BACK, menu, prefsKeyboard, ROLE } from "./keyboards";
import { decide, decideAlert, formatEvent, PREF_LABELS, type NotifyEvent, type Prefs } from "./notify";
import type { Ops } from "./ops";
import { runnerStatusText, runnerTick } from "./runner";
import { scrub } from "./privacy";
import type { BalanceProvider, BotStore, BotUser, Trends } from "./store";
import { buildOverview } from "./tasks";
import { escapeHtml as e, type Keyboard, type TelegramApi, type TgUpdate, type TgUser } from "./telegram";
import {
  ASK_ROLE,
  askLogin,
  BALANCE_ASK_PREFIX,
  BALANCE_NAMES,
  balanceAsk,
  balanceLine,
  balanceText,
  type BalanceRow,
  parseUsd,
  DIGEST_MENU_TEXT,
  docsText,
  HELP_MENU_TEXT,
  lastDigestText,
  healthText,
  instructionDanil,
  instructionVlad,
  linksText,
  MENU_TEXT,
  progressText,
  READ_ONLY,
  whoName,
  type HealthResult,
  type LinksExtra,
} from "./texts";
import {
  buildDigestV2,
  costsText,
  costTable,
  flagsText,
  helpText,
  statusText,
  workItems,
  workText,
  type FlagsEnv,
  type WorkItem,
} from "./v2";
import { dm, fullWeek, lastDays, parseUnitPeriod, today, unitWindow, yesterday, type Window } from "@/lib/analytics/periods";
import type { ProductMetrics } from "@/lib/analytics/metrics";
import { FUNNEL_PERIODS, funnelText, parseFunnelPeriod, productDayBlock, todayText, unitAlarm, unitText, weekText } from "./product";

export type BotDeps = {
  cfg: BotConfig;
  tg: TelegramApi;
  gh: GithubApi;
  store: BotStore;
  now?: () => Date;
  fetchHealth?: () => Promise<HealthResult | null>;
  /** #1719: здоровье сайтов других регионов (REGION_HOSTS); их нет — []. */
  fetchRegionsHealth?: () => Promise<RegionHealthRow[]>;
  /** /api/health любого адреса (превью, сам себя для тревог). */
  fetchUrlHealth?: (url: string) => Promise<HealthResult | null>;
  /** Данные из базы (service-ключ): только числа и время. Без базы — null / []. */
  ops?: Ops;
  /** Флаг bot_v2 (lib/flags, scope global). Без него — false: бот как раньше, но обезличен. */
  v2?: () => boolean;
  /** Флаги окружения для /flags. */
  flags?: () => FlagsEnv;
  /**
   * А5-2 (флаг staff_v1; #1120): строки журнала доступа (действие и семья) с момента since — для блока «Доступ к данным семей за
   * сутки» в сводке. Нет зависимости (флаг выключен) или null (журнал не ответил) — сводка без блока. В сводку идут только числа.
   */
  accessRows?: (since: string) => Promise<readonly AccessRow[] | null>;
  /**
   * Т16: воронка теста центра АКНЦ. funnel — числа по книгам центра (lib/community/store.ts, null — нет данных); enabled — флаг
   * test_banner: пока он включён, в сводке 09:00 есть строка воронки. Команда /akcc флага не требует (внутренний инструмент).
   * Нет зависимости (тесты, локально) — команда отвечает «нет данных», строки в сводке нет.
   */
  akcc?: { enabled: () => boolean; funnel: () => Promise<OrgFunnel | null> };
};

type Ctx = {
  chatId: number;
  messageId?: number;
  callbackId?: string;
  from: TgUser;
  user: BotUser | null;
};

export type NotifyResult = { delivered: boolean; silent?: boolean; reason?: string };

/** P1a: из бота запускается только smoke. Workflow ai-models отсюда не запускается (кнопка убрана). */
const WORKFLOWS: Record<string, string> = { smoke: "smoke.yml" };

export function createBot(deps: BotDeps) {
  const { cfg, tg, gh, store } = deps;
  const now = deps.now ?? (() => new Date());
  const v2 = () => Boolean(deps.v2?.());
  const salt = cfg.pseudoSalt;

  const isGroup = (chatId: number) => cfg.chatId !== undefined && String(chatId) === cfg.chatId;
  const prefsChat = (chatId: number) => cfg.chatId ?? String(chatId);
  const envLabel = () => (cfg.vercelEnv && cfg.vercelEnv !== "production" ? `🧪 ${cfg.vercelEnv === "preview" ? "staging" : cfg.vercelEnv}` : null);

  async function show(ctx: Ctx, html: string, keyboard?: Keyboard) {
    if (ctx.messageId !== undefined) await tg.edit(ctx.chatId, ctx.messageId, html, { keyboard });
    else await tg.send(ctx.chatId, html, { keyboard });
  }

  async function progressView(): Promise<string> {
    const [issues, pulls, users] = await Promise.all([gh.listIssues(), gh.listPulls(), store.listUsers()]);
    return progressText(buildOverview(issues, pulls, now()), users, cfg);
  }

  /** Превью / staging (#211): BOT_STAGING_URL или последнее превью, если его /api/health уже знает env (#211 слит). */
  async function previewLink(): Promise<LinksExtra["preview"]> {
    if (cfg.stagingUrl) return { url: cfg.stagingUrl, note: "staging (BOT_STAGING_URL)" };
    const pv = await gh.latestPreview().catch(() => null);
    if (!pv) return null;
    const h = deps.fetchUrlHealth ? await deps.fetchUrlHealth(pv.url).catch(() => null) : null;
    const env = h?.json?.env;
    if (typeof env !== "string") return null; // до #211 превью смотрит в боевую базу — не показываем
    return { url: pv.url, note: `${env} · ветка ${pv.ref} · ${pv.sha.slice(0, 7)}` };
  }

  async function linksView(ctx: Ctx) {
    const [demoCount, preview] = await Promise.all([deps.ops?.demoCount ? deps.ops.demoCount().catch(() => null) : Promise.resolve(null), previewLink()]);
    await show(ctx, linksText(cfg, { demoCount, preview }), BACK);
  }

  async function prefsView(ctx: Ctx) {
    const p = await store.getPrefs(prefsChat(ctx.chatId));
    await show(ctx, "<b>🔔 Уведомления в группе</b>\nНажмите, чтобы включить или выключить. В тихие часы некритичное приходит без звука.", prefsKeyboard(p, v2()));
  }

  async function balanceRows(): Promise<BalanceRow[]> {
    const b = await store.getBalances();
    const rows: BalanceRow[] = [];
    for (const p of Object.keys(BALANCE_NAMES) as BalanceProvider[]) {
      const v = b[p];
      if (!v) continue;
      const spent = deps.ops?.spendSince ? await deps.ops.spendSince(p, v.at).catch(() => null) : null;
      rows.push({ name: BALANCE_NAMES[p], usd: v.usd, at: v.at, spent });
    }
    return rows;
  }

  /** Ответ на «💰 Баланс Gemini: ответьте…» — сохранить сумму. */
  async function onBalanceReply(ctx: Ctx, asked: string, text: string) {
    const p = (Object.keys(BALANCE_NAMES) as BalanceProvider[]).find((k) => asked.startsWith(`${BALANCE_ASK_PREFIX}${BALANCE_NAMES[k]}`));
    if (!p) return;
    const usd = parseUsd(text);
    if (usd === null) return tg.send(ctx.chatId, `${balanceAsk(BALANCE_NAMES[p])}\n(ответ не похож на сумму)`, { forceReply: "8.40" });
    const b = await store.getBalances();
    await store.saveBalances({ ...b, [p]: { usd, at: now().toISOString() } });
    await tg.send(ctx.chatId, `✅ Записал: ${BALANCE_NAMES[p]} $${usd.toFixed(2)}.\n\n${balanceText(await balanceRows())}`, { keyboard: BALANCE });
  }

  async function healthView(ctx: Ctx) {
    const h = deps.fetchHealth ? await deps.fetchHealth() : null;
    await show(ctx, healthText(h), HEALTH);
  }

  // ---------- P1a: пульт сервиса (bot_v2) ----------

  /** Всё, из чего складываются тревоги. health — прод (кнопки, сводка) или сам себя (заход таймера). */
  async function collectAlerts(health: HealthResult | null | undefined): Promise<{ alerts: Alert[]; parts: Awaited<ReturnType<typeof collectParts>> }> {
    const parts = await collectParts();
    const prefs = cfg.chatId ? await store.getPrefs(cfg.chatId).catch(() => null) : null;
    const alerts = evaluateAlerts({
      now: now(),
      health,
      stats: parts.stats,
      lastDigestAt: parts.lastDigestAt,
      digestOn: prefs?.digest ?? true,
      queue: parts.queue,
      payments: parts.payments,
      ai: parts.ai,
      refreshClosed: parts.refreshClosed ? { total: parts.refreshClosed.total, growthDay: refreshClosedGrowth(parts.trends.refreshClosed, parts.refreshClosed.total, now()) } : null,
      jobs: parts.jobs,
      moves: parts.moves,
      regions: parts.regions,
      voice: parts.voice,
      limits: parts.limits,
      limitCfg: cfg.limits,
    });
    return { alerts, parts };
  }

  async function collectParts() {
    const ops = deps.ops;
    const [stats, queue, ai, limits, payments, last, jobs, refreshClosed, trends, voice, moves, regions] = await Promise.all([
      ops ? ops.stats().catch(() => null) : Promise.resolve(null),
      ops?.queue ? ops.queue(now()).catch(() => null) : Promise.resolve(null),
      ops?.aiHour ? ops.aiHour(now()).catch(() => null) : Promise.resolve(null),
      ops?.limits ? ops.limits().catch(() => null) : Promise.resolve(null),
      ops?.payments ? ops.payments(now()).catch(() => null) : Promise.resolve(null),
      store.getLastDigest().catch(() => null),
      ops?.jobs ? ops.jobs(now()).catch(() => null) : Promise.resolve(null),
      ops?.refreshClosed ? ops.refreshClosed().catch(() => null) : Promise.resolve(null),
      store.getTrends().catch((): Trends => ({})),
      ops?.voiceDay ? ops.voiceDay().catch(() => null) : Promise.resolve(undefined), // Т11 (#1087): undefined — замер не подключён, строки нет
      ops?.moves ? ops.moves(now()).catch(() => null) : Promise.resolve(null),
      deps.fetchRegionsHealth ? deps.fetchRegionsHealth().catch(() => null) : Promise.resolve(null), // #1719
    ]);
    return { stats, queue, ai, limits, payments, lastDigestAt: last?.at ?? null, jobs, refreshClosed, trends, voice, moves, regions };
  }

  async function statusView(): Promise<string> {
    const health = deps.fetchHealth ? await deps.fetchHealth().catch(() => null) : null;
    const [{ alerts, parts }, mainHead, jobs, refreshClosed] = await Promise.all([
      collectAlerts(health),
      gh.mainHead().catch(() => null),
      deps.ops?.jobs ? deps.ops.jobs(now()).catch(() => null) : Promise.resolve(null),
      deps.ops?.refreshClosed ? deps.ops.refreshClosed().catch(() => null) : Promise.resolve(null),
    ]);
    return statusText({ now: now(), health, mainHead, queue: parts.queue, ai: parts.ai, limits: parts.limits, limitCfg: cfg.limits, alerts, lastDigestAt: parts.lastDigestAt, jobs, refreshClosed, voice: parts.voice });
  }

  async function costsView(): Promise<string> {
    const n = now();
    const since = new Date(Math.min(almatyDayStart(n, 6).getTime(), almatyMonthStart(n).getTime())).toISOString();
    const rows = deps.ops?.costRows ? await deps.ops.costRows(since).catch(() => null) : null;
    return costsText(rows ? costTable(rows, n) : null);
  }

  async function loadWork(limit = 10): Promise<WorkItem[]> {
    const pulls = await gh.listPulls();
    const items = workItems(pulls, now()).slice(0, limit);
    const shaOf = new Map(pulls.map((p) => [p.number, p.head?.sha]));
    return Promise.all(
      items.map(async (w) => {
        const sha = shaOf.get(w.number);
        const checks = sha ? await gh.checksFor(sha).catch(() => null) : null;
        return { ...w, checks };
      }),
    );
  }

  async function workView(): Promise<string> {
    return workText(await loadWork(), cfg.repo);
  }

  function flagsView(): string {
    return flagsText(deps.flags?.() ?? { on: [], source: "default", env: cfg.vercelEnv ?? "development" });
  }

  // ---------- P1b: метрики продукта (bot_v2) ----------

  async function product(w: Window): Promise<ProductMetrics | null> {
    if (!deps.ops?.product) return null;
    return deps.ops.product(w, now()).catch(() => null);
  }

  /** Тревога себестоимости для сводки: p90 расхода ИИ на книгу за месяц выше порога. */
  async function unitAlertLine(): Promise<string | null> {
    if (!deps.ops?.unitBooks) return null;
    const n = now();
    const books = await deps.ops.unitBooks(unitWindow("month", n).window, n).catch(() => null);
    const price = deps.ops.unitPrice ? await deps.ops.unitPrice(unitWindow("month", n).window, n).catch(() => null) : null;
    const a = books ? unitAlarm(books, cfg.unitAlertShare, price ?? undefined) : null;
    return a?.over ? `🔴 Себестоимость книги: p90 $${a.p90Usd.toFixed(2)} за месяц выше порога $${a.limitUsd.toFixed(2)} — /unit` : null;
  }

  async function todayView(): Promise<string> {
    const n = now();
    const [day, week, unitAlert] = await Promise.all([product(today(n)), product(lastDays(n, 7)), unitAlertLine()]);
    return todayText({ now: n, day, dayLabel: `сегодня, ${dm(n)}`, week, unitAlert });
  }

  async function funnelView(arg: string): Promise<string> {
    const period = parseFunnelPeriod(arg);
    if (!period) return "Не понял период. Так: <code>/funnel day</code>, <code>/funnel 7</code> или <code>/funnel 30</code>.";
    const n = now();
    const w = period === "day" ? yesterday(n) : lastDays(n, FUNNEL_PERIODS[period]);
    return funnelText(await product(w), period, w);
  }

  // ---------- Т16: воронка теста центра ----------

  async function akccFunnel(): Promise<OrgFunnel | null> {
    return deps.akcc ? deps.akcc.funnel().catch(() => null) : null;
  }

  /** Строка воронки АКНЦ для сводки 09:00: только пока идёт тест (test_banner); флаг выключен или нет зависимости — null. */
  async function akccDigestLine(): Promise<string | null> {
    if (!deps.akcc?.enabled()) return null;
    return akccLine(await akccFunnel());
  }

  async function unitView(arg: string): Promise<string> {
    const period = parseUnitPeriod(arg);
    if (!period) return "Не понял период. Так: <code>/unit day</code> · <code>week</code> · <code>month</code> · <code>quarter</code> · <code>year</code>.";
    const n = now();
    const { window, buckets } = unitWindow(period, n);
    const books = deps.ops?.unitBooks ? await deps.ops.unitBooks(window, n).catch(() => null) : null;
    const priceKzt = deps.ops?.unitPrice ? await deps.ops.unitPrice(window, n).catch(() => null) : null;
    return unitText({ period, window, buckets, books, alertShare: cfg.unitAlertShare, priceKzt });
  }

  /** Недельный отчёт: прошлая полная неделя (пн–вс по Алматы) против позапрошлой. Тот же текст — /week. */
  async function weeklyText(): Promise<string> {
    const n = now();
    const w = fullWeek(n, 1);
    const [cur, prev, month, unitBooks, unitPriceKzt] = await Promise.all([
      product(w),
      product(fullWeek(n, 2)),
      product(lastDays(n, 30)),
      deps.ops?.unitBooks ? deps.ops.unitBooks(w, n).catch(() => null) : Promise.resolve(null),
      deps.ops?.unitPrice ? deps.ops.unitPrice(w, n).catch(() => null) : Promise.resolve(null),
    ]);
    return weekText({ window: w, cur, prev, month, prevCohort: prev, unitBooks, unitAlertShare: cfg.unitAlertShare, unitPriceKzt });
  }

  async function iam(ctx: Ctx, login: string) {
    const clean = login.trim().replace(/^@/, "");
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(clean)) {
      return tg.send(ctx.chatId, "Пришлите логин GitHub так: <code>/iam prokodan</code>");
    }
    if (!ctx.user?.role) {
      await store.upsertUser({ tg_id: ctx.from.id, name: displayName(ctx.from), github_login: clean, role: null });
      return tg.send(ctx.chatId, `Логин <code>${e(clean)}</code> сохранён. ${ASK_ROLE}`, { keyboard: ROLE });
    }
    await store.upsertUser({ ...ctx.user, github_login: clean });
    await tg.send(ctx.chatId, `Готово: вы — ${ctx.user.role === "danil" ? "Данил" : "Влад"}, GitHub <code>${e(clean)}</code>. Откройте /menu.`);
  }

  async function onCommand(ctx: Ctx, text: string) {
    const [rawCmd, ...args] = text.trim().split(/\s+/);
    const cmd = rawCmd!.replace(/@.*$/, "").toLowerCase();
    const arg = args.join(" ");
    if (cmd === "/iam") return arg ? iam(ctx, arg) : tg.send(ctx.chatId, "Пришлите логин GitHub так: <code>/iam prokodan</code>");
    if (!ctx.user?.role) return tg.send(ctx.chatId, ASK_ROLE, { keyboard: ROLE });
    switch (cmd) {
      case "/start":
      case "/menu":
        return tg.send(ctx.chatId, MENU_TEXT, { keyboard: menu(v2()) });
      case "/help":
        return tg.send(ctx.chatId, helpText(v2()));
      case "/akcc": // Т16: без флага — внутренний инструмент, как /menu; роль нужна (выше)
        return tg.send(ctx.chatId, akccText(await akccFunnel()));
    }
    if (!v2()) return; // чужие команды в группе не комментируем; команды пульта сервиса — только с bot_v2
    switch (cmd) {
      case "/status":
        return tg.send(ctx.chatId, await statusView());
      case "/costs":
        return tg.send(ctx.chatId, await costsView());
      case "/flags":
        return tg.send(ctx.chatId, flagsView());
      case "/work":
        return tg.send(ctx.chatId, await workView());
      case "/runner":
        return tg.send(ctx.chatId, await runnerStatusText({ cfg, gh, store, now }));
      case "/today":
        return tg.send(ctx.chatId, await todayView());
      case "/funnel":
        return tg.send(ctx.chatId, await funnelView(arg));
      case "/unit":
        return tg.send(ctx.chatId, await unitView(arg));
      case "/week":
        return tg.send(ctx.chatId, await weeklyText());
      default:
        return;
    }
  }

  async function onCallback(ctx: Ctx, data: string) {
    const [kind, arg = ""] = data.split(":");
    if (kind === "role" && (arg === "danil" || arg === "vlad")) {
      const user: BotUser = { tg_id: ctx.from.id, name: displayName(ctx.from), github_login: ctx.user?.github_login ?? null, role: arg };
      await store.upsertUser(user);
      await tg.answer(ctx.callbackId!, "Запомнил");
      return user.github_login
        ? tg.send(ctx.chatId, `Готово: вы — ${arg === "danil" ? "Данил" : "Влад"}, GitHub <code>${e(user.github_login)}</code>. Откройте /menu.`)
        : tg.send(ctx.chatId, askLogin(arg));
    }
    if (!ctx.user?.role) {
      await tg.answer(ctx.callbackId!);
      return tg.send(ctx.chatId, ASK_ROLE, { keyboard: ROLE });
    }
    await tg.answer(ctx.callbackId!);
    const refresh = (cb: string): Keyboard => [[{ text: "🔄 Обновить", callback_data: cb }], ...BACK];
    switch (kind) {
      case "menu":
        return show(ctx, MENU_TEXT, menu(v2()));
      case "progress":
        return show(ctx, await progressView(), refresh("progress"));
      case "links":
        return linksView(ctx);
      case "health":
        return healthView(ctx);
      case "help":
        if (arg === "danil" || arg === "vlad") return show(ctx, arg === "vlad" ? instructionVlad(cfg.repo) : instructionDanil(cfg.repo), HELP_BACK);
        return show(ctx, HELP_MENU_TEXT, HELP);
      case "balance": {
        if (arg === "set") {
          const p = data.split(":")[2] as BalanceProvider;
          if (!(p in BALANCE_NAMES)) return;
          return tg.send(ctx.chatId, balanceAsk(BALANCE_NAMES[p]), { forceReply: "8.40" });
        }
        return show(ctx, balanceText(await balanceRows()), BALANCE);
      }
      case "docs":
        return show(ctx, docsText(cfg.repo), BACK);
      case "digest":
        if (arg === "last") return show(ctx, lastDigestText(await store.getLastDigest()), DIGEST);
        if (arg === "now") return show(ctx, `<i>⚡ Сводка сейчас</i>\n\n${await digestText()}`, DIGEST);
        return show(ctx, DIGEST_MENU_TEXT, DIGEST);
      case "prefs":
        return prefsView(ctx);
      case "pref": {
        const chat = prefsChat(ctx.chatId);
        const p = await store.getPrefs(chat);
        if (!(arg in PREF_LABELS)) return;
        const next: Prefs = { ...p, [arg]: !p[arg as keyof Prefs] };
        await store.savePrefs(chat, next);
        return prefsView(ctx);
      }
      case "run": {
        const wf = WORKFLOWS[arg];
        if (!wf) return;
        if (!gh.canWrite) return tg.send(ctx.chatId, READ_ONLY);
        await gh.dispatch(wf);
        return tg.send(ctx.chatId, `▶️ Запустил ${e(arg)} — результат придёт уведомлением.\n<a href="https://github.com/${e(cfg.repo)}/actions/workflows/${e(wf)}">Открыть в Actions</a>`);
      }
    }
    if (!v2()) return;
    switch (kind) {
      case "status":
        return show(ctx, await statusView(), refresh("status"));
      case "costs":
        return show(ctx, await costsView(), refresh("costs"));
      case "work":
        return show(ctx, await workView(), refresh("work"));
      case "flags":
        return show(ctx, flagsView(), BACK);
      default:
        return;
    }
  }

  async function handleUpdate(update: TgUpdate): Promise<void> {
    const msg = update.message;
    const cb = update.callback_query;
    const chat = msg?.chat ?? cb?.message?.chat;
    const from = msg?.from ?? cb?.from;
    if (!chat || !from) return;

    const user = await store.getUser(from.id);
    // Доступ: группа команды целиком или личка участника из bot_users. Остальным — тишина.
    const allowed = isGroup(chat.id) || (chat.type === "private" && user !== null);
    if (!allowed) return;

    const ctx: Ctx = { chatId: chat.id, from, user, messageId: cb?.message?.message_id, callbackId: cb?.id };
    try {
      if (cb?.data) await onCallback(ctx, cb.data);
      else if (msg?.text?.startsWith("/")) await onCommand(ctx, msg.text);
      else if (msg?.text && msg.reply_to_message?.text?.startsWith(BALANCE_ASK_PREFIX) && ctx.user?.role)
        await onBalanceReply(ctx, msg.reply_to_message.text, msg.text);
    } catch (err) {
      // P1a: текст ошибки — тоже внешний (база, GitHub), обезличиваем.
      const text =
        err instanceof GithubReadOnlyError ? READ_ONLY : `⚠️ Не получилось: ${e(scrub(err instanceof Error ? err.message : String(err), salt))}`;
      console.error("[bot]", err instanceof Error ? scrub(err.message, salt).slice(0, 200) : "error");
      await tg.send(chat.id, text).catch(() => {});
    }
  }

  /** Сводка: с bot_v2 — «Продукт → Тревоги → Деньги → Разработка»; без — прежняя (уже без вех и токенов). */
  async function digestText(): Promise<string> {
    const text = await (v2() ? digestTextV2() : digestTextV1());
    return withAccessBlock(text, await accessDigestBlock());
  }

  /** А5-2 (#1120): блок «🔐 Доступ к данным семей за сутки» — только числа; null — флаг выключен или журнал не ответил. */
  async function accessDigestBlock(): Promise<string[] | null> {
    if (!deps.accessRows) return null;
    try {
      const rows = await deps.accessRows(new Date(now().getTime() - 86_400_000).toISOString());
      return rows ? accessBlock(summarizeAccess(rows)) : null;
    } catch {
      return null;
    }
  }

  async function digestTextV1(): Promise<string> {
    const n = now();
    const since = new Date(n.getTime() - 86_400_000).toISOString();
    const [issues, pulls, users, runs, stats, staging] = await Promise.all([
      gh.listIssues(),
      gh.listPulls(),
      store.listUsers(),
      gh.listMainRuns(since).catch(() => null),
      deps.ops ? deps.ops.stats().catch(() => null) : Promise.resolve(null),
      deps.ops?.stagingStats ? deps.ops.stagingStats().catch(() => null) : Promise.resolve(undefined),
    ]);
    const digest = buildDigest({
      now: n,
      overview: buildOverview(issues, pulls, n),
      runs,
      stats,
      staging,
      repo: cfg.repo,
      who: (login) => whoName(login, users),
    });
    // Баланс ИИ (кнопка «💰 Баланс ИИ»): строкой перед «📋 Открытых задач»; не указан или ошибка — без строки.
    const line = balanceLine(await balanceRows().catch(() => []));
    if (!line) return digest;
    const lines = digest.split("\n");
    const at = lines.findIndex((l) => l.startsWith("📋"));
    lines.splice(at === -1 ? lines.length : at, 0, line);
    return lines.join("\n");
  }

  async function digestTextV2(): Promise<string> {
    const n = now();
    const since = new Date(n.getTime() - 86_400_000).toISOString();
    const health = deps.fetchHealth ? await deps.fetchHealth().catch(() => null) : undefined;
    const [{ alerts, parts }, runs, work, families, balance, productLines, refreshClosed, akcc] = await Promise.all([
      collectAlerts(health),
      gh.listMainRuns(since).catch(() => null),
      loadWork(6).catch(() => [] as WorkItem[]),
      deps.ops?.newFamilies ? deps.ops.newFamilies(since).catch(() => null) : Promise.resolve(null),
      balanceRows()
        .then(balanceLine)
        .catch(() => null),
      digestProduct(),
      deps.ops?.refreshClosed ? deps.ops.refreshClosed().catch(() => null) : Promise.resolve(null),
      akccDigestLine(),
    ]);
    // Сводка про «утро»: тревога «сводка не ушла» в самой сводке бессмысленна.
    return buildDigestV2({ now: n, families, alerts: alerts.filter((a) => a.key !== "digest" && a.key !== "refresh_closed"), stats: parts.stats, balance, runs, work, product: productLines, refreshClosed, akcc });
  }

  /** P1b: блок «📈 Продукт» сводки — вчера по Алматы, строка воронки за 7 дней, «застряли», тревога себестоимости. */
  async function digestProduct(): Promise<string[] | null> {
    if (!deps.ops?.product) return null;
    const n = now();
    const [day, week, unitAlert] = await Promise.all([product(yesterday(n)), product(lastDays(n, 7)), unitAlertLine()]);
    return productDayBlock({ day, dayLabel: `вчера, ${dm(yesterday(n).from)}`, week, unitAlert });
  }

  async function handleNotify(ev: NotifyEvent): Promise<NotifyResult> {
    if (!cfg.chatId) return { delivered: false, reason: "TELEGRAM_CHAT_ID не задан" };
    const prefs = await store.getPrefs(cfg.chatId);
    const d = decide(ev.event, prefs, now());
    if (!d.deliver) return { delivered: false, reason: d.reason };
    const html = ev.event === "digest" ? await digestText() : formatEvent(ev, salt);
    await tg.send(cfg.chatId, html, { silent: d.silent, keyboard: ev.event === "digest" ? menu(v2()) : undefined });
    if (ev.event === "digest") await store.saveLastDigest({ html, at: now().toISOString() }).catch(() => {});
    return { delivered: true, silent: d.silent };
  }

  /**
   * P1a (bot_v2): заход таймера тревог (/api/cron/alerts, из kick каждые 5 мин). Новые — сразу, висящие — раз в
   * ALERTS.repeatHours, прошедшие — «✅ Прошло». Критичные — со звуком всегда, остальные в тихие часы — без звука.
   */
  async function alertsTick(selfHealth?: HealthResult | null): Promise<{ active: number; sent: boolean; reason?: string }> {
    if (!v2()) return { active: 0, sent: false, reason: "флаг bot_v2 выключен" };
    const r = await serviceAlertsTick(selfHealth);
    await runnerWatch().catch((err) => console.error("[runner]", (err as Error).message.slice(0, 200)));
    return r;
  }

  /** P1e: сторож своего раннера в том же тике. Раннер общий на репозиторий — только прод (staging не дублирует). */
  async function runnerWatch() {
    if (cfg.vercelEnv && cfg.vercelEnv !== "production") return;
    const r = await runnerTick({ cfg, gh, store, now });
    for (const err of r.errors) console.error("[runner]", err);
    if (!r.messages.length || !cfg.chatId) return;
    const prefs = await store.getPrefs(cfg.chatId);
    for (const m of r.messages) {
      const d = decideAlert(m.critical, prefs, now());
      if (d.deliver) await tg.send(cfg.chatId, m.html, { silent: d.silent });
    }
  }

  async function serviceAlertsTick(selfHealth?: HealthResult | null): Promise<{ active: number; sent: boolean; reason?: string }> {
    const { alerts, parts } = await collectAlerts(selfHealth);
    // Т7б (#1033): отсчёт счётчика пишет только тик тревог (не /status и не сводка) — раз в час; сбой записи тревоги не ломает
    if (parts.refreshClosed) {
      const samples = nextTrendSamples(parts.trends.refreshClosed, parts.refreshClosed.total, now());
      if (JSON.stringify(samples) !== JSON.stringify(parts.trends.refreshClosed ?? [])) await store.saveTrends({ ...parts.trends, refreshClosed: samples }).catch(() => undefined);
    }
    const state = await store.getAlertState();
    const plan = planAlerts(alerts, state, now());
    await store.saveAlertState(plan.next);
    const html = alertMessage(plan, envLabel());
    if (!html) return { active: alerts.length, sent: false };
    if (!cfg.chatId) return { active: alerts.length, sent: false, reason: "TELEGRAM_CHAT_ID не задан" };
    const prefs = await store.getPrefs(cfg.chatId);
    const d = decideAlert(plan.fire.some((a) => a.critical), prefs, now());
    if (!d.deliver) return { active: alerts.length, sent: false, reason: d.reason };
    await tg.send(cfg.chatId, html, { silent: d.silent });
    return { active: alerts.length, sent: true };
  }

  /** P1b: недельный отчёт в группу (pg_cron 'bot-weekly', пн 09:00 Алматы). Выключенная сводка и тихие часы — как у сводки. */
  async function weekly(): Promise<NotifyResult> {
    if (!v2()) return { delivered: false, reason: "флаг bot_v2 выключен" };
    if (!cfg.chatId) return { delivered: false, reason: "TELEGRAM_CHAT_ID не задан" };
    const d = decide("digest", await store.getPrefs(cfg.chatId), now());
    if (!d.deliver) return { delivered: false, reason: d.reason };
    await tg.send(cfg.chatId, await weeklyText(), { silent: d.silent });
    return { delivered: true, silent: d.silent };
  }

  return { handleUpdate, handleNotify, digestText, alertsTick, weeklyText, weekly };
}

function displayName(u: TgUser): string {
  return [u.first_name, u.last_name].filter(Boolean).join(" ") || u.username || `id${u.id}`;
}
