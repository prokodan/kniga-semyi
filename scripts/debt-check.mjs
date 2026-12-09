// Счётчики долга переносимости (ADR 0001, docs/ARCH_PLAN.md §6; правило — в AGENTS.md).
// Считает прямые вызовы supabase-js вне lib/db/** и задания pg_cron в миграциях (без тестов).
//   node scripts/debt-check.mjs            — сверить с scripts/debt-baseline.json (падает, если счётчик вырос)
//   node scripts/debt-check.mjs --update   — записать текущие значения в baseline (после уменьшения долга)
// Это приближённый счёт по тексту (без разбора типов): комментарии отбрасываются, статические вызовы
// Array.from / Buffer.from и т. п. не считаются. Важна стабильность числа, а не точность до единицы.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const baselinePath = path.join(root, "scripts", "debt-baseline.json");
const SRC_DIRS = ["app", "lib", "components", "scripts"];
const SRC_EXT = /\.(ts|tsx|mts|mjs|js)$/;
const TEST_FILE = /\.(test|spec)\.[a-z]+$/;
const SKIP_DIR = new Set(["node_modules", ".next", ".git"]);
// lib/db/** — единственное место, где прямые вызовы разрешены
const isAllowedZone = (rel) => rel.startsWith("lib/db/");
const SELF = "scripts/debt-check.mjs";
// статические конструкторы, у которых тоже есть .from(...)
const NOT_SUPABASE = /(Array|Buffer|Uint8Array|Uint16Array|Uint32Array|Int8Array|Int16Array|Int32Array|Float32Array|Float64Array|Object|Set|Map|Promise|Iterator|Observable)$/;

const COUNTERS = {
  from: "supabase-js .from(…) вне lib/db/**",
  rpc: "supabase-js .rpc(…) вне lib/db/**",
  storage: "supabase-js .storage вне lib/db/**",
  cron: "задания pg_cron (cron.schedule) в supabase/migrations",
};

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(path.join(root, dir), { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (!SKIP_DIR.has(e.name)) walk(rel, out);
    } else out.push(rel);
  }
  return out;
}

const stripJsComments = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const stripSqlComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/--.*$/gm, "");

export function countSource(text) {
  const src = stripJsComments(text);
  let from = 0;
  for (const m of src.matchAll(/\.from\(/g)) {
    const before = src.slice(0, m.index).trimEnd();
    if (/\.storage$/.test(before)) continue; // storage.from — это счётчик storage
    if (NOT_SUPABASE.test(before)) continue;
    from++;
  }
  return {
    from,
    rpc: [...src.matchAll(/\.rpc\(/g)].length,
    storage: [...src.matchAll(/\.storage\b/g)].length,
  };
}

export function countCronSql(text) {
  return [...stripSqlComments(text).matchAll(/\bcron\.schedule\s*\(/gi)].length;
}

export function collect() {
  const totals = { from: 0, rpc: 0, storage: 0, cron: 0 };
  const perFile = { from: {}, rpc: {}, storage: {}, cron: {} };
  for (const dir of SRC_DIRS) {
    for (const rel of walk(dir)) {
      if (!SRC_EXT.test(rel) || TEST_FILE.test(rel) || isAllowedZone(rel) || rel === SELF) continue;
      const c = countSource(readFileSync(path.join(root, rel), "utf8"));
      for (const k of ["from", "rpc", "storage"]) {
        if (c[k]) {
          totals[k] += c[k];
          perFile[k][rel] = c[k];
        }
      }
    }
  }
  for (const rel of walk("supabase/migrations")) {
    if (!rel.endsWith(".sql")) continue;
    const n = countCronSql(readFileSync(path.join(root, rel), "utf8"));
    if (n) {
      totals.cron += n;
      perFile.cron[rel] = n;
    }
  }
  return { totals, perFile };
}

function main() {
  const { totals, perFile } = collect();
  if (process.argv.includes("--update")) {
    writeFileSync(baselinePath, JSON.stringify(totals, null, 2) + "\n");
    console.log("debt-baseline.json обновлён:", JSON.stringify(totals));
    return;
  }
  let baseline;
  try {
    baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
  } catch {
    console.error("✗ нет scripts/debt-baseline.json — создайте: node scripts/debt-check.mjs --update");
    process.exit(1);
  }
  let failed = false;
  const lower = [];
  for (const k of Object.keys(COUNTERS)) {
    const now = totals[k];
    const was = baseline[k];
    if (typeof was !== "number") {
      console.error(`✗ в debt-baseline.json нет счётчика «${k}»`);
      failed = true;
    } else if (now > was) {
      failed = true;
      console.error(`✗ долг переносимости вырос: ${COUNTERS[k]} — ${was} → ${now} (+${now - was})`);
      const top = Object.entries(perFile[k]).sort((a, b) => b[1] - a[1]).slice(0, 8);
      for (const [f, n] of top) console.error(`    ${f}: ${n}`);
    } else if (now < was) {
      lower.push(`${k} ${was} → ${now}`);
    } else {
      console.log(`✓ ${k}: ${now}`);
    }
  }
  if (failed) {
    console.error(
      "Новый код ходит в базу и хранилище только через порты (lib/db/**), без pg_cron и rpc — см. «Не наращивать долг переносимости» в AGENTS.md.",
    );
    process.exit(1);
  }
  if (lower.length) {
    console.log(`✓ долг уменьшился (${lower.join(", ")}). Зафиксируйте: node scripts/debt-check.mjs --update и закоммитьте scripts/debt-baseline.json`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
