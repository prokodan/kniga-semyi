// П0 (docs/v3/PRINT.md §5, флаг print_partners_v1): выручка, себестоимость, прибыль, долг партнёрам, доплаты. Экран делает П7.
import type { Metadata } from "next";
import { Section } from "@/components/admin/ui";
import { printStaffPage } from "@/lib/print/gate";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Деньги печати · админка · Книга семьи", robots: { index: false, follow: false } };

export default async function AdminPrintMoneyPage({ searchParams }: { searchParams: Search }) {
  await printStaffPage("print_money");
  const sp = await searchParams;
  return (
    <SuperShell title="Деньги печати" ok={one(sp.ok)} err={one(sp.err)}>
      <Section title="Раздел готовится">
        <p className="text-ink-soft">Данных пока нет.</p>
      </Section>
    </SuperShell>
  );
}
