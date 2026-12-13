// Д4b: знаки бренда в PDF v3 (./brand.ts) совпадают с файлами public/brand. Поменяли SVG — пересоберите:
// node lib/book/pdf/build-v3-brand.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EMBLEM, MEMOROOTS, type BrandMark } from "./brand";

function parse(file: string): BrandMark {
  const svg = readFileSync(path.join(process.cwd(), "public", "brand", file), "utf8");
  return {
    viewBox: svg.match(/viewBox="([^"]+)"/)![1]!,
    transform: svg.match(/<g transform="([^"]+)"/)![1]!,
    fill: svg.match(/<g[^>]*fill="([^"]+)"/)![1]!,
    paths: [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]!.replace(/\s+/g, " ").trim()),
  };
}

describe("PDF v3: знаки бренда", () => {
  it("эмблема «Книга семьи» и memoroots — те же контуры, что в public/brand", () => {
    expect(EMBLEM).toEqual(parse("kniga-semyi-emblem.svg"));
    expect(MEMOROOTS).toEqual(parse("memoroots-wordmark.svg"));
    expect(EMBLEM.paths.length).toBeGreaterThan(0);
    expect(MEMOROOTS.paths.length).toBeGreaterThan(0);
  });
});
