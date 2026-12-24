// /center/volunteers — волонтёры киоска (kiosk_volunteers): список, добавление, отключение.
// Ц4 (флаг centers_v1, docs/v3/CENTERS.md §12.2): вошли по почте или командой — волонтёры с личными кодами. Общий PIN АКНЦ и выключенный
// флаг — прежний список: пока действует общий PIN, волонтёр выбирает себя на планшете без кода.
import { Notice } from "@/components/admin/ui";
import { CenterShell } from "@/components/center/Shell";
import { VolunteersPanel } from "@/components/center/VolunteersPanel";
import { loadCenter, requireCenter, type CenterData } from "@/app/api/center/_lib/http";
import { cabinetEntry, centerPage } from "@/lib/centers/gate";
import { cabinetV3 } from "@/lib/centers/look";
import { maskedVolunteer, namesHidden } from "@/lib/centers/support";
import { centerMeta } from "@/lib/centers/title";
import { tabletStore } from "@/lib/db/centers/kiosk";
import { getT } from "@/lib/i18n/server";
import { CodesPanel } from "./CodesPanel";

export const dynamic = "force-dynamic";
export const generateMetadata = centerMeta("center", (c) => `Волонтёры · кабинет ${c.of}`);

type Search = Promise<Record<string, string | string[] | undefined>>;

async function WithCodes() {
  const { org } = await centerPage("org_manage");
  const { t, locale } = await getT();
  const [list, hidden] = await Promise.all([tabletStore()!.volunteers(org.id), namesHidden(org.id)]);
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: org.tz }).format(new Date(at));
  return (
    <CenterShell title={t("ce.nav.volunteers")} tab="volunteers" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("ki.vol.lead")}</p>
      <CodesPanel
        volunteers={list.map((v, i) => ({ id: v.id, name: hidden ? maskedVolunteer(i + 1) : v.name, active: v.active, codeSet: v.codeSetAt && day(v.codeSetAt) }))}
      />
    </CenterShell>
  );
}

export default async function CenterVolunteersPage({ searchParams }: { searchParams: Search }) {
  const entry = await cabinetEntry();
  if (entry && entry.actor.role !== "org_admin" && tabletStore()) return <WithCodes />;
  const orgId = await requireCenter();
  const hideDemo = (await searchParams).demo === "hide";
  let data: CenterData | null = null;
  try {
    data = await loadCenter(orgId, { hideDemo });
  } catch (e) {
    console.error("[center]", e instanceof Error ? e.message : e);
  }
  return (
    <CenterShell title="Волонтёры киоска" tab="volunteers" hideDemo={hideDemo} demoToggle={false}>
      <p className="text-sm text-ink-soft">Отключённый волонтёр пропадает из выбора на планшете, его записи остаются.</p>
      {data ? <VolunteersPanel volunteers={data.volunteers} v3={await cabinetV3()} /> : <Notice tone="err">Не удалось прочитать данные.</Notice>}
    </CenterShell>
  );
}
