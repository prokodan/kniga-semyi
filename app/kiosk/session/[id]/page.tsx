import { headers } from "next/headers";
import Link from "next/link";
import { KioskSession } from "@/components/kiosk/KioskSession";
import { kGhost } from "@/components/kiosk/ui";
import { currentVolunteerId, requireKiosk } from "@/app/api/kiosk/_lib/session";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { blockProgress } from "@/lib/db/access";
import { qrSvg } from "@/lib/book/qr";
import { env } from "@/lib/env";
import { recordingAllowed } from "@/lib/consent";
import { KV3 } from "@/components/kiosk/v3";
import { designV3 } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";

async function origin(): Promise<string> {
  const prod = env.prodUrl();
  if (prod) return prod.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// /kiosk/session/<familyId> — согласие + запись по вопросам крупно. Только книги этого центра и только по PIN.
export default async function KioskSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const orgId = await requireKiosk();
  const { id } = await params;
  const store = getKioskStore();
  const view = await store.getElder(orgId, id);
  if (!view || !view.storyteller) {
    if (await designV3()) {
      return (
        <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-6 px-8 text-center">
          <p className={KV3.h1Sm}>Карточка не найдена</p>
          <Link href="/kiosk/queue" className={KV3.secondary}>
            В очередь дня
          </Link>
        </main>
      );
    }
    return (
      <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-6 px-8 text-center">
        <p className="font-serif text-4xl">Карточка не найдена</p>
        <Link href="/kiosk/queue" className={kGhost}>
          В очередь дня
        </Link>
      </main>
    );
  }
  const st = view.storyteller;
  const volunteerId = await currentVolunteerId();
  const volunteer = volunteerId ? await store.getVolunteer(orgId, volunteerId) : null;
  const mine = view.stories.filter((s) => s.storyteller_id === st.id && !s.parent_story_id);
  const familyUrl = `${await origin()}/f/${view.family.access_token}`;
  const svg = (await qrSvg(familyUrl)).replace(/aria-label="[^"]*"/, 'aria-label="QR-код: книга семьи"');
  // чат 2C-5: v2+ — единственная версия киоска: согласие галочкой (любого вида — галочка или голосовое — считается)
  const consented = await recordingAllowed(view, st);

  return (
    <KioskSession
      token={view.family.access_token}
      familyId={view.family.id}
      storyteller={{ id: st.id, name: st.name, consented, gender: st.gender ?? null }}
      archive={view.family.archive_consent}
      volunteerId={volunteer?.id ?? null}
      initialCovered={blockProgress(view.stories, st.id).covered}
      answeredQuestionIds={[...new Set(mine.map((s) => s.question_id).filter((q): q is string => Boolean(q)))]}
      familyUrl={familyUrl}
      familyQrSvg={svg}
      v3={await designV3()}
    />
  );
}
