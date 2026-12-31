import "server-only";
// Ц6 (docs/v3/CENTERS.md §7): письма центра на почту аккаунта и руководителям. Адрес лежит шифртекстом и расшифровывается только здесь,
// перед отправкой: ни в журнал, ни в ответ страницы он не попадает. Сбой письма действие не отменяет — ответ false.
import { authEnv } from "@/lib/auth/config";
import { decryptField, emailAad } from "@/lib/auth/crypto";
import { authStore } from "@/lib/db/auth";
import { requireDeskStore } from "@/lib/db/centers/desk";
import type { CenterMailParams } from "@/lib/mail/centers";
import { sendCenterMail } from "@/lib/mail/centers/send";
import type { OrgRow } from "@/lib/types";
import { openContact } from "./apply";
import { centerMayMail } from "./shown";

export type Mail = typeof sendCenterMail;

/** П6: та же отправка, но помнит, что письмо не ушло из-за сбоя: заданию печати есть что повторить. Кому можно писать, решает mailTo. */
export function watchedMail(mail: Mail = sendCenterMail): { send: Mail; failed(): boolean } {
  let failed = false;
  const send: Mail = async (...a) => {
    try {
      return await mail(...a);
    } catch (e) {
      failed = true;
      throw e;
    }
  };
  return { send, failed: () => failed };
}

/** Ф3 (§20): письмо от центра уходит, только если центр работает, а адресат его видит. */
export async function mailTo(orgId: string, accountId: string, p: CenterMailParams, lang: string | null, mail: Mail = sendCenterMail): Promise<boolean> {
  try {
    if (!(await centerMayMail(orgId, accountId))) return false;
    const e = authEnv();
    const a = e.ok ? await authStore()?.accountById(accountId) : null;
    const to = e.ok && a ? decryptField(e.keys.key, a.email_enc, emailAad(a.email_hmac)) : null;
    if (!to) return false;
    await mail(to, p, lang);
    return true;
  } catch (e) {
    console.error(`[centers] письмо ${p.kind}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return false;
  }
}

/** Всем руководителям центра — на языке заявки. Ответ — скольким ушло. */
export async function mailManagers(org: Pick<OrgRow, "id" | "contact_enc">, p: CenterMailParams, mail?: Mail): Promise<number> {
  const managers = (await requireDeskStore().members(org.id)).filter((m) => m.role === "manager" && !m.removed_at);
  const lang = openContact(org)?.lang ?? "ru";
  return (await Promise.all(managers.map((m) => mailTo(org.id, m.account_id, p, lang, mail)))).filter(Boolean).length;
}
