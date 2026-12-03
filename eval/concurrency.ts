// #607: параллельные запросы внутри личности в eval сборщика. Независимые куски работы (главы личности: сборка и оценка;
// связки между главами) идут по нескольку сразу, результаты — в порядке входа, сколько бы ни длился каждый.
// Темп запросов (EVAL_MIN_INTERVAL_MS) держит instrument() из eval/quality.ts — он общий на роутер, а не на поток.

/**
 * Сколько независимых кусков личности считаем сразу: EVAL_CONCURRENCY (1–8), по умолчанию 3; 1 — строго по очереди, как до #607.
 * Предел — на один список (главы, связки, модели сравнения). У личности из таблиц стороны «без флага» и «с флагом» идут
 * вместе, у каждой свой предел: всего в работе до 2 × N запросов. Частоту запросов держит не это число, а темп instrument().
 */
export function evalConcurrency(env: Record<string, string | undefined> = process.env): number {
  const n = Number(env.EVAL_CONCURRENCY?.trim() || 3);
  return Number.isFinite(n) ? Math.min(8, Math.max(1, Math.floor(n))) : 3;
}

/**
 * map с ограничением одновременности: не больше `limit` вызовов `fn` в работе, результат i — на месте i.
 * Ошибка любого вызова отклоняет общий результат, новые вызовы после неё не начинаются.
 */
export async function mapLimit<T, R>(items: readonly T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  let failed = false;
  const worker = async () => {
    while (!failed) {
      const i = next++;
      if (i >= items.length) return;
      try {
        out[i] = await fn(items[i]!, i);
      } catch (e) {
        failed = true;
        throw e;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(Math.floor(limit) || 1, items.length)) }, worker));
  return out;
}
