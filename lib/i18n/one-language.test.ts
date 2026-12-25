// П3 № 6: в браузер уходит словарь ОДНОГО языка — того, на котором страница. Раньше общий кусок кода нёс все шесть (≈ 440 КБ gzip
// из 600). Вернуть их легко и незаметно: хватает одного обычного import словаря в клиентском коде. Этот тест обходит импорты всех
// "use client"-файлов; то же по готовой сборке проверяет scripts/one-language.mjs (ci-build).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "@/next.config";
import { dictOf, phrasesOf } from "./dicts";
import type { Key } from "./dict/ru";
import { LOCALES } from "./locales";
import { six, SIX_KEYS } from "./six";
import { translate } from "./translate";

const ROOT = process.cwd();
const rel = (f: string) => path.relative(ROOT, f);

function sources(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) sources(p, out);
    else if (/\.tsx?$/.test(e.name) && !/\.(test|spec)\./.test(e.name)) out.push(p);
  }
  return out;
}

function resolve(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? path.join(ROOT, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null;
  if (!base) return null;
  // браузерная сборка: next.config.ts → turbopack.resolveAlias
  if (rel(base) === "lib/i18n/dicts") return spec.startsWith("@/") ? `${base}.browser.ts` : `${base}.ts`;
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((f) => existsSync(f) && statSync(f).isFile()) ?? null;
}

/** Что файл тянет сразу (не типы и не отложенный import()). */
function imports(file: string, text: string): string[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: string[] = [];
  for (const n of sf.statements) {
    if (ts.isImportDeclaration(n)) {
      const c = n.importClause;
      if (c?.isTypeOnly) continue;
      const named = c?.namedBindings;
      if (c && !c.name && named && ts.isNamedImports(named) && named.elements.length > 0 && named.elements.every((e) => e.isTypeOnly)) continue;
      out.push((n.moduleSpecifier as ts.StringLiteral).text);
    } else if (ts.isExportDeclaration(n) && n.moduleSpecifier && !n.isTypeOnly) out.push((n.moduleSpecifier as ts.StringLiteral).text);
  }
  return out.map((s) => resolve(file, s)).filter((f): f is string => f !== null);
}

/** Модули браузерной сборки: "use client"-файлы и всё, что они тянут сразу. Значение — кто подключил (для сообщения). */
function clientGraph(): Map<string, string | null> {
  const texts = new Map(["app", "components", "lib", "content"].flatMap((d) => sources(path.join(ROOT, d))).map((f) => [f, readFileSync(f, "utf8")]));
  const directive = (t: string) => /^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*["']use (client|server)["']/.exec(t)?.[1];
  const seen = new Map<string, string | null>();
  const queue = [...texts].filter(([, t]) => directive(t) === "client").map(([f]) => f);
  for (const f of queue) seen.set(f, null);
  for (let f = queue.shift(); f; f = queue.shift()) {
    const text = texts.get(f);
    if (text === undefined) continue;
    for (const g of imports(f, text)) {
      if (seen.has(g) || directive(texts.get(g) ?? "") === "server") continue; // серверные действия — только ссылка
      seen.set(g, f);
      queue.push(g);
    }
  }
  return seen;
}

const graph = clientGraph();
const chain = (f: string): string => {
  const out: string[] = [];
  for (let x: string | null | undefined = f; x; x = graph.get(x)) out.push(rel(x));
  return out.join(" ← ");
};

describe("П3 № 6: в браузере — один язык", () => {
  it("обход видит клиентский код", () => {
    expect(graph.size).toBeGreaterThan(300);
    expect(graph.has(path.join(ROOT, "lib/i18n/dicts.browser.ts"))).toBe(true);
  });

  it("клиентский код не подключает словари напрямую", () => {
    const dicts = [...graph.keys()].filter((f) => /^lib\/i18n\/(dicts\.ts|dict\/|pack\/)/.test(rel(f)));
    // Подписи плеера — маленький раздел, нужен на языке книги (listen-dict.ts)
    const extra = dicts.filter((f) => !/^lib\/i18n\/dict\/\w+\/listen\.ts$/.test(rel(f)));
    expect(extra.map(chain), "словарь попал в браузер: берите t из useT(), а в чистых функциях — параметром").toEqual([]);
  });

  it("сборка подменяет словари в браузере", () => {
    expect(nextConfig.turbopack?.resolveAlias).toMatchObject({ "@/lib/i18n/dicts": { browser: "./lib/i18n/dicts.browser.ts" } });
    // подмена срабатывает только на этот адрес: относительный путь привёл бы в браузер все шесть
    for (const f of ["translate.ts", "phrases.ts", "client.tsx"]) expect(readFileSync(path.join(__dirname, f), "utf8")).toContain('from "@/lib/i18n/dicts"');
  });

  it("словари полные: запасного русского в браузере нет", () => {
    const keys = Object.keys(dictOf("ru")!) as Key[];
    for (const l of LOCALES) expect(keys.filter((k) => typeof dictOf(l)?.[k] !== "string"), l).toEqual([]);
  });

  it("строки «на всех языках сразу» — копия словаря, и их мало", () => {
    expect(SIX_KEYS.length).toBeLessThanOrEqual(12);
    for (const l of LOCALES) for (const k of SIX_KEYS) expect(six(l, k), `${l} ${k}`).toBe(translate(l, k));
  });

  it("кусок языка несёт словарь и фразы этого языка", async () => {
    const packs = { ru: await import("./pack/ru"), en: await import("./pack/en"), kk: await import("./pack/kk"), ko: await import("./pack/ko"), uk: await import("./pack/uk"), tr: await import("./pack/tr") };
    for (const l of LOCALES) {
      expect(packs[l].dict, l).toBe(dictOf(l));
      expect(packs[l].phrases, l).toEqual(phrasesOf(l));
    }
  });
});

describe("загрузчик словаря в браузере", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});
    return () => {
      vi.useRealTimers();
      vi.restoreAllMocks();
      for (const l of ["ru", "kk"]) vi.doUnmock(`./pack/${l}`);
    };
  });

  it("загружен — отдаёт свой словарь; второй вызов — та же загрузка", async () => {
    const m = await import("./dicts.browser");
    const p = m.loadDict("kk");
    expect(m.loadDict("kk")).toBe(p);
    await p;
    expect(m.dictOf("kk")).toBe((await import("./pack/kk")).dict);
    expect(m.phrasesOf("ko")).toEqual({});
    expect(console.error).not.toHaveBeenCalled();
  });

  it("сеть моргнула — повторяет сам", async () => {
    let n = 0;
    vi.doMock("./pack/kk", () => {
      if (++n < 3) throw new Error("ChunkLoadError");
      return { dict: { brand: "Отбасы кітабы" }, phrases: {} };
    });
    const m = await import("./dicts.browser");
    const p = m.loadDict("kk");
    await vi.runAllTimersAsync();
    await p;
    expect(m.dictOf("kk")).toEqual({ brand: "Отбасы кітабы" });
  });

  it("новый язык так и не загрузился — остаётся прежний, экран не падает", async () => {
    vi.doMock("./pack/kk", () => {
      throw new Error("ChunkLoadError");
    });
    const m = await import("./dicts.browser");
    await m.loadDict("ru");
    const p = m.loadDict("kk");
    await vi.runAllTimersAsync();
    await expect(p).resolves.toBeUndefined();
    expect(m.dictOf("kk")).toBe(m.dictOf("ru"));
  });

  it("первый вход без сети — ошибка (экран «Нет связи»), и попытку можно повторить", async () => {
    vi.doMock("./pack/ru", () => {
      throw new Error("ChunkLoadError");
    });
    const m = await import("./dicts.browser");
    const p = m.loadDict("ru");
    const failed = expect(p).rejects.toThrow("Failed to fetch");
    await vi.runAllTimersAsync();
    await failed;
    expect(m.loadDict("ru")).not.toBe(p);
    void m.loadDict("ru").catch(() => {});
    await vi.runAllTimersAsync();
  });
});
