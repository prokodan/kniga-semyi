import "server-only";
// А5-1 (флаг staff_v1): сотрудник на сервере — кто вошёл в админку кодом на почту, break-glass с журналом и тревогой.
// Вход сотрудника — тот же механизм, что у семей (lib/auth: код на почту, сессия ks_session, нужен accounts_v1); админка
// узнаёт сотрудника по HMAC почты аккаунта в таблице staff. PIN админки — запасной вход (ADMIN_PIN_FALLBACK=off снимает).
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { appendAccessLog } from "@/lib/db/access-log";
import { staffStore } from "@/lib/db/staff";
import { flag } from "@/lib/flags";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { envLabel, familyForReveal, sendAccessAlert } from "@/lib/privacy/server";
import { createBreakGlass, type BreakGlass } from "./breakglass";
import type { StaffRow, StaffStore } from "./types";

/** Флаг staff_v1 (решается окружением). Выключен — админка по PIN, как было. */
export function staffOn(): boolean {
  return flag("staff_v1");
}

/** PIN админки как запасной вход: без staff_v1 — всегда; с ним — пока не задано ADMIN_PIN_FALLBACK=off. */
export function pinFallbackOn(): boolean {
  if (!staffOn()) return true;
  return process.env.ADMIN_PIN_FALLBACK?.trim().toLowerCase() !== "off";
}

/** Можно ли войти в админку кодом на почту: staff_v1 + accounts_v1 + вход настроен + хранилище staff есть. */
export function staffLoginOn(): boolean {
  return staffOn() && accountsOn() && authService().ok && staffStore() !== null;
}

export interface CurrentStaff {
  row: StaffRow;
  /** Код не старше 10 минут — можно break-glass и правку сотрудников. */
  fresh: boolean;
  accountId: string;
}

/** Сотрудник, вошедший кодом на почту (активная строка staff), или null. Сбой базы — null (закрыто по умолчанию). */
export async function currentStaff(): Promise<CurrentStaff | null> {
  if (!staffOn()) return null;
  const store = staffStore();
  if (!store) return null;
  const s = await currentAccount();
  if (!s) return null;
  try {
    const eh = await s.service.emailHmacOf(s.accountId);
    const row = eh ? await store.staffByHmac(eh) : null;
    return row && row.active ? { row, fresh: s.fresh, accountId: s.accountId } : null;
  } catch (e) {
    console.error("[staff] кто вошёл:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return null;
  }
}

/** Вошёл аккаунт, но его почты нет среди сотрудников (для подсказки на /admin). */
export async function accountWithoutStaff(): Promise<boolean> {
  if (!staffLoginOn()) return false;
  return (await currentAccount()) !== null && (await currentStaff()) === null;
}

/**
 * Есть ли активный суперадмин в staff. Да — запасной PIN больше не раскрывает семьи (только break-glass). Нет хранилища — нет
 * (PIN как раньше: суперадминку ещё не завести); сбой базы — да (закрыто по умолчанию).
 */
export async function staffHasSuperadmin(): Promise<boolean> {
  const store = staffStore();
  if (!store) return false;
  try {
    return (await store.activeSuperadmins()) > 0;
  } catch {
    return true;
  }
}

/** Break-glass на настоящих зависимостях: access_log, тревога в бот, псевдоним семьи. null — хранилища нет. */
export function breakGlass(store: StaffStore | null = staffStore()): BreakGlass | null {
  if (!store) return null;
  return createBreakGlass({
    store,
    family: familyForReveal,
    log: (e) => appendAccessLog(e),
    alert: sendAccessAlert,
    salt: pseudoSalt(),
    envLabel: envLabel(),
  });
}

/** Семьи, открытые сотруднику по break-glass сейчас (superadmin.grants). Сбой — пусто. */
export async function staffGrants(staffId: string): Promise<string[]> {
  try {
    return (await breakGlass()?.grantsFor(staffId)) ?? [];
  } catch {
    return [];
  }
}

/** Подписи сотрудников для экранов: маска почты и роль (почту открытым текстом не показываем). */
export async function staffLabels(rows: readonly StaffRow[]): Promise<Map<string, string>> {
  const a = authService();
  const out = new Map<string, string>();
  for (const r of rows) {
    const masked = a.ok ? a.service.maskStaffEmail(r.email_hmac, r.email_enc) : null;
    out.set(r.id, masked ?? `сотрудник ${r.id.slice(0, 8)}`);
  }
  return out;
}
