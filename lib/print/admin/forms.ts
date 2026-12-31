// П3 (#2163): поля форм админки печати → проверенные значения. Чистые функции: ошибка — русской фразой, которую видит сотрудник рядом с полями.
// Экран проверяет то же атрибутами полей, но решает всегда сервер.
import type { PriceRule, TariffTerms } from "../price/settings";
import { MAIN_ZONE, PRICE_MODES, type PriceMode, type PrintFileSpec, type PrintTariffBody } from "../types";
import { isCountry } from "./words";

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };
/** То, что у FormData нужно нам: в тестах — обычный Map. */
export interface Fields {
  get(name: string): unknown;
}

export class FieldError extends Error {}
const fail = (m: string): never => {
  throw new FieldError(m);
};

export function parsed<T>(f: () => T): Parsed<T> {
  try {
    return { ok: true, value: f() };
  } catch (e) {
    if (e instanceof FieldError) return { ok: false, error: e.message };
    throw e;
  }
}

export function text(fd: Fields, name: string): string {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
}

/** «1 200», «1200», «12,5» → число. Пусто — null. */
export function numberOf(raw: string): number | null {
  const s = raw.replace(/[\s\u00a0\u202f₸%]/g, "").replace(",", ".");
  if (!s) return null;
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

interface Range {
  min: number;
  max: number;
  /** Знаков после запятой */
  digits?: number;
}
const show = (n: number) => String(n).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");

export function num(fd: Fields, name: string, label: string, r: Range): number {
  return numOrNull(fd, name, label, r) ?? fail(`Заполните поле «${label}».`);
}
export function numOrNull(fd: Fields, name: string, label: string, r: Range): number | null {
  const n = numberOf(text(fd, name));
  if (n === null) return null;
  const scale = 10 ** (r.digits ?? 0);
  if (Number.isNaN(n) || Math.abs(Math.round(n * scale) - n * scale) > 1e-6) fail(`«${label}»: нужно ${r.digits ? "число" : "целое число"}.`);
  if (n < r.min || n > r.max) fail(`«${label}»: от ${show(r.min)} до ${show(r.max)}.`);
  return Math.round(n * scale) / scale;
}
/** Проценты с экрана → базисные пункты: 2,5 → 250. */
export const bp = (fd: Fields, name: string, label: string, max = 50): number => Math.round(num(fd, name, label, { min: 0, max, digits: 2 }) * 100);

export function countryOf(raw: string): string {
  const c = raw.trim().toUpperCase();
  return isCountry(c) ? c : fail("Страна — две латинские буквы, например KZ.");
}
export function currencyOf(raw: string): string {
  const c = raw.trim().toUpperCase() || "KZT";
  return /^[A-Z]{3}$/.test(c) ? c : fail("Валюта — три латинские буквы, например KZT.");
}

// ── партнёр ──

export const partnerName = (fd: Fields): string => {
  const v = text(fd, "name");
  return v && v.length <= 80 ? v : fail("Название партнёра — до 80 знаков.");
};

export function partnerSpec(fd: Fields): PrintFileSpec {
  return {
    pageMultiple: num(fd, "pageMultiple", "Кратность страниц", { min: 1, max: 64 }),
    bleedMm: num(fd, "bleedMm", "Вылеты, мм", { min: 0, max: 20, digits: 1 }),
    trimWidthMm: num(fd, "trimWidthMm", "Ширина, мм", { min: 80, max: 400 }),
    trimHeightMm: num(fd, "trimHeightMm", "Высота, мм", { min: 80, max: 400 }),
    sheetUm: num(fd, "sheetUm", "Толщина листа, мкм", { min: 40, max: 500 }),
    coverUm: num(fd, "coverUm", "Надбавка на обложку, мкм", { min: 0, max: 10_000 }),
    imageDpi: num(fd, "imageDpi", "Точек на дюйм", { min: 150, max: 600 }),
  };
}

// ── тариф ──

/** Строки «число — цена» из полей имя-0…имя-N. Пустая строка — нет строки, половина — ошибка. */
function pairs(fd: Fields, a: string, b: string, labelA: string, labelB: string, ra: Range, rb: Range): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < TARIFF_ROWS; i++) {
    const x = numOrNull(fd, `${a}-${i}`, labelA, ra);
    const y = numOrNull(fd, `${b}-${i}`, labelB, rb);
    if (x === null && y === null) continue;
    if (x === null || y === null) fail(`Строка ${i + 1}: заполните и «${labelA}», и «${labelB}» или очистите обе.`);
    else out.push([x, y]);
  }
  return out;
}
export const TARIFF_ROWS = 4;

