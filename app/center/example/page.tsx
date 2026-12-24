// Ц3 (флаг centers_v1, docs/v3/CENTERS.md §12.5): пример кабинета с вымышленными книгами. Открыт и до подтверждения: так руководитель
// видит, что получит. Ничего не нажимается и не сохраняется — данные из lib/centers/demo.ts, а не из базы.
import type { Metadata } from "next";
import Link from "next/link";
import { CenterShell } from "@/components/center/Shell";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { can } from "@/lib/authz/can";
import { DEMO } from "@/lib/centers/demo";
import { centerPage } from "@/lib/centers/gate";
import { STATUS } from "@/lib/centers/status";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("cs.demo.title"), robots: { index: false, follow: false } };
}

const NUMBERS = ["recorded", "ready", "handed", "balance"] as const;

export default async function CenterExamplePage() {
  const { actor, org } = await centerPage("org_view");
  const { t } = await getT();
  const brand = can(actor, { action: "org_brand", org }) === "ok";
  return (
    <CenterShell title={t("cs.demo.title")} tab="home" demoToggle={false}>
      <p role="note" className="rounded-card-v3 border border-gold bg-linen px-4 py-3 text-lg text-walnut" data-testid="center-example-note">
        <strong>{t("cs.demo.badge")}.</strong> {t("cs.demo.text")}
      </p>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {NUMBERS.map((k) => (
          <div key={k} className={CV3.tile}>
            <dt className="text-sm text-muted">{t(`ce.home.n.${k}`)}</dt>
            <dd className="font-display text-4xl leading-none font-bold text-walnut">{DEMO.numbers[k]}</dd>
          </div>
        ))}
      </dl>
      <section className="flex flex-col gap-3" aria-labelledby="example-books">
        <h2 id="example-books" className={CV3.h2}>
          {t("ce.nav.books")}
        </h2>
        <ul className="flex flex-col gap-3" data-testid="center-example-books">
          {DEMO.books.map((b) => (
            <li key={b.no} className={CV3.card}>
              <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-lg font-semibold text-walnut">
                <span>
                  № {b.no} · {t(b.name)}
                </span>
                <span className="text-sm font-normal text-muted">{t("cs.demo.badge")}</span>
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <StatusChip status={STATUS.book[b.status]} t={t} />
                <StatusChip status={STATUS.show[b.show]} t={t} />
                <StatusChip status={STATUS.paid[b.paid]} t={t} />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3" aria-labelledby="example-elders">
        <h2 id="example-elders" className={CV3.h2}>
          {t("cs.demo.elders")}
        </h2>
        <ul className="flex flex-col gap-2">
          {DEMO.elders.map((e) => (
            <li key={e.time} className="flex min-h-14 flex-wrap items-center justify-between gap-3 rounded-card-v3 border border-line bg-paper px-4 py-2 text-lg text-walnut">
              <span>
                {e.time} · {t(e.name)}
              </span>
              <StatusChip status={STATUS.elder[e.status]} t={t} />
            </li>
          ))}
        </ul>
      </section>
      {org.status === "review" && <p className="text-lg text-ink-soft">{t("cs.demo.after")}</p>}
      {brand && (
        <Link href="/center/settings/brand" className={`${CV3.btn} self-start`}>
          {t("ce.set.brand")}
        </Link>
      )}
    </CenterShell>
  );
}
