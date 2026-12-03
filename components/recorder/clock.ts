// Часы записи, мс. В обычной работе — performance.now(). e2e ускоряет их (window.__ksRecorderSpeed = 50):
// 5 минут записи проходят за 6 секунд — так проверяется запись длиннее 5:00 (#677 D) без ожидания.
export function recorderNow(): number {
  const k = typeof window !== "undefined" ? (window as { __ksRecorderSpeed?: unknown }).__ksRecorderSpeed : undefined;
  return performance.now() * (typeof k === "number" && k > 0 ? k : 1);
}
