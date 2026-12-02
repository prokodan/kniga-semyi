// #522: sharp — явная зависимость точной версией. Картинки сказки (webp, тяжёлый PNG) перекодируются в JPEG им
// (lib/tale/image.ts); раньше он приходил только вместе с next — версия и само наличие зависели от чужого package.json.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const json = (file: string) => JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), "utf8"));

describe("#522: sharp объявлен явно", () => {
  const pkg = json("package.json");
  const lock = json("package-lock.json");

  it("в dependencies — точная версия (без ^ и ~), та же, что в lock", () => {
    const wanted = pkg.dependencies.sharp as string;
    expect(wanted).toMatch(/^\d+\.\d+\.\d+$/);
    expect(lock.packages[""].dependencies.sharp).toBe(wanted);
    expect(lock.packages["node_modules/sharp"].version).toBe(wanted);
  });

  it("в lock он обязательный, а не optional — npm ci без него падает, а не молчит", () => {
    expect(lock.packages["node_modules/sharp"].optional).toBeUndefined();
  });

  it("загружается и кодирует JPEG", async () => {
    const sharp = (await import("sharp")).default;
    const jpeg = await sharp({ create: { width: 8, height: 8, channels: 3, background: "#c84" } }).jpeg().toBuffer();
    expect(jpeg.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]));
  });
});
