import "server-only";
// А1е: приватность админки на сервере — какие семьи раскрыты сейчас (cookie ks_reveal, подпись ADMIN_PIN), обезличенный
// id входа оператора для access_log и соль псевдонимов. Страницы /admin зовут adminPrivacy() и показывают имя, ссылки и
// тексты только демо и раскрытым семьям (lib/privacy/label.ts).
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { revealedSet, REVEAL_COOKIE } from "@/lib/privacy/reveal";
import { ADMIN_COOKIE } from "../ai/_lib/pin";

export type AdminPrivacy = { revealed: ReadonlySet<string>; salt: string | undefined };

export async function adminPrivacy(now: Date = new Date()): Promise<AdminPrivacy> {
  const jar = await cookies();
  return { revealed: revealedSet(env.adminPin(), jar.get(REVEAL_COOKIE)?.value, now), salt: pseudoSalt() };
}

/** «admin:<12 hex>» — хэш cookie сессии: разные входы различимы в журнале, саму cookie не восстановить. */
export async function adminActorId(): Promise<string> {
  const jar = await cookies();
  const session = jar.get(ADMIN_COOKIE)?.value ?? "";
  return `admin:${createHash("sha256").update(`actor|${session}`).digest("hex").slice(0, 12)}`;
}

/** Хэш IP для журнала (как в pin_attempts — с ADMIN_PIN в соли). */
export function ipHash(ip: string): string {
  return createHash("sha256").update(`access:${env.adminPin() ?? ""}:${ip}`).digest("hex").slice(0, 32);
}
