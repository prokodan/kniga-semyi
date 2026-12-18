#!/usr/bin/env node
// Л1b (#1270): покрытие словарей интерфейса — % ключей ru, переведённых в каждом языке, по файлу раздела.
// Отчёт, не проверка: код выхода всегда 0 (сборку не блокирует). Источник ключей — lib/i18n/dict/ru/<раздел>.ts;
// перевод — lib/i18n/dict/<язык>/<раздел>.ts. Фразы из данных (phrases.ts) сверяются со списком en/phrases.ts.
//
//   npm run i18n:coverage            — таблица по языкам и разделам + недостающие ключи
//   npm run i18n:coverage -- --json  — то же в JSON (для заметок PR и Л2)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DICT = path.join(ROOT, "lib/i18n/dict");
const LANGS = ["en", "kk", "ko", "uk", "tr"];

/** Ключи объекта словаря: строки вида `  "ключ":` или `  ключ:` в начале строки (формат файлов dict/*). */
function keysOf(file) {
  if (!existsSync(file)) return new Set();
  const src = readFileSync(file, "utf8").replace(/^\s*\/\/.*$/gm, "");
  const out = new Set();
  for (const m of src.matchAll(/^\s+(?:"((?:[^"\\]|\\.)*)"|([A-Za-z_$][\w$]*)):/gm)) out.add(m[1] ?? m[2]);
  return out;
}

const sections = readdirSync(path.join(DICT, "ru"))
  .filter((f) => f.endsWith(".ts"))
  .map((f) => f.replace(/\.ts$/, ""))
  .sort();

const report = { langs: {}, phrases: {} };
for (const lang of LANGS) {
  const bySection = {};
  let have = 0;
  let total = 0;
  for (const s of sections) {
    const ru = keysOf(path.join(DICT, "ru", `${s}.ts`));
    const tr = keysOf(path.join(DICT, lang, `${s}.ts`));
    const missing = [...ru].filter((k) => !tr.has(k));
    bySection[s] = { total: ru.size, have: ru.size - missing.length, missing };
    have += ru.size - missing.length;
    total += ru.size;
  }
  report.langs[lang] = { have, total, pct: total ? Math.round((have / total) * 1000) / 10 : 100, sections: bySection };
}
const enPhrases = keysOf(path.join(DICT, "en", "phrases.ts"));
for (const lang of LANGS.filter((l) => l !== "en")) {
  const tr = keysOf(path.join(DICT, lang, "phrases.ts"));
  report.phrases[lang] = { have: [...enPhrases].filter((k) => tr.has(k)).length, total: enPhrases.size, missing: [...enPhrases].filter((k) => !tr.has(k)) };
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const pct = (h, t) => (t ? `${Math.round((h / t) * 100)}%` : "—");
  console.log(`Покрытие словарей интерфейса (источник ключей — ru)\n`);
  console.log(["раздел".padEnd(10), ...LANGS.map((l) => l.padStart(12))].join(" "));
  for (const s of sections) {
    const row = LANGS.map((l) => {
      const x = report.langs[l].sections[s];
      return `${pct(x.have, x.total)} ${x.have}/${x.total}`.padStart(12);
    });
    console.log([s.padEnd(10), ...row].join(" "));
  }
  console.log(["итого".padEnd(10), ...LANGS.map((l) => `${report.langs[l].pct}% ${report.langs[l].have}/${report.langs[l].total}`.padStart(12))].join(" "));
  console.log(["фразы".padEnd(10), "(эталон)".padStart(12), ...LANGS.slice(1).map((l) => `${report.phrases[l].have}/${report.phrases[l].total}`.padStart(12))].join(" "));
  for (const l of LANGS) {
    const miss = Object.entries(report.langs[l].sections).flatMap(([s, x]) => x.missing.map((k) => `${s}: ${k}`));
    const missP = report.phrases[l]?.missing ?? [];
    if (!miss.length && !missP.length) continue;
    console.log(`\n${l} — нет перевода (показывается по-русски):`);
    for (const m of miss) console.log(`  ${m}`);
    for (const m of missP) console.log(`  фраза: ${m}`);
  }
}
