import "server-only";
// Ц1: прежний путь supabase-js (нет DATABASE_URL) знает только АКНЦ с выключенным флагом centers_v1. Строк org_books он не читает,
// поэтому с включённым флагом не угадывает, чья книга, а останавливается: лучше ошибка на экране, чем чужая книга.
import { AKNC } from "@/lib/centers/ids";

/** true — это АКНЦ со старыми правилами; false — другой центр: ответ пустой. С включённым флагом — исключение. */
export function assertOldCenter(orgId: string, on: boolean): boolean {
  if (on) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return orgId === AKNC;
}

/** Волонтёры АКНЦ в фильтре PostgREST: у старых org_id пуст. */
export const AKNC_VOLUNTEERS = `org_id.is.null,org_id.eq.${AKNC}`;
