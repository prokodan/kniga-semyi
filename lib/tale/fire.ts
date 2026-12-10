// #651: запуск серверного шага «Сказки 2.0» отдельной функцией (/api/cron/tale) — общий для таймера конвейера
// (/api/cron/kick) и цепочки шагов. Без lib/tale/index.ts: таймер не тянет в свою функцию код сказки.
import { taleDb } from "@/lib/db/tale";

/** Заголовок глубины цепочки: шаг → следующий шаг своей функцией */
export const TALE_CHAIN_HEADER = "x-tale-chain";

/**
 * Запустить /api/cron/tale отдельной функцией: ответа не ждём (2,5 с — запрос дошёл), она работает дальше без нас.
 * familyId — один шаг сказки этой семьи (depth — номер звена цепочки); без него — «найди сказки, которым пора».
 */
export async function fireTale(origin: string, secret: string, familyId?: string, depth = 0): Promise<void> {
  try {
    await fetch(`${origin}/api/cron/tale`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}`, [TALE_CHAIN_HEADER]: String(depth) },
      body: JSON.stringify(familyId ? { family: familyId } : {}),
      signal: AbortSignal.timeout(2_500),
    });
  } catch {
    // таймаут ожидания ответа — нормально; не дошло — подхватит следующий заход таймера
  }
}

/**
 * Сколько «Сказок 2.0» сейчас пишется (extras: type = tale2, status = writing) — один лёгкий запрос-счётчик. Флаг
 * tales_v2 выключен у всех семей (прод) — ноль, и таймер функцию сказки не зовёт вовсе. База — через lib/db/tale
 * (А3-6); аргумент оставлен ради прежних вызовов (клиент supabase-js больше не нужен). Без базы — ноль.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- прежняя сигнатура (writingTales2(getDb())): клиент больше не нужен
export async function writingTales2(_db?: unknown): Promise<number> {
  const db = taleDb();
  if (!db) return 0;
  try {
    return await db.countExtras("tale2", "writing");
  } catch (e) {
    throw new Error(`сказки: ${e instanceof Error ? e.message : "ошибка базы"}`);
  }
}
