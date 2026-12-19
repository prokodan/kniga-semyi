// #1577: подталкивание тика к самому себе — заголовок обхода защиты превью и видимый отказ (раньше терялся молча).
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { nudgeTick, TICK_CHAIN_HEADER, TICK_MAX_CHAIN } from "./client";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function stubFetch(impl: (url: string, init: RequestInit) => Promise<Response>) {
  const calls: { url: string; headers: Record<string, string> }[] = [];
  vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
    calls.push({ url, headers: init.headers as Record<string, string> });
    return impl(url, init);
  });
  return calls;
}

describe("nudgeTick (#1577)", () => {
  it("на превью с VERCEL_AUTOMATION_BYPASS_SECRET — заголовок обхода защиты, глубина цепочки", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_AUTOMATION_BYPASS_SECRET", "byp4ss");
    const calls = stubFetch(async () => new Response("{}", { status: 200 }));
    expect(await nudgeTick("https://stg.example", 3)).toBe("sent");
    expect(calls[0]!.url).toBe("https://stg.example/api/cron/tick?nudge=1");
    expect(calls[0]!.headers).toMatchObject({ authorization: "Bearer s3cret", [TICK_CHAIN_HEADER]: "3", "x-vercel-protection-bypass": "byp4ss" });
  });

  it("без переменной обхода — заголовка нет (прод, контейнер)", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_AUTOMATION_BYPASS_SECRET", "");
    const calls = stubFetch(async () => new Response("{}", { status: 200 }));
    await nudgeTick("https://prod.example", 1);
    expect(Object.keys(calls[0]!.headers)).not.toContain("x-vercel-protection-bypass");
  });

  it("быстрый отказ до ручки (401 защиты превью) — в лог с кодом, без секретов", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_AUTOMATION_BYPASS_SECRET", "byp4ss");
    stubFetch(async () => new Response("Authentication Required", { status: 401 }));
    const lines: string[] = [];
    expect(await nudgeTick("https://stg.example", 2, (l) => lines.push(l))).toBe("refused");
    expect(lines).toEqual(["[tick] подталкивание звена 2 не дошло: HTTP 401"]);
    expect(lines.join("")).not.toMatch(/s3cret|byp4ss/);
  });

  it("тик не ответил за 2,5 с (работает) — это норма; нет секрета и предел цепочки — не зовём", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    stubFetch(async () => {
      throw new DOMException("timeout", "TimeoutError");
    });
    expect(await nudgeTick("https://x.example", 0)).toBe("sent");
    const calls = stubFetch(async () => new Response("{}"));
    expect(await nudgeTick("https://x.example", TICK_MAX_CHAIN + 1)).toBe("max_chain");
    vi.stubEnv("CRON_SECRET", "");
    expect(await nudgeTick("https://x.example", 0)).toBe("no_secret");
    expect(calls).toHaveLength(0);
  });
});
