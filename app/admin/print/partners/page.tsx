// П0 (docs/v3/PRINT.md §5, флаг print_partners_v1): партнёры, страны, приоритет, пауза, приглашения. Экран делает П3.
import type { Metadata } from "next";
import { Section } from "@/components/admin/ui";
import { printStaffPage } from "@/lib/print/gate";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Партнёры · админка · Книга семьи", robots: { index: false, follow: false } };

export default async function AdminPrintPartnersPage({ searchParams }: { searchParams: Search }) {
  await printStaffPage("print_partners");
  const sp = await searchParams;
  return (
    <SuperShell title="Партнёры" ok={one(sp.ok)} err={one(sp.err)}>
      <Section title="Раздел готовится">
        <p className="text-ink-soft">Партнёров пока нет.</p>
      </Section>
    </SuperShell>
  );
}
