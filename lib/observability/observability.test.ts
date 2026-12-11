// Т11: наблюдаемость — фильтр приватности, адаптер Sentry, приём из браузера. Главное свойство: в том, что уходит наружу,
// нет токенов, ссылок с токеном, почт, текстов семьи и полного id семьи — даже если их положили в сообщение, стек, путь и контекст.
import { afterEach, describe, expect, it, vi } from "vitest";
import { createObservability } from "./factory";
import { noopObservability } from "./noop";
import { createLimiter, MAX_REPORT_BYTES, sameOrigin } from "./relay";
import { buildEvent, frameFile, normalizeReport, parseStack, routePattern, scrubText, shortFamilyId } from "./scrub";
import { createSentryObservability, parseDsn, toEnvelope } from "./sentry";

const TOKEN = "9f2b7c41d8e05a63b1c4f7a2e9d0386b5c1a4e7f2d90b3c6a8e1f4d7b0c39a52"; // 64 hex, как families.access_token
const SHORT_TOKEN = "xK3mQ9vLpR2tYw7B"; // токен «по виду»: буквы и цифры
const FAMILY = "3f6a1c9e-52b7-4d08-9a1e-7c4b0d2e8f35";
const EMAIL = "anna.petrova@example.com";
const STORY = "Мы жили у реки, дедушка Фёдор рассказывал про войну"; // текст рассказа
const KOREAN = "우리 할머니의 이야기";

const FORBIDDEN = [TOKEN, SHORT_TOKEN, EMAIL, "Фёдор", "Мы жили", "дедушка", KOREAN, "할머니", FAMILY, FAMILY.slice(9), "anna.petrova"];
const leaks = (s: string) => FORBIDDEN.filter((x) => s.includes(x));

describe("scrubText", () => {
  it("ссылки, почты, uuid, токены — вырезаны", () => {
    const out = scrubText(`fetch https://x.test/f/${TOKEN}/q?token=${SHORT_TOKEN} failed for ${EMAIL}, family ${FAMILY}, key ${TOKEN}`);
    expect(out).toBe("fetch <url> failed for <email>, family <id>, key <secret>");
  });

  it("текст рассказа в кавычках и любой не-ASCII (русский, корейский) — не проходит", () => {
    const json = `Unexpected token 'М', "${STORY}" is not valid JSON`;
    const out = scrubText(json);
    expect(leaks(out)).toEqual([]);
    expect(out).toBe(`Unexpected token "…", "…" is not valid JSON`);
    expect(scrubText(`${STORY} ${KOREAN}`)).toBe("…");
  });

  it("короткое имя в кавычках остаётся — по нему понятно, что сломалось", () => {
    expect(scrubText("Cannot read properties of undefined (reading 'map')")).toBe("Cannot read properties of undefined (reading 'map')");
  });

  it("идемпотентен и обрезает до 160 знаков", () => {
    const once = scrubText(`bad ${EMAIL} ${STORY} 'x' ${"a ".repeat(200)}`);
    expect(scrubText(once)).toBe(once);
    expect(once.length).toBeLessThanOrEqual(160);
    expect(scrubText(undefined)).toBe("");
  });
});

describe("routePattern", () => {
  it("сегмент после /f /record /book … — :token; query и hash отбрасываются", () => {
    expect(routePattern(`/record/${TOKEN}/q/3?token=${SHORT_TOKEN}#x`)).toBe("/record/:token/q/3");
    expect(routePattern(`https://knigasemyi.example/f/${SHORT_TOKEN}`)).toBe("/f/:token");
    expect(routePattern(`/listen/${TOKEN}`)).toBe("/listen/:token");
  });

  it("непохожий на слово сегмент — :id, даже на неизвестном маршруте", () => {
    expect(routePattern(`/somewhere/${FAMILY}/edit`)).toBe("/somewhere/:id/edit");
    expect(routePattern(`/x/${SHORT_TOKEN}`)).toBe("/x/:id");
    expect(routePattern("/admin/voice")).toBe("/admin/voice");
    expect(routePattern("")).toBe("/");
    expect(routePattern(42)).toBe("/");
  });

  it("не больше 8 сегментов", () => {
    expect(routePattern("/a/b/c/d/e/f/g/h/i/j").split("/").length).toBe(9);
  });
});

