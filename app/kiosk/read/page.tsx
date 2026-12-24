import { notFound } from "next/navigation";
import { loadShow2 } from "@/app/api/kiosk/_lib/show2";
import { requireKiosk } from "@/app/api/kiosk/_lib/session";
import { CenterRead } from "@/components/kiosk/center/CenterRead";
import { ModeGate } from "@/components/kiosk/center/ModeGate";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { readIdle } from "@/lib/centers/kiosk/read";
import { centersOn } from "@/lib/centers/on";

export const dynamic = "force-dynamic";

// /kiosk/read — «Чтение» (docs/v3/CENTERS.md §12.3): те же книги, что в «Показе», на полке; любую листают сколько угодно. 15 минут без касаний —
// назад к полке. Обратно к записи и спискам — только по коду волонтёра. ?tempo=, ?rest=<секунды> — короче для проверки (e2e).
export default async function KioskReadPage({ searchParams }: { searchParams: Promise<{ tempo?: string; rest?: string }> }) {
  if (!centersOn()) notFound();
  const orgId = await requireKiosk("kiosk_show");
  const [books, k, { tempo, rest }] = await Promise.all([loadShow2(orgId), kioskNow(), searchParams]);
  const n = Number(tempo);
  return (
    <ModeGate mode="read" ready={k.kind === "tablet" && k.mode === "read"}>
      <CenterRead books={books} tempo={Number.isFinite(n) && n > 0 ? Math.min(1, Math.max(0.02, n)) : 1} idleMs={readIdle(rest)} />
    </ModeGate>
  );
}
