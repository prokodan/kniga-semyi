// Р6а (флаг rod_discount, docs/v3/ROD.md §11): кому положена скидка Рода или зачёт и как они занимаются, тратятся и сгорают. Правила и числа —
// rules.ts, таблицы — lib/db/rod/money.ts, цена — lib/payments/pricing.ts. Окружения здесь нет: сборка для сервера — server.ts.
//
// Порядок оплаты: offer (сколько положено) → quote → заказ → take (занять место или зачёт под общим замком). Не дали занять — заказ
// закрывается и считается заново без скидки (lib/payments/service.ts). Поэтому двумя оплатами сразу скидку не взять дважды.
//
// Деньги вперёд: уже начатый платёж банк может провести и после того, как место ушло другому (покупатель держал страницу банка больше
// получаса). Такую оплату принимаем по её цене — как у промокода: лишняя скидка одна, а отказ — это списанные деньги без покупки.
import { randomUUID } from "node:crypto";
import type { NewSlot, RodMoneyReader, RodMoneyStore, RodMoneyTx } from "@/lib/db/rod/money";
import { REQUEST_MS } from "@/lib/rod/limits";
import type { RodOpen } from "@/lib/rod/shown";
import type { RodCredit } from "@/lib/types";
import { isDigitalSku } from "../books";
import type { QuoteLine } from "../pricing";
import { isPaidStatus, OPEN_STATUSES, type OrderRow } from "../store";
import { CREDIT_CONFIRM_MS, CREDIT_WAIT_MS, creditAmount, creditNow, held, HOLD_MS, intact, pickTie, ROD_PCT, standing, type RodSlot, type RodTie } from "./rules";

/** Почему скидки нет — для экрана и тестов. sponsor и limit говорят о чужой семье: приглашённому их не показываем. */
export type RodNo = "no_owner" | "no_rod" | "not_first" | "had" | "busy" | "sponsor" | "limit";
export type RodDiscountState =
  /** Книга сейчас стоит на pct % дешевле */
  | { state: "on"; pct: number }
  /** Ждём «Да, это наши»: всё остальное сходится. Оплатят сейчас — разница вернётся зачётом */
  | { state: "waiting"; pct: number }
  | { state: "off"; why: RodNo };

export interface RodCreditState {
  kzt: number;
  state: RodCredit["state"];
  /** Когда зачётом можно будет платить (pending): не позже этого дня, собрали книгу — раньше */
  from: string | null;
  until: string | null;
  /** Семья попросила вернуть деньги за книгу: пока не решили, зачётом не заплатить */
  frozen: boolean;
  /** Зачётом сейчас платят в другом месте */
  busy: boolean;
  /** Р6б: товар (open_key), за который этим зачётом уже начали платить у этой же книги: цена с зачётом — только у него */
  heldBy: string | null;
}

export interface RodOffer {
  /** Готовые входы quote() */
  rod: { pct: number } | null;
  credit: { kzt: number } | null;
  discount: RodDiscountState;
  creditState: RodCreditState | null;
}
export const NO_OFFER: RodOffer = { rod: null, credit: null, discount: { state: "off", why: "no_rod" }, creditState: null };

/** Что сервис оплаты зовёт у Рода. Флаг выключен — хука нет вовсе. */
export interface RodHook {
  /** openKey — ключ товара корзины: свой открытый заказ на неё скидку не отнимает (не передан — любой заказ этой книги) */
  offer(familyId: string, openKey?: string): Promise<RodOffer>;
  /** Занять скидку и зачёт заказа. false — уже заняты: заказ по этой цене оплачивать нельзя */
  take(order: OrderRow): Promise<boolean>;
  paid(order: OrderRow): Promise<void>;
  /** Деньги вернули, хотя бы часть */
  refunded(order: OrderRow): Promise<void>;
}

