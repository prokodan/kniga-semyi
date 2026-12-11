// Сводка docs/STATUS.md из записей чатов docs/status/<код>.md (#1103, решение Данила 11.12, чат Т10).
//
// Зачем: раньше каждый чат правил одну длинную строку зоны в docs/STATUS.md — при слиянии параллельных PR конфликт возникал
// три раза подряд, и каждый раз это был новый круг «влить main → CI заново». Теперь чаты STATUS.md не правят: каждый пишет
// СВОЙ файл docs/status/<код>.md (формат — docs/status/README.md), а этот скрипт собирает из них сводку.
//
//   node scripts/status-build.mjs            — собрать docs/STATUS.md (ночной workflow status-build или вручную)
//   node scripts/status-build.mjs --check    — только проверить записи docs/status/*.md (формат), STATUS.md не трогать
//
// Сборка детерминирована (без даты запуска): нет новых записей — файл не меняется, и ночной workflow не открывает PR.
// Шапка и «ручные» разделы — docs/status/_intro.md и docs/status/_footer.md; прежние строки зон (до 11.12) дословно лежат в
// docs/status/archive/<зона>.md.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export const ZONES = [
  ["Z1", "Запись и интервью"],
  ["Z2", "ИИ-конвейер"],
  ["Z3", "Глава, книга, QR"],
  ["Z4", "Демо-оплата и допы"],
  ["Z5", "АКНЦ"],
  ["Z6", "Платформа"],
];
/** Сколько последних записей зоны показывает сводка; остальные — в docs/status/ (список файлов). */
export const RECENT = 8;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const REQUIRED = ["code", "zone", "date", "title"];
const KEYS = new Set([...REQUIRED, "flag", "issues"]);

/**
 * Разобрать запись. Формат: строка `---`, затем строки `ключ: значение`, строка `---`, затем свободный текст (абзацы, списки).
 * Обязательны code, zone, date (ГГГГ-ММ-ДД), title; необязательны flag, issues. Имя файла без .md обязано совпадать с code.
 * Возвращает { ok: true, entry } или { ok: false, error }.
 */
export function parseEntry(file, text) {
  const stem = file.replace(/\.md$/, "");
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  if (lines[0] !== "---") return { ok: false, error: `${file}: нет шапки — файл должен начинаться со строки «---»` };
  const end = lines.indexOf("---", 1);
  if (end < 0) return { ok: false, error: `${file}: шапка не закрыта строкой «---»` };
  const meta = {};
  for (const line of lines.slice(1, end)) {
    if (!line.trim()) continue;
    const m = /^([a-z]+):\s*(.*)$/.exec(line);
    if (!m) return { ok: false, error: `${file}: строка шапки «${line}» — нужен формат «ключ: значение»` };
    if (!KEYS.has(m[1])) return { ok: false, error: `${file}: неизвестный ключ «${m[1]}» (можно: ${[...KEYS].join(", ")})` };
    meta[m[1]] = m[2].trim();
  }
  for (const k of REQUIRED) if (!meta[k]) return { ok: false, error: `${file}: в шапке нет «${k}»` };
  if (meta.code !== stem) return { ok: false, error: `${file}: code «${meta.code}» не совпадает с именем файла «${stem}»` };
  if (!ZONES.some(([z]) => z === meta.zone)) return { ok: false, error: `${file}: зона «${meta.zone}» — нужна одна из ${ZONES.map(([z]) => z).join(", ")}` };
  if (!DATE.test(meta.date) || Number.isNaN(Date.parse(`${meta.date}T00:00:00Z`))) return { ok: false, error: `${file}: дата «${meta.date}» — нужен формат ГГГГ-ММ-ДД` };
  const body = lines.slice(end + 1).join("\n").trim();
  if (!body) return { ok: false, error: `${file}: после шапки нет текста записи` };
  return { ok: true, entry: { code: meta.code, zone: meta.zone, date: meta.date, title: meta.title, flag: meta.flag ?? "", issues: meta.issues ?? "", body } };
}

