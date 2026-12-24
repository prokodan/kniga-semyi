// Л3 (12.12, флаг accounts_v1): центры, у которых есть ссылка-приглашение для семей. Чистый модуль (страница /start, ручка
// /api/families, «Тариф и покупки», кабинет центра, тесты). Ц1: с флагом centers_v1 центры берутся из таблиц
// (orgFor в ./server.ts), этот справочник — запасной и для выключенного флага. Код центра — короткий ref,
// как org_prices.org_ref и коды общины (COMMUNITY_CODES «akcc:КОД»).

import type { FamilyRegion } from "@/lib/family-region";

export interface Org {
  /** Код центра в ссылке и в базе (org_families.org_ref). */
  ref: string;
  /** Как центр называется на экране. */
  title: string;
  /** Страна книги по умолчанию (families.region). */
  country: FamilyRegion;
  /** Культурный пакет вопросов по умолчанию: от него — язык рассказа и языки книги (lib/interview/start-choices). Пусто — без пакета. */
  pack: string;
}

export const ORGS: Readonly<Record<string, Org>> = {
  // АКНЦ: корё-сарам — рассказ «по-русски и на корё мар», книга RU | KR; Казахстан; код общины −15 % (COMMUNITY_CODES akcc:…)
  akcc: { ref: "akcc", title: "АКНЦ", country: "KZ", pack: "koryo" },
};

/** Другие написания кода: «aknc» — код центра в lib/authz (CENTER_ORG). */
const ALIASES: Readonly<Record<string, string>> = { aknc: "akcc" };

/** Центр по коду из ссылки (?center=akcc, регистр не важен); неизвестный — null (страница — как обычная /start). */
export function orgByRef(raw: string | null | undefined): Org | null {
  const given = raw?.trim().toLowerCase();
  const ref = given && Object.prototype.hasOwnProperty.call(ALIASES, given) ? ALIASES[given] : given;
  if (!ref || !Object.prototype.hasOwnProperty.call(ORGS, ref)) return null;
  return ORGS[ref] ?? null;
}

/** Путь ссылки-приглашения центра (без адреса сайта): `/start?center=akcc`. */
export function orgInvitePath(org: Org): string {
  return `/start?center=${encodeURIComponent(org.ref)}`;
}

/** Полная ссылка: адрес сайта (siteUrl, без «/» на конце) + путь. */
export function orgInviteUrl(origin: string, org: Org): string {
  return `${origin.replace(/\/+$/, "")}${orgInvitePath(org)}`;
}

/** Первый код общины этого центра из COMMUNITY_CODES («akcc:АКНЦ,akcc:Hanin2026» → «АКНЦ»); нет — null. */
export function orgCommunityCode(raw: string | undefined, org: Org): string | null {
  for (const part of (raw ?? "").split(",")) {
    const i = part.indexOf(":");
    if (i < 0) continue;
    const ref = part.slice(0, i).trim().toLowerCase();
    const code = part.slice(i + 1).trim();
    if (ref === org.ref && code) return code;
  }
  return null;
}
