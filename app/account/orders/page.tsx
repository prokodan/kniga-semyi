import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { purchaseRows, receiptResendable } from "@/lib/account/orders";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { can } from "@/lib/authz";
import { memberActor } from "@/lib/authz/server";
import { memberLinkToken } from "@/lib/db/access";
import { paymentsStore } from "@/lib/db/payments";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { flag } from "@/lib/flags";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import type { OrderRow } from "@/lib/payments/store";
import { formatKzt } from "@/lib/payments/plans";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { dayText, orderStatusText } from "../_lib/labels";
import { resendReceiptAction } from "./actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("an.orders.meta")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

// А-шапка (#1663, флаг account_nav): «Покупки» — заказы всех книг аккаунта одной лентой: дата, книга, позиции, сумма, скидка,
// статус, чек (повторно на почту), переход в «Тариф и покупки» книги. Какие книги — решает lib/authz: только где у аккаунта
// есть право pay (в кабинете это владелец; соавтор и читатель покупок не делают — Т9). Почта — нигде, только «на вашу почту».
type Search = Promise<{ receipt?: string }>;

const LEGACY = {
  card: "flex scroll-mt-4 flex-col gap-2 rounded-card border border-line bg-paper p-5",
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  soft: "text-ink-soft",
  text: "text-ink",
  meta: "text-sm text-muted",
  book: "font-serif text-xl text-ink",
  secondary: "flex min-h-12 w-full items-center justify-center rounded-button border border-line bg-paper px-6 py-3 text-center text-ink",
  inset: "flex flex-col gap-1 rounded-card bg-paper-deep p-3 text-ink",
};
const V3: typeof LEGACY = {
  card: ENTRY_V3.card,
  note: ENTRY_V3.note,
  error: ENTRY_V3.error,
  soft: ENTRY_V3.soft,
  text: ENTRY_V3.text,
  meta: ENTRY_V3.hint,
  book: ENTRY_V3.h3,
  secondary: ENTRY_V3.secondary,
  inset: `flex flex-col gap-1 ${ENTRY_V3.inset}`,
};

export default async function OrdersPage({ searchParams }: { searchParams: Search }) {
  if (!accountsOn() || !flag("account_nav")) notFound();
  const me = await requireAccount("/account/orders");
  const sp = await searchParams;
  const { t, locale } = await getT();
  const books = await me.service.myFamilies(me.accountId);
  // права — только lib/authz: роль участника читается заново, право pay — can()
  const payable = (
    await Promise.all(
      books.map(async (b) => {
        const actor = await memberActor(b.family_id).catch(() => null);
        return actor && can(actor, { action: "pay", family: { id: b.family_id } }) === "ok" ? b : null;
      }),
    )
  ).filter((b): b is (typeof books)[number] => b !== null);
  const store = paymentsStore();
  const [orders, links] = await Promise.all([
    Promise.all(payable.map((b) => store.ordersOf(b.family_id).catch((): OrderRow[] => []))),
    Promise.all(payable.map((b) => memberLinkToken(b.family_id, me.accountId).catch(() => null))),
  ]);
  const byFamily = new Map(payable.map((b, i) => [b.family_id, orders[i]!]));
  const raw = new Map(orders.flat().map((o) => [o.id, o]));
  const planOf = new Map(payable.map((b, i) => [b.family_id, links[i] ? `/checkout/${links[i]}/plan` : `/account/books/${b.family_id}#pay`]));
  const rows = purchaseRows(payable, byFamily);
  const others = books.length > payable.length;
  const v3 = await designV3();
  const c = v3 ? V3 : LEGACY;

  const body = (
    <>
      {sp.receipt === "sent" && (
        <p role="status" className={c.note} data-testid="orders-receipt-sent">
          {t("an.orders.receipt.sent")}
        </p>
      )}
      {sp.receipt === "limit" && (
        <p role="status" className={c.note} data-testid="orders-receipt-limit">
          {t("at.receipt.limit")}
        </p>
      )}
      {sp.receipt === "fail" && (
        <p role="alert" className={c.error} data-testid="orders-receipt-fail">
          {t("an.orders.receipt.fail")}
        </p>
      )}
      {rows.length === 0 ? (
        <p className={c.note} data-testid="orders-empty">
          {t("an.orders.empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="orders">
          {rows.map((r) => {
            const order = raw.get(r.orderId);
            return (
              <li key={r.orderId} id={`o-${r.orderId}`} className={c.card} data-testid="orders-row" data-order={r.ref} data-status={r.status}>
                <p className={c.book}>{t("an.orders.book", { name: r.bookName })}</p>
                <p className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className={c.text}>{t("acc.book.order.no", { n: r.ref })}</span>
                  <span className={c.meta} data-testid="orders-status">
                    {orderStatusText(t, r.status)}
                  </span>
                </p>
                <p className={c.meta}>{t(r.paid ? "an.orders.date" : "an.orders.created", { date: dayText(r.at, locale) })}</p>
                <div className={c.inset}>
                  {r.items.map((it, i) => (
                    <p key={i}>
                      • {it.title ?? t("acc.book.receipt.item")}
                      {it.priceKzt !== null ? ` — ${formatKzt(it.priceKzt)}` : ""}
                    </p>
                  ))}
                  {r.discountKzt > 0 && <p>{t("an.orders.discount", { amount: `−${formatKzt(r.discountKzt)}` })}</p>}
                  <p className="font-semibold">{t("an.orders.sum", { amount: formatKzt(r.amountKzt) })}</p>
                  {r.refundedKzt > 0 && <p>{t("an.orders.refunded", { amount: formatKzt(r.refundedKzt) })}</p>}
                </div>
                {r.demo || !order || !receiptResendable(order) ? (
                  <p className={c.meta}>{t("an.orders.receipt.demo")}</p>
                ) : (
                  <ActionForm action={resendReceiptAction}>
                    <input type="hidden" name="family" value={r.familyId} />
                    <input type="hidden" name="order" value={r.orderId} />
                    <SubmitButton busy="send" className={c.secondary} data-testid="orders-receipt">
                      {t("an.orders.receipt")}
                    </SubmitButton>
                  </ActionForm>
                )}
                <Link href={planOf.get(r.familyId)!} className={c.secondary} data-testid="orders-plan">
                  {t("an.orders.plan")}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {others && <p className={c.meta}>{t("an.orders.others")}</p>}
    </>
  );
  if (v3) {
    return (
      <EntryShellV3 aside={<AccountPageNav next="/account/orders" />} eyebrow={t("brand")} title={t("an.orders.title")} lead={t("an.orders.lead")} back={{ href: "/account", label: t("an.back") }} testId="account-orders">
        {body}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid="account-orders">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
          {t("an.back")}
        </Link>
        <h1 className="font-serif text-3xl leading-tight">{t("an.orders.title")}</h1>
        <p className="text-ink-soft">{t("an.orders.lead")}</p>
      </header>
      {body}
    </main>
  );
}
