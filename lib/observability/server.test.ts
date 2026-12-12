// Т12 (#1132): серверные ошибки идут через тот же фильтр приватности, что и браузерные. Главное свойство — в конверте Sentry нет
// токенов, путей с токеном, почт, текстов рассказов и полного id семьи, даже если они лежали в сообщении, стеке, пути или контексте.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TOKEN = "9f2b7c41d8e05a63b1c4f7a2e9d0386b5c1a4e7f2d90b3c6a8e1f4d7b0c39a52";
const SHORT_TOKEN = "xK3mQ9vLpR2tYw7B";
const FAMILY = "3f6a1c9e-52b7-4d08-9a1e-7c4b0d2e8f35";
const EMAIL = "anna.petrova@example.com";
const STORY = "Мы жили у реки, дедушка Фёдор рассказывал про войну";
const FORBIDDEN = [TOKEN, SHORT_TOKEN, EMAIL, "Фёдор", "Мы жили", "дедушка", FAMILY, FAMILY.slice(9), "anna.petrova"];
const leaks = (s: string) => FORBIDDEN.filter((x) => s.includes(x));

const sent: string[] = [];
const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
  sent.push(String(init.body));
  return new Response(null, { status: 200 });
});

let dsn: string | undefined;
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({
  after: (p: Promise<unknown>) => {
    void p; // вне запроса Next бросил бы; в тесте отправка уже запущена
  },
}));
vi.mock("./index", async () => {
  const { createObservability } = await import("./factory");
  return {
    getObservability: () => createObservability({ dsn, release: "abc1234", environment: "test", fetch: fetchMock as unknown as typeof fetch, eventId: () => "e".repeat(32) }),
  };
});

const { reportRequestError, reportServerError, requestErrorContext, resetServerReportingForTests } = await import("./server");

const DSN = "https://publickey@o1.ingest.example/42";
const flush = () => new Promise((r) => setTimeout(r, 0));
const event = (i = 0) => JSON.parse(sent[i]!.split("\n")[2]!) as { tags: Record<string, string>; exception: { values: { type: string; value: string }[] } };

beforeEach(() => {
  sent.length = 0;
  fetchMock.mockClear();
  resetServerReportingForTests();
  dsn = DSN;
});
afterEach(() => vi.restoreAllMocks());

describe("requestErrorContext (onRequestError)", () => {
  it("маршрут — узор Next без значений; без него — путь запроса, токен в нём станет :token; digest сохраняется", () => {
    const err = Object.assign(new Error("x"), { digest: "d1g3st" });
    expect(requestErrorContext(err, { path: `/record/${TOKEN}` }, { routePath: "/record/[token]", routeType: "render" })).toEqual({
      where: "server:render",
      route: "/record/[token]",
      digest: "d1g3st",
    });
    expect(requestErrorContext(new Error("x"), { path: `/record/${TOKEN}/q/3?token=${SHORT_TOKEN}` }, { routeType: "action" })).toMatchObject({ where: "server:action", route: `/record/${TOKEN}/q/3?token=${SHORT_TOKEN}` });
  });

  it("неожиданный тип запроса не попадает в ярлык", () => {
    expect(requestErrorContext(new Error("x"), { path: "/" }, { routeType: `../${TOKEN}` }).where).toBe("server:unknown");
  });
});

describe("reportServerError / reportRequestError: что уходит в Sentry", () => {
  it("токены, почты, тексты рассказа и полный id семьи — не уходят; остаются класс, место, узор пути и 8 знаков семьи", async () => {
    const err = new TypeError(`bad https://x.test/f/${TOKEN}?t=${SHORT_TOKEN} for ${EMAIL}: "${STORY}" family ${FAMILY}`);
    err.stack = `TypeError: x\n    at handler (/var/task/.next/server/app/api/x/route.js:10:5)\n    at run (/var/task/${TOKEN}/y.js:1:1)`;
    reportServerError(err, "payments-webhook", { route: `/api/media/upload/${TOKEN}`, familyId: FAMILY });
    await flush();
    expect(sent).toHaveLength(1);
    expect(leaks(sent[0]!)).toEqual([]);
    const ev = event();
    expect(ev.exception.values[0]!.type).toBe("TypeError");
    expect(ev.tags).toMatchObject({ where: "server:payments-webhook", route: "/api/media/upload/:id", family: "3f6a1c9e" });
  });

  it("onRequestError: путь запроса с токеном → :token, ничего лишнего", async () => {
    reportRequestError(new Error(`Мы жили ${EMAIL}`), { path: `/record/${TOKEN}/q/2?token=${SHORT_TOKEN}` }, { routeType: "render" });
    await flush();
    expect(leaks(sent[0]!)).toEqual([]);
    expect(event().tags).toMatchObject({ where: "server:render", route: "/record/:token/q/2" });
  });

  it("ярлык с чужими знаками → server:unknown", async () => {
    reportServerError(new Error("x"), `anna@example.com ${TOKEN}`);
    await flush();
    expect(event().tags.where).toBe("server:unknown");
  });

  it("SENTRY_DSN не задан — заглушка, ни одного запроса", async () => {
    dsn = undefined;
    reportServerError(new Error("boom"), "x");
    reportRequestError(new Error("boom"), { path: "/" }, { routeType: "render" });
    await flush();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("одна и та же ошибка — не чаще раза в минуту; другая проходит", async () => {
    const make = (m: string) => new Error(m); // одна строка кода — один и тот же верхний кадр стека
    for (const m of ["same", "same", "other"]) reportServerError(make(m), "a");
    await flush();
    expect(sent).toHaveLength(2);
  });

  it("не больше 30 разных отчётов в минуту на процесс", async () => {
    const make = (m: string) => new Error(m);
    for (let i = 0; i < 40; i++) reportServerError(make(`e${i}`), "a");
    await flush();
    expect(sent).toHaveLength(30);
  });

  it("не бросает, даже если отправка сломалась", async () => {
    fetchMock.mockRejectedValueOnce(new Error(`network ${DSN}`));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => reportServerError(new Error("x"), "a")).not.toThrow();
    await flush();
  });
});
