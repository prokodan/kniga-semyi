// #447: запуск шага главы отдельной серверной функцией (/api/cron/assemble) — общий для таймера и цепочки шагов.
import type { ChapterKey } from "./job";

/** Запустить шаг главы отдельной функцией: ответа не ждём (2,5 с — запрос дошёл), она работает дальше без нас. */
export async function fireChapter(origin: string, secret: string, key: ChapterKey, depth = 0): Promise<void> {
  try {
    await fetch(`${origin}/api/cron/assemble`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}`, "x-assemble-chain": String(depth) },
      body: JSON.stringify({ family: key.familyId, storyteller: key.storytellerId, block: key.block }),
      signal: AbortSignal.timeout(2_500),
    });
  } catch {
    // таймаут ожидания ответа — нормально; не дошло — подхватит следующий заход таймера
  }
}
