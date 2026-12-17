import "server-only";
// Л4b (#1304): ответы ручек семье — на языке интерфейса (ключи api.* словаря lib/i18n/dict/<язык>/book-texts.ts).
// Язык — getT(): cookie ui_locale при флаге i18n_v1, иначе ru (как было). Вне запроса (тесты, задания) — ru.
import { getT } from "@/lib/i18n/server";
import { makeT, type T } from "@/lib/i18n/translate";

export async function apiT(): Promise<T> {
  try {
    return (await getT()).t;
  } catch {
    return makeT("ru");
  }
}

/** «12 с» / «3 мин» — через сколько повторить (лимиты входа). */
export function waitText(t: T, sec: number): string {
  return sec < 60 ? t("api.time.sec", { n: Math.max(1, sec) }) : t("api.time.min", { n: Math.max(1, Math.ceil(sec / 60)) });
}
