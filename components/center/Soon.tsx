// Ц2 (docs/v3/CENTERS.md §14.1): заготовка раздела кабинета — «Раздел скоро откроется». Право раздела проверяется уже сейчас:
// кому раздел не положен, тому 404. Чат раздела (§14.3) заменяет свою страницу целиком, а этот файл не трогает.
import Link from "next/link";
import type { ReactNode } from "react";
import type { OrgAction } from "@/lib/authz/types";
import { centerPage } from "@/lib/centers/gate";
import type { CenterSection } from "@/lib/centers/nav";
import type { Key } from "@/lib/i18n/dict/ru";
import { getT } from "@/lib/i18n/server";
import { CenterShell } from "./Shell";
import { CV3 } from "./v3";

export async function SoonPage({ need, section, title, children }: { need: OrgAction; section: CenterSection; title: Key; children?: ReactNode }) {
  await centerPage(need);
  const { t } = await getT();
  return (
    <CenterShell title={t(title)} tab={section} demoToggle={false}>
      <section className={CV3.card} data-testid="center-soon">
        <h2 className={CV3.h2}>{t("ce.soon.title")}</h2>
        <p className="text-body-v3 text-walnut">{t("ce.soon.text")}</p>
        <div className="flex flex-wrap gap-3">
          {children}
          <Link href="/center" className={CV3.ghost}>
            {t("ce.soon.home")}
          </Link>
        </div>
      </section>
    </CenterShell>
  );
}