export interface RodMoneyDeps {
  store: RodMoneyStore;
  /** Сколько разных книг уже оплачено у этой семьи и у её аккаунта, во всех регионах */
  paidBooks(familyId: string): Promise<number>;
  /** Есть ли у книги действующая оплата — для пригласившей семьи */
  hasPaidBook(familyId: string): Promise<boolean>;
  /** Этот заказ — первая оплаченная книга аккаунта */
  firstBook(order: OrderRow): Promise<boolean>;
  /** Ф3: кому открыт Род (lib/rod/shown.ts). Скидка и зачёт — только когда открыт и покупателю, и пригласившему. Не передали — всем */
  open?: () => Promise<RodOpen>;
  now?: () => Date;
}

const rodLine = (o: Pick<OrderRow, "items">): QuoteLine | undefined => o.items.find((l) => l.rule === "rod");
const creditSpent = (o: Pick<OrderRow, "items">): number => o.items.reduce((s, l) => s + (l.rodCreditKzt ?? 0), 0);
export const usesRod = (o: Pick<OrderRow, "items">): boolean => rodLine(o) !== undefined || creditSpent(o) > 0;
/** Строка новой цифровой книги: не доплата за тариф и не печать */
const bookLine = (o: Pick<OrderRow, "items">): QuoteLine | undefined => o.items.find((l) => isDigitalSku(l.sku) && !(l.creditKzt && l.creditKzt > 0));
const ms = (t: string | null | undefined) => (t ? Date.parse(t) : 0);
const isOpen = (o: OrderRow | null): o is OrderRow & { status: "created" | "pending" } => o !== null && OPEN_STATUSES.includes(o.status);

