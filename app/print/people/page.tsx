// П0 (docs/v3/PRINT.md §5): Сотрудники типографии и приглашения. Экран делает П2; действия — только со свежим кодом (entry.fresh).
import { PrintEmpty, PrintShell } from "@/components/print-partner/Shell";
import { partnerPage } from "@/lib/print/gate";

export const dynamic = "force-dynamic";

export default async function PrintPeoplePage() {
  const entry = await partnerPage("print_people");
  return (
    <PrintShell entry={entry} section="people">
      <PrintEmpty />
    </PrintShell>
  );
}
