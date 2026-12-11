import "server-only";
// А1е: приватность админки на сервере — какие семьи раскрыты сейчас (cookie ks_reveal, подпись ADMIN_PIN), обезличенный
// id входа оператора для access_log и соль псевдонимов. Страницы /admin зовут adminPrivacy() и показывают имя, ссылки и
// тексты только демо и раскрытым семьям (lib/privacy/label.ts).
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { revealedSet, REVEAL_COOKIE } from "@/lib/privacy/reveal";
import { actorFor } from "@/lib/authz/server";
import { currentStaff, staffOn } from "@/lib/staff/server";
import { ADMIN_COOKIE } from "../ai/_lib/pin";

export type AdminPrivacy = { revealed: ReadonlySet<string>; salt: string | undefined };

export async function adminPrivacy(now: Date = new Date()): Promise<AdminPrivacy> {
  // А5-1 (staff_v1): раскрытые семьи = гранты суперадмина из lib/authz (break-glass сотрудника; запасной PIN — ks_reveal,
  // пока в staff нет суперадмина). Остальные роли — ничего.
  if (staffOn()) {
    const a = await actorFor("staff");
    return { revealed: new Set(a?.kind === "superadmin" ? a.grants.map((g) => g.toLowerCase()) : []), salt: pseudoSalt() };
  }
  const jar = await cookies();
  return { revealed: revealedSet(env.adminPin(), jar.get(REVEAL_COOKIE)?.value, now), salt: pseudoSalt() };
}

/** «admin:<12 hex>» — хэш cookie сессии: разные входы различимы в журнале, саму cookie не восстановить. */
export async function adminActorId(): Promise<string> {
  // А5-1 (staff_v1): сотрудник, вошедший кодом на почту, — id строки staff (не почта и не имя)
  const st = await currentStaff();
  if (st) return st.row.id;
  const jar = await cookies();
  const session = jar.get(ADMIN_COOKIE)?.value ?? "";
  return `admin:${createHash("sha256").update(`actor|${session}`).digest("hex").slice(0, 12)}`;
}

/** Хэш IP для журнала (как в pin_attempts — с ADMIN_PIN в соли). */
export function ipHash(ip: string): string {
  return createHash("sha256").update(`access:${env.adminPin() ?? ""}:${ip}`).digest("hex").slice(0, 32);
}
