// Ц1, СТОРОЖ (docs/v3/CENTERS.md §3.4): «книги центра» = «все книги с source = kiosk» не должно вернуться в код. Проверяет исходники.
// База с тремя центрами — lib/db/centers/isolation.db.test.ts.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { BOOKS_BY_KEY } from "@/lib/db/centers/books/types";
import { MONEY_BY_KEY } from "@/lib/db/centers/money/types";
import { APPLY_BY_KEY } from "@/lib/db/centers/apply/types";
import { CARE_BY_KEY } from "@/lib/db/centers/care/types";
import { DESK_BY_KEY } from "@/lib/db/centers/desk/types";
import { HANDOVER_BY_KEY } from "@/lib/db/centers/handover/types";
import { TABLET_BY_KEY } from "@/lib/db/centers/kiosk/types";
import { CENTER_BY_FAMILY } from "@/lib/db/centers/types";

vi.mock("server-only", () => ({}));

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");
const files = (dir: string): string[] =>
  readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) return files(p);
    return /\.tsx?$/.test(e.name) && !/\.(test|spec)\.tsx?$/.test(e.name) && !p.includes("/testing/") ? [p] : [];
  });
/** Без комментариев: слова в пояснениях запросом не бывают. */
const code = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1");

/** Прямой вопрос «это киоск?» вместо «чья это книга». */
const RAW = /\bsource["'`]?\]?\)?\s*(?:[!=]==?|,\s*["'`]=["'`]\s*,|,)\s*["'`]kiosk["'`]/;

/**
 * Где он разрешён:
 *  • lib/centers/books.ts, lib/db/centers/** — само правило;
 *  • адаптеры supabase-js и прежний путь киоска — работают только с выключенным centers_v1 (с включённым — supabase-off.ts).
 */
const ALLOWED = new Set([
  "lib/centers/books.ts",
  "lib/source-rules.ts", // А2: правило по источнику открывает допы книге АКНЦ
  "lib/db/centers/query.ts",
  "lib/db/centers/sql.ts",
  "lib/db/centers/handover/sql.ts",
  "lib/db/move/center.ts", // #1879: сама ставит и снимает пометку kiosk при переезде, книг по ней не ищет
  "lib/db/api/kiosk/sql.ts",
  "lib/db/api/kiosk/supabase.ts",
  "lib/db/api/center/supabase.ts",
  "lib/db/api/archive/supabase.ts",
  "lib/db/book/supabase.ts",
]);

describe("сторож: книга центра — только через centerOf", () => {
  it("в app, components, lib нет сравнений source с «kiosk» вне белого списка, и список не протух", () => {
    const hits = ["app", "components", "lib"].flatMap(files).filter((p) => RAW.test(code(read(p))));
    expect(hits.filter((p) => !ALLOWED.has(p))).toEqual([]);
    expect([...ALLOWED].filter((p) => !hits.includes(p))).toEqual([]);
  });

  it("правило ловит все способы написать это условие", () => {
    for (const bad of [`f.source === "kiosk"`, `f.source !== 'kiosk'`, `.where("source", "=", "kiosk")`, `.where("families.source", "=", "kiosk")`, `.eq("source", "kiosk")`, `f["source"] == "kiosk"`])
      expect(RAW.test(code(bad)), bad).toBe(true);
    for (const ok of [`isKioskSource(f.source)`, `source: kiosk ? "kiosk" : "family"`, `mode === "kiosk"`, `// source === "kiosk"`]) expect(RAW.test(code(ok)), ok).toBe(false);
  });

  it("прежний путь киоска в общем файле помечен «centers_v1: off»", () => {
    const src = read("lib/db/api/kiosk/sql.ts");
    const at = src.indexOf('.where("source", "=", "kiosk")');
    expect(src.slice(0, at)).toContain("// centers_v1: off");
    expect(src.indexOf('.where("source", "=", "kiosk")', at + 1)).toBe(-1);
  });
});

/** Методы интерфейса: имя → имя первого аргумента. */
function firstArgs(src: string, name: string): Record<string, string | null> {
  const body = new RegExp(`export interface ${name} \\{([\\s\\S]*?)\\n\\}`).exec(src)?.[1];
  if (!body) throw new Error(`нет интерфейса ${name}`);
  return Object.fromEntries([...code(body).matchAll(/^ {2}(\w+)\((?:(\w+)\??:)?/gm)].map((m) => [m[1]!, m[2] ?? null]));
}

describe("сторож: первый аргумент — центр, без значения по умолчанию", () => {
  it.each([
    ["lib/db/centers/types.ts", "CenterStore", [...CENTER_BY_FAMILY] as string[]],
    ["lib/db/centers/desk/types.ts", "DeskStore", [...DESK_BY_KEY]],
    ["lib/db/centers/books/types.ts", "CenterBooksStore", [...BOOKS_BY_KEY]],
    ["lib/db/centers/kiosk/types.ts", "TabletStore", [...TABLET_BY_KEY]],
    ["lib/db/centers/handover/types.ts", "HandoverStore", [...HANDOVER_BY_KEY]],
    ["lib/db/centers/apply/types.ts", "ApplyStore", [...APPLY_BY_KEY]],
    ["lib/db/centers/money/types.ts", "MoneyStore", [...MONEY_BY_KEY]],
    ["lib/db/centers/care/types.ts", "CareStore", [...CARE_BY_KEY]],
    ["lib/db/api/kiosk/core.ts", "KioskStore", []],
    ["lib/db/api/center/core.ts", "CenterSource", []],
    ["lib/db/api/archive/core.ts", "ArchiveSource", []],
  ])("%s", (file, name, byFamily) => {
    const args = firstArgs(read(file), name);
    expect(Object.keys(args).length).toBeGreaterThan(2);
    expect(Object.entries(args).filter(([m, a]) => a !== "orgId" && !byFamily.includes(m))).toEqual([]);
    expect(byFamily.filter((m) => !(m in args))).toEqual([]);
  });

  it("ни одна реализация не подставляет АКНЦ сама", () => {
    const dirs = ["lib/db/centers", "lib/db/api/kiosk", "lib/db/api/center", "lib/db/api/archive", "app/api/kiosk", "app/api/center", "app/kiosk", "app/center"];
    expect(dirs.flatMap(files).filter((p) => /orgId\??(?::[^,)=]+)?\s*=\s*(?:AKNC|["'`])/.test(code(read(p))))).toEqual([]);
  });
});
