// П3 № 6: сторож готовой сборки — в браузер уходит словарь одного языка. Запуск после `npm run build` (ci-build):
//   node scripts/one-language.mjs
// Падает, если: файл JS несёт строки двух языков; словарь подключён к странице сразу, а не отложенным куском; словаря языка в
// сборке нет вовсе (подмена dicts.ts → dicts.browser.ts сломалась). По исходникам то же проверяет lib/i18n/one-language.test.ts.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const root = process.cwd();
const next = path.join(root, ".next");
const LANGS = ["ru", "en", "kk", "ko", "uk", "tr"];
const MANY = 20; // столько строк языка в одном файле — это уже словарь, а не раздел listen или six.ts

if (!existsSync(path.join(next, "static/chunks"))) {
  console.error("one-language: нет .next/static/chunks — сначала npm run build");
  process.exit(1);
}

const walk = (dir, ok) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name), ok) : ok(e.name) ? [path.join(dir, e.name)] : []));

/** Приметы языка: длинные строки словаря без кавычек и экранирования, которых нет в других языках. */
const words = Object.fromEntries(
  LANGS.map((l) => {
    const files = walk(path.join(root, "lib/i18n/dict", l), (n) => n.endsWith(".ts") && n !== "listen.ts" && n !== "phrases.ts");
    return [l, new Set(files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/^\s*"[\w.-]+":\s*"([^"\\{}]{25,120})",?$/gm)].map((m) => m[1])))];
  }),
);
const marks = Object.fromEntries(LANGS.map((l) => [l, [...words[l]].filter((s) => LANGS.every((o) => o === l || !words[o].has(s))).slice(0, 400)]));

const errors = [];
const home = {};
for (const file of walk(path.join(next, "static/chunks"), (n) => n.endsWith(".js"))) {
  const js = readFileSync(file, "utf8");
  const name = path.relative(next, file).split(path.sep).join("/");
  const langs = LANGS.filter((l) => {
    let n = 0;
    for (const s of marks[l]) if (js.includes(s) && ++n >= MANY) return true;
    return false;
  });
  if (langs.length > 1) errors.push(`${name}: строки сразу нескольких языков (${langs.join(", ")})`);
  for (const l of langs) (home[l] ??= []).push({ name, kb: Math.round(gzipSync(js).length / 1024) });
}
for (const l of LANGS) {
  if (marks[l].length < MANY * 2) errors.push(`мало примет языка ${l}: ${marks[l].length} — проверьте разбор словаря`);
  if (!home[l]) errors.push(`словаря ${l} нет ни в одном файле сборки`);
}

// файлы, которые страница качает сразу
const dictFiles = new Set(Object.values(home).flat().map((x) => x.name));
const eager = new Set();
for (const m of walk(path.join(next, "server/app"), (n) => n.endsWith("_client-reference-manifest.js"))) {
  for (const [, f] of readFileSync(m, "utf8").matchAll(/(static\/chunks\/[^"\\]+\.js)/g)) if (dictFiles.has(f)) eager.add(f);
}
const main = JSON.parse(readFileSync(path.join(next, "build-manifest.json"), "utf8")).rootMainFiles ?? [];
for (const f of main) if (dictFiles.has(f)) eager.add(f);
for (const f of eager) errors.push(`${f}: словарь подключён к странице сразу, а не по языку`);

if (errors.length) {
  console.error(`one-language: в браузер уходит лишний язык (lib/i18n/dicts.browser.ts)\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(`one-language: ок · КБ gzip на язык: ${LANGS.map((l) => `${l} ${home[l].reduce((s, x) => s + x.kb, 0)}`).join(" · ")}`);
