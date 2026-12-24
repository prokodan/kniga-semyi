import { hideTabletCode } from "@/lib/centers/handover"; // Ц6: код для семьи гаснет вместе с экраном «Готово»
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { requireTabletStore } from "@/lib/db/centers/kiosk";
import { kioskError, KioskAuthError, ok, readJson, requireKioskApi } from "../_lib/http";
import { kioskEntry } from "../_lib/session";
import { getKioskStore } from "../_lib/store";

export const dynamic = "force-dynamic";

// GET /api/kiosk/tablet — «планшет на связи» (раз в минуту, components/kiosk/KioskPulse.tsx). 401 — планшет отключён: экран уходит на
// вход. Ответ: { day } — открыт ли день. После 03:00 отметку не пишем: забытый на ночь экран не должен держать день открытым.
export async function GET() {
  try {
    const orgId = await requireKioskApi("kiosk_show");
    const k = await kioskNow();
    if (k.kind !== "tablet") throw new KioskAuthError("Планшет отключён от центра");
    if (!k.overdue) await requireTabletStore().touch(orgId, k.tabletId, new Date());
    return ok({ day: k.day !== null });
  } catch (e) {
    return kioskError(e);
  }
}

// POST /api/kiosk/tablet { book } — «записываем эту книгу» (components/kiosk/center/BookGate.tsx). Сервер запоминает её у планшета
// (org_tablets.family_id), и запросы записи проходят только к ней. Книга чужого центра — «не найдена», день закрыт — 401. После 03:00 можно
// вернуться только к книге, которую уже записывали.
export async function POST(req: Request) {
  try {
    const book = String((await readJson(req))?.book ?? "");
    const r = await kioskEntry("kiosk", book);
    if (!("orgId" in r)) throw new KioskAuthError("Нужен код волонтёра");
    const k = await kioskNow();
    if (k.kind !== "tablet") throw new KioskAuthError("Планшет отключён от центра");
    if (!(await getKioskStore().getElder(r.orgId, book))) return ok({ error: "not_found", message: "Книга не найдена" }, 404);
    if (!(await requireTabletStore().setBook(r.orgId, k.tabletId, book))) throw new KioskAuthError("Нужен код волонтёра");
    return ok({ ok: true });
  } catch (e) {
    return kioskError(e);
  }
}

// DELETE /api/kiosk/tablet — запись закончена: планшет больше не держит книгу, запросы к ней не проходят.
export async function DELETE() {
  try {
    const orgId = await requireKioskApi("kiosk_show");
    const k = await kioskNow();
    if (k.kind !== "tablet") throw new KioskAuthError("Планшет отключён от центра");
    await requireTabletStore().setBook(orgId, k.tabletId, null);
    if (k.bookId) await hideTabletCode(orgId, k.bookId, { kind: "tablet", ref: k.tabletId }).catch((e: unknown) => console.error("[kiosk] код семье:", e instanceof Error ? e.message.slice(0, 120) : "ошибка"));
    return ok({ ok: true });
  } catch (e) {
    return kioskError(e);
  }
}
