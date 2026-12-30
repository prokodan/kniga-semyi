// П0 (docs/v3/PRINT.md §5, флаг print_partners_v1): режим цены, тарифы, прибыль, предпросмотр. Экран делает П3; менять — requirePrintStaff("print_prices").
import type { Metadata } from "next";
import { Section } from "@/components/admin/ui";
import { printStaffPage } from "@/lib/print/gate";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Цены печати · админка · Книга семьи", robots: { index: false, follow: false } };

export default async function AdminPrintPricesPage({ searchParams }: { searchParams: Search }) {
  await printStaffPage("print_money");
  const sp = await searchParams;
  return (
    <SuperShell title="Цены печати" ok={one(sp.ok)} err={one(sp.err)}>
      <Section title="Раздел готовится">
        <p className="text-ink-soft">Действуют стартовые цены: «Стандарт» — 33 900 ₸, «Полная» — 42 900 ₸.</p>
      </Section>
    </SuperShell>
  );
}
