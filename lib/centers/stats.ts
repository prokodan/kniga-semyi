import "server-only";
// Ц8 (docs/v3/CENTERS.md §12.2, РД-12): числа центра по месяцам и за год и та же таблица файлом. Только числа: имён, номеров книг и
// рассказов нет уже в выборке (lib/db/centers/care → bookMarks). Месяц считается по часам центра (orgs.tz).
import { requireCareStore, type BookMark, type GiftMark } from "@/lib/db/centers/care";
import { requireMoneyStore } from "@/lib/db/centers/money";
import type { T } from "@/lib/i18n/translate";
import { BALANCE_UNITS, type BalanceUnit, type OrgRow } from "@/lib/types";
import { orgDay } from "./elders";

export interface Numbers {
  /** Книги, которые начали в этом центре; отвязанные тоже */
  recorded: number;
  /** Готовы все главы */
  ready: number;
  /** Книга перешла семье */
  handed: number;
  /** Подарено книг: ссылки, которые не отозваны */
  gifts: number;
  /** По подарку начали книгу */
  giftsStarted: number;
}

export interface MonthNumbers extends Numbers {
  /** YYYY-MM по часам центра */
  month: string;
}

export interface Left {
  unit: BalanceUnit;
  available: number;
  held: number;
}

export interface Report {
  year: number;
  /** Годы, за которые есть числа; текущий — всегда */
  years: number[];
  /** Месяцы выбранного года до текущего включительно, с января */
  months: MonthNumbers[];
  total: Numbers;
  all: Numbers;
  /** Сколько книг семьи отвязали или удалили: входят в «записано» и «передано», имён нет */
  gone: number;
  /** Сколько из записанных начато по ссылке общины без показа центру (РД-04) */
  community: number;
  /** null — у центра нет баланса */
  left: Left[] | null;
}

const none = (): Numbers => ({ recorded: 0, ready: 0, handed: 0, gifts: 0, giftsStarted: 0 });
const NUMBERS = Object.keys(none()) as (keyof Numbers)[];
const add = (a: Numbers, b: Numbers): Numbers => Object.fromEntries(NUMBERS.map((k) => [k, a[k] + b[k]])) as unknown as Numbers;

export const monthOf = (at: string, tz: string): string => orgDay(tz, new Date(at)).slice(0, 7);

/** Год из адреса: только тот, за который есть числа, иначе — текущий. */
const pickYear = (raw: unknown, years: readonly number[]) => years.find((y) => String(y) === raw) ?? years[0]!;

export function buildReport(books: readonly BookMark[], gifts: readonly GiftMark[], o: { tz: string; now?: Date; year?: unknown; left?: Left[] | null }): Report {
  const now = orgDay(o.tz, o.now ?? new Date());
  const by = new Map<string, Numbers>();
  const all = none();
  const count = (at: string | null, k: keyof Numbers) => {
    if (!at) return;
    const month = monthOf(at, o.tz);
    const row = by.get(month) ?? none();
    row[k] += 1;
    all[k] += 1;
    by.set(month, row);
  };
  for (const b of books) {
    count(b.createdAt, "recorded");
    count(b.readyAt, "ready");
    count(b.handedAt, "handed");
  }
  for (const g of gifts) {
    count(g.createdAt, "gifts");
    count(g.startedAt, "giftsStarted");
  }
  const thisYear = Number(now.slice(0, 4));
  const years = [...new Set([thisYear, ...[...by.keys()].map((m) => Number(m.slice(0, 4)))])].sort((a, b) => b - a);
  const year = pickYear(o.year, years);
  const last = year === thisYear ? Number(now.slice(5, 7)) : 12;
  const months = Array.from({ length: last }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    return { month, ...(by.get(month) ?? none()) };
  });
  return {
    year,
    years,
    months,
    total: months.reduce<Numbers>((sum, m) => add(sum, m), none()),
    all,
    gone: books.filter((b) => b.gone).length,
    community: books.filter((b) => b.community).length,
    left: o.left ?? null,
  };
}

export async function loadReport(org: Pick<OrgRow, "id" | "tz" | "billing">, year?: unknown, now?: Date): Promise<Report> {
  const [care, money] = [requireCareStore(), requireMoneyStore()];
  const [books, gifts, balance] = await Promise.all([care.bookMarks(org.id), care.giftMarks(org.id), org.billing === "free" ? null : money.balance(org.id)]);
  // книги показываем всегда, остальное — если когда-нибудь покупали
  const left = balance && BALANCE_UNITS.flatMap((unit): Left[] => {
    const row = balance.find((b) => b.unit === unit);
    return row || unit === "book" ? [{ unit, available: row?.available ?? 0, held: row?.held ?? 0 }] : [];
  });
  return buildReport(books, gifts, { tz: org.tz, year, now, left });
}

// ── файл ──

/**
 * Ячейка: текст, который начинается с = + - @ (или табуляции и перевода строки перед ними), Excel посчитал бы формулой — перед ним
 * апостроф. Разделитель, кавычка и перевод строки — в кавычках. Числа пишем как есть.
 */
export function csvCell(v: string | number, sep: string): string {
  if (typeof v === "number") return String(v);
  const safe = /^\s*[=+\-@]/.test(v) || /^[\t\r\n]/.test(v) ? `'${v}` : v;
  return /["\r\n]/.test(safe) || safe.includes(sep) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** UTF-8 с BOM: без него Excel покажет кириллицу и хангыль значками. */
export const csvFile = (rows: readonly (readonly (string | number)[])[], sep: string): string => `\uFEFF${rows.map((r) => r.map((c) => csvCell(c, sep)).join(sep)).join("\r\n")}\r\n`;

/** Excel делит столбцы знаком из настроек системы: у русского, казахского, украинского и турецкого это точка с запятой. */
export const csvSep = (locale: string): string => (["ru", "kk", "uk", "tr"].includes(locale) ? ";" : ",");

type Cell = string | number;

/** Строки файла: месяцы с января, итог года, всё время; ниже — остаток и название центра. */
export function reportRows(s: Report, center: string, t: T, locale: string): Cell[][] {
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const row = (title: string, n: Numbers): Cell[] => [title, n.recorded, n.ready, n.handed, n.gifts, n.giftsStarted];
  return [
    [t("cd.s.month"), t("cd.s.recorded"), t("cd.s.ready"), t("cd.s.handed"), t("cd.s.gifts"), t("cd.s.started")],
    ...s.months.map((m) => row(month.format(new Date(`${m.month}-15T00:00:00Z`)), m)),
    row(t("cd.s.total", { y: s.year }), s.total),
    row(t("cd.s.all"), s.all),
    ...(s.left ?? []).map((l): Cell[] => [`${t("cd.s.left")}: ${t(`cm.unit.${l.unit}`)}`, l.available]),
    [t("cd.s.center"), center],
  ];
}
