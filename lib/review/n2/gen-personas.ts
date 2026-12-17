// Л4d: собрать lib/review/n2/personas.gen.ts из eval/personas/langs/*.md — персонажи «Языков двумя путями» (Л2b-2) в бандле
// функции (на Vercel файлов eval/ рядом с функцией нет). Запуск: npx tsx lib/review/n2/gen-personas.ts. Расхождение ловит
// тест personas.test.ts.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export const PERSONAS_DIR = path.join(process.cwd(), "eval", "personas", "langs");
export const GEN_PATH = path.join(process.cwd(), "lib", "review", "n2", "personas.gen.ts");

export function renderPersonas(dir = PERSONAS_DIR): string {
  const files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
  const body = files.map((f) => `  ${JSON.stringify(f.replace(/\.md$/, ""))}: ${JSON.stringify(readFileSync(path.join(dir, f), "utf8"))},`).join("\n");
  return `// СГЕНЕРИРОВАНО: npx tsx lib/review/n2/gen-personas.ts (← eval/personas/langs/*.md). Руками не править.
// Вымышленные персонажи eval «Языки двумя путями» (Л2b-2): по два на kk, ko, en, uk. Живых семей здесь нет и не будет.
export const LANG_PERSONA_MD: Readonly<Record<string, string>> = {
${body}
};
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  writeFileSync(GEN_PATH, renderPersonas());
  console.log(`${path.relative(process.cwd(), GEN_PATH)}: готово`);
}
