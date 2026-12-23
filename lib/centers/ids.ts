// Ц1 (docs/v3/CENTERS.md §3.1): id центра. Чистый модуль — и для браузера, и для сервера, и для скриптов.
//
// id — текст ^[a-z][a-z0-9_]{1,29}$: «aknc» или «c» + 20 случайных hex. Тот же формат у org_prices.org_ref и org_families.org_ref.
// Старое имя АКНЦ в ссылках и деньгах — «akcc»: строки в базе не правим, псевдоним сводит одна функция orgIdOf.
/** АКНЦ — первый центр. Только здесь; остальной код берёт центр из запроса, а не из константы. */
export const AKNC = "aknc";

/** Как АКНЦ записан в org_families / org_prices / orders до Ц1. */
export const AKNC_LEGACY_REF = "akcc";

const ORG_ID_RE = /^[a-z][a-z0-9_]{1,29}$/;

export const isOrgId = (v: unknown): v is string => typeof v === "string" && ORG_ID_RE.test(v);

/** Код из ссылки, прайса или старой строки → id центра. Не похоже на id — null (а не «АКНЦ по умолчанию»). */
export function orgIdOf(ref: string | null | undefined): string | null {
  const v = ref?.trim().toLowerCase() ?? "";
  if (!isOrgId(v)) return null;
  return v === AKNC_LEGACY_REF ? AKNC : v;
}

/** Под какими кодами центр может лежать в старых таблицах (org_families, org_prices, orders). */
export function orgRefsOf(orgId: string): string[] {
  return orgId === AKNC ? [AKNC, AKNC_LEGACY_REF] : [orgId];
}

/** Новый id центра: угадать нельзя, в адресах не показывается. */
export function newOrgId(): string {
  const b = globalThis.crypto.getRandomValues(new Uint8Array(10));
  return `c${[...b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
