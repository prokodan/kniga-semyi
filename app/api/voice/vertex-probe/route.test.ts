// #762: уборка пробы чата V (mode=compare-cleanup) удаляет строки и файлы — на Production её нет вовсе.
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { POST } from "./route";

const call = (query: string, secret = "s3cret") => POST(new Request(`https://site.test/api/voice/vertex-probe?${query}`, { method: "POST", headers: { authorization: `Bearer ${secret}` }, body: "{}" }));

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/voice/vertex-probe?mode=compare-cleanup", () => {
  it("Production — 403", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "production");
    const res = await call("mode=compare-cleanup");
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ error: "forbidden" });
  });

  it("без секрета таймеров — 401, и на превью тоже", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect((await call("mode=compare-cleanup", "wrong")).status).toBe(401);
  });

  it("прежний режим пробы compare убран: синтеза пробных дублей больше нет", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("GOOGLE_VERTEX_CREDENTIALS", "");
    const body = (await (await call("mode=compare")).json()) as { mode?: string; ok?: boolean };
    expect(body.ok).toBe(false); // без ключа Vertex — обычный отказ пробы, не режим compare
    expect(body.mode).toBeUndefined();
  });
});
