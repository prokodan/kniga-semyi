// П0 (docs/v3/PRINT.md §5): Тариф: действующий, предложение, история, калькулятор. Экран делает П2.
import { PrintEmpty, PrintShell } from "@/components/print-partner/Shell";
import { partnerPage } from "@/lib/print/gate";

export const dynamic = "force-dynamic";

export default async function PrintTariffPage() {
  const entry = await partnerPage("print_tariff");
  return (
    <PrintShell entry={entry} section="tariff">
      <PrintEmpty />
    </PrintShell>
  );
}
