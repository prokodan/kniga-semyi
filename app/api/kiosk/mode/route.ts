import { z } from "zod";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { requireTabletStore } from "@/lib/db/centers/kiosk";
import { startKioskShow } from "../_lib/session";
import { kioskError, KioskAuthError, ok, readJson, requireKioskApi } from "../_lib/http";

export const dynamic = "force-dynamic";

const Body = z.object({ mode: z.enum(["show", "read"]) });

// POST /api/kiosk/mode — { mode: "show" | "read" }: планшет переходит в «Показ» или «Чтение». Состояние держит сервер, поэтому кнопка
// «Назад» и прямой адрес очереди списков не откроют. Обратной дороги здесь нет: к записи — код волонтёра (/api/kiosk/day) или PIN.
export async function POST(req: Request) {
  try {
    const orgId = await requireKioskApi("kiosk_show");
    const { mode } = Body.parse((await readJson(req)) ?? {});
    const k = await kioskNow();
    if (k.kind === "tablet") {
      if (!(await requireTabletStore().setMode(orgId, k.tabletId, mode))) throw new KioskAuthError("Планшет отключён от центра");
    } else if (k.kind === "pin") await startKioskShow();
    return ok({ ok: true });
  } catch (e) {
    return kioskError(e);
  }
}
