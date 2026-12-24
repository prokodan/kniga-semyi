// Заготовка Ц2 (флаг centers_v1). Страницу ведёт Ц7 — docs/v3/CENTERS.md §14.3.
import type { Metadata } from "next";
import { centersPage } from "../_lib/gate";
import { CentersShell, SoonAdmin } from "../_ui/CentersShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Счета центров · центры · Книга семьи", robots: { index: false, follow: false } };

export default async function Page() {
  await centersPage("orgs_view");
  return (
    <CentersShell title="Счета центров" tab="invoices">
      <SoonAdmin text="Здесь будут счета за книги и «Оплачено»." />
    </CentersShell>
  );
}
