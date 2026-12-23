// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §5.7): журнал центра — кто и что делал в кабинете, действия команды memoroots в том числе.
// Имён и рассказов в журнале нет: только вид действия, кто (роль) и когда.
import type { Metadata } from "next";
import Link from "next/link";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { centerPage } from "@/lib/centers/gate";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { getT } from "@/lib/i18n/server";
import { isLogAction, WHO } from "./words";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ce.set.log"), robots: { index: false, follow: false } };
}

const PAGE = 50;

export default async function LogPage({ searchParams }: { searchParams: Promise<{ before?: string }> }) {
  const { org } = await centerPage("org_people");
  const { t, locale } = await getT();
  const raw = Number((await searchParams).before);
  const before = Number.isSafeInteger(raw) && raw > 0 ? raw : null;
  const rows = await requireDeskStore().events(org.id, { limit: PAGE + 1, before });
  const list = rows.slice(0, PAGE);
  const when = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: org.tz });
  return (
    <CenterShell title={t("ce.set.log")} tab="settings" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("ce.log.lead")}</p>
      {list.length === 0 ? (
        <p className={CV3.empty}>{t("ce.log.empty")}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-card-v3 border border-line bg-paper" data-testid="center-log">
          {list.map((e) => (
            <li key={e.id} className="flex flex-col gap-1 px-4 py-3" data-action={e.action} data-who={e.actorKind}>
              <p className="text-lg text-walnut">{t(isLogAction(e.action) ? `ce.log.a.${e.action}` : "ce.log.a.other")}</p>
              <p className="text-body-v3 text-ink-soft">
                {t(WHO[e.actorKind])} · <time dateTime={e.at}>{when.format(new Date(e.at))}</time>
              </p>
            </li>
          ))}
        </ul>
      )}
      {rows.length > PAGE && (
        <Link href={`/center/settings/log?before=${list.at(-1)!.id}`} className={`${CV3.ghost} self-start`}>
          {t("ce.log.more")}
        </Link>
      )}
    </CenterShell>
  );
}
