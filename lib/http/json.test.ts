import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { JSON_CONTENT_TYPE, jsonResponse } from "./json";

describe("jsonResponse (Ф1)", () => {
  it("content-type с charset=utf-8, статус и заголовки сохраняются", async () => {
    const res = jsonResponse({ message: "Что-то пошло не так" }, { status: 500, headers: { "cache-control": "no-store", "content-type": "text/plain" } });
    expect(res.status).toBe(500);
    expect(res.headers.get("content-type")).toBe(JSON_CONTENT_TYPE);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ message: "Что-то пошло не так" });
  });

  it("сторож: ручки app/** и помощники lib/*/http.ts не зовут NextResponse.json / Response.json напрямую", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) files.push(p);
      }
    };
    walk("app");
    for (const d of readdirSync("lib")) if (statSync(join("lib", d)).isDirectory()) for (const f of ["http.ts"]) {
      try {
        statSync(join("lib", d, f));
        files.push(join("lib", d, f));
      } catch {
        /* нет файла */
      }
    }
    const bad = files.filter((f) => /(^|[^A-Za-z.])(NextResponse|Response)\.json\(/m.test(readFileSync(f, "utf8")));
    expect(bad).toEqual([]);
  });
});
