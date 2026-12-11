// S1в: сборка Actor из того, что принёс запрос (cookie по PIN, грант break-glass) — чистые функции без next/*, под тесты.
// Серверная часть (cookies(), окружение, ссылка семьи, аккаунт) — server.ts.
//
// Сегодня входы сотрудников — PIN из окружения (как было):
//   ADMIN_PIN  → cookie ks_admin  → superadmin (через PIN входит только Данил; гранты — cookie ks_reveal, подпись ADMIN_PIN);
//   CENTER_PIN → cookie ks_center → центр, администратор организации АКНЦ;
//   KIOSK_PIN  → cookie ks_kiosk  → центр, волонтёр (текущий волонтёр — cookie ks_kiosk_vol, без прав сверх роли).
// Путь к учётным записям сотрудников (staff + код + TOTP, А5) — docs/AUTHZ.md §5: меняется только этот файл и server.ts.
import { createHash } from "node:crypto";
import { verifySessionToken } from "@/app/admin/ai/_lib/pin";
import { verifyCenterToken } from "@/app/api/center/_lib/pin";
import { verifyKioskToken } from "@/app/api/kiosk/_lib/pin";
import { revealedSet } from "@/lib/privacy/reveal";
import { CENTER_ORG, type Actor } from "./types";

/** «admin:<12 hex>» — как adminActorId() в журнале доступа: разные входы различимы, cookie не восстановить. */
export function pinStaffId(sessionCookie: string): string {
  return `admin:${createHash("sha256").update(`actor|${sessionCookie}`).digest("hex").slice(0, 12)}`;
}

export function staffActorFrom(i: { adminPin: string | undefined; session: string | undefined; reveal: string | undefined; now?: Date }): Actor | null {
  const now = i.now ?? new Date();
  if (!verifySessionToken(i.adminPin, i.session, now)) return null;
  return { kind: "superadmin", staffId: pinStaffId(i.session!), via: "pin", grants: [...revealedSet(i.adminPin, i.reveal, now)] };
}

/** А5-1 (staff_v1): суперадмин по запасному PIN — без раскрытий ks_reveal (содержимое семьи — только break-glass сотрудника). */
export function pinActorUnderStaff(a: Actor | null): Actor | null {
  return a && a.kind === "superadmin" ? { ...a, grants: [] } : a;
}

export function centerActorFrom(i: { centerPin: string | undefined; session: string | undefined; now?: Date }): Actor | null {
  if (!verifyCenterToken(i.centerPin, i.session, i.now ?? new Date())) return null;
  return { kind: "center", orgId: CENTER_ORG, role: "org_admin", via: "pin" };
}

export function kioskActorFrom(i: { kioskPin: string | undefined; session: string | undefined; volunteerId?: string | null; now?: Date }): Actor | null {
  if (!verifyKioskToken(i.kioskPin, i.session, i.now ?? new Date())) return null;
  return { kind: "center", orgId: CENTER_ORG, role: "volunteer", via: "pin", volunteerId: i.volunteerId ?? null };
}

/** Организация семьи: до А5 (families.org_id) — по источнику: записанные в центре (киоск) — АКНЦ, остальные — ничьи. */
export function orgOfSource(source: unknown): string | null {
  return source === "kiosk" || source === "center" ? CENTER_ORG : null;
}
