// Чат V: проба сравнения (mode=compare) пишет пробные дубли — на Production её нет вовсе.
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { POST } from "./route";

const call = (query: string, secret = "s3cret") => POST(new Request(`https://site.test/api/voice/vertex-probe?${query}`, { method: "POST", headers: { authorization: `Bearer ${secret}` }, body: "{}" }));

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/voice/vertex-probe?mode=compare", () => {
  it("Production — 403, до ключа Vertex и до базы дело не доходит", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("GOOGLE_VERTEX_CREDENTIALS", "");
    const res = await call("mode=compare");
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ error: "forbidden" });
  });

  it("без секрета таймеров — 401, и на превью тоже", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect((await call("mode=compare", "wrong")).status).toBe(401);
  });

  it("превью без ключа Vertex — понятный отказ без синтеза (ключ AI Studio запасным путём не идёт)", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("GOOGLE_VERTEX_CREDENTIALS", "");
    vi.stubEnv("GEMINI_API_KEY", "ключ-который-нельзя-тратить");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = await call("mode=compare");
    expect(await res.json()).toMatchObject({ ok: false, present: { credentials: false } });
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
