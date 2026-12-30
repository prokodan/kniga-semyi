// П0 (docs/v3/PRINT.md §5): Взаиморасчёты за месяц. Экран делает П7.
import { PrintEmpty, PrintShell } from "@/components/print-partner/Shell";
import { partnerPage } from "@/lib/print/gate";

export const dynamic = "force-dynamic";

export default async function PrintMoneyPage() {
  const entry = await partnerPage("print_settle");
  return (
    <PrintShell entry={entry} section="money">
      <PrintEmpty />
    </PrintShell>
  );
}