/** Записи docs/status/*.md (кроме README.md, _intro.md, _footer.md и папки archive). Ошибки формата — списком. */
export function loadEntries(root) {
  const dir = path.join(root, "docs", "status");
  const entries = [];
  const errors = [];
  if (!existsSync(dir)) return { entries, errors };
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith(".md") || f === "README.md" || f.startsWith("_")) continue;
    const r = parseEntry(f, readFileSync(path.join(dir, f), "utf8"));
    if (r.ok) entries.push(r.entry);
    else errors.push(r.error);
  }
  return { entries, errors };
}

/** Новые сверху: дата по убыванию, при равной дате — код по возрастанию (порядок не зависит от ОС и локали). */
export function sortEntries(entries) {
  return [...entries].sort((a, b) => (a.date === b.date ? (a.code < b.code ? -1 : a.code > b.code ? 1 : 0) : a.date < b.date ? 1 : -1));
}

const dm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
const cell = (s) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
const link = (code) => `[${code}](status/${encodeURI(code)}.md)`;

/** Собрать текст docs/STATUS.md. intro / footer — содержимое _intro.md и _footer.md; archive — какие зоны имеют archive/<зона>.md. */
export function renderStatus({ entries, intro, footer, archive = [], recent = RECENT }) {
  const sorted = sortEntries(entries);
  const out = [];
  out.push("# Статус", "");
  out.push(
    "> Файл **собирает скрипт** `scripts/status-build.mjs` из записей `docs/status/<код>.md` — руками его не правят (#1103, решение Данила 11.12).",
    "> Свою запись пишешь в `docs/status/<код чата>.md` (формат и шаблон — [`docs/status/README.md`](status/README.md)); сводку обновляет ночной workflow `status-build` или `node scripts/status-build.mjs`.",
    "",
  );
  if (intro.trim()) out.push(intro.trim(), "");
  const newest = sorted[0];
  out.push(`**Последняя запись:** ${newest ? `${dm(newest.date)} · ${link(newest.code)} — ${cell(newest.title)}` : "пока нет"} · записей всего: ${sorted.length}`, "");
  out.push("## Зоны", "");
  for (const [z, name] of ZONES) {
    const mine = sorted.filter((e) => e.zone === z);
    out.push(`### ${z} ${name}`, "");
    if (mine.length === 0) {
      out.push("Записей по новой схеме пока нет.", "");
    } else {
      out.push("| Дата | Чат | Что сделано | Флаг | Issues |", "| --- | --- | --- | --- | --- |");
      for (const e of mine.slice(0, recent)) out.push(`| ${dm(e.date)} | ${link(e.code)} | ${cell(e.title)} | ${e.flag ? cell(e.flag) : "—"} | ${e.issues ? cell(e.issues) : "—"} |`);
      out.push("");
      if (mine.length > recent) out.push(`Ещё записей зоны: ${mine.length - recent} — список файлов в [\`docs/status/\`](status/).`, "");
    }
    if (archive.includes(z)) out.push(`Прежние записи зоны (до 11.12, дословно): [\`docs/status/archive/${z}.md\`](status/archive/${z}.md).`, "");
  }
  if (footer.trim()) out.push(footer.trim(), "");
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;
}

/** Прочитать шапку, хвост и архив, собрать сводку. */
export function buildStatus(root) {
  const dir = path.join(root, "docs", "status");
  const read = (f) => (existsSync(path.join(dir, f)) ? readFileSync(path.join(dir, f), "utf8") : "");
  const { entries, errors } = loadEntries(root);
  const archive = ZONES.map(([z]) => z).filter((z) => existsSync(path.join(dir, "archive", `${z}.md`)));
  return { errors, text: renderStatus({ entries, intro: read("_intro.md"), footer: read("_footer.md"), archive }) };
}

function main() {
  const root = process.cwd();
  const { errors, text } = buildStatus(root);
  if (errors.length > 0) {
    console.error(`status-build: ошибки в записях docs/status/ (${errors.length}):`);
    for (const e of errors) console.error(`  • ${e}`);
    process.exit(1);
  }
  if (process.argv.includes("--check")) {
    console.log("status-build: записи docs/status/*.md в порядке");
    return;
  }
  const target = path.join(root, "docs", "STATUS.md");
  const before = existsSync(target) ? readFileSync(target, "utf8") : "";
  if (before === text) {
    console.log("status-build: docs/STATUS.md уже актуален");
    return;
  }
  writeFileSync(target, text);
  console.log(`status-build: docs/STATUS.md собран (${text.length} знаков)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
