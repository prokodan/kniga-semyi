import "server-only";
// S2d: кому слать письмо о книге — владельцу (family_members.role = owner). Почта хранится шифртекстом (accounts.email_enc,
// AES-256-GCM, ключ ACCOUNT_KEY): расшифровка — только здесь, перед send(); в журналы и в ответы ручек адрес не попадает.
// Нет владельца, ключей или базы — null (письмо не отправляется, в лог — причина без адреса).
import { authEnv } from "@/lib/auth/config";
import { decryptField, emailAad } from "@/lib/auth/crypto";
import { cabinetStore } from "@/lib/db/cabinet";
import { siteUrl } from "@/lib/hosting";
import { getMailer, type MailParams, type MailTemplate } from "./index";
import { familyMailLang, withMailLang } from "./lang";

export async function ownerEmail(familyId: string): Promise<string | null> {
  const e = authEnv();
  const s = cabinetStore();
  if (!e.ok || !s) return null;
  const row = await s.ownerEmailEnc(familyId);
  return row ? decryptField(e.keys.key, row.email_enc, emailAad(row.email_hmac)) : null;
}

/** Ссылка письма: вход с возвратом в кабинет книги (сама книга без входа не откроется). */
export function cabinetLoginUrl(familyId: string, origin?: string | null): string {
  const base = (siteUrl() ?? origin ?? "").replace(/\/+$/, "");
  return `${base}/login?next=${encodeURIComponent(`/account/books/${familyId}`)}`;
}

/** Письмо владельцу книги. Ошибка или нет адресата — false, без исключения (письмо не должно ломать действие). */
export async function mailOwner<T extends MailTemplate>(familyId: string, template: T, params: MailParams[T]): Promise<boolean> {
  try {
    const to = await ownerEmail(familyId);
    if (!to) {
      console.info(`[mail] письмо ${template}: у книги ${familyId.slice(0, 8)} нет владельца с почтой — не отправлено`);
      return false;
    }
    // Ф2 (#1198): письмо о книге — на языке семьи (флаг i18n_v1), и из фоновых заданий
    await withMailLang(await familyMailLang(familyId), () => getMailer().send(template, to, params));
    return true;
  } catch (e) {
    console.error(`[mail] письмо ${template}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return false;
  }
}
