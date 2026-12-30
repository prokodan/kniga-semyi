import "server-only";
// Ц1 (docs/v3/CENTERS.md §5.6, флаг centers_v1): замок на ссылке книги, которая ещё у центра. Спрашивают его функции lib/db/access.ts,
// принимающие токен. Флаг выключен — замка нет, таблицы не читаются. Фоновые задания читают семью по id и сюда не попадают.
import { centerStore } from "@/lib/db/centers";
import { newRules } from "./old-cabinet";
import { centersOn } from "./on";

/**
 * Дверь (Ц2, lib/authz/center-door.ts): можно ли открыть книгу центра по ссылке именно в этом запросе — сотруднику этого центра при
 * show_staff, планшету с открытым днём, который пишет эту книгу, или общему PIN киоска АКНЦ, пока orgs.pin_login = true.
 */
export type CenterDoor = (orgId: string, familyId: string) => Promise<boolean>;

// globalThis: ручки Next собираются отдельно, у каждой своя копия модуля — дверь одна на процесс
const g = globalThis as { __centerDoor?: CenterDoor | null };

/**
 * Дверь процесса. Никто не подключил свою (тесты) — настоящая, lib/authz/center-door.ts. Импорт при первом вопросе: слой базы не зависит
 * от cookies и прав, а забыть подключить дверь на старте нельзя. Вне запроса cookies() бросает — закрыто.
 */
async function door(): Promise<CenterDoor> {
  return (g.__centerDoor ??= (await import("@/lib/authz/center-door")).centerDoor);
}

/** Другая дверь вместо настоящей — для тестов; null — вернуть настоящую. */
export function registerCenterDoor(door: CenterDoor | null): void {
  g.__centerDoor = door;
}

/** Открывает ли ссылка книгу. Дверь упала — закрыто: лишний отказ исправим, чужая книга на экране — нет. */
export async function linkOpens(familyId: string): Promise<boolean> {
  if (!centersOn()) return true;
  const store = centerStore();
  if (!store) return true; // supabase-js без DATABASE_URL: книг центров завести нельзя, замку нечего закрывать
  const lock = await store.lockOf(familyId);
  if (!lock || !(await newRules(true, lock.orgId))) return true; // Ф3: АКНЦ не переведён — замков у его книг нет, как с выключенным флагом
  if (lock.custody === "closed") return false;
  try {
    return await (await door())(lock.orgId, familyId);
  } catch {
    return false;
  }
}

/**
 * Книги, которые ещё у центра и закрыты для ссылки, семье не принадлежат: в «мои книги» и в счёт «вторая книга −20 %» не идут, даже
 * если когда-нибудь окажутся связаны с плательщиком (§10.1). Остальные — в том же порядке.
 */
export async function withoutCenterBooks(familyIds: string[]): Promise<string[]> {
  const store = centersOn() && familyIds.length ? centerStore() : null;
  if (!store) return familyIds;
  const locked = await Promise.all(
    familyIds.map(async (id) => {
      const lock = await store.lockOf(id);
      return lock !== null && (await newRules(true, lock.orgId));
    }),
  );
  return familyIds.filter((_, i) => !locked[i]);
}
