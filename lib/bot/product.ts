// P1b (флаг bot_v2): тексты метрик продукта — /today, /funnel, /unit, /week, блок «Продукт» сводки 09:00 и недельный
// отчёт. Чистые функции из уже прочитанных агрегатов (lib/analytics/metrics.ts). Принцип приватности №1: только числа;
// число семей / людей меньше K_MIN — «<3», доля из группы меньше K_MIN не показывается («—»).
import { FUNNEL_LABELS, FUNNEL_STEPS, share, unitStats, type FunnelStep, type ProductMetrics, type UnitBook } from "@/lib/analytics/metrics";
import { dm, type Bucket, type UnitPeriod, type Window } from "@/lib/analytics/periods";
import { BLOCKS } from "@/content/questions/blocks";
import { BOOK_PRICE_KZT, K_MIN, KZT_PER_USD, UNIT_ALERT_SHARE_DEFAULT } from "./config";
import { ordersLine } from "./orders-metrics";
import { kCount } from "./privacy";
import { escapeHtml as e } from "./telegram";

/** Число семей / людей с порогом k, уже экранированное для HTML Telegram («&lt;3»). */
const k = (n: number) => e(kCount(n));
/** Доля, только если обе группы не меньше K_MIN (или часть = 0): иначе по «1 из 2» видно конкретную семью. */
function kShare(part: number, whole: number): string {
  if (whole < K_MIN || (part > 0 && part < K_MIN)) return "—";
  const p = share(part, whole);
  return p === null ? "—" : `${p}%`;
}

/** «07.12» или «01.12–07.12» по Алматы; to — исключительно. */
export function windowLabel(w: Window): string {
  const last = new Date(w.to.getTime() - 1);
  const a = dm(w.from);
  const b = dm(last);
  return a === b ? a : `${a}–${b}`;
}

const SOURCE_LABEL: Record<string, string> = { family: "семья", kiosk: "киоск", center: "центр" };
const src = (s: string) => SOURCE_LABEL[s] ?? s;

// ---------- активность ----------

/**
 * Разбивка новых семей по источникам. Если хоть один источник меньше K_MIN — разбивки нет вовсе: иначе его число
 * восстанавливается вычитанием из итога («7 (семья 5 · киоск <3)» → киоск = 2).
 */
export function sourceParts(by: Record<string, number>): string[] {
  const list = Object.entries(by).filter(([, n]) => n > 0);
  if (list.length < 2 || list.some(([, n]) => n < K_MIN)) return [];
  const order = ["family", "kiosk", "center"];
  return list.sort(([x], [y]) => order.indexOf(x) - order.indexOf(y)).map(([s, n]) => `${e(src(s))} ${n}`);
}

export function activityLines(m: ProductMetrics): string[] {
  const a = m.activity;
  const total = Object.values(a.new_by_source).reduce((x, y) => x + y, 0);
  const parts = sourceParts(a.new_by_source);
  return [
    `👪 Новые семьи: <b>${k(total)}</b>${parts.length ? ` (${parts.join(" · ")})` : ""}`,
    `🎙 Рассказчиков записывали: <b>${k(a.storytellers)}</b> · историй ${a.stories} · голоса ${fmtNum(a.voice_min)} мин`,
    `📖 Глав готово: ${a.chapters_ready} · книг записано: <b>${k(a.books_recorded)}</b>`,
  ];
}

const fmtNum = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1)).replace(".", ",");

// ---------- воронка ----------

/**
 * Где теряем больше всего: переход с наибольшей долей потерь. Только где оба шага ≥ K_MIN (или следующий = 0):
 * иначе по доле восстанавливается скрытое «<3» (6 → «<3», −67 % → 2).
 */
