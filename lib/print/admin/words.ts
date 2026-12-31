// П3 (#2163): слова админки печати. Админка — по-русски, без словаря. Состояния и кнопки заказа читает и П6 (очередь семей и центров).
import type { PrintMove, PrintTab } from "../flow";
import type { PrintMoveRefusal } from "../orders";
import type { PriceClosed, PriceReview } from "../price";
import type { PartnerStatus, PriceMode, PriceScope, PrintKind, PrintOrderStatus, PrintSide, TariffStatus } from "../types";

export const KIND: Readonly<Record<PrintKind, string>> = { standard: "Стандарт", full: "Полная" };
export const SCOPE: Readonly<Record<PriceScope, string>> = { family: "Семьи", center: "Центры" };
export const MODE: Readonly<Record<PriceMode, string>> = { fixed: "Фиксированная", tariff: "По тарифу партнёра", closed: "Печать закрыта" };

export const STATUS: Readonly<Record<PrintOrderStatus, string>> = {
  paid: "Оплачен",
  new: "Новый у партнёра",
  accepted: "Принят",
  file_ok: "Файл проверен",
  printing: "В печати",
  ready: "Готов",
  sent: "Отправлен",
  delivered: "Доставлен",
  file_problem: "Проблема с файлом",
  declined: "Партнёр отказался",
  defect: "Брак",
  cancelled: "Отменён",
};

export const TAB: Readonly<Record<PrintTab, string>> = { new: "Новые", work: "В работе", ready: "Готовы", sent: "Отправлены", problems: "Проблемы" };

/** Кнопка команды: что она сделает. */
export const MOVE: Readonly<Record<PrintMove, string>> = {
  assign: "Отдать партнёру",
  take: "Печатаем сами",
  handover: "Передать другому партнёру",
  accept: "Принят",
  decline: "Партнёр отказался",
  file_ok: "Файл проверен",
  file_problem: "С файлом что-то не так",
  file_fixed: "Файл исправлен",
  start_print: "В печати",
  ready: "Готов",
  send: "Отправлен",
  deliver: "Доставлен",
  defect: "Отметить брак",
  reprint: "Перепечатать",
  cancel: "Отменить и вернуть деньги",
};

/** История заказа: что произошло. */
export const EVENT: Readonly<Record<string, string>> = {
  create: "Заказ оплачен",
  assign: "Отдали партнёру",
  take: "Печатаем сами",
  handover: "Передали другому партнёру",
  accept: "Принят",
  decline: "Партнёр отказался",
  file_ok: "Файл проверен",
  file_problem: "Проблема с файлом",
  file_fixed: "Файл исправлен",
  start_print: "В печати",
  ready: "Готов",
  send: "Отправлен",
  deliver: "Доставлен",
  defect: "Брак",
  reprint: "Перепечатываем",
  cancel: "Отменён",
};

export const REFUSAL: Readonly<Record<PrintMoveRefusal, string>> = {
  not_found: "Такого заказа нет.",
  not_allowed: "Из этого состояния так нельзя. Обновите страницу: заказ уже мог сдвинуться.",
  stale: "Пока вы смотрели, заказ изменился. Проверьте новое состояние и нажмите ещё раз.",
  need_reason: "Напишите причину: её увидит партнёр и она останется в истории.",
  need_tracking: "Нужен трек-номер: по нему семья найдёт посылку.",
  need_partner: "Выберите партнёра.",
  order_closed: "Семья возвращает деньги за этот заказ: печатать его нельзя. Отмените заказ.",
};

export const SIDE: Readonly<Record<PrintSide, string>> = { us: "мы", partner: "партнёр", family: "семья", system: "само" };

export const PARTNER_STATUS: Readonly<Record<PartnerStatus, string>> = { draft: "Черновик", active: "Работает", paused: "На паузе", closed: "Закрыт" };
export const PARTNER_STATUS_HINT: Readonly<Record<PartnerStatus, string>> = {
  draft: "Партнёр видит кабинет и может согласовать цену. Заказы ему не идут.",
  active: "Новые заказы идут по странам и приоритету ниже.",
  paused: "Начатые заказы партнёр заканчивает, новых не получает. Цена «по тарифу» без другого партнёра закроется.",
  closed: "Остались история и расчёты. Новых заказов нет.",
};

