// Кэш ответов eval (z6/eval-speed): объединяет папки кэша в одну. Файлы кэша — плоские JSON «хэш входа → ответ»
// (eval/store.ts: cache.json, judge-openai.json, judge-coherence.json, assemble-<модель>.json); одноимённые файлы
// объединяются по ключам. Уже записанный ключ не перезаписывается: первая папка в списке — главная (так прогон из кэша
// всегда видит тот же ответ, что и раньше).
//   node scripts/eval-matrix/cache-union.mjs <куда> <откуда> [<откуда>…]
// Папка «куда» тоже читается первой: её ключи сохраняются. Битый или чужой файл — предупреждение и пропуск, не падение.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

/** @param {string} dir */
function jsonFiles(dir) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".json"));
}

/** @param {string} file @returns {Record<string, unknown> | null} */
function readFlat(file) {
  try {
    const v = JSON.parse(readFileSync(file, "utf8"));
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

/**
 * @param {string} target
 * @param {string[]} sources
 * @returns {Record<string, { total: number; added: number }>}
 */
export function unionCaches(target, sources) {
  /** @type {Map<string, Record<string, unknown>>} */
  const merged = new Map();
  const before = new Map();
  for (const dir of [target, ...sources]) {
    for (const f of jsonFiles(dir)) {
      const data = readFlat(path.join(dir, f));
      if (!data) {
        console.warn(`::warning::кэш eval: пропущен ${path.join(dir, f)} — не объект JSON`);
        continue;
      }
      const acc = merged.get(f) ?? {};
      if (!merged.has(f)) before.set(f, dir === target ? Object.keys(data).length : 0);
      for (const [k, v] of Object.entries(data)) if (!(k in acc)) acc[k] = v;
      merged.set(f, acc);
    }
  }
  mkdirSync(target, { recursive: true });
  /** @type {Record<string, { total: number; added: number }>} */
  const stats = {};
  for (const [f, data] of merged) {
    writeFileSync(path.join(target, f), JSON.stringify(data));
    const total = Object.keys(data).length;
    stats[f] = { total, added: total - (before.get(f) ?? 0) };
  }
  return stats;
}

if (process.argv[1] && /cache-union\.mjs$/.test(process.argv[1])) {
  const [target, ...sources] = process.argv.slice(2);
  if (!target) {
    console.error("Использование: node scripts/eval-matrix/cache-union.mjs <куда> <откуда>…");
    process.exit(2);
  }
  const stats = unionCaches(target, sources);
  for (const [f, s] of Object.entries(stats)) console.log(`${f}: ${s.total} записей (+${s.added})`);
}
