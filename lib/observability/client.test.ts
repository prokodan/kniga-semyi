// Т11: браузерная часть — без включения ничего не отправляет; с включением шлёт обезличенное, не повторяя и не больше пяти.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { enableClientReporting, installClientHandlers, reportClientError, resetClientForTests, setClientFamily } from "./client";

const TOKEN = "9f2b7c41d8e05a63b1c4f7a2e9d0386b5c1a4e7f2d90b3c6a8e1f4d7b0c39a52";
const FAMILY = "3f6a1c9e-52b7-4d08-9a1e-7c4b0d2e8f35";

let fetchMock: ReturnType<typeof vi.fn>;
const listeners = new Map<string, (e: unknown) => void>();

beforeEach(() => {
  resetClientForTests();
  fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
  listeners.clear();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("window", {
    addEventListener: (t: string, f: (e: unknown) => void) => listeners.set(t, f),
    removeEventListener: (t: string) => listeners.delete(t),
  });
  vi.stubGlobal("location", { pathname: `/record/${TOKEN}/q/2`, search: `?token=${TOKEN}` });
});
afterEach(() => vi.unstubAllGlobals());

describe("браузерная часть наблюдаемости", () => {
  it("не включена (нет SENTRY_DSN) — ни одного запроса", () => {
    reportClientError(new Error("boom"), "error-boundary");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("включена — шлёт на свой сайт обезличенное: узор пути, 8 знаков семьи, без токена и текста", () => {
    enableClientReporting(true);
    setClientFamily(FAMILY);
    reportClientError(Object.assign(new Error(`bad https://x.test/f/${TOKEN} Мы жили у реки`), { digest: "d1g3st" }), "error-boundary");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/observability/client");
    expect(init).toMatchObject({ method: "POST", keepalive: true, credentials: "omit" });
    const body = String(init.body);
    expect(JSON.parse(body)).toMatchObject({ where: "error-boundary", route: "/record/:token/q/2", family: "3f6a1c9e", digest: "d1g3st" });
    for (const s of [TOKEN, "Мы жили", FAMILY]) expect(body).not.toContain(s);
  });

  it("одну и ту же ошибку — один раз; с одной страницы — не больше пяти", () => {
    enableClientReporting(true);
    for (let i = 0; i < 3; i++) reportClientError(new Error("same"), "x");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 10; i++) reportClientError(new Error(`other ${i}`), "x");
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it("шум расширений и безвредное — не шлём", () => {
    enableClientReporting(true);
    for (const m of ["ResizeObserver loop completed with undelivered notifications.", "Script error.", "Load failed"]) reportClientError(new Error(m), "x");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("глобальные ловушки: window.onerror и unhandledrejection; снятие убирает обе", () => {
    enableClientReporting(true);
    const off = installClientHandlers();
    expect([...listeners.keys()].sort()).toEqual(["error", "unhandledrejection"]);
    listeners.get("error")!({ error: new Error("sync boom"), message: "sync boom" });
    listeners.get("unhandledrejection")!({ reason: new Error("async boom") });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.map((c) => JSON.parse(String((c[1] as RequestInit).body)).where)).toEqual(["window.onerror", "unhandledrejection"]);
    off();
    expect(listeners.size).toBe(0);
  });

  it("сеть упала — страница не страдает", () => {
    enableClientReporting(true);
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    expect(() => reportClientError(new Error("x"), "x")).not.toThrow();
  });
});

describe("#1131: id семьи страницы", () => {
  it("страница отдаёт сразу 8 знаков — в отчёт они и уходят; ни токена, ни полного uuid", () => {
    enableClientReporting(true);
    setClientFamily(FAMILY.slice(0, 8));
    reportClientError(new Error(`bad /record/${TOKEN}`), "window.onerror");
    const body = String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body);
    expect(JSON.parse(body)).toMatchObject({ family: "3f6a1c9e" });
    for (const s of [TOKEN, FAMILY, FAMILY.slice(9)]) expect(body).not.toContain(s);
  });

  it("setClientFamily(null) снимает семью — следующий отчёт без неё (уход со страницы семьи)", () => {
    enableClientReporting(true);
    setClientFamily(FAMILY.slice(0, 8));
    setClientFamily(null);
    reportClientError(new Error("x"), "window.onerror");
    const body = String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body);
    expect(JSON.parse(body).family).toBeUndefined();
  });
});
