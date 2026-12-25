// Ц4 (флаг centers_v1, docs/v3/CENTERS.md §12.2): планшеты центра — подключить, посмотреть, отключить.
import type { Metadata } from "next";
import { headers } from "next/headers";
import { SetupNext } from "@/components/center/setup/SetupNext";
import { CenterShell } from "@/components/center/Shell";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { requestOrigin } from "@/lib/auth/server";
import { centerPage } from "@/lib/centers/gate";
import { CENTER } from "@/lib/centers/settings";
import { centersToAll } from "@/lib/centers/shown";
import { STATUS, tabletStatus } from "@/lib/centers/status";
import { inSupportMode, maskedVolunteer } from "@/lib/centers/support";
import { requireTabletStore } from "@/lib/db/centers/kiosk";
import { getT } from "@/lib/i18n/server";
import { revokeTabletAction } from "./actions";
import { AddTablet } from "./AddTablet";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ce.nav.tablets"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";

export default async function CenterTabletsPage({ searchParams }: { searchParams: Promise<{ r?: string; setup?: string }> }) {
  const { org } = await centerPage("org_tablets");
  const { r, setup } = await searchParams;
  const { t, locale } = await getT();
  const store = requireTabletStore();
  const [tablets, hidden] = await Promise.all([store.tablets(org.id), inSupportMode()]);
  const names = new Map(hidden ? (await store.volunteers(org.id)).map((v, i) => [v.id, maskedVolunteer(i + 1)] as const) : []);
  const now = new Date();
  const when = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: org.tz }).format(new Date(at));
  const host = (requestOrigin(await headers()) ?? "").replace(/^https?:\/\//, "");
  const on = tablets.filter((x) => !x.revokedAt);
  const off = tablets.filter((x) => x.revokedAt);

  return (
    <CenterShell title={t("ce.nav.tablets")} tab="tablets" demoToggle={false}>
      {org.status === "active" && <p className="text-lg text-ink-soft">{t("ki.tab.lead")}</p>}
      {r === "err" && (
        <p role="alert" className={CV3.error}>
          {t("ki.err")}
        </p>
      )}
      {org.status === "active" && <AddTablet address={`${host || "memoroots"}/kiosk`} direct={!(await centersToAll())} />}
      {on.length === 0 ? (
        <p className={CV3.empty}>{t("ki.tab.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="tablet-list">
          {on.map((x) => (
            <li key={x.id} className={CV3.card} data-tablet={x.id}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p className="font-display text-2xl font-bold break-words text-walnut">{x.name}</p>
                <StatusChip t={t} status={STATUS.tablet[tabletStatus({ revoked_at: x.revokedAt, day_id: x.day?.id ?? null, last_seen_at: x.lastSeenAt }, now, CENTER.tabletSilentMs)]} />
              </div>
              <p className={SMALL}>
                {t("ki.tab.seen", { when: when(x.lastSeenAt ?? x.pairedAt) })}
                {x.day?.volunteerName && ` · ${t("ki.home.volunteer", { name: hidden ? (names.get(x.day.volunteerId ?? "") ?? maskedVolunteer(1)) : x.day.volunteerName })}`}
              </p>
              {x.pausedUntil && new Date(x.pausedUntil) > now && <p className={SMALL}>{t("ki.tab.paused", { when: when(x.pausedUntil) })}</p>}
              <details>
                <summary className="flex min-h-12 w-fit cursor-pointer items-center px-2 text-danger underline underline-offset-4">{t("ki.tab.off")}</summary>
                <ActionForm action={revokeTabletAction} className="flex max-w-md flex-col gap-3 pt-2">
                  <input type="hidden" name="id" value={x.id} />
                  <p className="text-walnut">{t("ki.tab.off.text")}</p>
                  <SubmitButton busy="wait" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
                    {t("ki.tab.off.yes")}
                  </SubmitButton>
                </ActionForm>
              </details>
            </li>
          ))}
        </ul>
      )}
      {off.length > 0 && (
        <details>
          <summary className="flex min-h-12 w-fit cursor-pointer items-center text-ink-soft underline underline-offset-4">{t("ki.tab.old", { n: off.length })}</summary>
          <ul className="flex flex-col gap-2 pt-2">
            {off.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-x-4 rounded-card-v3 border border-line bg-paper px-4 py-3">
                <span className="font-semibold break-words text-walnut">{x.name}</span>
                <StatusChip t={t} status={STATUS.tablet.revoked} />
                <span className={SMALL}>{when(x.revokedAt!)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      <SetupNext on={setup} t={t} />
    </CenterShell>
  );
}
