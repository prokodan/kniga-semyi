// e2e-задержка живого синтеза в mock: прежняя метка «[медленный голос]» и U2 — «[голос N мс]» в названии семьи.
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { mockDelayOf } from "./testing";

describe("mockDelayOf", () => {
  it("«[медленный голос]» — задержка из окружения, как было; без метки — 0", () => {
    expect(mockDelayOf("Книга E2E [медленный голос] x", "[медленный голос]", 6000)).toBe(6000);
    expect(mockDelayOf("Книга E2E [медленный голос] x", undefined, 6000)).toBe(0);
    expect(mockDelayOf("Книга семьи Ким", "[медленный голос]", 6000)).toBe(0);
    expect(mockDelayOf(null, "[медленный голос]", 6000)).toBe(0);
  });
  it("U2: «[голос 500 мс]», «[голос 2000 мс]», «[голос 5000 мс]» — своя задержка, без переменных окружения", () => {
    expect(mockDelayOf("Книга E2E [голос 500 мс] a", undefined, 0)).toBe(500);
    expect(mockDelayOf("Книга E2E [голос 2000 мс] a", "[медленный голос]", 6000)).toBe(2000);
    expect(mockDelayOf("Книга E2E [голос 5000 мс] a", undefined, 0)).toBe(5000);
    expect(mockDelayOf("Книга E2E [голос 99999 мс] a", undefined, 0)).toBe(30_000);
  });
});
