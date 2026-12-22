// С1 (решение Данила 22.12, флаг country_gate_v1): какая страна рассказчика открыта для новой книги и какой шаг показать
// до имён и почты. Чистые функции без server-only и без чтения флага: их зовут страницы /start и /kiosk/new, ручки и тесты.
// Решает только ответ «Где живёт рассказчик?». Страна по IP подставляет вариант и один раз переспрашивает при расхождении —
// в адрес, базу и лог она не попадает.
import { parseRegion, regionFromCountry, type FamilyRegion } from "@/lib/family-region";

/** Страны, где новую книгу пока создать нельзя: сначала разместим данные в стране. Уже созданные семьи не трогаем. */
export const CLOSED_COUNTRIES: readonly FamilyRegion[] = ["RU"];

export function isClosedCountry(country: string | null | undefined): boolean {
  return CLOSED_COUNTRIES.some((c) => c === country?.trim().toUpperCase());
}

/** Параметр адреса «страну переспросили, человек подтвердил». Второй раз не спрашиваем. */
export const SURE_PARAM = "sure";
/** Параметры шага страны: в ссылку «выбрать другую страну» и в черновик формы не идут. */
export const COUNTRY_PARAMS: readonly string[] = ["country", SURE_PARAM];

export type CountryStepState =
  /** ответа ещё нет (или код не из списка) — вопрос «Где живёт рассказчик?» */
  | { kind: "ask" }
  /** ответ не совпал со страной подключения — один мягкий вопрос */
  | { kind: "confirm"; country: FamilyRegion }
  /** страна пока закрыта — экран без полей */
  | { kind: "closed"; country: FamilyRegion }
  /** дальше форма */
  | { kind: "form"; country: FamilyRegion };

/** Страна подключения из заголовка хостинга → пункт списка; нет заголовка или страна неизвестна (XX, T1) — null: не переспрашиваем. */
export function connectionCountry(header: string | null | undefined): FamilyRegion | null {
  const code = header?.trim().toUpperCase();
  if (!code || !/^[A-Z]{2}$/.test(code) || code === "XX") return null;
  return regionFromCountry(code, true);
}

/** Какой шаг показать. near — страна подключения (connectionCountry) или null; sure — человек уже подтвердил ответ. */
export function countryStep(i: { answer: string | null | undefined; sure: boolean; near: FamilyRegion | null }): CountryStepState {
  const country = parseRegion(i.answer, true);
  if (!country || country === "invalid") return { kind: "ask" };
  if (!i.sure && i.near && i.near !== country) return { kind: "confirm", country };
  return isClosedCountry(country) ? { kind: "closed", country } : { kind: "form", country };
}

export type CountryRefusal = "country_required" | "country_closed";

/** Сервер: можно ли создать книгу с этим ответом. Ответа нет или код чужой — country_required; страна закрыта — country_closed. */
export function countryRefusal(raw: string | null | undefined): CountryRefusal | null {
  const country = parseRegion(raw, true);
  if (!country || country === "invalid") return "country_required";
  return isClosedCountry(country) ? "country_closed" : null;
}

/** Код ответа ручек: нет страны — 400, страна закрыта — 403. */
export const refusalStatus = (r: CountryRefusal): number => (r === "country_closed" ? 403 : 400);
