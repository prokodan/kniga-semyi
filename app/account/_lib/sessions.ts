// S1в (#978): подписи «Моих сессий» — чистые функции (тест — sessions.test.ts). Как человек видит устройство:
// «iPhone · Safari — вошли 3 декабря, были сегодня». Полного User-Agent и IP в базе нет — только короткая метка и даты.
// Даты — по Алматы (аудитория сервиса — Казахстан; тот же пояс, что у остальных экранов кабинета).

// Л11c (#1467): слова — ключами acc.*, даты — на языке интерфейса (по умолчанию ru, как было).
import type { Locale } from "@/lib/i18n/locales";
import type { T } from "@/lib/i18n/translate";
import { intlLocale } from "./labels";

const TZ = "Asia/Almaty";

const dayKey = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d); // 2026-12-10
const dayLabel = (d: Date, locale: Locale) => new Intl.DateTimeFormat(intlLocale(locale), { timeZone: TZ, day: "numeric", month: "long" }).format(d); // 3 декабря

/** «сегодня» / «вчера» / «3 декабря»; для другого года — с годом. */
export function whenText(t: T, locale: Locale, iso: string, now: Date): string {
  const d = new Date(iso);
  const today = dayKey(now);
  if (dayKey(d) === today) return t("acc.when.today");
  if (dayKey(d) === dayKey(new Date(now.getTime() - 24 * 3600_000))) return t("acc.when.yesterday");
  return d.getUTCFullYear() === now.getUTCFullYear() ? dayLabel(d, locale) : `${dayLabel(d, locale)} ${d.getUTCFullYear()}`;
}

export interface SessionView {
  id: string;
  device: string | null;
  createdAt: string;
  lastSeenAt: string | null;
  current: boolean;
}

/** Название устройства: метка или нейтральное «Устройство». */
export const deviceText = (t: T, device: string | null): string => device?.trim() || t("acc.device.default");

/** «вошли 3 декабря, были сегодня» (если заходили позже входа — иначе только «вошли …»). */
export function sessionLine(t: T, locale: Locale, s: Pick<SessionView, "createdAt" | "lastSeenAt">, now: Date): string {
  const when = whenText(t, locale, s.createdAt, now);
  if (!s.lastSeenAt) return t("acc.session.joined", { when });
  const last = whenText(t, locale, s.lastSeenAt, now);
  return last === when ? t("acc.session.joined", { when }) : t("acc.session.joinedLast", { when, last });
}