export function createRodMoney(d: RodMoneyDeps) {
  const now = d.now ?? (() => new Date());
  const opened = async (account: string | null): Promise<boolean> => (await d.open?.())?.to(account) ?? true;

  // ---------------- скидка ----------------

  /** Роды, где семью пригласил кто-то другой с оплаченной книгой. */
  async function invitedBy(ties: readonly RodTie[], familyId: string, account: string): Promise<RodTie[]> {
    const kin = ties.filter((t) => t.sponsor_family && t.sponsor_family !== familyId && t.sponsor_account && t.sponsor_account !== account);
    const open = await d.open?.();
    const others = open && !open.all ? kin.filter((t) => open.to(t.sponsor_account)) : kin;
    const paid = await Promise.all(others.map((t) => d.hasPaidBook(t.sponsor_family!)));
    return others.filter((_, i) => paid[i]);
  }
  const scope = (ties: readonly RodTie[], account: string) => ({
    rods: ties.map((t) => t.rod_id),
    sponsors: ties.flatMap((t) => t.sponsor_family ?? []),
    sponsorAccounts: ties.flatMap((t) => t.sponsor_account ?? []),
    account,
  });
  /** Другая скидка Рода этого же покупателя: оплаченная или та, что оплачивается прямо сейчас. */
  async function rival(r: RodMoneyReader, slots: readonly RodSlot[], account: string, mine: (o: OrderRow) => boolean): Promise<"paid" | "busy" | null> {
    let busy = false;
    for (const s of slots) {
      if (s.account_id !== account || !s.order_id || !(isPaidStatus(s.status ?? "failed") || held(s, now()))) continue;
      const o = await r.payments.getOrder(s.order_id);
      if (!o || mine(o)) continue;
      if (standing(o)) return "paid";
      busy ||= isOpen(o);
    }
    return busy ? "busy" : null;
  }

  async function discountOf(familyId: string, account: string | null, credit: RodCredit | null, openKey?: string): Promise<RodDiscountState> {
    const no = (why: RodNo): RodDiscountState => ({ state: "off", why });
    if (!account) return no("no_owner");
    const live = (await d.store.ties(familyId)).filter((t) => t.state === "active" || (t.state === "requested" && ms(t.requested_at) + REQUEST_MS > now().getTime()));
    if (!live.some((t) => t.sponsor_family !== familyId)) return no("no_rod");
    if ((await d.paidBooks(familyId)) !== 0) return no("not_first");
    if (credit && credit.state !== "burned") return no("had"); // зачёт уже потратили, а книгу вернул оператор: второй раз — нет
    const ties = await invitedBy(live, familyId, account);
    if (!ties.length) return no("sponsor");
    const slots = await d.store.slots(scope(ties, account));
    const other = await rival(d.store, slots, account, (o) => o.family_id === familyId && (openKey === undefined || o.open_key === openKey) && isOpen(o));
    if (other) return no(other === "paid" ? "had" : "busy");
    if (pickTie(ties.filter((t) => t.state === "active"), slots, familyId, now())) return { state: "on", pct: ROD_PCT };
    return pickTie(ties.filter((t) => t.state === "requested"), slots, familyId, now()) ? { state: "waiting", pct: ROD_PCT } : no("limit");
  }

  // ---------------- зачёт ----------------

  /** Состояние зачёта по фактам. Книгу вернули — заказ, который собирался им платить, закрываем. */
  async function factsOf(r: RodMoneyReader, c: RodCredit) {
    const [book, used, builtAt] = await Promise.all([r.payments.getOrder(c.order_id), c.used_order_id ? r.payments.getOrder(c.used_order_id) : null, r.builtAt(c.family_id)]);
    return { book, used, builtAt };
  }
  async function current(r: RodMoneyReader, c: RodCredit): Promise<{ credit: RodCredit; changed: boolean; used: OrderRow | null; book: OrderRow | null }> {
    const f = await factsOf(r, c);
    const next = { ...c, ...creditNow(c, f, now()) };
    return { credit: next, changed: next.state !== c.state || next.activated_at !== c.activated_at || next.expires_at !== c.expires_at, used: f.used, book: f.book };
  }
  async function settle(tx: RodMoneyTx, c: RodCredit) {
    const cur = await current(tx, c);
    if (cur.changed) await tx.putCredit(cur.credit);
    if (cur.credit.state === "burned" && isOpen(cur.used)) await tx.payments.setStatus(cur.used.id, OPEN_STATUSES, { status: "cancelled" });
    return cur;
  }
  async function frozen(r: RodMoneyReader, book: OrderRow | null): Promise<boolean> {
    if (!book) return true;
    return book.refund_requested_at !== null || (await r.payments.refundsOf(book.id)).some((x) => x.status === "requested");
  }

  /** Зачёт аккаунта сейчас; состояние изменилось — записываем. */
  async function creditOf(account: string): Promise<{ credit: RodCredit; used: OrderRow | null; book: OrderRow | null } | null> {
    const c = await d.store.credit(account);
    if (!c) return null;
    const seen = await current(d.store, c);
    if (!seen.changed) return seen;
    return d.store.change(async (tx) => {
      const again = await tx.credit(account);
      return again ? settle(tx, again) : null;
    });
  }

  /**
   * «Да, это наши» пришло после оплаты, но не позже 14 дней: вернём разницу зачётом (§11.3). Зовём после подтверждения, после оплаты и
   * перед расчётом цены — что-то одно могло не дойти. Место в счётчике «5 на Род» зачёт занимает так же, как скидка.
   */
  async function grant(familyId: string): Promise<boolean> {
    const at = now().getTime();
    const [account, ties] = await Promise.all([d.store.owner(familyId), d.store.ties(familyId)]);
    if (!account || !(await opened(account)) || !ties.some((t) => t.state === "active" && t.sponsor_family !== familyId) || (await d.store.credit(account))) return false;
    const orders = (await d.store.payments.ordersOf(familyId)).filter((o) => standing(o) && bookLine(o)).sort((a, b) => ms(a.paid_at) - ms(b.paid_at));
    const order = orders[0];
    const line = order && bookLine(order);
    if (!order || !line || !intact(order) || line.rule === "rod" || order.amount_kzt <= 0) return false;
    const kzt = creditAmount(line);
    const paidAt = ms(order.paid_at);
    if (kzt <= 0 || at > paidAt + CREDIT_CONFIRM_MS) return false;
    const late = ties.filter((t) => t.state === "active" && ms(t.joined_at) > ms(order.created_at) && ms(t.joined_at) <= paidAt + CREDIT_CONFIRM_MS);
    if (!late.length || !(await d.firstBook(order))) return false;
    const invited = await invitedBy(late, familyId, account);
    if (!invited.length) return false;
    return d.store.change(async (tx) => {
      if ((await tx.owner(familyId)) !== account || (await tx.credit(account)) || !intact(await tx.payments.getOrder(order.id))) return false;
      const slots = await tx.slots(scope(invited, account));
      if (await rival(tx, slots, account, (o) => o.id === order.id)) return false;
      const tie = pickTie(invited, slots, familyId, now());
      if (!tie) return false;
      const t = now().toISOString();
      await tx.putSlot(slotOf(tie, familyId, account, order.id, null));
      await settle(tx, await put(tx, { id: randomUUID(), account_id: account, family_id: familyId, rod_id: tie.rod_id, order_id: order.id, amount_kzt: kzt, state: "pending", created_at: t, activated_at: null, expires_at: null, used_order_id: null, held_until: null }));
      return true;
    });
  }
  const put = async (tx: RodMoneyTx, c: RodCredit) => (await tx.putCredit(c), c);
  const slotOf = (tie: RodTie, family_id: string, account_id: string, order_id: string, held_until: string | null): NewSlot => ({
    rod_id: tie.rod_id,
    family_id,
    order_id,
    created_at: now().toISOString(),
    sponsor_family: tie.sponsor_family,
    sponsor_account: tie.sponsor_account,
    account_id,
    held_until,
  });

  // ---------------- для сервиса оплаты ----------------

  async function offer(familyId: string, openKey?: string): Promise<RodOffer> {
    const account = await d.store.owner(familyId);
    if (!(await opened(account))) return NO_OFFER;
    await grant(familyId);
    const mine = account ? await creditOf(account) : null;
    const discount = await discountOf(familyId, account, mine?.credit ?? null, openKey);
    let creditState: RodCreditState | null = null;
    if (mine) {
      const { credit: c, used, book } = mine;
      const holder = isOpen(used) && held({ status: used.status, held_until: c.held_until }, now()) ? used : null;
      const own = holder?.family_id === familyId;
      const elsewhere = holder !== null && !(own && (openKey === undefined || holder.open_key === openKey));
      creditState = {
        kzt: c.amount_kzt,
        state: c.state,
        from: c.activated_at ?? (c.state === "pending" ? new Date(Math.max(ms(book?.paid_at) + CREDIT_WAIT_MS, ms(c.created_at))).toISOString() : null),
        until: c.expires_at,
        frozen: (c.state === "active" || c.state === "pending") && (await frozen(d.store, book)),
        busy: c.state === "active" && elsewhere,
        heldBy: own ? (holder?.open_key ?? null) : null,
      };
    }
    const canPay = creditState?.state === "active" && !creditState.frozen && !creditState.busy;
    return { rod: discount.state === "on" ? { pct: discount.pct } : null, credit: canPay ? { kzt: creditState!.kzt } : null, discount, creditState };
  }

  async function take(order: OrderRow): Promise<boolean> {
    if (!usesRod(order)) return true;
    const account = await d.store.owner(order.family_id);
    if (!account || !(await opened(account))) return false;
    const invited = rodLine(order) ? await invitedBy((await d.store.ties(order.family_id)).filter((t) => t.state === "active"), order.family_id, account) : [];
    return d.store.change(async (tx) => {
      const cur = await tx.payments.getOrder(order.id);
      if (cur && isPaidStatus(cur.status)) return true;
      if (!isOpen(cur) || (await tx.owner(order.family_id)) !== account) return false;
      const until = new Date(now().getTime() + HOLD_MS).toISOString();
      const spent = creditSpent(order);
      let credit: RodCredit | null = null;
      if (spent > 0) {
        const c = await tx.credit(account);
        const s = c && (await settle(tx, c));
        if (!s || s.credit.state !== "active" || s.credit.amount_kzt < spent || (await frozen(tx, s.book))) return false;
        if (isOpen(s.used) && s.used.id !== order.id) {
          if (held({ status: s.used.status, held_until: s.credit.held_until }, now())) return false;
          await tx.payments.setStatus(s.used.id, OPEN_STATUSES, { status: "cancelled" }); // платёж бросили — зачёт переходит сюда
        }
        credit = s.credit;
      }
      if (rodLine(order)) {
        const still = new Set((await tx.ties(order.family_id)).filter((t) => t.state === "active").map((t) => `${t.rod_id}:${t.sponsor_family}`));
        const ties = invited.filter((t) => still.has(`${t.rod_id}:${t.sponsor_family}`));
        if (!ties.length) return false;
        const slots = await tx.slots(scope(ties, account));
        if (await rival(tx, slots, account, (o) => o.id === order.id)) return false;
        const tie = pickTie(ties, slots, order.family_id, now());
        if (!tie) return false;
        for (const s of slots) {
          const o = s.account_id === account && s.order_id && s.order_id !== order.id ? await tx.payments.getOrder(s.order_id) : null;
          if (isOpen(o)) await tx.payments.setStatus(o.id, OPEN_STATUSES, { status: "cancelled" }); // брошенный заказ другой книги по той же скидке
        }
        await tx.putSlot(slotOf(tie, order.family_id, account, order.id, until));
      }
      if (credit) await tx.putCredit({ ...credit, used_order_id: order.id, held_until: until });
      return true;
    });
  }

  async function paid(order: OrderRow): Promise<void> {
    if (creditSpent(order) > 0) {
      await d.store.change(async (tx) => {
        const account = await tx.owner(order.family_id);
        const c = (await tx.creditsOf(order.id)).find((x) => x.used_order_id === order.id) ?? (account ? await tx.credit(account) : null);
        if (!c) return;
        const used = c.used_order_id && c.used_order_id !== order.id ? await tx.payments.getOrder(c.used_order_id) : null;
        // зачёт успел уйти на другую покупку, а этот платёж банк провёл позже: обе цены в силе, зачёт — у первой
        if (standing(used)) return void console.warn(`[rod] заказ № ${order.number}: зачёт уже потрачен другим заказом`);
        if (isOpen(used)) await tx.payments.setStatus(used.id, OPEN_STATUSES, { status: "cancelled" });
        await settle(tx, c.used_order_id === order.id ? c : await put(tx, { ...c, used_order_id: order.id, held_until: null }));
      });
    }
    if (bookLine(order)) await grant(order.family_id);
  }

  async function refunded(order: OrderRow): Promise<void> {
    if (!(await d.store.creditsOf(order.id)).length) return;
    await d.store.change(async (tx) => {
      for (const c of await tx.creditsOf(order.id)) await settle(tx, c);
    });
  }

  /** Для оператора рядом с возвратом книги (§11.3): зачёт за этот заказ и что на него уже купили. */
  async function creditFor(orderId: string): Promise<{ kzt: number; state: RodCredit["state"]; spentKzt: number; usedOrder: OrderRow | null } | null> {
    const c = (await d.store.creditsOf(orderId)).find((x) => x.order_id === orderId);
    if (!c) return null;
    const cur = await current(d.store, c);
    const usedOrder = cur.credit.state === "used" ? cur.used : null;
    return { kzt: c.amount_kzt, state: cur.credit.state, spentKzt: usedOrder ? creditSpent(usedOrder) : 0, usedOrder };
  }

  return { offer, take, paid, refunded, grant, creditFor };
}
export type RodMoney = ReturnType<typeof createRodMoney>;
