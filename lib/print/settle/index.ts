import "server-only";
// Порт взаиморасчётов и доплат (docs/v3/PRINT.md §7). Владелец — П7. Просьбу о доплате партнёр отправляет до печати; цена семьи от неё не
// меняется никогда. null — ещё нет: раздел показывает «пусто».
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
}

export interface Surcharge {
  id: string;
  printOrderId: string;
  amount: number;
  currency: string;
  reason: string;
  status: "asked" | "accepted" | "declined" | "withdrawn";
  createdAt: string;
}

export interface PrintSettle {
  months(partnerId?: string): Promise<SettleMonth[]>;
  /** «Оплачено» за месяц. false — месяц ещё идёт или уже отмечен. */
  markPaid(o: { partnerId: string; month: string; currency: string; by: string }): Promise<boolean>;
  surcharges(f: { partnerId?: string; printOrderId?: string }): Promise<Surcharge[]>;
  ask(o: { printOrderId: string; partnerId: string; amount: number; reason: string; by: string }): Promise<"ok" | "not_allowed">;
  decide(o: { id: string; accept: boolean; by: string }): Promise<"ok" | "not_allowed">;
}

export const printSettle = (): PrintSettle | null => null;
