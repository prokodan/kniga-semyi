// Ф3: состояние показа на сервере — что значит «строки ещё нет» на каждом сайте и что база не ответила.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const box = vi.hoisted(() => ({ raw: null as string | null, fail: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/staff", () => ({
  platformStore: () => ({
    getSetting: async () => {
      if (box.fail) throw new Error("нет базы");
      return box.raw;
    },
  }),
}));
import { readShow, showNow } from "./server";
import { CLOSED, OPEN } from "./state";

beforeEach(() => {
  box.raw = null;
  box.fail = false;
  vi.stubEnv("VERCEL_ENV", "");
  vi.stubEnv("SHOW_CLOSED", "");
});
afterEach(() => vi.unstubAllEnvs());

describe("закрытый показ: чтение", () => {
  it("строки нет: в Production закрыто всем, на staging и локально открыто, SHOW_CLOSED=1 — «как в проде»", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(await showNow()).toEqual(CLOSED);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(await showNow()).toEqual(OPEN);
    vi.stubEnv("SHOW_CLOSED", "1");
    expect(await showNow()).toEqual(CLOSED);
  });

  it("правка видна следующему же чтению — без кеша между запросами", async () => {
    box.raw = JSON.stringify({ v: 1, ...CLOSED, accounts: [{ id: "a", at: "x", by: "y" }] });
    expect((await showNow()).accounts).toHaveLength(1);
    box.raw = JSON.stringify({ v: 1, ...CLOSED });
    expect((await showNow()).accounts).toHaveLength(0);
  });

  it("база не ответила — закрыто; правке об этом говорит исключение", async () => {
    box.fail = true;
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await showNow()).toEqual(CLOSED);
    await expect(readShow()).rejects.toThrow();
  });
});