export function worstStep(f: Record<FunnelStep, number>): { from: FunnelStep; to: FunnelStep; lossPct: number } | null {
  let worst: { from: FunnelStep; to: FunnelStep; lossPct: number } | null = null;
  for (let i = 1; i < FUNNEL_STEPS.length; i++) {
    const prev = f[FUNNEL_STEPS[i - 1]!];
    const cur = f[FUNNEL_STEPS[i]!];
    if (prev < K_MIN || (cur > 0 && cur < K_MIN) || cur >= prev) continue;
    const loss = Math.round(((prev - cur) / prev) * 100);
    if (!worst || loss > worst.lossPct) worst = { from: FUNNEL_STEPS[i - 1]!, to: FUNNEL_STEPS[i]!, lossPct: loss };
  }
  return worst;
}

const worstText = (w: NonNullable<ReturnType<typeof worstStep>>) => `${e(FUNNEL_LABELS[w.from])} → ${e(FUNNEL_LABELS[w.to])}: −${w.lossPct}%`;

/** Одна строка для сводки: числа шагов через «→» и где теряем больше всего. */
export function funnelLine(m: ProductMetrics, label: string): string {
  const f = m.funnel;
  if (!f.created) return `🔻 Воронка ${e(label)}: новых семей нет`;
  const short: Record<FunnelStep, string> = { created: "", consent: "согл.", first_story: "история", roots: "Корни", paywall: "стена", paid: "оплата", recorded: "книга", pdf: "PDF" };
  const chain = FUNNEL_STEPS.map((s) => (s === "created" ? k(f[s]) : `${short[s]} ${k(f[s])}`)).join(" → ");
  const w = worstStep(f);
  return `🔻 Воронка ${e(label)}: ${chain}${w ? ` · теряем: ${worstText(w)}` : ""} — /funnel`;
}

export const FUNNEL_PERIODS = { day: 1, "7": 7, "30": 30 } as const;
export type FunnelPeriod = keyof typeof FUNNEL_PERIODS;

export function parseFunnelPeriod(arg: string | undefined): FunnelPeriod | null {
  const a = (arg ?? "").trim().toLowerCase().replace(/^(\d+)\s*(дн(ей|я)?|d|days?)$/, "$1");
  if (!a) return "7";
  if (["day", "1", "день", "сутки", "вчера"].includes(a)) return "day";
  if (["7", "week", "неделя"].includes(a)) return "7";
  if (["30", "month", "месяц"].includes(a)) return "30";
  return null;
}

/** Полная воронка: когорта семей, созданных в окне, — сколько дошли до каждого шага (к сегодняшнему дню). */
export function funnelTable(m: ProductMetrics): string[] {
  const f = m.funnel;
  const rows = FUNNEL_STEPS.map((s, i) => {
    const pct = i === 0 ? "" : kShare(f[s], f[FUNNEL_STEPS[i - 1]!]);
    return `${FUNNEL_LABELS[s].padEnd(16)}${kCount(f[s]).padStart(5)}${pct.padStart(6)}`;
  });
  const w = worstStep(f);
  const paidLine = ordersLine(m);
  return [
    "<pre>" + e([`${"шаг".padEnd(16)}${"семей".padStart(5)}${"%".padStart(6)}`, ...rows].join("\n")) + "</pre>",
    w ? `📉 Где теряем больше всего: <b>${worstText(w)}</b>` : `📉 Где теряем больше всего: мало данных (шаги меньше ${K_MIN})`,
    ...(paidLine ? [paidLine] : []),
  ];
}

export function funnelText(m: ProductMetrics | null, period: FunnelPeriod, w: Window): string {
  const title = `<b>🔻 Воронка · ${period === "day" ? "вчера" : `${FUNNEL_PERIODS[period]} дней`}</b>`;
  if (!m) return `${title}\nБаза не ответила.`;
  return [
    title,
    `Когорта: семьи, созданные ${e(windowLabel(w))} (без демо); шаг — сколько из них дошли до него к сегодняшнему дню. % — к предыдущему шагу.`,
    ...funnelTable(m),
    "Другие окна: /funnel day · /funnel 7 · /funnel 30",
  ].join("\n");
}

// ---------- застряли, качество, деньги, центры ----------