export const TARIFF_STATUS: Readonly<Record<TariffStatus, string>> = {
  proposed: "Ждёт ответа",
  accepted: "Согласован",
  declined: "Отклонён",
  countered: "Ответили своим",
  withdrawn: "Отозван",
};

export const REVIEW: Readonly<Record<PriceReview, string>> = {
  below_min: "цена ниже нашей нижней границы",
  above_max: "цена выше нашей верхней границы",
  low_profit: "прибыль ниже минимальной",
  pages: "страниц больше, чем в тарифе",
  other: "не сошёлся расчёт",
};
export const reviewWord = (r: string): string => REVIEW[r as PriceReview] ?? REVIEW.other;

export const CLOSED: Readonly<Record<PriceClosed, string>> = {
  mode: "печать закрыта настройкой",
  no_tariff: "нет действующего тарифа",
  paused: "партнёр на паузе",
  no_rate: "нет свежего курса валюты",
};

const LOG: Readonly<Record<string, string>> = {
  partner_created: "Завели партнёра",
  partner_saved: "Изменили карточку и требования к файлу",
  partner_status: "Состояние",
  partner_country: "Страна и приоритет",
  cabinet_opened: "Открыли кабинет партнёра для просмотра",
  cabinet_left: "Вышли из кабинета партнёра",
  price_rule: "Новая настройка цены",
  price_revert: "Вернули прежний режим",
  price_recalc: "Пересчитали цену семьи",
  rate: "Поставили курс",
  tariff_proposed: "Предложили тариф",
  tariff_accepted: "Согласились с тарифом",
  tariff_declined: "Отклонили тариф",
  tariff_countered: "Ответили своим тарифом",
  tariff_withdrawn: "Отозвали тариф",
  // пишет кабинет типографии (П2)
  member_invited: "Пригласили в кабинет",
  invite_revoked: "Отозвали приглашение",
  member_joined: "Человек вошёл в кабинет",
  member_role: "Сменили роль в кабинете",
  member_removed: "Закрыли человеку кабинет",
};
/** Чужое действие в журнале (кабинет, задания) показываем его кодом, а не прячем. */
export const logWord = (a: string): string => LOG[a] ?? a.replaceAll("_", " ");

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function logRef(action: string, ref: string | null): string {
  if (!ref || UUID.test(ref)) return ""; // id приглашения или человека читателю ничего не говорит
  if (action === "partner_status") return PARTNER_STATUS[ref as PartnerStatus] ?? ref;
  return ref
    .split(/[ :]/)
    .map((w) => (/^[A-Z]{2}$/.test(w) ? country(w) : (KIND[w as PrintKind] ?? SCOPE[w as PriceScope] ?? MODE[w as PriceMode] ?? (w === "off" ? "выключена" : /^v\d+$/.test(w) ? `версия ${w.slice(1)}` : /^\d{4}-\d{2}-\d{2}$/.test(w) ? w.split("-").reverse().join(".") : w))))
    .join(" · ");
}

const REGION = new Intl.DisplayNames(["ru"], { type: "region" });
/** Код страны → название. Незнакомый код — сам код. */
export function country(code: string): string {
  if (code === "KG") return "Кыргызстан"; // как на странице семьи (lib/family-region.ts), а не «Киргизия» из словаря браузера
  try {
    return REGION.of(code) ?? code;
  } catch {
    return code;
  }
}
/** Настоящая ли это страна: Intl отвечает самим кодом, если такой нет. */
export const isCountry = (code: string): boolean => /^[A-Z]{2}$/.test(code) && country(code) !== code && !["ZZ", "XA", "XB", "EU", "UN", "EZ", "QO"].includes(code);

/** 1 корзина, 2 корзины, 5 корзин */
export function plural(n: number, one: string, few: string, many: string): string {
  const d = Math.abs(n) % 100;
  const u = d % 10;
  return d > 10 && d < 20 ? many : u === 1 ? one : u > 1 && u < 5 ? few : many;
}
export const count = (n: number, one: string, few: string, many: string): string => `${n} ${plural(n, one, few, many)}`;

/** Сумма в валюте партнёра: у тенге — целые. */
export function sum(n: number, currency: string): string {
  const [whole = "0", cents] = (currency === "KZT" ? String(Math.round(n)) : n.toFixed(2).replace(/\.00$/, "")).split(".");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}${cents ? `,${cents}` : ""}\u00a0${currency === "KZT" ? "₸" : currency}`;
}

export const dateOf = (iso: string): string => new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
