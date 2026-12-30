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

// Д7b: mode=sample — озвучка своих строк рабочим голосом; на Production нет, строк не больше пяти, ничего не пишет.
const sample = (body: unknown, secret = "s3cret") =>
  POST(new Request("https://site.test/api/voice/vertex-probe?mode=sample", { method: "POST", headers: { authorization: `Bearer ${secret}`, "content-type": "application/json" }, body: JSON.stringify(body) }));

describe("POST /api/voice/vertex-probe?mode=sample", () => {
  const preview = () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "preview");
  };

  it("Production — 403, без секрета — 401", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "production");
    expect((await sample({ texts: ["а"] })).status).toBe(403);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect((await sample({ texts: ["а"] }, "wrong")).status).toBe(401);
  });

  it("лимит — 5 строк за вызов; пустой список, длинная строка и чужой язык — 400", async () => {
    preview();
    const six = await sample({ texts: ["1", "2", "3", "4", "5", "6"] });
    expect(six.status).toBe(400);
    expect(await six.json()).toMatchObject({ error: "too_many" });
    expect((await sample({ texts: [] })).status).toBe(400);
    expect((await sample({ texts: ["x".repeat(401)] })).status).toBe(400);
    expect((await sample({ texts: ["а"], lang: "xx" })).status).toBe(400);
    // А2: голос диктора — только из списка дикторов аудиокниги
    expect((await sample({ texts: ["а"], lang: "ru", narrator: "Puck" })).status).toBe(400);
  });

  it("без ключей ИИ (mock) — 409, Vertex не зовём", async () => {
    preview();
    vi.stubEnv("AI_MODE", "mock");
    const res = await sample({ texts: ["Сәлем"] });
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ error: "mock" });
  });
});

describe("#1749: проба в регионе, где зарубежный ИИ закрыт", () => {
  it.each(["", "mode=burst", "mode=sample"])("kz1 «%s» — 403 до любого обращения к Google", async (mode) => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("DATA_REGION", "kz1");
    const net = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("сеть закрыта"));
    const res = await call(mode);
    expect([res.status, ((await res.json()) as { error: string }).error]).toEqual([403, "region_closed"]);
    expect(net).not.toHaveBeenCalled();
    net.mockRestore();
  });
});