export function stuckLine(m: ProductMetrics): string {
  return `🧊 Застряли: без первой истории &gt; 48 ч — <b>${k(m.stuck.no_story)}</b> · «Корни» готовы, 7 дн тишины — <b>${k(m.stuck.roots_idle)}</b>`;
}

const blockName = (id: string) => BLOCKS.find((b) => b.id === id)?.ru ?? id;

/** Топ-3 разделов по доле пропущенных вопросов (пропущено / (пропущено + рассказано)). */
export function topSkips(skips: ProductMetrics["quality"]["skips"], n = 3): { block: string; pct: number; skipped: number; asked: number }[] {
  return Object.entries(skips)
    .map(([block, v]) => ({ block, skipped: v.skipped, asked: v.skipped + v.answered, pct: share(v.skipped, v.skipped + v.answered) ?? 0 }))
    .filter((x) => x.skipped > 0)
    .sort((a, b) => b.pct - a.pct || b.skipped - a.skipped)
    .slice(0, n);
}

export function dur(sec: number | null): string {
  if (sec === null) return "—";
  const s = Math.round(sec);
  if (s < 60) return `${s} с`;
  if (s < 3600) return `${Math.floor(s / 60)} мин${s % 60 && s < 600 ? ` ${s % 60} с` : ""}`;
  if (s >= 48 * 3600) return `${(s / 86_400).toFixed(1).replace(".", ",")} дн`;
  const h = Math.floor(s / 3600);
  const mm = Math.round((s % 3600) / 60);
  return `${h} ч${mm ? ` ${mm} мин` : ""}`;
}

const PLATFORM_LABEL: Record<string, string> = { iphone: "iPhone", android: "Android", other: "прочее" };

export function qualityLines(m: ProductMetrics, skips30?: ProductMetrics["quality"]["skips"]): string[] {
  const q = m.quality;
  const skipLine = (s: ProductMetrics["quality"]["skips"]) => {
    const top = topSkips(s);
    return top.length ? top.map((t) => `${e(blockName(t.block))} ${t.pct}% (${t.skipped} из ${t.asked})`).join(" · ") : "нет";
  };
  const lines = [`⏭ Пропуски по разделам, 7 дн: ${skipLine(q.skips)}`];
  if (skips30) lines.push(`⏭ …за 30 дн: ${skipLine(skips30)}`);
  lines.push(`🔁 «Я уже рассказывал»: <b>${q.repeats}</b> · формулировок отклонила проверка 1C: <b>${q.fact_rejected}</b>`);
  const ev = q.story_sec.n ? ` (по событиям ${q.story_sec.from_events} из ${q.story_sec.n})` : "";
  lines.push(
    `⏱ Загрузка → история готова: медиана ${dur(q.story_sec.p50)}, p90 ${dur(q.story_sec.p90)}${ev}`,
    `⏱ Последний рассказ → глава готова: медиана ${dur(q.chapter_sec.p50)}, p90 ${dur(q.chapter_sec.p90)} (глав ${q.chapter_sec.n})`,
    `💥 Истории в failed: ${q.failed.total ? `${share(q.failed.failed, q.failed.total)}% (${q.failed.failed} из ${q.failed.total})` : "—"}`,
  );
  const up = Object.entries(m.uploads).sort(([a], [b]) => ["iphone", "android", "other"].indexOf(a) - ["iphone", "android", "other"].indexOf(b));
  lines.push(
    up.length
      ? `📱 Запись: ${up.map(([p, v]) => `${e(PLATFORM_LABEL[p] ?? p)} ${v.n} (пустых ${share(v.empty, v.n)}%, &lt; 2 с ${share(v.short, v.n)}%)`).join(" · ")}`
      : "📱 Запись по платформам: событий ещё нет",
  );
  return lines;
}

export function paywallLine(m: ProductMetrics): string {
  const c = (x: { roots: number; paid: number }) => `${kShare(x.paid, x.roots)} (${k(x.paid)} из ${k(x.roots)})`;
  return `💳 «Корни» готовы → оплачено: 7 дн ${c(m.paywall_conv.d7)} · 30 дн ${c(m.paywall_conv.d30)}`;
}

