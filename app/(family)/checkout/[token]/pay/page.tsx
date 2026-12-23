import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cardCls } from "@/components/ui/Card";
import { getFamilyByToken } from "@/lib/db/access";
import { lineTitle } from "@/lib/payments/catalog";
import { formatKzt } from "@/lib/payments/plans";
import { paymentsV2, priceRecheckOn, recheckOrder, serverPayments } from "@/lib/payments/server";
import { planOfOrderRow } from "@/lib/payments/service";
import { OPEN_STATUSES } from "@/lib/payments/store";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { PayDemo } from "./PayDemo";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { designV3For } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("pay.demo.meta"), robots: { index: false, follow: false } };
}

// /checkout/<token>/pay?order=<id> — S1а (флаг payments_v2, PAY_DEMO_FLOW=redirect): «страница оплаты провайдера» демо.
// Так выглядит редирект к настоящему эквайеру: данные карты вводятся у него, к нам приходит только уведомление.
// Здесь карты нет вовсе: «Оплатить (демо)» → подписанное уведомление тем же путём, что вебхук → возврат на сайт.
export default async function DemoPayPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ order?: string; from?: string }>;
}) {
  if (!paymentsV2()) notFound();
  const { token } = await params;
  await toFamilyRegion(token, `/checkout/${token}/pay`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const { order: orderId, from } = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const p = serverPayments();
  const order = orderId && /^[0-9a-f-]{36}$/.test(orderId) ? await p.getStatus(orderId) : null;
  if (!order || order.family_id !== view.family.id) notFound();
  const enc = encodeURIComponent(token);
  const done = from === "record" ? `/checkout/${enc}?from=record` : `/extras/${enc}?paid=1`;
  const { t, locale } = await getT();
  // П2 (#1762, флаг price_recheck): заказ оформили раньше — сверяем цену; другая — строки и итог по-новому и согласие на кнопке
  const recheck = priceRecheckOn();
  const open = OPEN_STATUSES.includes(order.status);
  const change = recheck && open ? await recheckOrder(p, order).catch(() => null) : null; // отказ объяснит ответ на «Оплатить»
  const plan = recheck ? planOfOrderRow(order) : undefined;
  const shown = change ? { lines: change.quote.lines, kzt: change.nowKzt } : { lines: order.items, kzt: order.amount_kzt };

  // Д3c (флаг design_v3): тот же экран «провайдера» в виде v3
  const v3 = await designV3For(view.family);
  const body = (
    <>
      <section className={v3 ? SHOP_V3.card : cardCls("paper", "md", "flex flex-col gap-2")}>
        {shown.lines.map((l) => (
          <p key={l.sku} className="flex items-baseline justify-between gap-3">
            <span>{lineTitle(l, locale)}</span>
            <span className="whitespace-nowrap">{formatKzt(l.totalKzt)}</span>
          </p>
        ))}
        <p className="flex items-baseline justify-between gap-3 border-t border-line pt-2 font-semibold">
          <span>{t("pay.total")}</span>
          <span className={v3 ? `text-4xl ${SHOP_V3.price}` : "font-serif text-2xl"}>{formatKzt(shown.kzt)}</span>
        </p>
      </section>
      <p role="note" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink-soft", "border-gold/50")}>
        <strong className={v3 ? "text-walnut" : "text-ink"}>{t("pay.demo.note.strong")}</strong> {t("pay.demo.note.text")}
      </p>
      <PayDemo v3={v3} token={token} orderId={order.id} status={order.status} doneHref={done} failHref={`/checkout/${enc}${plan ? `?plan=${plan}` : ""}`} {...(recheck ? { expectKzt: order.amount_kzt, change: change && { wasKzt: change.wasKzt, nowKzt: change.nowKzt, why: change.why } } : {})} />
    </>
  );

  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} eyebrow={t("pay.demo.eyebrow")} title={t("pay.demo.title", { number: order.number })}>
        {body}
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">{t("pay.demo.eyebrow")}</p>
      <h1 className="font-serif text-3xl leading-tight">{t("pay.demo.title", { number: order.number })}</h1>
      {body}
    </main>
  );
}
