// Заготовка Ц2 (флаг centers_v1). Страницу ведёт Ц8 — docs/v3/CENTERS.md §14.3.
import type { Metadata } from "next";
import { centersPage } from "../_lib/gate";
import { CentersShell, SoonAdmin } from "../_ui/CentersShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Обращения центров · центры · Книга семьи", robots: { index: false, follow: false } };

export default async function Page() {
  await centersPage("orgs_help");
  return (
    <CentersShell title="Обращения центров" tab="help">
      <SoonAdmin text="Здесь будут вопросы центров и ответы команды." />
    </CentersShell>
  );
}
