// #413: подпись ожидания уточнения — отдельно от waiting.ts, чтобы экран главы (клиент) не тянул конвейер.
/** «Ждём ответ на уточнение — соберём главу через ~N мин» (минуты по-русски). */
export function waitTitle(minutes: number): string {
  return `Ждём ответ на уточнение — соберём главу через ~${minutes} ${minutesWord(minutes)}`;
}

function minutesWord(n: number): string {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return "минуту";
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return "минуты";
  return "минут";
}
