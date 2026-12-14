// Д4b: генератор lib/book/pdf/brand.ts из public/brand/*.svg (знаки бренда для PDF v3).
// Запуск из корня репозитория: node lib/book/pdf/build-v3-brand.mjs
import { readFileSync, writeFileSync } from "node:fs";
const root = process.argv[2] ?? process.cwd();
function parse(file) {
  const svg = readFileSync(`${root}/public/brand/${file}`, "utf8");
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
  const transform = svg.match(/<g transform="([^"]+)"/)[1];
  const fill = svg.match(/<g[^>]*fill="([^"]+)"/)[1];
  const paths = [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1].replace(/\s+/g, " ").trim());
  return { viewBox, transform, fill, paths };
}
const items = { emblem: "kniga-semyi-emblem.svg", memoroots: "memoroots-wordmark.svg" };
let out = `// Знаки бренда для PDF книги v3 (Д4b, флаг design_v3) — контуры из public/brand (README дизайна v3 §3), чтобы PDF не читал
// SVG с диска (в функцию Vercel кладутся только шрифты). СГЕНЕРИРОВАНО из public/brand/*.svg — руками не править;
// совпадение с файлами проверяет lib/book/pdf/v3-brand.test.ts. Цвет — из файла, в PDF задаётся при печати.\n\n`;
out += `export interface BrandMark {\n  /** viewBox исходного SVG */\n  viewBox: string;\n  /** transform группы контуров */\n  transform: string;\n  /** цвет из файла */\n  fill: string;\n  paths: readonly string[];\n}\n\n`;
for (const [k, f] of Object.entries(items)) {
  const p = parse(f);
  out += `/** public/brand/${f} */\nexport const ${k.toUpperCase()}: BrandMark = ${JSON.stringify(p, null, 2)};\n\n`;
}
writeFileSync(`${root}/lib/book/pdf/brand.ts`, out.trimEnd() + "\n");
