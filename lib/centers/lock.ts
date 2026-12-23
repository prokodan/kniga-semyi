import "server-only";
// Ц1 (docs/v3/CENTERS.md §5.6, флаг centers_v1): замок на ссылке книги, которая ещё у центра. Спрашивают его функции lib/db/access.ts,
// принимающие токен. Флаг выключен — замка нет, таблицы не читаются. Фоновые задания читают семью по id и сюда не попадают.
import { centerStore } from "@/lib/db/centers";
import { centersOn } from "./on";

/**
 * Дверь (Ц2, lib/authz/center-door.ts): можно ли открыть книгу центра по ссылке именно в этом запросе — сотруднику этого центра при
 * show_staff, планшету с открытым днём, который пишет эту книгу, или общему PIN киоска АКНЦ, пока orgs.pin_login = true.
 */
export type CenterDoor = (orgId: string, familyId: string) => Promise<boolean>;

// globalThis: ручки Next собираются отдельно, у каждой своя копия модуля — дверь подключают один раз на процесс
const g = globalThis as { __centerDoor?: CenterDoor | null };

export function registerCenterDoor(door: CenterDoor | null): void {
  g.__centerDoor = door;
}

/** Открывает ли ссылка книгу. Двери нет или она упала — закрыто: лишний отказ исправим, чужая книга на экране — нет. */
export async function linkOpens(familyId: string): Promise<boolean> {
  if (!centersOn()) return true;
  const store = centerStore();
  if (!store) return true; // supabase-js без DATABASE_URL: книг центров завести нельзя, замку нечего закрывать
  const lock = await store.lockOf(familyId);
  if (!lock) return true;
  if (lock.custody === "closed" || !g.__centerDoor) return false;
  return g.__centerDoor(lock.orgId, familyId).catch(() => false);
}

/**
 * Книги, которые ещё у центра и закрыты для ссылки, семье не принадлежат: в «мои книги» и в счёт «вторая книга −20 %» не идут, даже
 * если когда-нибудь окажутся связаны с плательщиком (§10.1). Остальные — в том же порядке.
 */
export async function withoutCenterBooks(familyIds: string[]): Promise<string[]> {
  const store = centersOn() && familyIds.length ? centerStore() : null;
  if (!store) return familyIds;
  const locked = await Promise.all(familyIds.map((id) => store.lockOf(id)));
  return familyIds.filter((_, i) => !locked[i]);
}