describe("shortFamilyId", () => {
  it("uuid → 8 знаков; 8 hex → как есть; всё прочее — null", () => {
    expect(shortFamilyId(FAMILY)).toBe("3f6a1c9e");
    expect(shortFamilyId("3F6A1C9E")).toBe("3f6a1c9e");
    expect(shortFamilyId(TOKEN)).toBeNull();
    expect(shortFamilyId("Семья Ивановых")).toBeNull();
    expect(shortFamilyId(EMAIL)).toBeNull();
    expect(shortFamilyId(undefined)).toBeNull();
  });
});

describe("стек", () => {
  const chrome = [
    "TypeError: x is not a function",
    `    at render (https://knigasemyi.example/_next/static/chunks/app/page-1a2b3c.js?dpl=abc:10:20)`,
    `    at https://knigasemyi.example/record/${TOKEN}/bundle.js?token=${SHORT_TOKEN}:5:6`,
    `    at Object.run (chrome-extension://abcdef/content.js:1:2)`,
    `    at Recorder (webpack-internal:///(app-pages-browser)/./components/recorder/Recorder.tsx:30:4)`,
  ].join("\n");

  it("Chrome: файл без домена и query, чужие схемы — <other>, исходники — путь", () => {
    const f = parseStack(chrome);
    expect(f[0]).toEqual({ fn: "render", file: "/_next/static/chunks/app/page-1a2b3c.js", line: 10, col: 20 });
    expect(f[1]?.file).toBe("/record/:token/bundle");
    expect(f[2]).toMatchObject({ fn: "Object.run", file: "<other>" });
    expect(f[3]?.file).toBe("./components/recorder/Recorder.tsx");
    expect(leaks(JSON.stringify(f))).toEqual([]);
  });

  it("Firefox / Safari: «функция@файл:строка:столбец»", () => {
    const f = parseStack(`render@https://x.test/_next/static/chunks/a.js:7:8\n@https://x.test/f/${TOKEN}:1:2`);
    expect(f[0]).toEqual({ fn: "render", file: "/_next/static/chunks/a.js", line: 7, col: 8 });
    expect(f[1]?.file).toBe("/f/:token");
  });

  it("не больше 30 кадров, мусор и не-строка — пусто", () => {
    expect(parseStack("at a (https://x.test/a.js:1:1)\n".repeat(80)).length).toBe(30);
    expect(parseStack(undefined)).toEqual([]);
    expect(parseStack("просто текст")).toEqual([]);
    expect(frameFile(`https://x.test/_next/static/${FAMILY}.js`)).toBeDefined();
  });
});

describe("buildEvent: в событие не попадает ничего лишнего", () => {
  const err = Object.assign(new TypeError(`bad ${EMAIL} at https://x.test/f/${TOKEN}?t=${SHORT_TOKEN}: "${STORY}" ${KOREAN}`), {
    stack: `TypeError: bad\n    at go (https://x.test/book/${TOKEN}/page.js?token=${SHORT_TOKEN}:3:4)`,
  });
  const ev = buildEvent(err, { where: "error-boundary", route: `/record/${TOKEN}/q/2?token=${SHORT_TOKEN}`, familyId: FAMILY, digest: "d1g3st" }, new Date("2026-12-11T10:00:00Z"));

  it("утечек нет ни в одном поле", () => {
    expect(leaks(JSON.stringify(ev))).toEqual([]);
  });

  it("а полезное осталось: класс, место, узор пути, 8 знаков семьи, digest", () => {
    expect(ev).toMatchObject({ name: "TypeError", where: "error-boundary", route: "/record/:token/q/2", family: "3f6a1c9e", digest: "d1g3st", at: "2026-12-11T10:00:00.000Z" });
    expect(ev.frames[0]).toMatchObject({ fn: "go", file: "/book/:token/page", line: 3, col: 4 });
  });

  it("набор полей закрытый", () => {
    expect(Object.keys(ev).sort()).toEqual(["at", "digest", "family", "frames", "message", "name", "route", "where"]);
  });

  it("не ошибка: строка, объект, null — без падений; чужое имя класса и ярлык заменяются", () => {
    expect(buildEvent("oops").message).toBe("oops");
    expect(buildEvent(null).message).toBe("non-error thrown");
    expect(buildEvent({ message: 1 }).message).toBe("non-error thrown");
    const e = buildEvent(Object.assign(new Error("x"), { name: `Ошибка ${EMAIL}` }), { where: `мой ярлык ${EMAIL}`, digest: EMAIL });
    expect(e.name).toBe("Error");
    expect(e.where).toBe("unknown");
    expect(e.digest).toBeUndefined();
  });
});

