// П0 (docs/v3/PRINT.md §5, флаг print_partners_v1): очередь печати у всех партнёров. Экран делает П3; очередь семей и центров сюда переносит П6.
import type { Metadata } from "next";
import { Section } from "@/components/admin/ui";
import { printStaffPage } from "@/lib/print/gate";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Заказы партнёрам · админка · Книга семьи", robots: { index: false, follow: false } };

export default async function AdminPrintPage({ searchParams }: { searchParams: Search }) {
  await printStaffPage("print_orders");
  const sp = await searchParams;
  return (
    <SuperShell title="Заказы партнёрам" ok={one(sp.ok)} err={one(sp.err)}>
      <Section title="Раздел готовится">
        <p className="text-ink-soft">Заказов у партнёров пока нет. Очередь семей и центров — в пункте «Печать».</p>
      </Section>
    </SuperShell>
  );
}