export function tariffTerms(fd: Fields, currency: string): TariffTerms {
  const digits = currency === "KZT" ? 0 : 2;
  const money: Range = { min: 0, max: 10_000_000, digits };
  const minPages = num(fd, "minPages", "Страниц от", { min: 1, max: 2_000 });
  const maxPages = num(fd, "maxPages", "Страниц до", { min: 1, max: 2_000 });
  if (minPages > maxPages) fail("«Страниц от» больше, чем «Страниц до».");
  const runDiscounts = pairs(fd, "runFrom", "runPct", "От экземпляров", "Скидка, %", { min: 2, max: 20 }, { min: 0, max: 90, digits: 2 })
    .map(([from, pct]) => ({ from, bp: Math.round(pct * 100) }))
    .sort((x, y) => x.from - y.from);
  if (new Set(runDiscounts.map((d) => d.from)).size !== runDiscounts.length) fail("Две скидки на один и тот же тираж.");
  const base = {
    runDiscounts,
    packaging: num(fd, "packaging", "Упаковка", money),
    delivery: [{ zone: MAIN_ZONE, price: num(fd, "delivery", "Доставка", money) }],
  };
  let body: PrintTariffBody;
  if (text(fd, "shape") === "steps") {
    const steps = pairs(fd, "upTo", "stepPrice", "До страниц", "Цена книги", { min: 1, max: 2_000 }, money).map(([upTo, price]) => ({ upTo, price })).sort((x, y) => x.upTo - y.upTo);
    if (!steps.length) fail("Добавьте хотя бы одну ступень: до скольких страниц и сколько стоит книга.");
    if (new Set(steps.map((s) => s.upTo)).size !== steps.length) fail("Две ступени с одним и тем же числом страниц.");
    if (steps[steps.length - 1]!.upTo < maxPages) fail(`Последняя ступень заканчивается раньше ${maxPages} страниц: добавьте ступень или уменьшите «Страниц до».`);
    body = { ...base, shape: "steps", steps };
  } else {
    body = {
      ...base,
      shape: "pages",
      base: num(fd, "base", "Книга с переплётом", { ...money, min: 1 }),
      includedPages: num(fd, "includedPages", "Страниц уже в цене", { min: 0, max: 2_000 }),
      extraBw: num(fd, "extraBw", "Ч/б страница сверх", money),
      extraColor: num(fd, "extraColor", "Цветная страница сверх", money),
      photoPage: num(fd, "photoPage", "Страница с фото", money),
    };
  }
  const vatIncluded = text(fd, "vatIncluded") !== "no";
  return { currency, vatIncluded, vatBp: bp(fd, "vatPct", "Ставка НДС, %"), leadDays: num(fd, "leadDays", "Срок, рабочих дней", { min: 1, max: 90 }), minPages, maxPages, body };
}

// ── настройка цены ──

const KZT: Range = { min: 0, max: 1_000_000 };

