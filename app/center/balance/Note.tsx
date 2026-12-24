// Ц7: одна строка «что получилось» — на «Балансе» и на «Купить книги».
import { CV3 } from "@/components/center/v3";
import { MAX_QTY } from "@/lib/centers/prices";
import type { T } from "@/lib/i18n/translate";
import { isBalanceNote, isGood } from "./notes";

export function BalanceNoteLine({ r, t }: { r: unknown; t: T }) {
  if (!isBalanceNote(r)) return null;
  const good = isGood(r);
  return (
    <p role={good ? "status" : "alert"} className={good ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error} data-testid="balance-note" data-note={r}>
      {t(`cm.b.r.${r}`, { max: MAX_QTY })}
    </p>
  );
}
