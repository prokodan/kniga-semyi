// Р6а (флаг rod_discount, docs/v3/ROD.md §11): правила скидки и зачёта Рода — чистые функции без базы и окружения. Числа — здесь и нигде больше.
//
// Скидка «Книга Рода»: −20 % на первую цифровую книгу приглашённой семьи; не больше 5 семей на Род за 365 дней. Считаем не только по
// Роду, но и по пригласившей книге и её владельцу: иначе «Отдельный Род» (или новая книга) начинал бы счёт заново (#1765).
// Возврат книги место не освобождает; брошенный платёж — через HOLD_MS.
//
// Зачёт: заплатили за книгу раньше «Да, это наши» — вернём разницу скидкой на дополнение или печать. Состояние выводится из фактов
// (заказ книги, заказ, где зачёт потратили, дата сборки) при каждом чтении, а не хранится отдельной правдой: книгу вернули любым путём —
// зачёта нет, даже если уведомление о возврате пришло мимо нас или флаг в это время был выключен.
import type { RodCredit } from "@/lib/types";
import { isPaidStatus, OPEN_STATUSES, type OrderRow } from "../store";

export const ROD_PCT = 20;
/** Сколько семей получают скидку или зачёт за год */
export const ROD_LIMIT = 5;
const DAY = 86_400_000;
export const ROD_WINDOW_MS = 365 * DAY;
/** «Да, это наши» пришло не позже этого срока после оплаты — зачёт положен */
export const CREDIT_CONFIRM_MS = 14 * DAY;
/** Книгу не собрали — вернуть деньги можно 14 дней (PAYMENTS.md §4.2); до тех пор зачёт не потратить */
export const CREDIT_WAIT_MS = 14 * DAY;
/** Сколько зачёт живёт с того дня, как его можно тратить */
export const CREDIT_LIFE_MS = 90 * DAY;
/** Начатая оплата держит место и зачёт столько же, сколько бронь промокода */
export const HOLD_MS = 30 * 60_000;

/** Строка счётчика rod_discounts вместе с заказом. */
export interface RodSlot {
  rod_id: string;
  family_id: string | null;
  order_id: string | null;
  created_at: string;
  /** Кто пригласил: книга и её владелец в день скидки */
  sponsor_family: string | null;
  sponsor_account: string | null;
  /** Кому скидка */
  account_id: string | null;
  held_until: string | null;
  /** Статус заказа; null — заказа больше нет (книгу удалили или перевезли) */
  status: OrderRow["status"] | null;
}

/** Участие книги в Роде и её поручитель. */
export interface RodTie {
  rod_id: string;
  state: "requested" | "active" | "paused";
  requested_at: string;
  joined_at: string | null;
  sponsor_family: string | null;
  sponsor_account: string | null;
}

const ms = (t: string | null) => (t ? Date.parse(t) : 0);

/** Оплата идёт прямо сейчас: заказ открыт и держит место */
export const held = (s: Pick<RodSlot, "status" | "held_until">, now: Date): boolean => s.status !== null && OPEN_STATUSES.includes(s.status) && ms(s.held_until) > now.getTime();

/** Место занято: заказ оплачен (вернули — всё равно занято), идёт оплата или заказа уже нет. Отменён, истёк, не прошёл — свободно. */
const taken = (s: RodSlot, now: Date): boolean => s.status === null || isPaidStatus(s.status) || s.status === "refunded" || held(s, now);

/** Сколько ДРУГИХ семей уже получили скидку там же, куда зовут эту: в этом Роде, от этой книги или от этого владельца. */
export function slotsUsed(slots: readonly RodSlot[], tie: Pick<RodTie, "rod_id" | "sponsor_family" | "sponsor_account">, familyId: string, now: Date): number {
  const mine = slots.filter(
    (s) =>
      (s.rod_id === tie.rod_id || (s.sponsor_family !== null && s.sponsor_family === tie.sponsor_family) || (s.sponsor_account !== null && s.sponsor_account === tie.sponsor_account)) &&
      s.family_id !== familyId &&
      ms(s.created_at) > now.getTime() - ROD_WINDOW_MS &&
      taken(s, now),
  );
  // раскол копирует строку в оба Рода — семью считаем один раз; книги уже нет — по времени строки
  return new Set(mine.map((s) => s.family_id ?? s.order_id ?? s.created_at)).size;
}

