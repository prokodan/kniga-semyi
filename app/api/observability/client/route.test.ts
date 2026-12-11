// Т11: /api/observability/client — без DSN ничего не делает; с DSN принимает только со страницы сайта, обезличивает заново.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { POST } from "./route";

const TOKEN = "9f2b7c41d8e05a63b1c4f7a2e9d0386b5c1a4e7f2d90b3c6a8e1f4d7b0c39a52";
const DSN = "https://pubkey123@o4500.ingest.sentry.io/6789";
const report = (o: Record<string, unknown> = {}) => ({
  name: "TypeError",
  message: "x is not a function anna@example.com Мы жили у реки",
  frames: [{ file: `https://site.example/f/${TOKEN}/a.js?token=${TOKEN}`, line: 1, col: 2 }],
  where: "window.onerror",
  route: `/record/${TOKEN}/q/3`,
  user: { email: "anna@example.com" },
  ...o,
});
const req = (body: unknown, headers: Record<string, string> = { origin: "https://site.example", host: "site.example" }) =>
  new Request("https://site.example/api/observability/client", { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) });

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/observability/client", () => {
  it("SENTRY_DSN не задан → 204 и ни одного запроса наружу (режим по умолчанию)", async () => {
    vi.stubEnv("SENTRY_DSN", "");
    const res = await POST(req(report()));
    expect(res.status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("DSN задан, отчёт со страницы сайта → 204 и один конверт в Sentry без утечек", async () => {
    vi.stubEnv("SENTRY_DSN", DSN);
    const res = await POST(req(report()));
    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://o4500.ingest.sentry.io/api/6789/envelope/");
    const body = String(init.body);
    for (const s of [TOKEN, "anna@example.com", "Мы жили", "ks_session"]) expect(body).not.toContain(s);
    expect(body).toContain("/record/:token/q/3");
  });

  it("чужой Origin и запрос без Origin → 403, наружу ничего", async () => {
    vi.stubEnv("SENTRY_DSN", DSN);
    expect((await POST(req(report(), { origin: "https://evil.example", host: "site.example" }))).status).toBe(403);
    expect((await POST(req(report(), { host: "site.example" }))).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("слишком большое тело → 413; не JSON и не объект → 400", async () => {
    vi.stubEnv("SENTRY_DSN", DSN);
    expect((await POST(req({ message: "a".repeat(9000) }))).status).toBe(413);
    expect((await POST(req("не json"))).status).toBe(400);
    expect((await POST(req("[1,2]"))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Sentry недоступен → всё равно 204: страница посетителя от этого не страдает", async () => {
    vi.stubEnv("SENTRY_DSN", DSN);
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    expect((await POST(req(report()))).status).toBe(204);
    log.mockRestore();
  });
});