/** Новая настройка из полей. Чего на экране нет — берём из действующей. */
export function priceRule(fd: Fields, was: PriceRule): PriceRule {
  const raw = text(fd, "mode");
  const mode = (PRICE_MODES as readonly string[]).includes(raw) ? (raw as PriceMode) : fail("Выберите режим цены.");
  const fixedKzt = numOrNull(fd, "fixedKzt", "Цена первой книги, ₸", { ...KZT, min: 1 });
  const fixedCopyKzt = numOrNull(fd, "fixedCopyKzt", "Каждая следующая, ₸", { ...KZT, min: 1 });
  if (mode === "fixed" && (fixedKzt === null || fixedCopyKzt === null)) fail("Для фиксированной цены нужны обе суммы: первая книга и каждая следующая.");
  const rule: PriceRule = {
    ...was,
    mode,
    fixedKzt,
    fixedCopyKzt,
    profitKzt: num(fd, "profitKzt", "Наша прибыль с книги, ₸", KZT),
    copyProfitKzt: num(fd, "copyProfitKzt", "Прибыль с каждой следующей, ₸", KZT),
    digitalCostKzt: num(fd, "digitalCostKzt", "ИИ и хранение, ₸", KZT),
    acquiringBp: bp(fd, "acquiringPct", "Банк, %", 30),
    turnoverBp: bp(fd, "turnoverPct", "Налог с оборота, %", 30),
    vatMode: text(fd, "vatMode") === "payer" ? "payer" : "none",
    roundStep: num(fd, "roundStep", "Шаг цены, ₸", { min: 1, max: 100_000 }),
    roundTail: num(fd, "roundTail", "Окончание цены, ₸", { min: 0, max: 99_999 }),
    minPriceKzt: num(fd, "minPriceKzt", "Не дешевле, ₸", KZT),
    maxPriceKzt: num(fd, "maxPriceKzt", "Не дороже, ₸", { ...KZT, min: 1 }),
    minProfitKzt: num(fd, "minProfitKzt", "Прибыль не ниже, ₸", KZT),
    packagePages: was.scope === "center" ? num(fd, "packagePages", "Страниц в пакете", { min: 1, max: 2_000 }) : was.packagePages,
    setExtraKzt: was.scope === "center" ? num(fd, "setExtraKzt", "Комплект с аудиокнигой, ₸", KZT) : was.setExtraKzt,
  };
  if (rule.minPriceKzt > rule.maxPriceKzt) fail("«Не дешевле» больше, чем «Не дороже».");
  if (rule.roundTail >= rule.roundStep) fail("Окончание цены должно быть меньше шага: шаг 1 000, окончание 900.");
  if (mode === "fixed" && fixedKzt !== null && (fixedKzt < rule.minPriceKzt || fixedKzt > rule.maxPriceKzt)) fail("Фиксированная цена вне границ «Не дешевле» и «Не дороже»: семья увидела бы «уточняем цену».");
  return rule;
}

/** Какой сегодня день в Алматы: ГГГГ-ММ-ДД. */
export const almatyDay = (now: Date = new Date()): string => new Date(now.getTime() + 5 * 3_600_000).toISOString().slice(0, 10);

/**
 * Дата начала — день по Алматы (UTC+5). Сегодня — значит сейчас: задним числом цену не ставим. Вперёд — не дальше года.
 */
export function startDate(raw: string, now: Date): Date {
  const today = almatyDay(now);
  const day = raw.trim() || today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day))) fail("Дата начала: выберите день.");
  if (day < today) fail("Дата начала уже прошла: выберите сегодня или позже.");
  if (day === today) return now;
  const at = new Date(`${day}T00:00:00+05:00`);
  if (at.getTime() - now.getTime() > 366 * 86_400_000) fail("Дата начала — не дальше года.");
  return at;
}

export function rateForm(fd: Fields, now: Date): { currency: string; kztPerUnit: number; asOf: string } {
  const currency = currencyOf(text(fd, "currency") || "?");
  if (currency === "KZT") fail("Для тенге курс не нужен.");
  const kztPerUnit = num(fd, "kztPerUnit", "Тенге за единицу", { min: 0.0001, max: 100_000, digits: 4 });
  const asOf = text(fd, "asOf");
  const today = almatyDay(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf) || Number.isNaN(Date.parse(asOf))) fail("Дата курса: выберите день.");
  if (asOf > today) fail("Дата курса — не позже сегодня.");
  return { currency, kztPerUnit, asOf };
}
