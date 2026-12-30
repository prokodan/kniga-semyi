// Рабочий день планшета (docs/v3/CENTERS.md §5.1, §12.3, РД-13). Чистый модуль: правило дня живёт здесь, lib/authz спрашивает только dayOpen.
//
// День открывает код волонтёра, закрывают: сам волонтёр, другой код, кабинет или ночь — 03:00 по часам центра. В 03:00 идущую запись не
// обрываем: пока планшет записывает книгу и недавно был на связи, день для НЕЁ ещё открыт; новая книга после 03:00 — только по коду
// (это проверяет app/api/kiosk/_lib/session.ts → requireKiosk).
import type { TabletSession } from "@/lib/db/centers/desk/types";
import { CENTER } from "../settings";

/** Столько молчит планшет, и запись считаем законченной: рассказ одним куском бывает долгим. */
export const RECORDING_SILENT_MS = 45 * 60_000;

/** Ещё записывают: книга выбрана и планшет недавно был на связи. */
export const stillRecording = (t: { family_id: string | null; last_seen_at: string | null }, now: Date): boolean =>
  t.family_id !== null && t.last_seen_at !== null && now.getTime() - Date.parse(t.last_seen_at) < RECORDING_SILENT_MS;

/** 03:00 уже прошло — новую книгу начинать нельзя. */
export const dayOverdue = (day: { closesAt: string }, now: Date = new Date()): boolean => !(Date.parse(day.closesAt) > now.getTime());

/** Открыт ли на планшете день волонтёра: режим «работа», день не закрыт и не истёк, волонтёр включён и из того же центра. */
export function dayOpen(s: TabletSession, now: Date = new Date()): boolean {
  const { day, tablet, org } = s;
  if (!day || tablet.mode !== "work" || day.closedAt) return false;
  if (dayOverdue(day, now) && !stillRecording(tablet, now)) return false;
  return day.volunteer?.active === true && day.volunteer.orgId === org.id;
}

/** Часы на стене в поясе центра: сколько прибавить к UTC (мс). */
function offsetMs(at: number, tz: string): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })
      .formatToParts(at)
      .map((x) => [x.type, Number(x.value)]),
  );
  return Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!, p.second!) - Math.floor(at / 1000) * 1000;
}

/** Пояс, который знает Intl; неизвестный — UTC. */
export function knownZone(tz: string): string {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

/** Полночь сегодняшнего дня по часам центра (#1993): с неё «Кого записываем?» считает сегодняшние книги. */
export function dayStart(now: Date, tz: string): Date {
  const zone = knownZone(tz);
  const wall = new Date(now.getTime() + offsetMs(now.getTime(), zone));
  const midnight = Date.UTC(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate());
  // смещение берём на саму полночь: в день перевода часов оно другое
  const at = midnight - offsetMs(midnight, zone);
  return new Date(midnight - offsetMs(at, zone));
}

/** Ближайшие 03:00 по часам центра после now. Неизвестный пояс — считаем по UTC: день всё равно закроется. */
export function nextDayEnd(now: Date, tz: string, hour: number = CENTER.dayEndHour): Date {
  const zone = knownZone(tz);
  const wall = new Date(now.getTime() + offsetMs(now.getTime(), zone));
  const today = Date.UTC(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate(), hour);
  for (const target of [today, today + 86_400_000]) {
    // смещение берём на сам момент закрытия: в ночь перевода часов оно уже другое
    let at = target - offsetMs(target, zone);
    at = target - offsetMs(at, zone);
    if (at > now.getTime()) return new Date(at);
  }
  return new Date(now.getTime() + 86_400_000);
}
