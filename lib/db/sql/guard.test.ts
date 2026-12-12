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

  // В2: пулер Supavisor в transaction mode (docs/REPOSITORY.md §2 п. 6, §4) — соединение выдаётся на транзакцию, состояние сессии
  // перетекает к чужим запросам. Сырой SQL живёт только в lib/db/sql/** (проверка выше), поэтому смотрим шаблоны sql`…` там.
  it("в сыром SQL нет состояния сессии: SET / RESET без LOCAL, set_config(…, false), advisory-замок сессии, LISTEN / NOTIFY, PREPARE, временные таблицы", () => {
    const SESSION: [RegExp, string][] = [
      [/\breset\s+\w+/i, "reset (это SET уровня сессии) — set local … none / default"],
      [/(^|;)\s*set\s+(?!local\b)(session\s+|role\b|time\s+zone\b|search_path\b|statement_timeout\b|\w+\s*(=|\bto\b))/i, "SET без LOCAL"],
      [/set_config\s*\([^)]*,\s*false\s*\)/i, "set_config(…, false) — только true (до конца транзакции)"],
      [/pg_(try_)?advisory_(un)?lock(_shared)?\s*\(/i, "advisory-замок сессии — pg_advisory_xact_lock"],
      [/\b(listen|unlisten|notify)\s+\w+/i, "LISTEN / NOTIFY"],
      [/\b(prepare\s+\w+\s+as|deallocate)\b/i, "именованный prepared statement"],
      [/\bcreate\s+(temp|temporary)\s+table\b/i, "временная таблица"],
    ];
    const bad: string[] = [];
    for (const f of ALL.filter((x) => x.startsWith("lib/db/sql/"))) {
      const src = readFileSync(path.join(ROOT, f), "utf8");
      for (const m of src.matchAll(/\bsql(?:<[^`>]*>)?`([^`]*)`/g)) {
        const text = m[1]!.replace(/\$\{[^}]*\}/g, "$x");
        for (const [re, why] of SESSION) if (re.test(text)) bad.push(`${f}: ${why}: ${text.trim().slice(0, 80)}`);
      }
    }
    expect(bad, "состояние сессии под пулером transaction mode запрещено (docs/REPOSITORY.md §2 п. 6)").toEqual([]);
  });

  it("сторож состояния сессии ловит запрещённое и пропускает разрешённое", () => {
    const sessionLike = /(^|;)\s*set\s+(?!local\b)(session\s+|role\b|time\s+zone\b|search_path\b|statement_timeout\b|\w+\s*(=|\bto\b))/i;
    expect(sessionLike.test("set role keystore_app")).toBe(true);
    expect(sessionLike.test("set time zone 'UTC'")).toBe(true);
    expect(sessionLike.test("set statement_timeout = 1000")).toBe(true);
    expect(sessionLike.test("set local role keystore_app")).toBe(false);
    expect(sessionLike.test("set local time zone 'UTC'")).toBe(false);
    expect(sessionLike.test("update public.families set write_locked_at = $x where id = $x")).toBe(false);
    expect(/\breset\s+\w+/i.test("reset role")).toBe(true);
    expect(/pg_(try_)?advisory_(un)?lock(_shared)?\s*\(/i.test("select pg_advisory_xact_lock(1)")).toBe(false);
    expect(/pg_(try_)?advisory_(un)?lock(_shared)?\s*\(/i.test("select pg_advisory_lock(1)")).toBe(true);
  });

  it("области берут Db через sqlFor(), а не getSql(): иначе путь не зависит от флага repo_sql", () => {
    const bad = ALL.filter((f) => !f.startsWith("lib/db/sql/")).filter((f) => /\bgetSql\(/.test(readFileSync(path.join(ROOT, f), "utf8")));
    expect(bad).toEqual([]);
  });
});
