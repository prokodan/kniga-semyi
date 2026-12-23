// Рабочий день планшета (docs/v3/CENTERS.md §5.1). Заготовка Ц2, дальше файл ведёт Ц4: здесь появится условие РД-13 «в 03:00 идущую
// запись не обрываем». lib/authz спрашивает только эту функцию — правило дня живёт в одном месте.
import type { TabletSession } from "@/lib/db/centers/desk/types";

/** Открыт ли на планшете день волонтёра: режим «работа», день не закрыт и не истёк, волонтёр включён и из того же центра. */
export function dayOpen(s: TabletSession, now: Date = new Date()): boolean {
  const { day, tablet, org } = s;
  if (!day || tablet.mode !== "work" || day.closedAt || !(Date.parse(day.closesAt) > now.getTime())) return false;
  return day.volunteer?.active === true && day.volunteer.orgId === org.id;
}
