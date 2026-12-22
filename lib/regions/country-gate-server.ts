import "server-only";
// С1 (флаг country_gate_v1): серверная часть запрета новой книги в закрытой стране — флаг, сторож хранилища и счётчик.
// Счётчик — только страна и день (таблица country_gate_daily): без IP, имён, почты, телефона и ссылок. Сбой счётчика экран не
// ломает: предупреждение в лог без данных.
import { countryGateStore } from "@/lib/db/country-gate";
import { AccessError } from "@/lib/db/family/types";
import { flag } from "@/lib/flags";
import { isClosedCountry } from "./country-gate";

export function countryGateOn(): boolean {
  return flag("country_gate_v1");
}

/** Последний рубеж: новая книга закрытой страны не создаётся, какой бы вход её ни просил (зовёт getFamilyStore). */
export function assertCountryOpen(country: string | null | undefined): void {
  if (countryGateOn() && isClosedCountry(country)) throw new AccessError("forbidden", "В этой стране мы пока не открылись");
}

/** День по Алматы, YYYY-MM-DD — как сводки команды. */
export function gateDay(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Almaty", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

const warn = (what: string, e: unknown) => console.warn(`[country-gate] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");

/** Показали экран «пока не открылись»: +1 к стране и дню. */
export async function countClosedCountry(country: string, now: Date = new Date()): Promise<void> {
  if (!countryGateOn() || !isClosedCountry(country)) return;
  try {
    await countryGateStore()?.add(country, gateDay(now));
  } catch (e) {
    warn("счётчик", e);
  }
}

/** Для /admin/regions: сколько раз показали экран за последние days дней, по странам. База не настроена или сбой — null. */
export async function closedCountryTotals(days = 30, now: Date = new Date()): Promise<{ country: string; shown: number }[] | null> {
  try {
    const since = gateDay(new Date(now.getTime() - (days - 1) * 86_400_000));
    return (await countryGateStore()?.totals(since)) ?? null;
  } catch (e) {
    warn("чтение счётчика", e);
    return null;
  }
}
