// 2А (#1900, #1978, решение Данила 25.12 «После оплаты — сразу в книгу»): куда банк возвращает семью после оплаты и после отказа.
// Один список на все покупки: удача — книга, отказ — тот же экран с тем же выбором и отметкой pay=fail («деньги не списаны»).
const enc = encodeURIComponent;

/** Отметка в адресе: банк оплату не провёл. */
const FAIL = "pay=fail";
export const payFailed = (v: string | string[] | undefined): boolean => v === "fail";

/** После оплаты — в книгу; оплачивали посреди записи (from=record) — обратно к записи. */
export const paidPath = (token: string, from?: string | null): string => (from === "record" ? `/checkout/${enc(token)}?from=record` : `/f/${enc(token)}?paid=1`);

/** Экран оплаты книги с тем же вариантом. */
export function checkoutPath(token: string, o: { plan?: string | null; from?: string | null; failed?: boolean } = {}): string {
  const q = [o.plan ? `plan=${enc(o.plan)}` : "", o.from === "record" ? "from=record" : "", o.failed ? FAIL : ""].filter(Boolean).join("&");
  return `/checkout/${enc(token)}${q ? `?${q}` : ""}`;
}

export const langFailPath = (token: string, lang: string): string => `/checkout/${enc(token)}/lang?add=${enc(lang)}&${FAIL}`;
export const audiobookFailPath = (token: string, kind: string, lang: string): string => `/checkout/${enc(token)}/audiobook?add=${enc(kind)}&lang=${enc(lang)}&${FAIL}`;
/** Сказку покупают с двух экранов; витрина «Тариф и покупки» есть у всех */
export const taleFailPath = (token: string): string => `/checkout/${enc(token)}/plan?${FAIL}#tale`;

/** Тот же адрес без отметки «не прошла» — для ссылок «к заказу», где оплата ещё не начиналась. */
export function withoutFail(url: string): string {
  try {
    const u = new URL(url);
    u.searchParams.delete("pay");
    return u.toString();
  } catch {
    return url;
  }
}

/** Экран, с которого начинали этот заказ, — по его строкам (страница оплаты знает только заказ). */
export function orderFailPath(token: string, order: { items: readonly { sku: string; meta?: Record<string, string> | null }[] }, plan?: string | null, from?: string | null): string {
  const extra = order.items.length === 1 && !plan ? order.items[0]! : null;
  const lang = extra?.meta?.lang ?? "";
  if (extra?.sku === "extra.lang") return langFailPath(token, lang);
  if (extra?.sku.startsWith("extra.audiobook")) return audiobookFailPath(token, extra.sku === "extra.audiobook" ? "base" : extra.sku.slice("extra.audiobook.".length), lang);
  if (extra?.sku === "extra.tale2") return taleFailPath(token);
  return checkoutPath(token, { plan, from, failed: true });
}
