// П2 (docs/v3/PRINT.md §3.5): форма тарифа → условия. Чистый модуль: сервер разбирает поля, экран показывает, какое поле поправить. Цифры
// проверяет и П1 (его «bad» — последнее слово); здесь — чтобы человек увидел ошибку у своего поля, а не «цифры не сходятся».
import { MAIN_ZONE, type PrintPages, type PrintTariffBody } from "../types";
import type { TariffTerms } from "../price/settings";

export const STEP_ROWS = 6;
export const RUN_ROWS = 3;
export const PAGES_MAX = 2_000;
const PRICE_MAX = 10_000_000;

export type TariffField = "lead" | "pages" | "base" | "included" | "bw" | "color" | "photo" | "steps" | "runs" | "packaging" | "delivery" | "vat";
export type TermsRead = { ok: true; terms: TariffTerms } | { ok: false; field: TariffField };
type Get = (name: string) => string;

/** «1 250,50» → 1250.5. У тенге копеек нет: дробь — ошибка. Пусто — NaN: ноль пишут явно. */
export function readMoney(raw: string, currency: string): number {
  const s = raw.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  if (!(currency === "KZT" ? /^\d{1,8}$/ : /^\d{1,8}(\.\d{1,2})?$/).test(s)) return NaN;
  const n = Number(s);
  return n <= PRICE_MAX ? n : NaN;
}
const readInt = (raw: string, min: number, max: number): number => {
  const s = raw.replace(/[\s\u00a0\u202f]/g, "");
  const n = /^\d{1,6}$/.test(s) ? Number(s) : NaN;
  return n >= min && n <= max ? n : NaN;
};
/** Проценты → базисные пункты: «7,5» → 750. */
const readBp = (raw: string, max: number): number => {
  const s = raw.replace(/[\s%\u00a0]/g, "").replace(",", ".");
  const n = /^\d{1,2}(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : NaN;
  return n <= max ? n : NaN;
};

/** Пары строк формы (a0,b0 … aN,bN): пустые пропускаем, наполовину пустая — ошибка. */
function pairs(get: Get, a: string, b: string, rows: number): [string, string][] | null {
  const out: [string, string][] = [];
  for (let i = 0; i < rows; i++) {
    const [x, y] = [get(`${a}${i}`).trim(), get(`${b}${i}`).trim()];
    if (!x && !y) continue;
    if (!x || !y) return null;
    out.push([x, y]);
  }
  return out;
}
const rising = (xs: readonly number[]): boolean => xs.every((x, i) => Number.isFinite(x) && (i === 0 || x > xs[i - 1]!));

/** currency — валюта партнёра, base — прежние условия: зоны доставки, которых в форме нет, остаются как были. */
export function readTerms(get: Get, o: { currency: string; base: TariffTerms | null }): TermsRead {
  const bad = (field: TariffField): TermsRead => ({ ok: false, field });
  const money = (name: string) => readMoney(get(name), o.currency);

  const leadDays = readInt(get("lead"), 1, 90);
  if (!leadDays) return bad("lead");
  const minPages = readInt(get("minPages"), 1, PAGES_MAX);
  const maxPages = readInt(get("maxPages"), 1, PAGES_MAX);
  if (!(minPages <= maxPages)) return bad("pages");

  const runsRaw = pairs(get, "runFrom", "runOff", RUN_ROWS);
  const runDiscounts = runsRaw?.map(([from, off]) => ({ from: readInt(from, 2, 1_000), bp: readBp(off, 9_000) }));
  if (!runDiscounts || !rising(runDiscounts.map((r) => r.from)) || runDiscounts.some((r) => !(r.bp > 0))) return bad("runs");

  const packaging = money("packaging");
  if (!(packaging >= 0)) return bad("packaging");
  const main = money("delivery");
  if (!(main >= 0)) return bad("delivery");
  const common = { runDiscounts, packaging, delivery: [{ zone: MAIN_ZONE, price: main }, ...(o.base?.body.delivery.filter((d) => d.zone !== MAIN_ZONE) ?? [])] };

  // none — без НДС, in — уже в цене, top — добавляется к сумме (её считает порт П1)
  const vat = get("vat");
  const vatIncluded = vat === "in";
  const vatBp = vatIncluded || vat === "top" ? readBp(get("vatPct"), 5_000) : 0;
  if (!(vatBp >= 0) || (vat !== "none" && !(vatBp > 0))) return bad("vat");
  const head = { currency: o.currency, vatIncluded, vatBp, leadDays, minPages, maxPages };

  if (get("shape") === "steps") {
    const steps = pairs(get, "upTo", "price", STEP_ROWS)?.map(([upTo, price]) => ({ upTo: readInt(upTo, 1, PAGES_MAX), price: readMoney(price, o.currency) }));
    // последняя ступень накрывает самую толстую книгу: иначе её нечем посчитать
    if (!steps?.length || !rising(steps.map((s) => s.upTo)) || steps.some((s) => !(s.price > 0)) || steps.at(-1)!.upTo < maxPages) return bad("steps");
    return { ok: true, terms: { ...head, body: { shape: "steps", steps, ...common } } };
  }
  const base = money("base");
  if (!(base > 0)) return bad("base");
  const includedPages = readInt(get("included"), 0, PAGES_MAX);
  if (!(includedPages >= 0)) return bad("included");
  const [extraBw, extraColor, photoPage] = [money("bw"), money("color"), money("photo")];
  if (!(extraBw >= 0)) return bad("bw");
  if (!(extraColor >= 0)) return bad("color");
  if (!(photoPage >= 0)) return bad("photo");
  const body: PrintTariffBody = { shape: "pages", base, includedPages, extraBw, extraColor, photoPage, ...common };
  return { ok: true, terms: { ...head, body } };
}

export interface CalcInput {
  pages: PrintPages;
  copies: number;
}
/** Калькулятор: страницы ч/б, цветные, с фото и тираж. null — поля не заполнены или не числа. */
export function readCalc(get: Get, copiesMax: number): CalcInput | null {
  const [bw, color, photo] = (["bw", "color", "photo"] as const).map((k) => readInt(get(k) || "0", 0, PAGES_MAX));
  const copies = readInt(get("copies") || "1", 1, copiesMax);
  const total = bw! + color! + photo!;
  return total > 0 && copies ? { pages: { total, bw: bw!, color: color!, photo: photo!, blank: 0 }, copies } : null;
}

/** С какого дня действует: сегодня — сразу, иначе полночь этого дня по Алматы. null — не дата, вчера или дальше года. */
export function readStart(raw: string, now: Date): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const today = almatyDay(now);
  if (raw === today) return now;
  const at = new Date(`${raw}T00:00:00+05:00`);
  return Number.isNaN(at.getTime()) || raw < today || at.getTime() > now.getTime() + 366 * 86_400_000 ? null : at;
}
export const almatyDay = (d: Date): string => new Date(d.getTime() + 5 * 3_600_000).toISOString().slice(0, 10);
