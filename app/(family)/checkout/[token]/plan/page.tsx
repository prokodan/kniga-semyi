import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { payGate } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { TALE2_EXTRA_KZT } from "@/lib/payments";
import { addLangOffers, langsLocked } from "@/lib/payments/langs";
import { formatKzt } from "@/lib/payments/plans";
import { langPriceKzt, loadPriceBook, ownedBooks, paidBooksCount, paymentsV2, plansFrom, serverPayments } from "@/lib/payments/server";
import { digitalRows, hasBook, langRows, printRows, taleRow, type ShopRow } from "@/lib/payments/shop";
import { effectiveBookLangs, LANG_UI } from "@/lib/pipeline/langs";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { flagFor } from "@/lib/source-flag";
import { getTaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { OwnerPaysPage } from "../../../_ui/OwnerPays";
import { TaleBuy } from "../../../extras/[token]/TaleBuy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Тариф и покупки · Книга семьи", robots: { index: false, follow: false } };

// Ф2 (флаг payments_v2): «Тариф и покупки» — один экран с книги: тариф и повышение тарифа, печать (с зачётом уплаченного
// за цифру), языки книги, «Сказка» (закрыта — «откроется после N историй, осталось K»). Цены — из каталога (prices) тем же
// quote(), что считает сервер (lib/payments/shop.ts); оплата — прежние экраны /checkout (тариф выбран заранее), /checkout/lang
// и демо-покупка сказки. Купленное и открытое — «Дополнения» (/extras). Без флага — прежний экран оплаты.
export default async function PlanPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/checkout/${token}/plan`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  if (!paymentsV2()) redirect(`/checkout/${token}`);
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family } = view;
  // Т10 (#1098): «Тариф и покупки» — только владельцу; рассказчику, читателю и соавтору вместо кнопок тёплый текст
  const gate = await payGate(token, family.id);
  if (!gate.ok) return <OwnerPaysPage token={token} name={family.name} masked={gate.masked} next={`/checkout/${token}/plan`} />;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  const langChange = flagFor("lang_kk", ctx) && flagFor("lang_change", ctx);
  const tale2 = flagFor("tales_v2", ctx);

  const p = serverPayments();
  const [book, owned, paidBooks, langPrice, tale] = await Promise.all([
    loadPriceBook(p.store),
    ownedBooks(family.id),
    paidBooksCount(family.id),
    langChange ? langPriceKzt() : Promise.resolve(0),
    tale2 ? getTaleView(family.id, "tale2").catch((e: unknown) => (console.warn(`[plan] сказка: ${e instanceof Error ? e.message : e}`), null)) : Promise.resolve(null),
  ]);
  const tariff = { token, plans: plansFrom(book), book, owned, paidBooks };
  const digital = digitalRows(tariff);
  const print = printRows(tariff);
  const langs = effectiveBookLangs(family, true);
  const langNames = langs.map((l) => (l === "ru" ? "русский" : LANG_UI[l].name));
  const langList = langChange ? langRows({ token, current: langNames, locked: langsLocked(view.stories), offers: addLangOffers(langs, langPrice) }) : [];
  const taleItem = tale2
    ? taleRow({ token, priceKzt: tale?.access?.priceKzt ?? book.amounts["extra.tale2"] ?? TALE2_EXTRA_KZT, open: Boolean(tale?.access?.open), threshold: tale?.threshold ?? null })
    : null;

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <nav className="flex min-h-12 items-center border-b border-line">
        <Link href={`/f/${token}`} className="min-h-12 py-3 text-ink-soft">
          ← К книге
        </Link>
      </nav>
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight">Тариф и покупки</h1>
        <p className="text-ink-soft">{hasBook(owned) ? "Всё, что уже есть у вашей книги, и что можно добавить." : "Выберите, какой будет ваша книга, — остальное можно добавить потом."}</p>
      </header>
      <p role="note" className={cardCls("deep", "md", "text-sm text-ink-soft", "border-gold/50")}>
        Это демонстрация оплаты: деньги не списываются, данные карты не нужны.
      </p>

      <ShopSection id="tariff" title="Цифровая книга" rows={digital} />
      <ShopSection id="print" title="Печатная книга" rows={print} />
      {langList.length ? <ShopSection id="langs" title="Языки книги" rows={langList} /> : null}
      {taleItem ? (
        <ShopSection id="tale" title="Сказка для внуков" rows={[taleItem]}>
          {taleItem.state === "buy" ? <TaleBuy token={token} price={taleItem.priceKzt ?? 0} doneHref={`/extras/${token}?tale=ok`} label={taleItem.cta ?? undefined} /> : null}
        </ShopSection>
      ) : null}

      <Link href={`/extras/${token}`} data-testid="shop-extras" className={buttonCls("secondary", "md", "w-full")}>
        Ваши дополнения →
      </Link>
    </main>
  );
}

function ShopSection({ id, title, rows, children }: { id: string; title: string; rows: readonly ShopRow[]; children?: ReactNode }) {
  if (!rows.length) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} data-testid={`shop-${id}`} className="flex scroll-mt-4 flex-col gap-3">
      <h2 id={`${id}-title`} className="font-serif text-2xl">
        {title}
      </h2>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li
            key={r.id}
            data-testid="shop-row"
            data-row={r.id}
            data-state={r.state}
            className={cardCls(r.state === "owned" ? "paper" : "deep", "md", "flex flex-col gap-3", r.state === "owned" ? "border-jade/40" : "border-line")}
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">{r.title}</p>
              {r.state === "owned" ? (
                <span className="whitespace-nowrap text-sm text-jade">есть ✓</span>
              ) : r.state === "closed" && r.priceKzt ? (
                <span className="whitespace-nowrap text-sm text-muted">{formatKzt(r.priceKzt)}</span>
              ) : null}
            </div>
            {r.note ? <p className={`text-sm ${r.state === "closed" ? "text-ink" : "text-ink-soft"}`}>{r.note}</p> : null}
            {r.href && r.cta ? (
              <Link href={r.href} data-testid="shop-cta" className={buttonCls("secondary", "md", "w-full", r.state === "owned" ? "border-line" : "border-ink")}>
                {r.cta}
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
