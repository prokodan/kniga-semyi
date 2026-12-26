// #2149: правило next.config.ts ловит ровно те адреса, которые Next не смог бы раскодировать, и не трогает остальные.
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";
import { PROMO_BROKEN_LINK } from "./broken-link";

// тот же разбор правил, что у самого Next (скобки с захватом он бы не принял)
const { pathToRegexp } = createRequire(import.meta.url)("next/dist/compiled/path-to-regexp") as { pathToRegexp: (p: string, keys: unknown[], o: object) => RegExp };
const rule = pathToRegexp(PROMO_BROKEN_LINK.source, [], { strict: true, sensitive: false });
const caught = (part: string) => rule.test(`/checkout/promo/${part}`);
const broken = (part: string) => {
  try {
    decodeURIComponent(part);
    return false;
  } catch {
    return true;
  }
};

describe("ссылка с промокодом: оборванная кодировка (#2149)", () => {
  it("правило стоит в next.config.ts и ведёт на главную", async () => {
    expect(await nextConfig.redirects!()).toContainEqual({ source: PROMO_BROKEN_LINK.source, destination: "/", statusCode: 303 });
  });

  it("оборванные адреса пойманы, целые — нет", () => {
    for (const bad of ["%E0%A4%A", "%E0%A4", "%", "ZIMA%", "ZIMA%D0", "%FF", "%zz", "%C0%80", "%ED%A0%80", "%F5%80%80%80", "%80"]) expect(caught(bad), bad).toBe(true);
    for (const ok of ["ZIMA2026", "50%25", "%25E0%25A4%25A", encodeURIComponent("ЗИМА-20"), encodeURIComponent("겨울"), encodeURIComponent("🎁"), "a%20b", "%2F"]) expect(caught(ok), ok).toBe(false);
  });

  it("совпадает с decodeURIComponent на каждом байте и на случайных строках", () => {
    const hex = (n: number) => `%${n.toString(16).padStart(2, "0")}`;
    const parts: string[] = [];
    for (let a = 0; a < 256; a++) {
      parts.push(hex(a), hex(a).toUpperCase());
      for (const b of [0x00, 0x7f, 0x80, 0x8f, 0x90, 0x9f, 0xa0, 0xbf, 0xc0]) for (const tail of ["", "%80", "%80%BF", "%80%BF%80"]) parts.push(hex(a) + hex(b) + tail);
    }
    let seed = 7;
    const rnd = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const bits = ["A", "%", "2", "%D0", "%97", "%E0", "%A4", "%F0", "%9F", "%8E", "%81", "-", "z", "%2"];
    for (let i = 0; i < 4000; i++) parts.push(Array.from({ length: 1 + rnd(7) }, () => bits[rnd(bits.length)]).join(""));
    const wrong = parts.filter((p) => caught(p) !== broken(p));
    expect(wrong).toEqual([]);
  });
});
