// А3-9: проверка, что база отвечает через supabase-js (PostgREST + права service_role), — для /api/health. Это проверка самого
// supabase-js, поэтому остаётся на нём (не порт): раньше `.from("families")` стоял прямо в app/api/health. Обычный select, не head:
// на HEAD-запрос PostgREST отдаёт ошибку без тела, и причина (например, «permission denied») терялась.
// Без server-only: клиент передаётся параметром.
import type { SupabaseClient } from "@supabase/supabase-js";
import { plainSql } from "./plain";

/** null — база ответила; иначе код и текст ошибки PostgREST (вызывающий сам обрезает и прячет подробности). */
export async function pingDb(db: SupabaseClient): Promise<{ code?: string; message?: string } | null> {
  const sql = await plainSql(db); // С2: обычный Postgres — тот же select напрямую (видно и подключение, и схему)
  if (sql) {
    try {
      await sql.selectFrom("families").select("id").limit(1).execute();
      return null;
    } catch (e) {
      // текст ошибки pg может нести адрес базы — наружу только код
      return { code: (e as { code?: string }).code ?? "connect_failed", message: "база не ответила" };
    }
  }
  const { error } = await db.from("families").select("id").limit(1);
  return error ? { code: error.code, message: error.message } : null;
}
