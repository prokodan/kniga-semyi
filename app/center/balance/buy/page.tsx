// Ц7 (флаг centers_v1, docs/v3/CENTERS.md §8.3): «Купить книги» → «Получить счёт». Одно действие на экране; сумма видна до нажатия.
import type { Metadata } from "next";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { BuyForm } from "@/components/center/money/BuyForm";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { centerPage } from "@/lib/centers/gate";
import { centerPrices } from "@/lib/centers/invoices";
import { MAX_QTY } from "@/lib/centers/prices";
import { getT } from "@/lib/i18n/server";
import { invoiceAction } from "../actions";
import { BalanceNoteLine } from "../Note";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("cm.buy.title"), robots: { index: false, follow: false } };
}

export default async function BuyPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { org } = await centerPage("org_money");
  if (org.billing === "free") redirect("/center/balance");
  const [{ r }, { t }, items] = await Promise.all([searchParams, getT(), centerPrices(org.id)]);
  return (
    <CenterShell title={t("cm.buy.title")} tab="balance" demoToggle={false}>
      <Link href="/center/balance" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
        {t("cm.buy.back")}
      </Link>
      <p className="text-lg text-ink-soft">{t("cm.buy.lead")}</p>
      <BalanceNoteLine r={r} t={t} />
      {items ? (
        <BuyForm items={items} formKey={randomUUID()} action={invoiceAction} />
      ) : (
        <p role="alert" className={CV3.error} data-testid="buy-no-prices">
          {t("cm.buy.noPrices")}
        </p>
      )}
      <p className="text-body-v3 text-ink-soft">
        {items && `${t("cm.buy.big", { n: MAX_QTY })} `}
        <Link href="/center/help" className="inline-flex min-h-12 items-center underline underline-offset-4">
          {t("cm.buy.write")}
        </Link>
      </p>
    </CenterShell>
  );
}
