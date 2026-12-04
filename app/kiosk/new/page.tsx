import Link from "next/link";
import { ElderForm } from "@/components/kiosk/ElderForm";
import { kGhost } from "@/components/kiosk/ui";
import { currentVolunteerId, requireKiosk } from "@/app/api/kiosk/_lib/session";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { kioskNewFamilyFlag, kioskV2State } from "@/lib/flags/kiosk-switch";

export const dynamic = "force-dynamic";

// /kiosk/new — карточка старейшины: имя, годы, фото с камеры планшета, волонтёр из kiosk_volunteers.
export default async function KioskNewPage() {
  await requireKiosk();
  const [volunteers, current, v2] = await Promise.all([getKioskStore().listVolunteers(), currentVolunteerId(), kioskV2State()]);
  // #728: поле «Пол рассказчика» — только если у новой семьи будет флаг storyteller_gender (иначе карточка как раньше)
  const genderOn = kioskNewFamilyFlag("storyteller_gender", v2);
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8">
      <header className="flex min-h-18 flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <h1 className="font-serif text-4xl">Новый старейшина</h1>
        <Link href="/kiosk/queue" className={`${kGhost} w-full sm:w-auto`}>
          ← Очередь дня
        </Link>
      </header>
      <ElderForm volunteers={volunteers.map((v) => ({ id: v.id, name: v.name }))} currentVolunteerId={current} {...(genderOn ? { genderOn } : {})} />
    </main>
  );
}
