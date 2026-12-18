"use server";
// I1 (#1166): выбор языка интерфейса — cookie на год. Без флага i18n_v1 cookie ни на что не влияет.
import { cookies, headers } from "next/headers";
import { isLocale, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from "./locales";

/** Secure — только для HTTPS: на http://localhost (next start, e2e, телефон по Wi-Fi) Safari Secure-cookie не сохраняет. */
async function secure(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") return false;
  const h = await headers();
  const proto = (h.get("x-forwarded-proto") ?? "").split(",")[0]!.trim();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  return proto !== "http" && !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
}

export async function setLocaleAction(locale: string): Promise<{ ok: boolean }> {
  if (!isLocale(locale)) return { ok: false };
  // ТР1: язык за своим флагом (tr — lang_tr) без флага не сохраняем; импорт внутри — модуль зовут и клиентские компоненты
  const { localesOn } = await import("./server");
  if (!localesOn().includes(locale)) return { ok: false };
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: await secure(),
  });
  return { ok: true };
}
