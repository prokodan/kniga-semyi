// Заготовка Ц2 (флаг centers_v1). Страницу ведёт Ц3 — docs/v3/CENTERS.md §14.3.
import type { Metadata } from "next";
import { centersPage } from "../_lib/gate";
import { CentersShell, SoonAdmin } from "../_ui/CentersShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Заявки центров · центры · Книга семьи", robots: { index: false, follow: false } };

export default async function Page() {
  await centersPage("orgs_view");
  return (
    <CentersShell title="Заявки центров" tab="requests">
      <SoonAdmin text="Здесь будут заявки: кто просит открыть центр, «Подтвердить» и «Отклонить»." />
    </CentersShell>
  );
}
