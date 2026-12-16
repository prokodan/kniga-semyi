// Л2f: сборка индекса флагов lib/flags/defs/index.ts из файлов lib/flags/defs/<имя>.ts (без зависимостей).
//   npm run flags:gen            — пересобрать индекс
//   node scripts/flags-gen.mjs --check — только проверить (код возврата 1, если индекс устарел)
// Один флаг = один файл: новый флаг не трогает общий список, поэтому параллельные PR не конфликтуют в реестре.
// Индекс отсортирован по имени и закоммичен (его читают ~30 workflow с `npm ci --ignore-scripts`, типы `FlagName` — тоже из него).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DEFS_DIR = join(ROOT, "lib", "flags", "defs");
export const INDEX_FILE = join(DEFS_DIR, "index.ts");
export const NAME_RE = /^[a-z][a-z0-9_]*$/;

/** Имена флагов = имена файлов `<имя>.ts` в lib/flags/defs (кроме index.ts и файлов на `_`), по алфавиту. */
export function flagFiles(dir = DEFS_DIR) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".ts") && f !== "index.ts" && !f.startsWith("_") && !f.endsWith(".test.ts"))
    .map((f) => f.slice(0, -3))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/** Текст index.ts для списка имён. */
export function buildIndex(names) {
  for (const n of names) {
    if (!NAME_RE.test(n)) throw new Error(`lib/flags/defs/${n}.ts: имя флага — snake_case (${NAME_RE})`);
  }
  return [
    "// АВТОГЕНЕРАЦИЯ — не править руками: `npm run flags:gen` (scripts/flags-gen.mjs). Новый флаг = новый файл lib/flags/defs/<имя>.ts.",
    'import type { FlagInfo } from "../info";',
    ...names.map((n) => `import ${n} from "./${n}";`),
    "",
    "export const DEFS = {",
    ...names.map((n) => `  ${n},`),
    "} as const satisfies Record<string, FlagInfo>;",
    "",
  ].join("\n");
}

function main() {
  const text = buildIndex(flagFiles());
  const current = existsSync(INDEX_FILE) ? readFileSync(INDEX_FILE, "utf8") : "";
  if (process.argv.includes("--check")) {
    if (current !== text) {
      console.error("lib/flags/defs/index.ts устарел — запустите `npm run flags:gen` и закоммитьте результат.");
      process.exit(1);
    }
    console.log("flags:gen — индекс актуален");
    return;
  }
  if (current === text) console.log("flags:gen — без изменений");
  else {
    writeFileSync(INDEX_FILE, text);
    console.log(`flags:gen — записано lib/flags/defs/index.ts (${text.split("\n").filter((l) => l.startsWith("  ")).length} флагов)`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
