import "server-only";
// Л4b (#1304): ответы ручек семье — на языке интерфейса (ключи api.* словаря lib/i18n/dict/<язык>/book-texts.ts и pay.ts).
// Язык — getT(): cookie ui_locale при флаге i18n_v1, иначе ru (как было). Вне запроса (тесты, задания) — ru.
// Л8e (#1177): перенесено из app/api/_lib/t.ts, чтобы и lib/payments/promo (шаг оплаты с промокодом) отвечал на языке интерфейса.
import { getT } from "./server";
import { makeT, type Key, type T, type Vars } from "./translate";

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

/** Ошибка оплаты (PaymentError) для семьи: есть ключ словаря — на языке интерфейса, нет — русский текст как был. */
export function paymentText(t: T, e: { message: string; i18n?: { key: Key; vars?: Vars } | undefined }): string {
  return e.i18n ? t(e.i18n.key, e.i18n.vars) : e.message;
}
