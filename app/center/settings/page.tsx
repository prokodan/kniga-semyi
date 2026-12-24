// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §12.2): настройки центра — список страниц и что на каждой. Страницу показывает роль.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { centerPage } from "@/lib/centers/gate";
import { settingsNav } from "@/lib/centers/nav";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ce.nav.settings"), robots: { index: false, follow: false } };
}

export default async function SettingsPage() {
  const { actor, org } = await centerPage("org_view");
  const items = settingsNav(actor, org);
  if (!items.length) notFound();
  const { t } = await getT();
  return (
    <CenterShell title={t("ce.nav.settings")} tab="settings" demoToggle={false}>
      <ul className="flex flex-col gap-3" data-testid="center-settings">
        {items.map((i) => (
          <li key={i.key} className={CV3.card} data-locked={i.access === "open" ? undefined : i.access}>
            {i.access === "open" ? (
              <Link href={i.href} className="flex min-h-12 items-center justify-between gap-3 font-display text-2xl font-bold text-walnut">
                {t(i.label)}
                <span aria-hidden>→</span>
              </Link>
            ) : (
              <p className="font-display text-2xl font-bold text-ink-soft">{t(i.label)}</p>
            )}
            <p className="text-body-v3 text-ink-soft">{t(i.access === "open" ? i.text : i.access === "shut" ? "ce.nav.shut" : "ce.nav.locked")}</p>
          </li>
        ))}
      </ul>
    </CenterShell>
  );
}
