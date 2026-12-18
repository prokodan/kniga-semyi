// [Л7-аудит] Экраны пути семьи по шагам сценария матрицы и счётчик «русских строк вне словаря» (как сторож
// lib/i18n/i18n.test.ts, но по всем экранам шага, а не только по уже переведённым).
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const CYR = /[А-Яа-яЁё]/;
/** Буквы казахского и украинского, которых нет в русском: строка с ними — не русская. */
const NOT_RU = /[әғқңөұүһіїєґ]/i;
/** Строка встроенной таблицы подписей по языкам («ru: "…"», «kk: "…"») — подпись уже переведена, это не «голая» строка. */
const LANG_ROW = /^\s*["']?(ru|kk|uk|ko|en|tr)["']?\s*:/;

/**
 * Строки кода с русским текстом вне словаря: кириллица вне комментариев, console.* и помеченных `i18n-ok` (правило сторожа
 * i18n), минус строки таблиц подписей по языкам и строки на казахском / украинском — чтобы не считать переведённое.
 */
export function bareRussian(src: string): number {
  const noBlocks = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return noBlocks
    .split("\n")
    .filter((text) => !text.includes("i18n-ok") && !text.includes("console."))
    .map((text) => text.replace(/^\s*\/\/.*$/, "").replace(/\s\/\/\s.*$/, ""))
    .filter((text) => CYR.test(text) && !NOT_RU.test(text) && !LANG_ROW.test(text)).length;
}

function walk(dir: string, out: string[] = []): string[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const n of names) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(n) && !/\.(test|spec|fixture)\./.test(n)) out.push(p);
  }
  return out;
}

export interface Step {
  /** Шаг сценария матрицы */
  step: string;
  /** Папки и файлы экранов шага (от корня репозитория) */
  paths: string[];
  /** Сколько русских строк вне словаря сейчас (18.12) — потолок: расти не должно */
  now: number;
  /** Issue, где ведётся перевод этих экранов */
  issue: string;
}

/** Файлы шага: файл — как есть, папка — все .ts / .tsx внутри (без тестов). */
export function filesOf(root: string, paths: readonly string[]): string[] {
  return paths.flatMap((p) => {
    const abs = path.join(root, p);
    return /\.tsx?$/.test(p) ? [abs] : walk(abs);
  });
}

export function count(root: string, paths: readonly string[]): { total: number; files: [string, number][] } {
  const files = filesOf(root, paths)
    .map((f) => [path.relative(root, f), bareRussian(readFileSync(f, "utf8"))] as [string, number])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  return { total: files.reduce((a, [, n]) => a + n, 0), files };
}
