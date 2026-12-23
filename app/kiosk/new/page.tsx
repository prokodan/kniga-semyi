import Link from "next/link";
import { ElderCountryClosed, ElderCountryLine, ElderCountryStep } from "@/components/kiosk/ElderCountry";
import { ElderForm } from "@/components/kiosk/ElderForm";
import { kGhost } from "@/components/kiosk/ui";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { KV3 } from "@/components/kiosk/v3";
import { currentVolunteerId, requireKiosk } from "@/app/api/kiosk/_lib/session";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { designV3 } from "@/lib/flags/preview";
import { COUNTRY_PARAMS, countryStep } from "@/lib/regions/country-gate";
import { countClosedCountry, countryGateOn } from "@/lib/regions/country-gate-server";
import { orgTitle } from "@/lib/centers/title";

export const dynamic = "force-dynamic";

// /kiosk/new — карточка старейшины: имя, годы, фото с камеры планшета, волонтёр из kiosk_volunteers.
// С1 (флаг country_gate_v1): сначала «Где живёт рассказчик?», потом карточка; страна закрыта — экран без полей.
export default async function KioskNewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const orgId = await requireKiosk();
  const org = await orgTitle(orgId);
  const [volunteers, current] = await Promise.all([getKioskStore().listVolunteers(orgId), currentVolunteerId()]);
  const v3 = await designV3();
  let body = <ElderForm volunteers={volunteers.map((v) => ({ id: v.id, name: v.name }))} currentVolunteerId={current} v3={v3} />;
  if (countryGateOn()) {
    const q = await searchParams;
    const keep = Object.entries(q).flatMap(([k, v]) =>
      COUNTRY_PARAMS.includes(k) ? [] : [v].flat().filter((x): x is string => typeof x === "string").map((x) => [k, x] as [string, string]),
    );
    const step = countryStep({ answer: [q.country].flat()[0], sure: true, near: null });
    if (step.kind === "closed") {
      await countClosedCountry(step.country);
      body = <ElderCountryClosed keep={keep} v3={v3} />;
    } else if (step.kind === "form") {
      body = (
        <>
          <ElderCountryLine country={step.country} keep={keep} v3={v3} />
          <ElderForm volunteers={volunteers.map((v) => ({ id: v.id, name: v.name }))} currentVolunteerId={current} v3={v3} region={step.country} />
        </>
      );
    } else {
      body = <ElderCountryStep keep={keep} v3={v3} />;
    }
  }
  // Д4a (флаг design_v3): тёмный экран v3 — та же форма и порядок полей, «← Очередь дня» на месте
  if (v3) {
    return (
      <main className={KV3.main}>
        <KioskBrandV3 sub={`Книга семьи · ${org.name}`} />
        <header className={KV3.header}>
          <h1 className={`${KV3.h1Sm} min-w-0 flex-1`}>Новый старейшина</h1>
          <Link href="/kiosk/queue" className={`${KV3.secondary} w-full sm:w-auto`}>
            ← Очередь дня
          </Link>
        </header>
        {body}
      </main>
    );
  }
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8">
      <header className="flex min-h-18 flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <h1 className="font-serif text-4xl">Новый старейшина</h1>
        <Link href="/kiosk/queue" className={`${kGhost} w-full sm:w-auto`}>
          ← Очередь дня
        </Link>
      </header>
      {body}
    </main>
  );
}
