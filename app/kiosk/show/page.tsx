import { notFound } from "next/navigation";
import { loadShow2 } from "@/app/api/kiosk/_lib/show2";
import { requireKiosk } from "@/app/api/kiosk/_lib/session";
import { CenterShow } from "@/components/kiosk/center/CenterShow";
import { ModeGate } from "@/components/kiosk/center/ModeGate";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { centersOn } from "@/lib/centers/on";

export const dynamic = "force-dynamic";

// /kiosk/show — «Показ» (docs/v3/CENTERS.md §12.3): случайные книги центра, согласные на общий экран (отбор — сторож show2Kind). Дня и кода не
// нужно: экран можно включить утром и оставить. Обратно к записи и спискам — только по коду волонтёра, режим помнит сервер.
// ?tempo=0.1 — быстрее (проверка, e2e).
export default async function KioskShowPage({ searchParams }: { searchParams: Promise<{ tempo?: string }> }) {
  if (!centersOn()) notFound();
  const orgId = await requireKiosk("kiosk_show");
  const [books, k, { tempo }] = await Promise.all([loadShow2(orgId), kioskNow(), searchParams]);
  const n = Number(tempo);
  return (
    <ModeGate mode="show" ready={k.kind === "tablet" && k.mode === "show"}>
      <CenterShow books={books} tempo={Number.isFinite(n) && n > 0 ? Math.min(1, Math.max(0.02, n)) : 1} />
    </ModeGate>
  );
}
