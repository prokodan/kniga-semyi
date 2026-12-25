// #1909, #1928, #1929: что человек видит, когда пропала связь. Английские слова браузера на экран не попадают; без сети страницу не перечитываем.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { errorText, refreshOnline } from "./net-error";

const NET = "Нет связи";
const FAIL = "Не получилось";
const text = (e: unknown) => errorText(e, NET, FAIL);
afterEach(() => vi.unstubAllGlobals());

describe("errorText", () => {
  it("обрыв связи в любом браузере — слова про интернет", () => {
    for (const m of ["Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource."]) expect(text(new TypeError(m))).toBe(NET);
    vi.stubGlobal("navigator", { onLine: false });
    expect(text(new Error("Сохранить не вышло"))).toBe(NET);
  });
  it("причина от нашего сервера — как есть", () => {
    expect(text(new Error("Эта почта уже в книге"))).toBe("Эта почта уже в книге");
  });
  it("ошибки браузера и кода — общие слова, а не английский текст", () => {
    for (const e of [new TypeError("x is not a function"), new SyntaxError("Unexpected token <"), new DOMException("The operation was aborted.", "AbortError"), new Error(""), "строка", null]) expect(text(e)).toBe(FAIL);
  });
});

describe("refreshOnline", () => {
  const calls = (onLine: boolean, error?: unknown) => {
    vi.stubGlobal("navigator", { onLine });
    const refresh = vi.fn();
    refreshOnline({ refresh }, error);
    return refresh.mock.calls.length;
  };
  it("перечитываем страницу, только когда связь есть", () => {
    expect(calls(true)).toBe(1);
    expect(calls(true, new Error("отказ сервера"))).toBe(1);
    expect(calls(true, new TypeError("Failed to fetch"))).toBe(0);
    expect(calls(false)).toBe(0);
  });
});

describe("сторож: текст ошибки браузера не выводим", () => {
  const ROOT = path.resolve(__dirname, "..");
  /** Админка и киоск — волна 3, оплата — 2А; в TaleBook своя ошибка с нашим текстом (CallError) */
  const LATER = ["app/admin/", "components/admin/", "app/kiosk/", "components/kiosk/", "app/(family)/checkout/", "components/tale/TaleBook.tsx"];
  const files = (dir: string): string[] =>
    readdirSync(path.join(ROOT, dir)).flatMap((n) => {
      const f = `${dir}/${n}`;
      return statSync(path.join(ROOT, f)).isDirectory() ? files(f) : /\.tsx$/.test(f) ? [f] : [];
    });

  it("вместо e.message на экране — errorText(e, …)", () => {
    const bad = [...files("app"), ...files("components")].filter((f) => !LATER.some((d) => f.startsWith(d)) && /set\w*\([^;\n]*instanceof Error \? \w+\.message/.test(readFileSync(path.join(ROOT, f), "utf8")));
    expect(bad).toEqual([]);
  });
});
