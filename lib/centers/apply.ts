import "server-only";
// Ц3 (флаг centers_v1, docs/v3/CENTERS.md §4.1, §12.1, §12.5): заявка центра и решение команды.
//   Подать может любой вошедший: центр появляется «на проверке», человек — его руководитель. Пока команда не подтвердила, права держит
//   lib/authz (ORG_STATUS_ALLOWS): профиль, оформление и пример — да; книги, планшеты и сотрудники — нет.
//   Россия закрыта дважды: здесь и в самом хранилище — и при заявке, и при подтверждении.
//   Имя и телефон контактного лица — только шифртекстом (orgs.contact_enc); почта — у аккаунта. В журналы и логи не попадает ничего.
import { authEnv } from "@/lib/auth/config";
import { decryptField, emailAad, encryptField } from "@/lib/auth/crypto";
import { authStore } from "@/lib/db/auth";
import { centerApplyAlert } from "@/lib/bot/centers";
import { applyStore, type ApplyStore, type DecideResult } from "@/lib/db/centers/apply";
import type { CenterActor } from "@/lib/db/centers";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { parseRegion } from "@/lib/family-region";
import { isLocale } from "@/lib/i18n/locales";
import { centerMailUrl, sendCenterMail } from "@/lib/mail/centers/send";
import type { CenterMailParams } from "@/lib/mail/centers";
import { countryRefusal } from "@/lib/regions/country-gate";
import { ORG_KINDS, type OrgKind, type OrgRow } from "@/lib/types";
import { CITY_MAX, NAME_MAX, plainText } from "./brand-write";
import { newOrgId } from "./ids";
import { centerMayMail, centersShownTo } from "./shown";

export interface Contact {
  name: string;
  phone: string;
  /** Язык экрана в минуту заявки: на нём и напишем */
  lang: string;
}

const contactAad = (orgId: string) => `org:orgs:${orgId}:contact`;

export function sealContact(orgId: string, c: Contact): string | null {
  const e = authEnv();
  return e.ok ? encryptField(e.keys.key, JSON.stringify(c), contactAad(orgId)) : null;
}

/** Контакт заявки — для экрана команды и языка письма. Чужой ключ или порча — null. */
export function openContact(org: Pick<OrgRow, "id" | "contact_enc">): Contact | null {
  const e = authEnv();
  const plain = e.ok && org.contact_enc ? decryptField(e.keys.key, org.contact_enc, contactAad(org.id)) : null;
  if (!plain) return null;
  try {
    const c = JSON.parse(plain) as Partial<Contact>;
    return { name: String(c.name ?? ""), phone: String(c.phone ?? ""), lang: isLocale(c.lang) ? c.lang : "ru" };
  } catch {
    return null;
  }
}

/** Часы центра по стране; у «других стран» часового пояса не угадать — его поправит команда. */
const TZ: Readonly<Record<string, string>> = {
  KG: "Asia/Bishkek",
  UZ: "Asia/Tashkent",
  KR: "Asia/Seoul",
  TR: "Europe/Istanbul",
  UA: "Europe/Kyiv",
  US: "America/New_York",
  DE: "Europe/Berlin",
  EU: "Europe/Berlin",
};
export const tzOf = (country: string): string => TZ[country] ?? "Asia/Almaty";

export type ApplyError = "country" | "closed" | "name" | "contact" | "phone" | "text" | "open" | "err";
export type ApplyOutcome = { ok: true; orgId: string } | { ok: false; error: ApplyError };

export interface Applicant {
  accountId: string;
  lang: string;
  origin: string;
}

type Mail = typeof sendCenterMail;

/** Своя заявка, которая ещё ждёт решения: вторую рядом не заводим. */
export async function openApplication(accountId: string): Promise<{ id: string; name: string } | null> {
  const mine = await requireDeskStore().centersOf(accountId);
  const org = mine.find((c) => c.role === "manager" && (c.org.status === "review" || c.org.status === "draft"))?.org;
  return org ? { id: org.id, name: org.name } : null;
}

