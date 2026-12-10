// P1b: метрики продукта — типы, приведение ответа SQL-функций (миграция 20261207140000) и статистика. Сами вызовы функций —
// порт AnalyticsRepo (lib/analytics/repo.ts; А3-9: адаптеры supabase-js и Kysely в lib/db/analytics). Без server-only: тесты
// без Next. Только агрегаты: числа, доли, секунды, $ — без id семей.

export type Pct = { p50: number | null; p90: number | null; n: number };

/** Ответ public.bot_product_metrics(from, to, now). Значения — как отдаёт SQL; null у перцентилей — нет данных. */
export type ProductMetrics = {
  activity: {
    new_by_source: Record<string, number>;
    storytellers: number;
    stories: number;
    voice_min: number;
    chapters_ready: number;
    books_recorded: number;
  };
  funnel: Record<FunnelStep, number>;
  cohort: { n: number; roots7: number; roots14: number; rec7: number; rec14: number; open7: number; open14: number };
  stuck: { no_story: number; roots_idle: number };
  quality: {
    skips: Record<string, { skipped: number; answered: number }>;
    repeats: number;
    fact_rejected: number;
    story_sec: Pct & { from_events: number };
    chapter_sec: Pct;
    failed: { failed: number; total: number };
  };
  uploads: Record<string, { n: number; empty: number; short: number }>;
  centers: Record<string, { new: number; archive: number; sessions: number }>;
  paywall_conv: { d7: { roots: number; paid: number }; d30: { roots: number; paid: number } };
  /**
   * S3d (#985, #1000; при payments_v2 дописывает бот из orders, не SQL): funnel.paid — только живые деньги; здесь — демо-семьи
   * когорты с «оплаченной» книгой (в воронку не входят) и оплаты окна по режиму.
   */
  orders?: { demoFamilies: number; live: { orders: number; kzt: number }; demo: { orders: number; kzt: number } };
};

export const FUNNEL_STEPS = ["created", "consent", "first_story", "roots", "paywall", "paid", "recorded", "pdf"] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];

export const FUNNEL_LABELS: Record<FunnelStep, string> = {
  created: "Создана",
  consent: "Согласие",
  first_story: "Первая история",
  roots: "«Корни» готовы",
  paywall: "Стена оплаты",
  paid: "Оплачено",
  recorded: "Книга записана",
  pdf: "PDF / печать",
};

/** Книга для /unit: когда записана и сколько стоил ИИ, $. */
export type UnitBook = { at: string; usd: number };

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const numOrNull = (v: unknown): number | null => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));

type J = Record<string, unknown>;
const obj = (v: unknown): J => (v && typeof v === "object" && !Array.isArray(v) ? (v as J) : {});
const rec = <T>(v: unknown, f: (x: J) => T): Record<string, T> => Object.fromEntries(Object.entries(obj(v)).map(([k, x]) => [k, f(obj(x))]));
const pct = (v: unknown): Pct => ({ n: num(obj(v).n), p50: numOrNull(obj(v).p50), p90: numOrNull(obj(v).p90) });
const pair = (v: unknown) => ({ roots: num(obj(v).roots), paid: num(obj(v).paid) });

/** Приводит ответ SQL к типам (numeric приходит строкой, пустые объекты — как есть). */
export function normalizeMetrics(raw: unknown): ProductMetrics {
  const r = obj(raw);
  const a = obj(r.activity);
  const q = obj(r.quality);
  const f = obj(r.funnel);
  const c = obj(r.cohort);
  const st = obj(r.stuck);
  const pw = obj(r.paywall_conv);
  return {
    activity: {
      new_by_source: Object.fromEntries(Object.entries(obj(a.new_by_source)).map(([k, v]) => [k, num(v)])),
      storytellers: num(a.storytellers),
      stories: num(a.stories),
      voice_min: num(a.voice_min),
      chapters_ready: num(a.chapters_ready),
      books_recorded: num(a.books_recorded),
    },
    funnel: Object.fromEntries(FUNNEL_STEPS.map((s) => [s, num(f[s])])) as Record<FunnelStep, number>,
    cohort: { n: num(c.n), roots7: num(c.roots7), roots14: num(c.roots14), rec7: num(c.rec7), rec14: num(c.rec14), open7: num(c.open7), open14: num(c.open14) },
    stuck: { no_story: num(st.no_story), roots_idle: num(st.roots_idle) },
    quality: {
      skips: rec(q.skips, (v) => ({ skipped: num(v.skipped), answered: num(v.answered) })),
      repeats: num(q.repeats),
      fact_rejected: num(q.fact_rejected),
      story_sec: { ...pct(q.story_sec), from_events: num(obj(q.story_sec).from_events) },
      chapter_sec: pct(q.chapter_sec),
      failed: { failed: num(obj(q.failed).failed), total: num(obj(q.failed).total) },
    },
    uploads: rec(r.uploads, (v) => ({ n: num(v.n), empty: num(v.empty), short: num(v.short) })),
    centers: rec(r.centers, (v) => ({ new: num(v.new), archive: num(v.archive), sessions: num(v.sessions) })),
    paywall_conv: { d7: pair(pw.d7), d30: pair(pw.d30) },
  };
}

/** Ответ public.bot_unit_costs: массив { at, usd } (usd может прийти строкой — numeric). */
export function normalizeUnitBooks(raw: unknown): UnitBook[] {
  return ((raw ?? []) as { at: string; usd: unknown }[]).map((b) => ({ at: String(b.at), usd: num(b.usd) }));
}

/** Перцентиль с линейной интерполяцией (как percentile_cont в Postgres). Пусто — null. */
export function percentile(values: readonly number[], p: number): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const i = (s.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return s[lo]! + (s[hi]! - s[lo]!) * (i - lo);
}

export type UnitStats = { n: number; p50: number | null; p90: number | null; max: number | null; totalUsd: number };

export function unitStats(books: readonly UnitBook[]): UnitStats {
  const v = books.map((b) => b.usd);
  return { n: v.length, p50: percentile(v, 0.5), p90: percentile(v, 0.9), max: v.length ? Math.max(...v) : null, totalUsd: v.reduce((a, b) => a + b, 0) };
}

/** Доля к предыдущему, % (целые). Знаменатель 0 — null. */
export const share = (part: number, whole: number): number | null => (whole > 0 ? Math.round((part / whole) * 100) : null);