export function centerLines(m: ProductMetrics): string[] {
  const list = Object.entries(m.centers);
  if (!list.length) return ["🏛 Центров (киоск / центр) в данных нет"];
  return list.map(([s, v]) => `🏛 ${e(src(s))}: сессий ${k(v.sessions)} · новых семей ${k(v.new)} · с archive_consent ${kShare(v.archive, v.new)}`);
}

// ---------- /unit ----------

/** priceKzt — средняя цена цифровой книги из orders (payments_v2); нет — константа BOOK_PRICE_KZT. */
export type UnitInput = { period: UnitPeriod; window: Window; books: UnitBook[] | null; buckets: Bucket[]; alertShare?: number; priceKzt?: number | null };

const UNIT_TITLE: Record<UnitPeriod, string> = { day: "сегодня", week: "эта неделя", month: "этот месяц", quarter: "этот квартал", year: "этот год" };
const usd2 = (n: number | null) => (n === null ? "—" : `$${n.toFixed(2)}`);
const priceShare = (u: number | null, price = BOOK_PRICE_KZT) => (u === null ? "—" : `${((u * KZT_PER_USD * 100) / price).toFixed(1).replace(".", ",")}%`);
const tenge = (u: number) => `${Math.round(u * KZT_PER_USD).toLocaleString("ru-RU")} ₸`;

/** Тревога /unit: p90 расхода ИИ на книгу выше доли цены. null — мало книг (< K_MIN) или нет данных. */
export function unitAlarm(books: readonly UnitBook[], alertShare = UNIT_ALERT_SHARE_DEFAULT, price = BOOK_PRICE_KZT): { p90Usd: number; limitUsd: number; over: boolean } | null {
  const s = unitStats(books);
  if (s.n < K_MIN || s.p90 === null) return null;
  const limitUsd = (price * alertShare) / KZT_PER_USD;
  return { p90Usd: s.p90, limitUsd, over: s.p90 > limitUsd };
}

export function unitText(u: UnitInput): string {
  const title = `<b>🧮 Себестоимость записанной книги · ${UNIT_TITLE[u.period]} (${e(windowLabel(u.window))})</b>`;
  if (!u.books) return `${title}\nБаза не ответила.`;
  const alertShare = u.alertShare ?? UNIT_ALERT_SHARE_DEFAULT;
  const s = unitStats(u.books);
  const price = u.priceKzt && u.priceKzt > 0 ? u.priceKzt : BOOK_PRICE_KZT;
  const priceLabel = u.priceKzt && u.priceKzt > 0 ? "Средняя цена книги по заказам" : "Цена «Стандарт»";
  const lines = [title, `${priceLabel}: ${price.toLocaleString("ru-RU")} ₸ · курс $1 = ${KZT_PER_USD} ₸ · расход ИИ семьи до вехи + 1 сутки.`];
  if (s.n < K_MIN) {
    lines.push(`📚 Книг записано: <b>${k(s.n)}</b> — для медианы нужно не меньше ${K_MIN}.`);
  } else {
    lines.push(
      `📚 Книг записано: <b>${s.n}</b>`,
      `🤖 ИИ на книгу: медиана <b>${usd2(s.p50)}</b> (${tenge(s.p50!)}, ${priceShare(s.p50, price)} цены) · p90 <b>${usd2(s.p90)}</b> (${priceShare(s.p90, price)}) · максимум ${usd2(s.max)} (${priceShare(s.max, price)})`,
    );
  }
  if (u.buckets.length > 1) {
    const rows = u.buckets.map((b) => {
      const inB = u.books!.filter((x) => Date.parse(x.at) >= b.from.getTime() && Date.parse(x.at) < b.to.getTime());
      const bs = unitStats(inB);
      const ok = bs.n >= K_MIN;
      return `${b.label.padEnd(12)}${kCount(bs.n).padStart(5)}${(ok ? usd2(bs.p50) : "—").padStart(8)}${(ok ? usd2(bs.p90) : "—").padStart(8)}${(ok ? priceShare(bs.p90, price) : "—").padStart(7)}`;
    });
    lines.push("<pre>" + e([`${"период".padEnd(12)}${"книг".padStart(5)}${"медиана".padStart(8)}${"p90".padStart(8)}${"цены".padStart(7)}`, ...rows].join("\n")) + "</pre>");
  }
  const alarm = unitAlarm(u.books, alertShare, price);
  const limit = `${Math.round(alertShare * 100)}% цены = ${usd2(alarm?.limitUsd ?? (price * alertShare) / KZT_PER_USD)}`;
  if (alarm) lines.push(alarm.over ? `🔴 <b>Тревога:</b> p90 ${usd2(alarm.p90Usd)} выше порога ${limit}` : `🟢 p90 ниже порога ${limit}`);
  lines.push("Периоды: /unit day · week · month · quarter · year");
  return lines.join("\n");
}

