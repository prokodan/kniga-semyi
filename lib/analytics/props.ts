// P1b: чистые помощники событий продукта — без server-only (тесты, клиент не импортирует).
// Принцип приватности №1: в props событий только числа, да / нет и короткие коды — никаких текстов, имён и id.

/** Виды событий product_events. Новое — сюда же и в docs/DECISIONS.md («метрики бота и события»). */
// S3d (#995): order_paid — заказ оплачен (SKU, сумма, режим demo / live; без id заказа и имён) — lib/payments/after-paid.ts
// S4 (#1167): mail_sent — письмо «по пути семьи» ушло (props: t — код письма), mail_opened — кабинет открыт по ссылке из письма (t — код)
// Л3 (#1185): feedback_sent — «Сообщить о проблеме» (props: page — book | record | cabinet, kind — вид проблемы; без текста)
export const EVENT_KINDS = ["paywall_shown", "book_recorded", "pdf_opened", "upload", "story_ready", "order_paid", "mail_sent", "mail_opened", "feedback_sent"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

export type Platform = "iphone" | "android" | "other";

/** Платформа по user-agent при загрузке записи. iPad с «Macintosh» в UA (Safari на iPadOS) — «прочее». */
export function platformOf(ua: string | null | undefined): Platform {
  if (!ua) return "other";
  if (/iPhone|iPod/i.test(ua)) return "iphone";
  if (/Android/i.test(ua)) return "android";
  return "other";
}

export type EventProps = Record<string, number | boolean | string>;

const CODE_RE = /^[a-z0-9_.-]{1,24}$/;

/**
 * Оставляет в props только конечные числа, да / нет и короткие коды латиницей (≤ 24 символов: «iphone», «digital»).
 * Любой другой текст (имя, фраза, id с дефисами длиннее 24) выбрасывается — в событие он не попадёт.
 */
export function cleanProps(props: Record<string, unknown> | null | undefined): EventProps {
  const out: EventProps = {};
  for (const [k, v] of Object.entries(props ?? {})) {
    if (!/^[a-z][a-z_]{0,23}$/.test(k)) continue;
    if (typeof v === "number" && Number.isFinite(v)) out[k] = Math.round(v * 100) / 100;
    else if (typeof v === "boolean") out[k] = v;
    else if (typeof v === "string" && CODE_RE.test(v)) out[k] = v;
  }
  return out;
}
