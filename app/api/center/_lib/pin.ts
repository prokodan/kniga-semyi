// А1е: вход кабинета центра — свой PIN (CENTER_PIN) и своя cookie с ролью «центр» (ks_center), отдельно от ADMIN_PIN.
// Подпись = HMAC-SHA256(ключ = CENTER_PIN, "center|<срок>"). Cookie центра не открывает /admin (там другая cookie,
// другой ключ и другая строка подписи «admin|…»), cookie админки не открывает кабинет центра. Даже если PIN случайно
// совпадут — роли не смешиваются. Смена CENTER_PIN разлогинивает центр. Без next/* — проверяется тестами.
import { createHmac, timingSafeEqual } from "node:crypto";
import { CENTER_SESSION_HOURS } from "@/lib/privacy/config";

export const CENTER_COOKIE = "ks_center";

function sign(pin: string, exp: number): string {
  return createHmac("sha256", pin).update(`center|${exp}`).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** CENTER_PIN из окружения (пробелы по краям не считаются). Нет — кабинет выключен. */
export function centerPin(): string | undefined {
  const v = process.env.CENTER_PIN?.trim();
  return v ? v : undefined;
}

export function centerPinMatches(pin: string | undefined, input: string): boolean {
  if (!pin) return false;
  return safeEqual(pin, input.trim());
}

export function makeCenterToken(pin: string, now: Date = new Date()): string {
  const exp = now.getTime() + CENTER_SESSION_HOURS * 3_600_000;
  return `${exp}.${sign(pin, exp)}`;
}

export function verifyCenterToken(pin: string | undefined, token: string | undefined, now: Date = new Date()): boolean {
  if (!pin || !token) return false;
  const [expRaw, sig] = token.split(".");
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || !sig || exp < now.getTime()) return false;
  return safeEqual(sig, sign(pin, exp));
}
