// А3в: сторож правил docs/REPOSITORY.md §2. Драйвер (pg) и Kysely — только в lib/db/**; сырой SQL (`sql` из kysely,
// CompiledQuery.raw) — только в lib/db/sql/**; области ходят в базу запросами Kysely через sqlFor(). Тесты не считаются.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const DIRS = ["app", "lib", "components", "scripts"];
const SKIP = new Set(["node_modules", ".next", ".git"]);
const TEST = /\.(test|spec)\.[a-z]+$/;

function files(dir: string, out: string[] = []): string[] {
  let entries;
  try {
    entries = readdirSync(path.join(ROOT, dir), { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (!SKIP.has(e.name)) files(rel, out);
    } else if (/\.(ts|tsx|mts|mjs|js)$/.test(rel) && !TEST.test(rel)) out.push(rel);
  }
  return out;
}

const ALL = DIRS.flatMap((d) => files(d));
const imports = (src: string, mod: string) => new RegExp(`from\\s+["']${mod}["']|require\\(["']${mod}["']\\)|import\\(["']${mod}["']\\)`).test(src);

describe("слой запросов: где можно драйвер и сырой SQL", () => {
  it("pg и kysely импортируются только в lib/db/**", () => {
    const bad = ALL.filter((f) => !f.startsWith("lib/db/")).filter((f) => {
      const s = readFileSync(path.join(ROOT, f), "utf8");
      return imports(s, "pg") || imports(s, "kysely") || /from\s+["']kysely\//.test(s);
    });
    expect(bad, "драйвер и Kysely — только в lib/db/** (docs/REPOSITORY.md §2)").toEqual([]);
  });

  it("сырой SQL (sql`…`, CompiledQuery.raw) — только в lib/db/sql/**", () => {
    const bad = ALL.filter((f) => f.startsWith("lib/db/") && !f.startsWith("lib/db/sql/")).filter((f) => {
      const s = readFileSync(path.join(ROOT, f), "utf8");
      return /import\s*\{[^}]*\bsql\b[^}]*\}\s*from\s*["']kysely["']/.test(s) || /CompiledQuery\.raw|sql\.raw\(/.test(s);
    });
    expect(bad, "сырой SQL в области — вынесите помощник в lib/db/sql (docs/REPOSITORY.md §2)").toEqual([]);
  });

  it("области берут Db через sqlFor(), а не getSql(): иначе путь не зависит от флага repo_sql", () => {
    const bad = ALL.filter((f) => !f.startsWith("lib/db/sql/")).filter((f) => /\bgetSql\(/.test(readFileSync(path.join(ROOT, f), "utf8")));
    expect(bad).toEqual([]);
  });
});
