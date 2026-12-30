// S1в: сборка Actor из того, что принёс запрос (cookie по PIN, грант break-glass) — чистые функции без next/*, под тесты.
// Серверная часть (cookies(), окружение, ссылка семьи, аккаунт) — server.ts.
//
// Сегодня входы сотрудников — PIN из окружения (как было):
//   ADMIN_PIN  → cookie ks_admin  → superadmin (через PIN входит только Данил; гранты — cookie ks_reveal, подпись ADMIN_PIN);
//   CENTER_PIN → cookie ks_center → центр, администратор организации АКНЦ;
//   KIOSK_PIN  → cookie ks_kiosk  → центр, волонтёр (текущий волонтёр — cookie ks_kiosk_vol, без прав сверх роли).
// С флагом centers_v1 (Ц2) центр берётся из базы: аккаунт сотрудника, планшет, админский режим — ниже и в center-actor.ts.
// Путь к учётным записям сотрудников (staff + код + TOTP, А5) — docs/AUTHZ.md §5: меняется только этот файл и server.ts.
import { createHash } from "node:crypto";
import { verifySessionToken } from "@/app/admin/ai/_lib/pin";
import { verifyCenterToken } from "@/app/api/center/_lib/pin";
import { verifyKioskToken } from "@/app/api/kiosk/_lib/pin";
import { dayOpen } from "@/lib/centers/kiosk/day";
import type { SupportPass } from "@/lib/centers/support-token";
import type { MemberCenter, TabletSession } from "@/lib/db/centers/desk/types";
import type { PartnerSeat } from "@/lib/print/partners";
import type { PrintViewPass } from "@/lib/print/view-pass";
import { revealedSet } from "@/lib/privacy/reveal";
import { can } from "./can";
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

// ── Ц2 (centers_v1): роли центра из строк базы ──

/** Сотрудник центра: аккаунт + действующая строка org_members (снятые сюда не попадают — их не отдаёт хранилище). */
export function memberCenterActor(m: MemberCenter, s: { accountId: string; fresh: boolean }): Actor {
  return { kind: "center", orgId: m.org.id, role: m.role === "manager" ? "org_manager" : "org_staff", via: "account", accountId: s.accountId, fresh: s.fresh };
}

/**
 * Планшет: отключён или центр не работает — никто. Открыт день (lib/centers/kiosk/day.ts) — волонтёр со своей книгой на экране, иначе —
 * сам планшет, которому можно только «Показ» и «Чтение».
 */
export function tabletActor(s: TabletSession, now: Date = new Date()): Actor | null {
  const { tablet, org, day } = s;
  if (tablet.revoked_at || tablet.org_id !== org.id || (org.status !== "active" && org.status !== "leaving")) return null;
  if (!dayOpen(s, now)) return { kind: "center", orgId: org.id, role: "org_tablet", via: "tablet", tabletId: tablet.id };
  return { kind: "center", orgId: org.id, role: "volunteer", via: "tablet", tabletId: tablet.id, volunteerId: day!.volunteerId, bookId: tablet.family_id };
}

/** П0: человек типографии — руководитель или сотрудник своего партнёра. */
export function partnerActor(seat: PartnerSeat, s: { accountId: string; fresh: boolean }): Actor {
  return { kind: "partner", partnerId: seat.partner.id, role: seat.role === "manager" ? "print_manager" : "print_staff", accountId: s.accountId, fresh: s.fresh };
}

/** П0: «Открыть кабинет партнёра» — cookie выдана этому же сотруднику и право print_partners у него есть сейчас. Только просмотр. */
export function printViewActor(pass: PrintViewPass | null, staff: Actor | null): Actor | null {
  if (!pass || !staff || !("staffId" in staff) || staff.staffId !== pass.staffId || can(staff, { action: "print_partners" }) !== "ok") return null;
  return { kind: "partner", partnerId: pass.partnerId, role: "print_view", viewerId: staff.staffId };
}

/** Админский режим: cookie выдана этому же сотруднику и право orgs_manage у него есть сейчас. */
export function supportActor(pass: SupportPass | null, staff: Actor | null): Actor | null {
  if (!pass || !staff || !("staffId" in staff) || staff.staffId !== pass.staffId || can(staff, { action: "orgs_manage" }) !== "ok") return null;
  const actor = { kind: "center", orgId: pass.orgId, role: "org_support", via: "support", supportId: staff.staffId } as const;
  return staff.kind === "superadmin" && staff.via === "staff" ? { ...actor, superadmin: true, fresh: staff.fresh === true } : actor;
}
