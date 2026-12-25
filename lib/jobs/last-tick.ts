// #1719: когда этот процесс последний раз отработал полный тик. Контейнер региона (kz1) — один долгий процесс, поэтому память
// процесса и есть правда: тик приходит сюда же. На Vercel процессов много — там этим не пользуемся (/api/health, только kz1).
const g = globalThis as { __lastTickAt?: number };

export function markTick(now = Date.now()): void {
  g.__lastTickAt = now;
}

/** Минут с последнего тика; тиков ещё не было — минут с запуска процесса. */
export function minutesSinceTick(now = Date.now(), startedAt = Date.now() - process.uptime() * 1000): number {
  return Math.max(0, Math.floor((now - (g.__lastTickAt ?? startedAt)) / 60_000));
}
