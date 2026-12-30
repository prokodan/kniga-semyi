// Ф3 (docs/v3/CENTERS.md §20, docs/v3/ROD.md §10.9): закрытый показ — кому уже видны центры и Род, пока их флаги включены, а «всем»
// ещё не открыто. Чистый модуль: разбор строки app_settings и решения без базы и окружения. Читает его lib/show/server.ts.
//
// Список один на центры и Род. Пустой список — не видит никто. Непонятная строка — закрыто всем.

export type ShowArea = "centers" | "rod";
export const SHOW_AREAS = ["centers", "rod"] as const satisfies readonly ShowArea[];
/** aknc — АКНЦ переведён на новый кабинет. Не переведён — прежний вход, PIN и запись без баланса, даже когда центры открыты всем. */
export const SHOW_SWITCHES = [...SHOW_AREAS, "aknc"] as const;
export type ShowSwitch = (typeof SHOW_SWITCHES)[number];

export interface ShowEntry {
  /** accounts.id — почты в строке нет */
  id: string;
  at: string;
  /** id сотрудника, который добавил */
  by: string;
}

export interface ShowRecord extends Record<ShowSwitch, boolean> {
  accounts: ShowEntry[];
}

/** Ключ в app_settings: одна строка на базу, у staging и у прода — своя. */
export const SHOW_KEY = "closed_show";
export const SHOW_MAX = 200;

export const CLOSED: ShowRecord = { centers: false, rod: false, aknc: false, accounts: [] };
/** Строки ещё нет вне Production: staging, локально и тесты работают как раньше — всё открыто. */
export const OPEN: ShowRecord = { centers: true, rod: true, aknc: true, accounts: [] };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isEntry = (v: unknown): v is ShowEntry => isObject(v) && typeof v.id === "string" && v.id !== "" && typeof v.at === "string" && typeof v.by === "string";

/** Строка настройки → состояние. Нет строки — `missing`; испорчена — закрыто. */
export function parseShow(raw: string | null, missing: ShowRecord): ShowRecord {
  if (raw === null) return missing;
  try {
    const v: unknown = JSON.parse(raw);
    if (!isObject(v) || !Array.isArray(v.accounts)) return CLOSED;
    return { centers: v.centers === true, rod: v.rod === true, aknc: v.aknc === true, accounts: v.accounts.filter(isEntry) };
  } catch {
    return CLOSED;
  }
}

export const inList = (r: ShowRecord, accountId: string | null | undefined): boolean => Boolean(accountId) && r.accounts.some((a) => a.id === accountId);

/** Открыто ли направление этому аккаунту: всем или он в списке. Не вошёл — только если открыто всем. */
export const openTo = (r: ShowRecord, area: ShowArea, accountId: string | null | undefined): boolean => r[area] || inList(r, accountId);

/** Добавить (повтор ничего не меняет) или убрать. null — список полон. */
export function withAccount(r: ShowRecord, e: ShowEntry): ShowRecord | null {
  if (inList(r, e.id)) return r;
  return r.accounts.length >= SHOW_MAX ? null : { ...r, accounts: [...r.accounts, e] };
}
export const withoutAccount = (r: ShowRecord, id: string): ShowRecord => ({ ...r, accounts: r.accounts.filter((a) => a.id !== id) });
