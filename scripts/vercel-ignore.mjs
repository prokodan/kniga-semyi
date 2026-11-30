// #402: меньше выкладок Vercel (Hobby — лимит выкладок в сутки, 28.11 упёрлись: #400).
// Vercel → Ignored Build Step = `node scripts/vercel-ignore.mjs` (vercel.json → ignoreCommand).
// Код выхода: 0 — сборку НЕ делать (в Vercel: «Canceled» · «Ignored Build Step»), 1 — собирать.
// Запускается до npm install — только встроенные модули Node.
//
// Не собираем, если:
//   • превью ветки quality/* — её проверяет eval в Actions (staging), сайт превью не нужен;
//   • изменены только файлы без влияния на сайт: docs/**, *.md в корне, .github/**, eval/golden/**,
//     eval/reviews/**/*.md (а .ts в eval/reviews — код: его импортирует /admin/reviews).
// Всё остальное (код, prompts/*.md, content, fixtures, …) — собираем. Любая неясность (нет git, нет базы для
// сравнения, пустой список, ошибка) — тоже собираем: лишняя сборка дешевле, чем прод без кода.
// Принудительно собрать: в сообщении последнего коммита — «[vercel build]».
//
// Те же правила читает smoke (`--last-built`): какой коммит main прод обязан показывать в /api/health.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

/** Файл не влияет на сайт (его изменение не требует сборки). */
export function isNoBuildPath(file) {
  const f = String(file).replace(/^\.\/+/, "");
  if (!f) return false;
  if (f.startsWith("docs/")) return true;
  if (f.startsWith(".github/")) return true;
  if (/^[^/]+\.md$/i.test(f)) return true; // README.md, AGENTS.md… (но не prompts/*.md)
  if (f.startsWith("eval/golden/")) return true;
  if (f.startsWith("eval/reviews/") && /\.md$/i.test(f)) return true;
  return false;
}

/**
 * Решение по сборке.
 * @param {{ env?: string, ref?: string, files?: string[] | null, message?: string }} input
 *   env — VERCEL_ENV (production | preview), ref — ветка, files — изменённые файлы (null — не удалось узнать).
 * @returns {{ build: boolean, reason: string }}
 */
export function decide({ env, ref, files, message }) {
  if (message && /\[vercel build\]/i.test(message)) return { build: true, reason: "в коммите [vercel build]" };
  if (env !== "production" && ref && ref.startsWith("quality/")) {
    return { build: false, reason: `ветка ${ref}: превью не нужно — PR quality/* проверяет eval в Actions (staging)` };
  }
  if (!files) return { build: true, reason: "не удалось узнать изменённые файлы — собираем на всякий случай" };
  if (files.length === 0) return { build: true, reason: "изменений нет (повторная выкладка) — собираем" };
  const code = files.filter((f) => !isNoBuildPath(f));
  if (code.length === 0) {
    return { build: false, reason: `только docs / .md / .github / eval-данные (${files.length} ${files.length === 1 ? "файл" : "файлов"})` };
  }
  const shown = code.slice(0, 5).join(", ") + (code.length > 5 ? ` и ещё ${code.length - 5}` : "");
  return { build: true, reason: `изменён код: ${shown}` };
}

function git(args, timeout = 20_000) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout }).trim();
}

const hasCommit = (sha) => {
  try {
    git(["cat-file", "-e", `${sha}^{commit}`]);
    return true;
  } catch {
    return false;
  }
};

const diffFiles = (base, head = "HEAD") =>
  git(["diff", "--name-only", "--no-renames", base, head]).split("\n").map((s) => s.trim()).filter(Boolean);

/**
 * Изменённые файлы относительно последней успешной выкладки этой ветки (VERCEL_GIT_PREVIOUS_SHA).
 * Vercel клонирует неглубоко — коммит догружаем; не вышло — сравниваем с родителем HEAD (squash-слияние = один коммит).
 * @returns {{ files: string[] | null, base: string }}
 */
export function changedFiles(previousSha) {
  const prev = (previousSha ?? "").trim();
  if (prev && /^[0-9a-f]{7,40}$/i.test(prev)) {
    if (!hasCommit(prev)) {
      try {
        git(["fetch", "--quiet", "--depth=1", "origin", prev], 30_000);
      } catch {
        /* нет доступа к origin — ниже запасной путь */
      }
    }
    if (hasCommit(prev)) return { files: diffFiles(prev), base: `последняя выкладка ${prev.slice(0, 7)}` };
  }
  if (hasCommit("HEAD^")) return { files: diffFiles("HEAD^"), base: "родитель HEAD (прошлой выкладки нет в клоне)" };
  return { files: null, base: "—" };
}

/**
 * Для smoke: самый свежий коммит из списка (новые → старые), на котором Vercel собирал бы прод.
 * @param {{ sha: string, files: string[], message?: string }[]} commits
 * @returns {string | null}
 */
export function lastBuiltCommit(commits) {
  for (const c of commits) {
    if (decide({ env: "production", ref: "main", files: c.files, message: c.message }).build) return c.sha;
  }
  return null;
}

function cliLastBuilt(depth) {
  const shas = git(["log", "--format=%H", `-n${depth}`]).split("\n").filter(Boolean);
  const commits = shas.map((sha) => {
    let files = null;
    if (hasCommit(`${sha}^`)) files = diffFiles(`${sha}^`, sha);
    return { sha, files, message: git(["log", "-1", "--format=%B", sha]) };
  });
  // Без родителя (край неглубокого клона) files = null → decide() скажет «собирать»: дальше не уходим.
  const sha = lastBuiltCommit(commits);
  // Все коммиты main, которые могут стоять в проде: от HEAD до последнего «собираемого» включительно.
  const idx = sha ? shas.indexOf(sha) : shas.length - 1;
  process.stdout.write(shas.slice(0, idx + 1).join("\n") + "\n");
}

function cliVercel() {
  const env = process.env.VERCEL_ENV ?? "";
  const ref = process.env.VERCEL_GIT_COMMIT_REF ?? "";
  let message = "";
  let files = null;
  let base = "—";
  try {
    message = git(["log", "-1", "--format=%B"]);
  } catch {
    /* ignore */
  }
  try {
    ({ files, base } = changedFiles(process.env.VERCEL_GIT_PREVIOUS_SHA));
  } catch {
    files = null;
  }
  const { build, reason } = decide({ env, ref, files, message });
  console.log(`[vercel-ignore #402] ${env || "?"} · ${ref || "?"} · сравнение: ${base}`);
  console.log(`[vercel-ignore #402] ${build ? "✅ собираем" : "⏭️ сборку пропускаем"} — ${reason}`);
  process.exit(build ? 1 : 0);
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  try {
    const i = process.argv.indexOf("--last-built");
    if (i >= 0) cliLastBuilt(Number(process.argv[i + 1]) || 30);
    else cliVercel();
  } catch (e) {
    if (process.argv.includes("--last-built")) {
      console.error(String(e));
      process.exit(2);
    }
    console.log(`[vercel-ignore #402] ошибка (${e instanceof Error ? e.message : e}) — собираем`);
    process.exit(1);
  }
}