describe("normalizeReport: браузеру не верим", () => {
  const hostile = {
    name: "TypeError",
    message: `${EMAIL} ${STORY} https://x.test/f/${TOKEN}`,
    frames: [{ file: `https://x.test/f/${TOKEN}/a.js?token=${SHORT_TOKEN}`, fn: `go ${EMAIL}`, line: 4, col: 5 }, "мусор", null],
    where: "window.onerror",
    route: `/f/${TOKEN}/q/1?x=${SHORT_TOKEN}`,
    family: TOKEN, // не uuid — отбросится
    user: { email: EMAIL },
    request: { url: `/f/${TOKEN}`, cookies: "ks_session=abc" },
    breadcrumbs: [STORY],
    extra: { text: STORY },
  };

  it("в результате только известные поля и никаких утечек", () => {
    const ev = normalizeReport(hostile)!;
    expect(leaks(JSON.stringify(ev))).toEqual([]);
    expect(Object.keys(ev).sort()).toEqual(["at", "frames", "message", "name", "route", "where"]);
    expect(ev.route).toBe("/f/:token/q/1");
    expect(ev.frames).toHaveLength(1);
  });

  it("настоящий идентификатор семьи (8 знаков) проходит", () => {
    expect(normalizeReport({ ...hostile, family: "3f6a1c9e" })?.family).toBe("3f6a1c9e");
  });

  it("не объект — null; время ставит сервер", () => {
    for (const x of [null, "строка", 5, [1, 2]]) expect(normalizeReport(x)).toBeNull();
    expect(normalizeReport({ at: "2000-01-01" }, new Date("2026-12-11T00:00:00Z"))?.at).toBe("2026-12-11T00:00:00.000Z");
  });

  it("то, что собрал клиент, проходит приём без изменений смысла", () => {
    const client = buildEvent(new Error("boom"), { where: "error-boundary", route: "/admin/voice" });
    const server = normalizeReport(JSON.parse(JSON.stringify(client)))!;
    expect({ ...server, at: "" }).toEqual({ ...client, at: "" });
  });
});

describe("DSN и конверт Sentry", () => {
  it("разбор DSN", () => {
    expect(parseDsn("https://pubkey123@o4500.ingest.sentry.io/6789")).toEqual({ endpoint: "https://o4500.ingest.sentry.io/api/6789/envelope/", key: "pubkey123" });
    expect(parseDsn("https://k@sentry.example/prefix/42")?.endpoint).toBe("https://sentry.example/prefix/api/42/envelope/");
  });

  it("не годится — null: не https, нет ключа, нет проекта, мусор, пусто", () => {
    for (const bad of ["http://k@h.io/1", "https://h.io/1", "https://k@h.io/", "https://k@h.io/abc", "not a url", "", undefined]) expect(parseDsn(bad)).toBeNull();
  });

  it("конверт: три строки; нет user / request / breadcrumbs / extra; кадры — старые первыми", () => {
    const ev = buildEvent(Object.assign(new Error("boom"), { stack: "Error: boom\n    at b (https://x.test/_next/b.js:2:2)\n    at a (https://x.test/_next/a.js:1:1)" }), {
      where: "error-boundary",
      route: "/f/abc12345",
      familyId: FAMILY,
    });
    const body = toEnvelope(ev, { release: "abc1234", environment: "preview" }, "e".repeat(32), "2026-12-11T10:00:00.000Z");
    const lines = body.trimEnd().split("\n");
    expect(lines).toHaveLength(3);
    expect(JSON.parse(lines[1]!)).toEqual({ type: "event" });
    const event = JSON.parse(lines[2]!);
    expect(Object.keys(event).sort()).toEqual(["environment", "event_id", "exception", "level", "logger", "platform", "release", "sdk", "tags", "timestamp"]);
    expect(event.exception.values[0].stacktrace.frames.map((f: { function: string }) => f.function)).toEqual(["a", "b"]);
    expect(event.tags).toEqual({ where: "error-boundary", route: "/f/:token", family: "3f6a1c9e" });
    expect(leaks(body)).toEqual([]);
  });
});

