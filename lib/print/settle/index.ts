import "server-only";
// Порт взаиморасчётов и доплат (docs/v3/PRINT.md §7). Владелец — П7. Просьбу о доплате партнёр отправляет до печати; цена семьи от неё не
// меняется никогда. null — флаг выключен или хранилища нет: раздел показывает «пусто». Правила месяца — month.ts, сроки — terms.ts.
import { settleStore } from "@/lib/db/print/settle";
import { printPartnersOn } from "../on";
import { moneyLines, settleMonths, type MoneyLine } from "./month";
import type { SettleLine, SettleStore } from "./store";

export interface SettleMonth {
  partnerId: string;
  /** «2027-01» */
  month: string;
  currency: string;
  orders: number;
  copies: number;
  sum: number;
  surcharges: number;
  status: "open" | "closed" | "paid";
  paidAt: string | null;
  /** Книг в браке прямо сейчас. Платим всё равно один раз: перепечатка — за счёт типографии */
  defects?: number;
  /** Тиражей, которые отдали без суммы: в «к выплате» их нет */
  unpriced?: number;
  /** Просьб о доплате без ответа: пока не ответили, месяц не закрыть */
  asked?: number;
}

export interface Surcharge {
  id: string;
  printOrderId: string;
  /** Номер заказа — для экранов и CSV */
  number?: number;
  /** Чья просьба: заказ с тех пор могли отдать другому */
  partnerId?: string;
  amount: number;
  currency: string;
  reason: string;
  status: "asked" | "accepted" | "declined" | "withdrawn";
  createdAt: string;
  decidedAt?: string | null;
  /** В тенге по курсу дня просьбы; null — курса не было. Только команде */
  amountKzt?: number | null;
}

export interface PrintSettle {
  months(partnerId?: string): Promise<SettleMonth[]>;
  /** «Оплачено» за месяц. false — месяц ещё идёт или уже отмечен. */
  markPaid(o: { partnerId: string; month: string; currency: string; by: string }): Promise<boolean>;
  surcharges(f: { partnerId?: string; printOrderId?: string }): Promise<Surcharge[]>;
  ask(o: { printOrderId: string; partnerId: string; amount: number; reason: string; by: string }): Promise<"ok" | "not_allowed">;
  decide(o: { id: string; accept: boolean; by: string }): Promise<"ok" | "not_allowed">;
  /** Тиражи партнёра по заказам — для CSV. Без наших денег */
  lines(partnerId: string): Promise<SettleLine[]>;
  /** Наши деньги по заказам — только команде с print_money */
  money(): Promise<MoneyLine[]>;
  /** Имена партнёров по id — только команде */
  names(): Promise<Map<string, string>>;
}

export function createSettle(s: SettleStore, now: () => Date = () => new Date()): PrintSettle {
  return {
    async months(partnerId) {
      const [lines, charges, paid] = await Promise.all([s.lines(partnerId), s.surcharges({ ...(partnerId ? { partnerId } : {}) }), s.paid(partnerId)]);
      return settleMonths(lines, charges, paid, now());
    },
    markPaid: (o) => s.pay({ ...o, now: now() }),
    // партнёру — его просьба, как он её написал: пересчёт в тенге нужен только нашим деньгам
    surcharges: async (f) => (await s.surcharges(f)).map((c) => (f.partnerId === undefined ? c : { ...c, amountKzt: undefined })),
    ask: (o) => s.ask({ ...o, now: now() }),
    decide: async (o) => ((await s.decide({ ...o, now: now() })) ? "ok" : "not_allowed"),
    lines: (partnerId) => s.lines(partnerId),
    async money() {
      const [sales, charges] = await Promise.all([s.sales(), s.surcharges({ status: "accepted" })]);
      return moneyLines(sales, charges);
    },
    names: async () => new Map((await s.partners()).map((p) => [p.id, p.name])),
  };
}

export function printSettle(): PrintSettle | null {
  const s = printPartnersOn() ? settleStore() : null;
  return s && createSettle(s);
}