// ---------- /today и блок сводки ----------

export type ProductDayInput = {
  /** Активность и «застряли» — за окно дня (сегодня для /today, вчера для сводки). */
  day: ProductMetrics | null;
  dayLabel: string;
  /** Когорта 7 дней для строки воронки. */
  week: ProductMetrics | null;
  /** Тревога /unit (p90 за месяц), если есть. */
  unitAlert?: string | null;
};

/** Блок «📈 Продукт» сводки 09:00 и /today: активность, одна строка воронки, застряли, конверсия стены. */
export function productDayBlock(d: ProductDayInput): string[] {
  if (!d.day) return ["<b>📈 Продукт</b>", "База не ответила (метрики — после миграции P1b)."];
  const lines = [`<b>📈 Продукт · ${e(d.dayLabel)}</b>`, ...activityLines(d.day)];
  const paidLine = ordersLine(d.day);
  if (paidLine) lines.push(paidLine);
  if (d.week) lines.push(funnelLine(d.week, "7 дн"), paywallLine(d.week));
  lines.push(stuckLine(d.day));
  if (d.unitAlert) lines.push(d.unitAlert);
  return lines;
}

export function todayText(d: ProductDayInput & { now: Date }): string {
  return [...productDayBlock(d), "", "Подробнее: /funnel · /unit · /week"].join("\n");
}

// ---------- /week и недельный отчёт ----------

export type WeekInput = {
  window: Window;
  cur: ProductMetrics | null;
  prev: ProductMetrics | null;
  /** Качество: пропуски за 30 дней. */
  month: ProductMetrics | null;
  /** Когорта позапрошлой недели — её окно 7 дней уже закрыто. */
  prevCohort: ProductMetrics | null;
  unitBooks: UnitBook[] | null;
  unitAlertShare?: number;
  /** Средняя цена цифровой книги по заказам (payments_v2); нет — BOOK_PRICE_KZT. */
  unitPriceKzt?: number | null;
};

/** Рост к прошлой неделе: «+20%», «−5%»; если любая из недель меньше K_MIN (для людей) или 0 — пусто. */
export function growth(cur: number, prev: number, people = false): string {
  if (prev <= 0 || (people && (cur < K_MIN || prev < K_MIN))) return "";
  const p = Math.round(((cur - prev) / prev) * 100);
  return ` (${p > 0 ? "+" : p < 0 ? "−" : "±"}${Math.abs(p)}%)`;
}

