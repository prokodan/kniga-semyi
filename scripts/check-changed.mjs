// Л2f (#1300): быстрая проверка перед PR в чате — типы + тесты только по изменённым файлам (vitest --changed) + миграции,
// если менялись supabase/migrations. Полный `npm run check` (линтер, весь vitest, debt-check) идёт в CI до слияния.
//   npm run check:changed            — база: точка ветвления с origin/main (или origin/main)
//   CHECK_BASE=<ref> npm run check:changed
import { spawnSync } from "node:child_process";

const git = (...a) => spawnSync("git", a, { encoding: "utf8" });
const run = (title, cmd, args) => {
  console.log(`\n▶ ${title}`);
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) {
    console.error(`\n✖ check:changed: «${title}» упал (код ${r.status ?? r.signal})`);
    process.exit(r.status || 1);
  }
};

let base = process.env.CHECK_BASE;
if (!base) {
  const mb = git("merge-base", "HEAD", "origin/main");
  base = mb.status === 0 ? mb.stdout.trim() : "origin/main"; // мелкий (shallow) клон без общей истории: сравниваем с origin/main
}
if (git("rev-parse", "--verify", "--quiet", base).status !== 0) {
  console.error(`check:changed: нет ссылки «${base}». Выполните: git fetch --depth=50 origin main (или CHECK_BASE=<ref>).`);
  process.exit(2);
}
const changed = [
  ...git("diff", "--name-only", base).stdout.split("\n"),
  ...git("ls-files", "--others", "--exclude-standard").stdout.split("\n"),
].filter(Boolean);
console.log(`check:changed: база ${base.slice(0, 12)}, изменённых файлов: ${changed.length}`);

const migrations = changed.some((f) => f.startsWith("supabase/migrations/"));

run("Типы (tsc --noEmit)", "npx", ["tsc", "--noEmit"]);
run("Тесты по изменённым файлам (vitest --changed)", "npx", ["vitest", "run", "--changed", base, "--passWithNoTests"]);
if (migrations) run("Миграции в PGlite (db:check)", "node", ["scripts/check-migrations.mjs"]);
else console.log("\n· миграции не менялись — db:check пропущен");
console.log("\n✔ check:changed зелёный. Линтер, весь набор тестов и debt-check — в CI до слияния (npm run check — полный прогон).");