/** Род, за счёт которого дать скидку: первый по времени вступления, где есть место. */
export function pickTie<T extends RodTie>(ties: readonly T[], slots: readonly RodSlot[], familyId: string, now: Date): T | null {
  const byAge = [...ties].sort((a, b) => ms(a.joined_at ?? a.requested_at) - ms(b.joined_at ?? b.requested_at) || a.rod_id.localeCompare(b.rod_id));
  return byAge.find((t) => slotsUsed(slots, t, familyId, now) < ROD_LIMIT) ?? null;
}

/** «Вернём разницу»: скидка Рода минус то, что семье уже скинули на эту книгу. Скидки не складываются — и задним числом тоже. */
export const creditAmount = (line: { unitKzt: number; discountKzt: number }): number => Math.max(0, Math.round((line.unitKzt * ROD_PCT) / 100) - line.discountKzt);

/** Действующая оплата: деньги у нас, и это не «двойная оплата», которую возвращаем. */
export const standing = (o: OrderRow | null): o is OrderRow & { status: "paid" | "partially_refunded" } => o !== null && isPaidStatus(o.status) && o.refund_request_reason !== "duplicate";
/** Книга оплачена целиком: вернули хоть часть — зачёта за неё нет (§11.3) */
export const intact = (o: OrderRow | null): o is OrderRow & { status: "paid" } => standing(o) && o.status === "paid" && !(o.refunded_kzt > 0);

export interface CreditFacts {
  /** Заказ книги, за которую дан зачёт */
  book: OrderRow | null;
  /** Заказ, на который зачёт потрачен или где он сейчас применён */
  used: OrderRow | null;
  /** Когда собрали PDF (последняя сборка) */
  builtAt: string | null;
}

/** С какого дня зачёт можно тратить: книгу собрали после оплаты или прошло 14 дней — вернуть её семья уже не может. */
export function creditStart(c: Pick<RodCredit, "created_at" | "activated_at">, f: Pick<CreditFacts, "book" | "builtAt">): number {
  if (c.activated_at) return ms(c.activated_at); // уже начался: новая сборка книги срок не двигает
  const paid = ms(f.book?.paid_at ?? c.created_at);
  const built = ms(f.builtAt);
  return Math.max(ms(c.created_at), built >= paid ? Math.min(built, paid + CREDIT_WAIT_MS) : paid + CREDIT_WAIT_MS);
}

/**
 * Зачёт сейчас. Порядок важен: потраченный остаётся потраченным, даже если книгу потом вернули (это видит оператор рядом с суммой
 * возврата); вернули книгу — неизрасходованный сгорел; покупку с зачётом вернули целиком — зачёт снова ваш, срок прежний.
 */
export function creditNow(c: RodCredit & { held_until?: string | null }, f: CreditFacts, now: Date): Pick<RodCredit, "state" | "activated_at" | "expires_at"> {
  const start = creditStart(c, f);
  const began = start <= now.getTime();
  const dates = began ? { activated_at: new Date(start).toISOString(), expires_at: c.expires_at ?? new Date(start + CREDIT_LIFE_MS).toISOString() } : { activated_at: null, expires_at: null };
  if (standing(f.used)) return { state: "used", ...dates };
  if (!intact(f.book)) return { state: "burned", ...dates };
  if (!began) return { state: "pending", ...dates };
  // срок вышел, пока семья платит, — платёж не срываем
  const paying = f.used !== null && held({ status: f.used.status, held_until: c.held_until ?? null }, now);
  return { state: ms(dates.expires_at) <= now.getTime() && !paying ? "expired" : "active", ...dates };
}
