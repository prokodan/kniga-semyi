// Ц3 (docs/v3/CENTERS.md §12.5): «Дальше» в разделе, куда привёл мастер (?setup=1). Без параметра ничего не рисует, поэтому раздел ставит
// его последней строкой: <SetupNext on={sp.setup} t={t} />. Что шаг сделан, мастер видит по данным, а не по этой кнопке.
import Link from "next/link";
import { CV3 } from "@/components/center/v3";
import type { T } from "@/lib/i18n/translate";

export function SetupNext({ on, t }: { on: string | string[] | undefined; t: T }) {
  if (on !== "1") return null;
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-4" data-testid="setup-next">
      <Link href="/center/setup" className={`${CV3.ghost} self-start`}>
        {t("cs.setup.next")}
      </Link>
      <p className="text-body-v3 text-ink-soft">{t("cs.setup.next.hint")}</p>
    </div>
  );
}