function weekActivity(cur: ProductMetrics, prev: ProductMetrics | null): string[] {
  const a = cur.activity;
  const b = prev?.activity;
  const tot = (x: ProductMetrics["activity"]) => Object.values(x.new_by_source).reduce((p, q) => p + q, 0);
  const g = (c: number, p: number | undefined, people = false) => (p === undefined ? "" : e(growth(c, p, people)));
  const parts = sourceParts(a.new_by_source);
  return [
    `👪 Новые семьи: <b>${k(tot(a))}</b>${g(tot(a), b && tot(b), true)}${parts.length ? ` — ${parts.join(" · ")}` : ""}`,
    `🎙 Рассказчиков: <b>${k(a.storytellers)}</b>${g(a.storytellers, b?.storytellers, true)} · историй ${a.stories}${g(a.stories, b?.stories)} · голоса ${fmtNum(a.voice_min)} мин${g(a.voice_min, b?.voice_min)}`,
    `📖 Глав готово: ${a.chapters_ready}${g(a.chapters_ready, b?.chapters_ready)} · книг записано: <b>${k(a.books_recorded)}</b>${g(a.books_recorded, b?.books_recorded, true)}`,
    `💳 Оплачено в когорте недели: ${k(cur.funnel.paid)}${g(cur.funnel.paid, prev?.funnel.paid, true)}`,
  ];
}

export function cohortLines(cur: ProductMetrics | null, prevCohort: ProductMetrics | null): string[] {
  const line = (label: string, m: ProductMetrics, days14: boolean) => {
    const c = m.cohort;
    if (!c.n) return `👥 ${label}: новых семей нет`;
    const open = c.open7 ? ` · окно 7 дн ещё открыто у ${k(c.open7)}` : "";
    const base = `👥 ${label}: ${k(c.n)} семей → «Корни» за 7 дн ${kShare(c.roots7, c.n)}, книга записана за 7 дн ${kShare(c.rec7, c.n)}`;
    return days14 ? `${base}; за 14 дн — «Корни» ${kShare(c.roots14, c.n)}, книга ${kShare(c.rec14, c.n)}${c.open14 ? ` (окно 14 дн открыто у ${k(c.open14)})` : ""}` : `${base}${open}`;
  };
  const out: string[] = [];
  if (cur) out.push(line("Когорта прошлой недели", cur, false));
  if (prevCohort) out.push(line("Когорта позапрошлой недели", prevCohort, true));
  return out;
}

export function weekText(w: WeekInput): string {
  const title = `<b>🗓 Неделя ${e(windowLabel(w.window))}</b>`;
  if (!w.cur) return `${title}\nБаза не ответила (метрики — после миграции P1b).`;
  const m = w.cur;
  const blocks: string[][] = [
    ["<b>📈 Продукт</b> (рост — к прошлой неделе)", ...weekActivity(m, w.prev), `${stuckLine(m)} (на сегодня)`],
    ["<b>🔻 Воронка недели</b> (когорта: семьи, созданные за неделю)", ...funnelTable(m), ...cohortLines(m, w.prevCohort)],
    ["<b>🔍 Качество</b>", ...qualityLines(m, w.month?.quality.skips)],
  ];
  const money = ["<b>💰 Деньги</b>", paywallLine(m)];
  if (w.unitBooks) {
    const s = unitStats(w.unitBooks);
    const price = w.unitPriceKzt && w.unitPriceKzt > 0 ? w.unitPriceKzt : BOOK_PRICE_KZT;
    money.push(
      s.n >= K_MIN
        ? `🧮 Себестоимость книги за неделю: медиана ${usd2(s.p50)} (${priceShare(s.p50, price)} цены), p90 ${usd2(s.p90)} (${priceShare(s.p90, price)}), максимум ${usd2(s.max)} — книг ${s.n}`
        : `🧮 Себестоимость книги: книг за неделю ${k(s.n)} — мало для медианы`,
    );
    const alarm = unitAlarm(w.unitBooks, w.unitAlertShare, price);
    if (alarm?.over) money.push(`🔴 <b>Тревога:</b> p90 себестоимости ${usd2(alarm.p90Usd)} выше порога ${usd2(alarm.limitUsd)}`);
  }
  money.push("Расход ИИ по шагам — /costs");
  blocks.push(money, ["<b>🏛 Центры</b>", ...centerLines(m)]);
  return [title, ...blocks.map((b) => b.join("\n")), "Пульт — /menu · /today · /funnel · /unit"].join("\n\n");
}
