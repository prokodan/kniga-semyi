import Link from "next/link";
import { ElderForm } from "@/components/kiosk/ElderForm";
import { kGhost } from "@/components/kiosk/ui";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { KV3 } from "@/components/kiosk/v3";
import { currentVolunteerId, requireKiosk } from "@/app/api/kiosk/_lib/session";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { designV3 } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";

// /kiosk/new — карточка старейшины: имя, годы, фото с камеры планшета, волонтёр из kiosk_volunteers.
export default async function KioskNewPage() {
  await requireKiosk();
  const [volunteers, current] = await Promise.all([getKioskStore().listVolunteers(), currentVolunteerId()]);
  // Д4a (флаг design_v3): тёмный экран v3 — та же форма и порядок полей, «← Очередь дня» на месте
  if (await designV3()) {
    return (
      <main className={KV3.main}>
        <KioskBrandV3 sub="Книга семьи · АКНЦ" />
        <header className={KV3.header}>
          <h1 className={`${KV3.h1Sm} min-w-0 flex-1`}>Новый старейшина</h1>
          <Link href="/kiosk/queue" className={`${KV3.secondary} w-full sm:w-auto`}>
            ← Очередь дня
          </Link>
        </header>
        <ElderForm volunteers={volunteers.map((v) => ({ id: v.id, name: v.name }))} currentVolunteerId={current} v3 />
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
      <ElderForm volunteers={volunteers.map((v) => ({ id: v.id, name: v.name }))} currentVolunteerId={current} />
    </main>
  );
}
