// Б1 (#1877): сводка прогона — что прошло, что упало, где снимок. Обычный JS: job svod идёт без npm ci.
//   node e2e/osmotr/svod.mjs <папка со снимками> [--readme]   — печатает таблицы в лог и в Summary; --readme — ещё и README.md
import { appendFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const walk = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)])) : []);
const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
const MARK = { прошёл: "✅", упал: "❌", "не закончен": "⏱" };

/** Снимки есть, отчёта нет: сценарий шёл, но чем кончилось — неизвестно. Молчать об этом нельзя, считаем упавшим. */
function orphans(root) {
  const files = walk(root);
  const dirs = new Set(files.filter((f) => f.endsWith(".jpg")).map((f) => path.dirname(f)));
  return [...dirs].filter((d) => !files.includes(path.join(d, "steps.json"))).map((d) => {
    const dir = path.relative(root, d).split(path.sep).join("/");
    const device = dir.split("/")[0];
    return { dir, row: { scenario: path.basename(d), file: dir, role: "—", device, deviceTitle: device, place: "", attempt: 1, status: "упал", books: [], site: [], steps: [], lost: true } };
  });
}

/** Сценарии из папки: { row, dir }. Шаг «идёт» значит, что время вышло или браузер закрылся. */
export function collect(root) {
  const found = walk(root)
    .filter((f) => path.basename(f) === "steps.json")
    .map((f) => {
      const row = JSON.parse(readFileSync(f, "utf8"));
      if (row.status === "идёт") row.status = "не закончен";
      for (const s of row.steps) if (s.status === "идёт") s.status = "не закончен";
      return { row, dir: path.relative(root, path.dirname(f)).split(path.sep).join("/") };
    });
  return [...found, ...orphans(root)]
    .sort((a, b) => a.row.scenario.localeCompare(b.row.scenario, "ru") || a.row.device.localeCompare(b.row.device) || a.row.attempt - b.row.attempt);
}

/** Итог сценария на устройстве — по последней попытке. */
export function totals(all) {
  const last = new Map();
  for (const x of all) last.set(`${x.row.file}|${x.row.scenario}|${x.row.device}`, x);
  const items = [...last.values()];
  return {
    items,
    passed: items.filter((x) => x.row.status === "прошёл"),
    failed: items.filter((x) => x.row.status !== "прошёл"),
    retried: items.filter((x) => x.row.status === "прошёл" && x.row.attempt > 1),
  };
}

export function render(all, head = {}) {
  const t = totals(all);
  const lost = head["Не дошло до снимков"];
  const out = [`# Осмотр: ${t.failed.length ? "есть упавшие шаги" : lost ? "часть устройств не дошла" : t.items.length ? "всё прошло" : "ни один сценарий не шёл"}`, ""];
  for (const [k, v] of Object.entries(head)) if (v) out.push(`- **${k}:** ${v}`);
  out.push(`- **Сценарий × устройство:** ${t.items.length}, прошло ${t.passed.length}, не прошло ${t.failed.length}${t.retried.length ? `, со второй попытки ${t.retried.length}` : ""}`);
  const books = [...new Set(all.flatMap((x) => x.row.books))];
  if (books.length && all.some((x) => x.row.place !== "mock")) out.push(`- **Книги прогона на staging (удалить):** ${books.join(", ")}`);
  if (t.failed.length) {
    out.push("", "## Не прошло", "", "| Сценарий | Устройство | Шаг | Что случилось | Снимок |", "| --- | --- | --- | --- | --- |");
    for (const { row, dir } of t.failed) {
      const bad = row.steps.filter((s) => s.status !== "прошёл");
      if (!bad.length) out.push(`| ${cell(row.scenario)} | ${row.device} | — | ${row.lost ? "отчёт потерян, есть только снимки — смотрите лог задания" : "упал до первого шага или между шагами"} | ${dir} |`);
      for (const s of bad) out.push(`| ${cell(row.scenario)} | ${row.device} | ${s.n}. ${cell(s.title)} | ${cell(s.error ?? s.status).slice(0, 300)} | ${s.shots[0] ? `${dir}/${s.shots[0]}` : "нет"} |`);
    }
  }
  out.push("", "## Все шаги");
  for (const { row, dir } of all) {
    out.push("", `### ${MARK[row.status] ?? "•"} ${row.scenario} — ${row.deviceTitle}${row.attempt > 1 ? `, попытка ${row.attempt}` : ""}`, "", `Роль: ${row.role} · папка \`${dir}\``, "", "| № | Шаг | Итог | Время | Снимки | Замечания |", "| --- | --- | --- | --- | --- | --- |");
    for (const s of row.steps) out.push(`| ${s.n} | ${cell(s.title)} | ${MARK[s.status] ?? ""} ${s.status} | ${(s.ms / 1000).toFixed(1)} с | ${s.shots.map((x) => `[${x.replace(/\.jpg$/, "")}](${dir}/${x})`).join(" ")} | ${cell(s.remarks.join("; "))} |`);
    if (row.site.length) out.push("", "Сайт сообщал:", ...row.site.map((l) => `- ${cell(l)}`));
  }
  return `${out.join("\n")}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.argv[2] ?? "osmotr-out";
  const all = collect(root);
  const md = render(all, {
    Прогон: process.env.OSM_RUN_URL,
    Место: process.env.OSM_PLACE,
    "Версия продукта": process.env.OSM_SHA?.slice(0, 7),
    "Сценарии с ветки": process.env.OSM_REF,
    "Не дошло до снимков": process.env.OSM_LOST,
  });
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md.slice(0, 900_000));
  if (process.argv.includes("--readme")) writeFileSync(path.join(root, "README.md"), md);
}
