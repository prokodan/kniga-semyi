import { notFound } from "next/navigation";
import { ShowV2 } from "@/components/kiosk/show2/ShowV2";
import { loadShow2 } from "@/app/api/kiosk/_lib/show2";
import { requireKiosk, tabletTo } from "@/app/api/kiosk/_lib/session";
import { flag } from "@/lib/flags";
import { designV3 } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";

// /kiosk/archive/show2 — «Показ 2.0» (К1, флаг kiosk_show_v2, #1145): полка с обложками → зум к книге → разворот RU | KR
// (RU | KZ) → листание → назад к полке. Вход — тот же PIN киоска. Флаг выключен — страницы нет (404), прежний «▶ Показ» как был.
// ?tempo=0.1 — быстрее (проверка, e2e), ?book=<id> — начать с этой книги (только из отобранных сторожем).
export default async function KioskShowV2Page({ searchParams }: { searchParams: Promise<{ tempo?: string; book?: string }> }) {
  if (!flag("kiosk_show_v2")) notFound();
  await tabletTo("/kiosk/show");
  const orgId = await requireKiosk("org_archive");
  const { tempo, book } = await searchParams;
  const t = Number(tempo);
  const books = await loadShow2(orgId);
  // ?book= — только из отобранных сторожем; чужой id в страницу не попадает даже эхом
  const first = book && books.some((b) => b.id === book) ? book : null;
  return <ShowV2 books={books} tempo={Number.isFinite(t) && t > 0 ? Math.min(1, Math.max(0.02, t)) : 1} first={first} exitHref="/kiosk/archive" v3={await designV3()} />;
}
