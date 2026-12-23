// Р6а (флаг rod_discount, docs/v3/ROD.md §11): порт счётчика скидок и зачётов Рода и реализация в памяти (локально без базы, тесты).
// Правила — lib/payments/rod. Имён и текстов здесь нет: id, суммы и время.
import type { PaymentsStore } from "@/lib/payments/store";
import type { RodSlot, RodTie } from "@/lib/payments/rod/rules";
import type { RodCredit } from "@/lib/types";
import type { MemoryRodStore } from "./store";

export type NewSlot = Omit<RodSlot, "status">;

export interface SlotScope {
  rods: readonly string[];
  /** Книги и аккаунты, которые пригласили */
  sponsors: readonly string[];
  sponsorAccounts: readonly string[];
  /** И все скидки самого покупателя */
  account: string;
}

export interface RodMoneyReader {
  /** Заказы той же базы; внутри change — в той же транзакции */
  readonly payments: Pick<PaymentsStore, "getOrder" | "ordersOf" | "refundsOf" | "setStatus">;
  owner(familyId: string): Promise<string | null>;
  /** Роды книги: и те, куда она только просится */
  ties(familyId: string): Promise<RodTie[]>;
  slots(q: SlotScope): Promise<RodSlot[]>;
  /** Когда собрали книгу; не собрана — null */
  builtAt(familyId: string): Promise<string | null>;
  credit(accountId: string): Promise<RodCredit | null>;
  /** Зачёты, которые держатся за этот заказ: он — оплата книги или покупка с зачётом */
  creditsOf(orderId: string): Promise<RodCredit[]>;
}

export interface RodMoneyTx extends RodMoneyReader {
  /** Записать место; у заказа оно уже есть — только продлить бронь */
  putSlot(s: NewSlot): Promise<void>;
  /** Новый зачёт аккаунта или новое состояние прежнего */
  putCredit(c: RodCredit): Promise<void>;
}

export interface RodMoneyStore extends RodMoneyReader {
  /** Прочитать, решить и записать одной транзакцией. Замок — общий с Родом: раскол копирует счётчик, пока его никто не меняет. */
  change<T>(fn: (tx: RodMoneyTx) => Promise<T>): Promise<T>;
}

export class MemoryRodMoneyStore implements RodMoneyStore, RodMoneyTx {
  private queue: Promise<unknown> = Promise.resolve();
  constructor(
    private readonly rod: MemoryRodStore,
    readonly payments: PaymentsStore,
    private readonly built: (familyId: string) => string | null = () => null,
  ) {}

  async owner(familyId: string) {
    return (await this.rod.world({ families: [familyId] })).owners.get(familyId) ?? null;
  }
  async ties(familyId: string) {
    const w = await this.rod.world({ families: [familyId] });
    return w.members
      .filter((m) => m.family_id === familyId)
      .map(({ rod_id, state, requested_at, joined_at, sponsor_family }) => ({ rod_id, state, requested_at, joined_at, sponsor_family, sponsor_account: (sponsor_family && w.owners.get(sponsor_family)) || null }));
  }
  async slots(q: SlotScope) {
    const rows = this.rod.discounts.filter(
      (s) => q.rods.includes(s.rod_id) || q.sponsors.includes(s.sponsor_family ?? "") || q.sponsorAccounts.includes(s.sponsor_account ?? "") || s.account_id === q.account,
    );
    return Promise.all(rows.map(async (s) => ({ ...s, status: s.order_id ? ((await this.payments.getOrder(s.order_id))?.status ?? null) : null })));
  }
  async builtAt(familyId: string) {
    return this.built(familyId);
  }
  async credit(accountId: string) {
    const c = this.rod.credits.find((x) => x.account_id === accountId);
    return c ? { ...c } : null;
  }
  async creditsOf(orderId: string) {
    return this.rod.credits.filter((c) => c.order_id === orderId || c.used_order_id === orderId).map((c) => ({ ...c }));
  }
  async putSlot(s: NewSlot) {
    const mine = this.rod.discounts.filter((x) => x.order_id === s.order_id);
    if (mine.length) for (const x of mine) x.held_until = s.held_until;
    else this.rod.discounts.push({ ...s });
  }
  async putCredit(c: RodCredit) {
    this.rod.credits = [...this.rod.credits.filter((x) => x.account_id !== c.account_id), { ...c }];
  }

  async change<T>(fn: (tx: RodMoneyTx) => Promise<T>): Promise<T> {
    const run = this.queue.then(() => fn(this));
    this.queue = run.catch(() => undefined);
    return run;
  }
}
