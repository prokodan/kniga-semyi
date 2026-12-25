// А2 (docs/v3/CENTERS.md §6, решение Данила 24.12.2026): вход АКНЦ по общему коду — отдельный адрес. На /center про него больше не говорим:
// чужим центрам эта строка ни к чему. Адрес даёт АКНЦ команда. Флаг centers_v1 выключен — ведём на /center, там прежняя форма кода,
// поэтому адрес можно раздать заранее. Код не задан, выключен командой или человек уже вошёл — тоже /center.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isCenterConfigured } from "@/app/api/center/_lib/session";
import { PinForm } from "@/components/center/PinForm";
import { CenterShell } from "@/components/center/Shell";
import { pinLoginOpen } from "@/lib/authz/center-actor";
import { cabinetEntry } from "@/lib/centers/gate";
import { AKNC } from "@/lib/centers/ids";
import { cabinetShown } from "@/lib/centers/look";
import { orgTitle } from "@/lib/centers/title";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("ce.login.title"), robots: { index: false, follow: false } };
}

export default async function AkncLoginPage() {
  if (!(await cabinetShown()) || (await cabinetEntry()) || !isCenterConfigured() || !(await pinLoginOpen())) redirect("/center");
  const { t } = await getT();
  return (
    <CenterShell title={t("ce.login.title")} signedIn={false}>
      <p className="text-lg text-ink-soft" data-testid="center-pin-login">
        {t("ce.login.pin", { center: (await orgTitle(AKNC)).name })}
      </p>
      <PinForm v3 />
      <Link href="/center" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
        {t("ce.login.byMail")}
      </Link>
    </CenterShell>
  );
}