export async function applyCenter(fd: Pick<FormData, "get">, who: Applicant, d: { store?: ApplyStore; mail?: Mail; alert?: () => Promise<unknown> } = {}): Promise<ApplyOutcome> {
  if (!(await centersShownTo(who.accountId))) return { ok: false, error: "err" }; // Ф3 (§20): новый центр — только у тех, кому центры открыты
  const country = parseRegion(String(fd.get("country") ?? ""), true);
  const refusal = countryRefusal(country);
  if (refusal || !country || country === "invalid") return { ok: false, error: refusal === "country_closed" ? "closed" : "country" };
  const name = plainText(fd.get("name"), NAME_MAX);
  if (!name) return { ok: false, error: "name" };
  const city = plainText(fd.get("city"), CITY_MAX);
  if (city === null) return { ok: false, error: "text" };
  const person = plainText(fd.get("contact"), 80);
  if (!person) return { ok: false, error: "contact" };
  const phone = String(fd.get("phone") ?? "").trim();
  if (!/^\+?[\d\s().-]{6,24}$/.test(phone) || phone.replace(/\D/g, "").length < 6) return { ok: false, error: "phone" };
  const kind: OrgKind = ORG_KINDS.find((k) => k === fd.get("kind")) ?? "other";

  const id = newOrgId();
  const contactEnc = sealContact(id, { name: person, phone, lang: who.lang });
  if (!contactEnc) return { ok: false, error: "err" };
  const r = await (d.store ?? applyStore()).submit(
    { id, name, kind, country, city: city || null, tz: tzOf(country), contactEnc, accountId: who.accountId },
    { kind: "manager", ref: who.accountId },
  );
  if (r !== "ok") return { ok: false, error: r };
  await mailAccount(id, who.accountId, { kind: "center_received", center: name, url: centerMailUrl("/center", who.origin), vars: {} }, who.lang, d.mail);
  await (d.alert ?? centerApplyAlert)(); // #991: команда узнаёт сразу; строка без имён, сбой бота заявку не отменяет
  return { ok: true, orgId: id };
}

/**
 * Письмо на почту аккаунта. Адрес расшифровывается только здесь, перед отправкой. Сбой письма решение не отменяет: оно уже в кабинете.
 * Ф3 (§20): центр не работает или человек центров не видит — письма нет.
 */
export async function mailAccount(orgId: string, accountId: string, params: CenterMailParams, lang: string, mail: Mail = sendCenterMail): Promise<boolean> {
  try {
    if (!(await centerMayMail(orgId, accountId))) return false;
    const e = authEnv();
    const a = e.ok ? await authStore()?.accountById(accountId) : null;
    const to = e.ok && a ? decryptField(e.keys.key, a.email_enc, emailAad(a.email_hmac)) : null;
    if (!to) return false;
    await mail(to, params, lang);
    return true;
  } catch (e) {
    console.error(`[centers] письмо ${params.kind}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return false;
  }
}

export interface Decision {
  org: OrgRow;
  actor: CenterActor;
  origin: string;
}

async function tellManagers({ org, origin }: Decision, kind: "center_confirmed" | "center_declined", path: string, mail?: Mail): Promise<number> {
  const lang = openContact(org)?.lang ?? "ru";
  const managers = (await requireDeskStore().members(org.id)).filter((m) => m.role === "manager" && !m.removed_at);
  const sent = await Promise.all(managers.map((m) => mailAccount(org.id, m.account_id, { kind, center: org.name, url: centerMailUrl(path, origin), vars: {} }, lang, mail)));
  return sent.filter(Boolean).length;
}

/** mailed — скольким руководителям ушло письмо: ноль команда увидит на экране. */
export interface Decided {
  r: DecideResult;
  mailed: number;
}

export async function confirmCenter(i: Decision, d: { store?: ApplyStore; mail?: Mail } = {}): Promise<Decided> {
  if (countryRefusal(i.org.country) === "country_closed") return { r: "closed", mailed: 0 };
  const r = await (d.store ?? applyStore()).confirm(i.org.id, i.actor);
  return { r, mailed: r === "ok" ? await tellManagers(i, "center_confirmed", "/center/setup", d.mail) : 0 };
}

/** Причину руководитель читает в кабинете: в письме её нет. */
export async function declineCenter(i: Decision & { reason: string }, d: { store?: ApplyStore; mail?: Mail } = {}): Promise<Decided> {
  const r = await (d.store ?? applyStore()).decline(i.org.id, i.reason, i.actor);
  return { r, mailed: r === "ok" ? await tellManagers(i, "center_declined", "/center", d.mail) : 0 };
}