describe("адаптер Sentry", () => {
  const dsn = parseDsn("https://pubkey123@o4500.ingest.sentry.io/6789")!;

  it("шлёт POST на endpoint с ключом в x-sentry-auth, ошибка обезличена", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    const obs = createSentryObservability(dsn, { fetch: fetchMock as unknown as typeof fetch, release: "abc1234", environment: "production", eventId: () => "a".repeat(32) });
    await obs.captureError(new Error(`${EMAIL} ${STORY}`), { where: "api:stories", familyId: FAMILY });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://o4500.ingest.sentry.io/api/6789/envelope/");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["x-sentry-auth"]).toContain("sentry_key=pubkey123");
    expect(leaks(String(init.body))).toEqual([]);
  });

  it("сеть упала или Sentry ответил ошибкой — не бросает, а в лог не попадает ни адрес, ни ключ", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const boom = createSentryObservability(dsn, { fetch: (async () => { throw new TypeError("fetch failed https://o4500.ingest.sentry.io pubkey123"); }) as unknown as typeof fetch });
    await expect(boom.captureError(new Error("x"))).resolves.toBeUndefined();
    const bad = createSentryObservability(dsn, { fetch: (async () => new Response("no", { status: 429 })) as unknown as typeof fetch });
    await expect(bad.captureError(new Error("x"))).resolves.toBeUndefined();
    const logged = log.mock.calls.flat().join(" ");
    expect(logged).toContain("429");
    expect(logged).not.toMatch(/pubkey123|ingest\.sentry\.io/);
    log.mockRestore();
  });
});

describe("выбор порта: по умолчанию — заглушка", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("без DSN и с неверным DSN — заглушка, сеть не трогает", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    for (const dsn of [undefined, "", "http://k@h.io/1", "мусор"]) {
      const obs = createObservability({ dsn });
      expect(obs).toBe(noopObservability);
      expect(obs.enabled).toBe(false);
      await obs.captureError(new Error("x"), { where: "t" });
      await obs.captureEvent(buildEvent("x"));
    }
    expect(f).not.toHaveBeenCalled();
  });

  it("с верным DSN — адаптер Sentry", () => {
    expect(createObservability({ dsn: "https://k@h.io/1" }).enabled).toBe(true);
  });
});

describe("приём: Origin и лимит", () => {
  const h = (o: Record<string, string>) => new Headers(o);

  it("sameOrigin: только Origin с тем же хостом", () => {
    expect(sameOrigin(h({ origin: "https://site.example", host: "site.example" }))).toBe(true);
    expect(sameOrigin(h({ origin: "https://site.example", "x-forwarded-host": "site.example", host: "internal:3000" }))).toBe(true);
    expect(sameOrigin(h({ origin: "https://evil.example", host: "site.example" }))).toBe(false);
    expect(sameOrigin(h({ host: "site.example" }))).toBe(false);
    expect(sameOrigin(h({ origin: "not a url", host: "site.example" }))).toBe(false);
  });

  it("лимитер: max за окно, потом снова можно", () => {
    let t = 0;
    const l = createLimiter(2, 1000, () => t);
    expect([l.take(), l.take(), l.take()]).toEqual([true, true, false]);
    t = 1001;
    expect(l.take()).toBe(true);
    expect(MAX_REPORT_BYTES).toBe(8000);
  });
});
