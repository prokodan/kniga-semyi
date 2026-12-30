import { headers } from "next/headers";
import Link from "next/link";
import { KioskSession } from "@/components/kiosk/KioskSession";
import { kGhost } from "@/components/kiosk/ui";
import { currentVolunteerId, requireKiosk } from "@/app/api/kiosk/_lib/session";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { blockProgress } from "@/lib/db/access";
import { qrSvg } from "@/lib/book/qr";
import { env } from "@/lib/env";
import { crossBorderAsk, crossBorderBlocks, recordingAllowed } from "@/lib/consent";
import { CROSS_BORDER_VERSION, isDraftVersion } from "@/lib/consent/cross-border";
import { CROSS_BORDER_TEXT } from "@/lib/consent/cross-border-text";
import { KV3 } from "@/components/kiosk/v3";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { flagFor } from "@/lib/source-flag";
import { BookGate } from "@/components/kiosk/center/BookGate";
import { tabletAsk } from "@/lib/centers/kiosk/ask";
import { tabletPass } from "@/lib/centers/kiosk/pass";
import { dayStart } from "@/lib/centers/kiosk/day";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { centerStore } from "@/lib/db/centers";

export const dynamic = "force-dynamic";

async function origin(): Promise<string> {
  const prod = env.prodUrl();
  if (prod) return prod.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// /kiosk/session/<familyId> — согласие + запись по вопросам крупно. Только книги этого центра: по PIN или с планшета, где открыт день.
// Ц4 (флаг centers_v1): планшету центра ссылка семьи не уходит ни в каком виде — только id книги (§5.6 CENTERS.md).
export default async function KioskSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orgId = await requireKiosk("kiosk", id);
  const store = getKioskStore();
  const view = await store.getElder(orgId, id);
  if ((!view || !view.storyteller) && (await kioskNow()).kind === "tablet") {
    // #1941: книгу забрала семья — она цела, просто пишет её теперь семья. Имени и рассказов на экране нет, чужому центру — «не найдена»
    const away = (await centerStore()?.book(orgId, id))?.custody === "family";
    const { t } = await getT();
    return (
      <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-6 px-8 text-center" data-testid={away ? "kiosk-book-away" : "kiosk-book-none"}>
        <p className={KV3.h1Sm}>{t(away ? "ki.book.away" : "ki.book.none")}</p>
        <Link href="/kiosk/queue" className={KV3.secondary}>
          {t("ki.book.queue")}
        </Link>
      </main>
    );
  }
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
  // чат 2C-5: v2+ — единственная версия киоска: согласие галочкой (любого вида — галочка или голосовое — считается)
  const consented = await recordingAllowed(view, st);
  // #1715 (флаг consent_v3): только книга, которая хранится в Казахстане: без второго согласия её рассказ не расшифровать. Остальных
  // планшет не спрашивает — киоск прежний, просьба ждёт семью на её экране согласия
  const abroad = crossBorderBlocks(await crossBorderAsk(view.family)) ? { ...CROSS_BORDER_TEXT, isDraft: isDraftVersion(CROSS_BORDER_VERSION) } : null;
  const shared = {
    abroad,
    familyId: view.family.id,
    storyteller: { id: st.id, name: st.name, consented, gender: st.gender ?? null },
    archive: view.family.archive_consent,
    volunteerId: volunteer?.id ?? null,
    initialCovered: blockProgress(view.stories, st.id).covered,
    answeredQuestionIds: [...new Set(mine.map((s) => s.question_id).filter((q): q is string => Boolean(q)))],
  };

  if ((await kioskNow()).kind === "tablet") {
    const plan = (await centerStore()?.book(orgId, view.family.id))?.plan ?? "center";
    // #1937: после перезагрузки счётчик продолжается, а не начинается с нуля; сутки — по часам центра
    const today = dayStart(new Date(), (await centerStore()?.org(orgId))?.tz ?? "UTC").toISOString();
    const savedToday = mine.filter((s) => new Date(s.created_at).toISOString() >= today).length;
    return (
      <BookGate familyId={view.family.id}>
        <KioskSession {...shared} savedToday={savedToday} token={tabletPass(view.family.id)} familyUrl="" familyQrSvg="" v3 center={{ orgId, plan, ask: await tabletAsk(view.family, st.spoken_langs) }} autoSend={flagFor("send_on_done", { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source })} />
      </BookGate>
    );
  }

  const familyUrl = `${await origin()}/f/${view.family.access_token}`;
  const svg = (await qrSvg(familyUrl)).replace(/aria-label="[^"]*"/, 'aria-label="QR-код: книга семьи"');

  return <KioskSession {...shared} token={view.family.access_token} familyUrl={familyUrl} familyQrSvg={svg} v3={await designV3()} />;
}
