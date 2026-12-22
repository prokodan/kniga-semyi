// Р6а, только для тестов: вымышленные семьи, которые вступают в Род, платят, возвращают и тратят зачёт. Память и Kysely (PGlite) — одни случаи.
import { SqlPaymentsStore } from "@/lib/db/payments/sql";
import type { RodMoneyStore } from "@/lib/db/rod/money";
import { MemoryRodMoneyStore } from "@/lib/db/rod/money";
import { SqlRodMoneyStore } from "@/lib/db/rod/money-sql";
import { SqlRodStore } from "@/lib/db/rod/sql";
import type { Db } from "@/lib/db/sql/core";
import { RodService } from "@/lib/rod/service";
import { Clock, join, memoryBed, sqlBed, testTokens, type Bed, type TestBook } from "@/lib/rod/testing/bed";
import { distinctBooks } from "../books";
import { defaultPriceBook } from "../catalog";
import { createDemoProvider } from "../providers/demo";
import { createPayments, type CartInput } from "../service";
import { isPaidStatus, MemoryPaymentsStore, type OrderRow, type PaymentsStore } from "../store";
import { createRodMoney } from "./service";

export const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };
export const FULL = 14_900;
export const LESS = 11_920;
export const DIFF = 2_980;

/** Аудиокнига и язык продаются с кодом языка */
const itemOf = (sku: string) => (sku.startsWith("extra.audiobook") || sku === "extra.lang" ? { sku, meta: { lang: sku === "extra.audiobook" ? "ru" : "kk" } } : { sku });

export function memoryWorld() {
  const bed = memoryBed();
  const payments = new MemoryPaymentsStore();
  const built = new Map<string, string>();
  return world(bed, payments, new MemoryRodMoneyStore(bed.store, payments, (f) => built.get(f) ?? null), async (f, at) => void built.set(f, at));
}
export function sqlWorld(db: Db) {
  const bed = sqlBed(db, new SqlRodStore(db));
  return world(bed, new SqlPaymentsStore(db), new SqlRodMoneyStore(db), async (f, at) => {
    await db.deleteFrom("books").where("family_id", "=", f).execute();
    await db.insertInto("books").values({ family_id: f, title: "Книга", status: "ready", built_at: at }).execute();
  });
}

function world(bed: Bed, payments: PaymentsStore, money: RodMoneyStore, build: (family: string, at: string) => Promise<void>) {
  const clock = new Clock();
  const books: TestBook[] = [];
  const demo = createDemoProvider({ secret: "test-secret", flow: "redirect", payPageUrl: (i) => `/pay?order=${i.orderId}` });
  const plain = createPayments({ store: payments, providers: { demo }, defaultProvider: "demo", priceBook: async () => defaultPriceBook(), now: clock.now });
  const owned = async (f: string) => distinctBooks(await plain.ownedBooksOf(f));
  const mates = async (f: string) => {
    const me = await money.owner(f);
    const all = await Promise.all(books.map(async (b) => ((await money.owner(b.familyId)) === me ? b.familyId : null)));
    return [...new Set([f, ...all.filter((x) => x !== null)])];
  };
  const rodMoney = createRodMoney({
    store: money,
    now: clock.now,
    paidBooks: async (f) => (await Promise.all((await mates(f)).map(owned))).reduce((a, b) => a + b, 0),
    hasPaidBook: async (f) => (await owned(f)) > 0,
    firstBook: async (o) => {
      const all = (await Promise.all((await mates(o.family_id)).map((f) => payments.ordersOf(f)))).flat();
      return !all.some((x) => x.id !== o.id && isPaidStatus(x.status) && x.items.some((l) => l.sku.startsWith("book.")) && Date.parse(x.paid_at!) < Date.parse(o.paid_at!));
    },
  });
  const p = createPayments({ store: payments, providers: { demo }, defaultProvider: "demo", priceBook: async () => defaultPriceBook(), now: clock.now, rod: rodMoney });
  const rod = new RodService({ store: bed.store, tokens: testTokens, limits: { families: 12, books: 36, viewPeople: 600, totalPeople: 4000 }, now: clock.now, onConfirmed: async (f) => void (await rodMoney.grant(f)) });

  let n = 0;
  const w = {
    bed, clock, rod, money, rodMoney, payments, p, plain, demo,
    built: (b: TestBook) => build(b.familyId, clock.now().toISOString()),
    book: async (owner?: TestBook) => {
      const b = await bed.book({ owner });
      books.push(b);
      return b;
    },
    /** Книга с оплаченным тарифом — та, что приглашает */
    host: async (owner?: TestBook) => {
      const b = await w.book(owner);
      await w.buy(b);
      return b;
    },
    price: async (b: TestBook, sku = "book.digital.standard", o: Partial<CartInput> = {}) => (await p.preview({ familyId: b.familyId, items: [itemOf(sku)], ...o })).amountKzt,
    order: async (b: TestBook, sku = "book.digital.standard", o: Partial<CartInput> = {}) => (await p.createOrder({ familyId: b.familyId, items: [itemOf(sku)], idempotencyKey: `test-rod-key-${++n}-${b.familyId}`, ...o })).order,
    /** Банк прислал «оплачено» */
    pay: async (o: OrderRow): Promise<OrderRow> => {
      const cur = (await payments.getOrder(o.id))!;
      const start = cur.status === "created" ? await p.createPayment(cur, URLS) : null;
      if (cur.amount_kzt > 0) {
        const ev = demo.event({ kind: "paid", provider_ref: start?.order.provider_ref ?? cur.provider_ref ?? `demo_${o.id}`, order_id: o.id, amount_kzt: o.amount_kzt });
        const r = await p.handleWebhook("demo", ev.rawBody, ev.signature);
        if (!r.ok) throw new Error(`уведомление: ${r.code}`);
      }
      return (await payments.getOrder(o.id))!;
    },
    buy: async (b: TestBook, sku?: string, o?: Partial<CartInput>) => w.pay(await w.order(b, sku, o)),
    refund: (o: OrderRow, kzt?: number) => p.refund(o.id, "family_request", kzt),
    credit: async (b: TestBook) => (await rodMoney.offer(b.familyId)).creditState,
    off: async (b: TestBook) => {
      const { discount: d } = await rodMoney.offer(b.familyId);
      return d.state === "off" ? d.why : d.state;
    },
    join: (host: TestBook, guest: TestBook, o: Parameters<typeof join>[3] = {}) => join(rod, host, guest, o),
    /** Заплатил полную цену, потом пришло «Да, это наши» — у семьи зачёт */
    credited: async (host: TestBook) => {
      const b = await w.book();
      const order = await w.buy(b);
      await w.join(host, b);
      return { b, order };
    },
  };
  return w;
}
export type RodWorldT = ReturnType<typeof memoryWorld>;
