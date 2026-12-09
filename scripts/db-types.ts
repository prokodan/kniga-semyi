// А3в: типы схемы для Kysely из миграций (PGlite, без доступа к базе) → lib/db/sql/schema.ts.
//   npm run db:types            — записать
//   npm run db:types -- --check — сверить (то же делает тест lib/db/sql/schema.test.ts в npm run check)
// Новая миграция с таблицей / колонкой → npm run db:types и закоммитить schema.ts в том же PR.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { readSchema, renderSchema } from "@/lib/db/sql/codegen";
import { migratedPglite } from "@/lib/db/sql/testing/pglite";

export const SCHEMA_PATH = path.join(process.cwd(), "lib", "db", "sql", "schema.ts");

export async function generate(): Promise<string> {
  const pg = await migratedPglite();
  try {
    const { cols, enums } = await readSchema(pg);
    return renderSchema(cols, enums);
  } finally {
    await pg.close();
  }
}

async function main() {
  const text = await generate();
  if (process.argv.includes("--check")) {
    const cur = readFileSync(SCHEMA_PATH, "utf8");
    if (cur !== text) {
      console.error("✗ lib/db/sql/schema.ts устарел — npm run db:types и закоммитьте");
      process.exit(1);
    }
    console.log("✓ lib/db/sql/schema.ts совпадает с миграциями");
    return;
  }
  writeFileSync(SCHEMA_PATH, text);
  console.log(`lib/db/sql/schema.ts: ${text.split("\n").filter((l) => l.startsWith("export interface ")).length - 1} таблиц`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) void main();
