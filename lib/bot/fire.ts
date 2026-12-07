// P1a (флаг bot_v2): из /api/cron/kick — запустить заход тревог (/api/cron/alerts) отдельной функцией, ответа не ждать
// (как fireTale). Без server-only-зависимостей: только fetch.
export async function fireAlerts(origin: string, secret: string): Promise<void> {
  try {
    await fetch(`${origin}/api/cron/alerts`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
      body: "{}",
      signal: AbortSignal.timeout(2_500),
    });
  } catch {
    // таймаут ожидания — нормально; не дошло — следующий заход через 5 мин
  }
}
