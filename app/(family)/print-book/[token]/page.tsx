import type { Metadata } from "next";
import Link from "next/link";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { countryOptions } from "@/components/print-family/countries";
import { PrintBook } from "@/components/print-family/PrintBook";
import { PrintSteps } from "@/components/print-family/PrintSteps";
import { familyPrintOn, familyPrintOrder, paidDigital, printBookPorts, printBookView } from "@/components/print-family/view";
import { cardCls } from "@/components/ui/Card";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { payGate } from "@/lib/authz/server";
import { loadBookView } from "@/lib/book/view/load";
import { orgCodeForFamily } from "@/lib/community/server";
import { getFamilyByToken } from "@/lib/db/access";
import { designV3For } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { payFailed } from "@/lib/payments/paths";
import { promoFromCookie, promoFromInput, promoOn } from "@/lib/payments/promo/server";
import { HOME_COUNTRY, isPrintKind, kindOfEdition, MAIN_ZONE, PRINT_KINDS, type PrintKind } from "@/lib/print/types";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { OwnerPaysPage } from "../../_ui/OwnerPays";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("pf.title"), robots: { index: false, follow: false } };
}

// /print-book/<token> — «Печатная книга» (П4, флаг print_partners_v1): вид, страна и тираж → «примерно» → макет и подтверждение → точная
// цена и оплата; заказ уже есть — где он сейчас. Расчёта цены нет или флаг выключен — «сейчас не принимаем», без ошибки.
export default async function PrintBookPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<"kind" | "pay" | "promo", string | string[] | undefined>> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/print-book/${token}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const sp = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const gate = await payGate(token, view.family.id);
  if (!gate.ok) return <OwnerPaysPage token={token} name={view.family.name} masked={gate.masked} next={`/print-book/${token}`} />;

  const { t, locale } = await getT();
  const v3 = await designV3For(view.family);
  const body = await printBody();
  const back = { href: `/f/${token}`, label: t("nav.backToBook") };

  async function printBody() {
    const { family } = view!;
    if (!familyPrintOn()) {
      return (
        <p className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink")} data-testid="print-closed">
          {t("pf.closed")}
        </p>
      );
    }
    const ports = printBookPorts();
    const [edition, owned, book, order, org, cookie] = await Promise.all([
      ports.edition(family.id),
      ports.owned(family.id),
      loadBookView(family.id, { audience: "family", family: view!, locale }),
      familyPrintOrder(family.id),
      orgCodeForFamily(family.id),
      promoOn({ familyId: family.id, labs: family.labs }) ? promoFromCookie() : null,
    ]);
    // «Полная» печатается только «Полной»: в «Стандарт» её главы и фото не войдут
    const kinds: readonly PrintKind[] = edition === "full" ? ["full"] : PRINT_KINDS;
    const asked = typeof sp.kind === "string" && isPrintKind(sp.kind) && kinds.includes(sp.kind) ? sp.kind : null;
    const start = { country: HOME_COUNTRY, kind: asked ?? kindOfEdition(edition), copies: 1 };
    const initial = await printBookView(family.id, { ...start, zone: MAIN_ZONE }, ports);
    return (
      <>
        {payFailed(sp.pay) ? (
          <p role="alert" data-testid="pay-failed" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink", "border-gold/50")}>
            {t("pay.failed")}
          </p>
        ) : null}
        {order ? (
          <section className={v3 ? SHOP_V3.cardOwned : cardCls("paper", "md", "flex flex-col gap-3", "border-jade/40")} data-testid="print-ordered">
            <h2 className={v3 ? SHOP_V3.h3 : "font-serif text-xl"}>{t("pf.order")}</h2>
            <PrintSteps state={order.state} tracking={order.tracking} carrier={order.carrier} t={t} />
            <p className="text-ink-soft">{t("pf.order.more")}</p>
          </section>
        ) : null}
        <PrintBook
          token={token}
          v3={v3}
          kinds={kinds}
          countries={countryOptions(locale)}
          start={start}
          initial={initial}
          noChapters={!book?.progress.bookCount}
          partial={Boolean(book?.progress.bookCount && book.loop && !book.loop.complete)}
          credit={paidDigital(owned)}
          code={promoFromInput(sp.promo) ?? cookie ?? org?.code ?? null}
        />
      </>
    );
  }

  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} eyebrow={t("brand")} title={t("pf.title")} lead={t("pf.lead")} back={back} locale>
        {body}
      </FamilyScreen>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <nav className="flex min-h-12 items-center border-b border-line">
        <Link href={back.href} className="min-h-12 py-3 text-ink-soft">
          {back.label}
        </Link>
      </nav>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight">{t("pf.title")}</h1>
        <p className="text-ink-soft">{t("pf.lead")}</p>
      </div>
      {body}
    </main>
  );
}
