// S3a: подпись уведомлений демо в Production не бывает известной строкой из репозитория.
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { demoSecret } from "./server";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("demoSecret", () => {
  it("DEMO_PAY_SECRET, иначе CRON_SECRET", () => {
    vi.stubEnv("DEMO_PAY_SECRET", "d");
    vi.stubEnv("CRON_SECRET", "c");
    expect(demoSecret()).toBe("d");
    vi.stubEnv("DEMO_PAY_SECRET", "");
    expect(demoSecret()).toBe("c");
  });

  it("локально без секретов — постоянная строка (тесты, dev)", () => {
    vi.stubEnv("DEMO_PAY_SECRET", "");
    vi.stubEnv("CRON_SECRET", "");
    vi.stubEnv("APP_ENV", "");
    vi.stubEnv("VERCEL_ENV", "");
    expect(demoSecret()).toBe("kniga-demo-pay-local");
  });

  it("Production без секретов — ошибка, а не известная подпись", () => {
    vi.stubEnv("DEMO_PAY_SECRET", "");
    vi.stubEnv("CRON_SECRET", "");
    vi.stubEnv("APP_ENV", "");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(() => demoSecret()).toThrow(/DEMO_PAY_SECRET/);
    vi.stubEnv("CRON_SECRET", "c");
    expect(demoSecret()).toBe("c");
  });
});
