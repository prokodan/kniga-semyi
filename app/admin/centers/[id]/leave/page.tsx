// Заготовка Ц2 (флаг centers_v1). Страницу ведёт Ц6 — docs/v3/CENTERS.md §14.3: последствия закрытия и «Начать закрытие».
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isOrgId } from "@/lib/centers/ids";
import { requireCenterStore } from "@/lib/db/centers";
import { centersPage } from "../../_lib/gate";
import { CentersShell, SoonAdmin } from "../../_ui/CentersShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Закрытие центра · Книга семьи", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await centersPage("orgs_manage");
  const { id } = await params;
  const org = isOrgId(id) ? await requireCenterStore().org(id) : null;
  if (!org) notFound();
  return (
    <CentersShell title={`Закрытие: ${org.name}`} tab="list">
      <SoonAdmin text="Здесь будет, что произойдёт с книгами и людьми центра, и кнопка «Начать закрытие»." />
    </CentersShell>
  );
}
