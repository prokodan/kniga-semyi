// /centers — страница для центров и организаций. Своя группа маршрутов (не (site)): общий layout (site) оборачивает всё в узкую
// старую шапку, а Д2c (флаг design_v3) рисует страницу во всю ширину со своей шапкой. Без design_v3 — ровно то же, что было:
// SiteShell (как в (site)/layout) и прежнее содержимое CentersClassic. Без landing_v3 — 404, как раньше.
import type { Metadata } from "next";
import { CentersClassic } from "@/components/site/centers/CentersClassic";
import { CentersV3 } from "@/components/site/centers/CentersV3";
import { loginOn, requireSite } from "@/components/site/gate";
import { pageMeta } from "@/components/site/seo";
import { SiteShell } from "@/components/site/SiteShell";
import { orgDiscountPct } from "@/lib/community/server";
import { flag } from "@/lib/flags";
import { paymentsV2 } from "@/lib/payments/server";
import { designV3 } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "Центрам и организациям",
  description: "«Книга семьи» для культурных центров, общин и музеев: киоск на планшете, кабинет и архив историй.",
  path: "/centers",
});

export default async function CentersPage() {
  requireSite();
  if (!(await designV3())) {
    return (
      <SiteShell showLogin={loginOn()}>
        <CentersClassic />
      </SiteShell>
    );
  }
  return (
    <CentersV3
      showLogin={loginOn()}
      facts={{
        // ссылка центра работает только с accounts_v1; код общины принимает только оплата payments_v2
        invite: flag("accounts_v1"),
        discountPct: paymentsV2() ? orgDiscountPct("akcc") : null,
        shelf: flag("kiosk_archive_v2"),
      }}
    />
  );
}
