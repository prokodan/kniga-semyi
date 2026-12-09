// Чат 2C-5: правило «что доступно семье по источнику» и сторож — пять флагов читаются только через flagFor.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { flagFor } from "./source-flag";
import { availableBySource, SOURCE_GATED_FLAGS, sourceAllows } from "./source-rules";

const ENV = { ...process.env };
function withEnv(flagsOn: string, fn: () => void) {
  process.env.FLAGS_ON = flagsOn;
  try {
    fn();
  } finally {
    process.env = { ...ENV };
  }
}

describe("правило по источнику", () => {
  it("киоск и центр — без казахского, смены языков и «Сказки 2.0»; обычная семья — всё как было", () => {
    for (const n of SOURCE_GATED_FLAGS) {
      expect(availableBySource("kiosk")[n]).toBe(false);
      expect(availableBySource("center")[n]).toBe(false);
      expect(availableBySource("family")[n]).toBe(true);
    }
    expect(SOURCE_GATED_FLAGS).toEqual(["lang_kk", "spoken_kk", "spoken_mixed", "lang_change", "tales_v2"]);
  });

  it("остальные флаги источником не закрываются", () => {
    for (const n of ["book_nav", "consent_v2", "third_lang", "book_assembler", "family_tree"] as const) {
      expect(sourceAllows(n, "kiosk")).toBe(true);
      expect(sourceAllows(n, "center")).toBe(true);
    }
  });

  it("киоск закрыт даже при FLAGS_ON=* и без записи «!» в labs; семья — решают окружение и labs", () => {
    withEnv("*", () => {
      for (const n of SOURCE_GATED_FLAGS) {
        expect(flagFor(n, { familyId: "k", labs: [], source: "kiosk" })).toBe(false);
        expect(flagFor(n, { familyId: "k", labs: null, source: "center" })).toBe(false);
        expect(flagFor(n, { familyId: "f", labs: [], source: "family" })).toBe(true);
      }
    });
  });

  it("запись «!имя» у обычной семьи по-прежнему выключает флаг", () => {
    withEnv("*", () => {
      expect(flagFor("lang_kk", { familyId: "f", labs: ["!lang_kk"], source: "family" })).toBe(false);
      expect(flagFor("lang_kk", { familyId: "f", labs: [], source: "family" })).toBe(true);
    });
  });

  it("семья киоска с «!»-снимком и без него ведёт себя одинаково (SQL снятия «!» безопасен)", () => {
    const off = SOURCE_GATED_FLAGS.map((n) => `!${n}`);
    withEnv("*", () => {
      for (const n of SOURCE_GATED_FLAGS) {
        expect(flagFor(n, { familyId: "k", labs: off, source: "kiosk" })).toBe(flagFor(n, { familyId: "k", labs: [], source: "kiosk" }));
      }
    });
  });
});

// ── Сторож: прямой flag("lang_kk" …) вне правила — ошибка. Исключения — места, где семьи ещё нет или она точно «family». ──
const ROOT = join(__dirname, "..");
const ALLOWED = new Map<string, string>([
  ["lib/source-rules.ts", "само правило"],
  ["lib/source-flag.ts", "обёртка над flag()"],
  ["app/(family)/start/page.tsx", "форма /start: семьи ещё нет, источник — family"],
  ["app/api/families/route.ts", "создание семьи с /start, источник — family"],
  ["app/admin/tales/page.tsx", "подпись в админке: окружение без семьи"],
  ["scripts/repair-chapters.ts", "служебный скрипт, свой хелпер familyFlag"],
]);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (["node_modules", ".next", ".git", "e2e", "docs"].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

describe("сторож: пять флагов читаются только через flagFor", () => {
  it("нет прямых flag(\"lang_kk\" | \"spoken_kk\" | \"spoken_mixed\" | \"lang_change\" | \"tales_v2\")", () => {
    const re = /\bflag\(\s*"(lang_kk|spoken_kk|spoken_mixed|lang_change|tales_v2)"/;
    const bad: string[] = [];
    for (const file of walk(ROOT)) {
      const rel = relative(ROOT, file).split("\\").join("/");
      if (rel.startsWith("lib/flags/") || ALLOWED.has(rel)) continue;
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((l, i) => {
        if (re.test(l)) bad.push(`${rel}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });
});
