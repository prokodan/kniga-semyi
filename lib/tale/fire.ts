// #651: запуск серверного шага «Сказки 2.0» отдельной функцией (/api/cron/tale) — общий для таймера конвейера
// (/api/cron/kick) и цепочки шагов. Без server-only и без lib/tale/index.ts: таймер не тянет в свою функцию код сказки.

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

interface WritingQuery {
  from(table: "extras"): {
    select(columns: string, opts: { count: "exact"; head: true }): { eq(column: string, value: string): { eq(column: string, value: string): PromiseLike<{ count: number | null; error: { message: string } | null }> } };
  };
}

/**
 * Сколько «Сказок 2.0» сейчас пишется (extras: type = tale2, status = writing) — один лёгкий запрос-счётчик. Флаг
 * tales_v2 выключен у всех семей (прод) — ноль, и таймер функцию сказки не зовёт вовсе.
 */
export async function writingTales2(db: unknown): Promise<number> {
  const { count, error } = await (db as WritingQuery).from("extras").select("id", { count: "exact", head: true }).eq("type", "tale2").eq("status", "writing");
  if (error) throw new Error(`сказки: ${error.message}`);
  return count ?? 0;
}
