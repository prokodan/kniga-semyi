// S4 (#1167): отписка от напоминаний одним касанием — только по подписанной ссылке, без входа; чужой / битый токен ничего не меняет.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { unsubToken } from "@/lib/mail/lifecycle/unsub";

vi.mock("server-only", () => ({}));

const PEPPER = "p".repeat(40);
const ACC = "00000000-0000-4000-8000-0000000000a1";
const setRemindersOff = vi.fn(async () => true);
let store: { setRemindersOff: typeof setRemindersOff } | null = { setRemindersOff };

vi.mock("@/lib/auth/config", () => ({ authEnv: () => ({ ok: true, keys: { pepper: PEPPER, key: Buffer.alloc(32) } }) }));
vi.mock("@/lib/db/cabinet", () => ({ lifecycleStore: () => store }));

import { GET, HEAD, POST } from "./route";

const url = (t?: string) => `https://kniga.test/api/mail/unsubscribe${t === undefined ? "" : `?t=${encodeURIComponent(t)}`}`;

beforeEach(() => {
  setRemindersOff.mockClear();
  store = { setRemindersOff };
});

describe("GET /api/mail/unsubscribe", () => {
  it("верная ссылка → напоминания отключены, редирект на страницу «отключены», без кеша", async () => {
    const r = await GET(new Request(url(unsubToken(PEPPER, ACC))));
    expect(r.status).toBe(303);
    expect(r.headers.get("location")).toBe("/mail/unsubscribed");
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(setRemindersOff).toHaveBeenCalledTimes(1);
    expect(setRemindersOff).toHaveBeenCalledWith(ACC, true, expect.any(Date));
  });
  it("повторное касание безвредно", async () => {
    const t = unsubToken(PEPPER, ACC);
    await GET(new Request(url(t)));
    const r = await GET(new Request(url(t)));
    expect(r.headers.get("location")).toBe("/mail/unsubscribed");
  });
  it("битая, чужая и пустая ссылка → «не сработала», база не тронута", async () => {
    for (const bad of [unsubToken("q".repeat(40), ACC), `${ACC}.xxxx`, "мусор", undefined]) {
      const r = await GET(new Request(url(bad)));
      expect(r.headers.get("location")).toBe("/mail/unsubscribed?err=1");
    }
    expect(setRemindersOff).not.toHaveBeenCalled();
  });
  it("ссылка старше срока → «устарела», база не тронута", async () => {
    const old = unsubToken(PEPPER, ACC, new Date(Date.now() - 100 * 86_400_000));
    const r = await GET(new Request(url(old)));
    expect(r.headers.get("location")).toBe("/mail/unsubscribed?err=expired");
    expect(setRemindersOff).not.toHaveBeenCalled();
  });
  it("нет базы — «не сработала», без исключения", async () => {
    store = null;
    const r = await GET(new Request(url(unsubToken(PEPPER, ACC))));
    expect(r.headers.get("location")).toBe("/mail/unsubscribed?err=1");
  });
  it("в ответе нет id аккаунта и адреса", async () => {
    const r = await GET(new Request(url(unsubToken(PEPPER, ACC))));
    expect(JSON.stringify([...r.headers])).not.toContain(ACC);
  });
});

describe("POST /api/mail/unsubscribe (RFC 8058, List-Unsubscribe-Post: List-Unsubscribe=One-Click)", () => {
  const oneClick = (t: string) => new Request(url(t), { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "List-Unsubscribe=One-Click" });

  it("одно нажатие кнопки почтового клиента: без входа и без cookie → 200, без редиректа, без кеша", async () => {
    const r = await POST(oneClick(unsubToken(PEPPER, ACC)));
    expect(r.status).toBe(200);
    expect(r.headers.get("location")).toBeNull();
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(setRemindersOff).toHaveBeenCalledWith(ACC, true, expect.any(Date));
  });
  it("идемпотентно: повторное нажатие — снова 200, состояние то же", async () => {
    const t = unsubToken(PEPPER, ACC);
    expect((await POST(oneClick(t))).status).toBe(200);
    expect((await POST(oneClick(t))).status).toBe(200);
    expect(setRemindersOff).toHaveBeenCalledTimes(2);
    expect(setRemindersOff).toHaveBeenNthCalledWith(1, ACC, true, expect.any(Date));
    expect(setRemindersOff).toHaveBeenNthCalledWith(2, ACC, true, expect.any(Date));
  });
  it("тело можно не присылать: токен в адресе (клиенты шлют форму, но проверка — по подписи)", async () => {
    expect((await POST(new Request(url(unsubToken(PEPPER, ACC)), { method: "POST" }))).status).toBe(200);
  });
  it("неверный токен → 400, устаревший → 410, база недоступна → 503; база не тронута", async () => {
    expect((await POST(oneClick("bad"))).status).toBe(400);
    expect((await POST(oneClick(unsubToken("q".repeat(40), ACC)))).status).toBe(400);
    expect((await POST(oneClick(unsubToken(PEPPER, ACC, new Date(Date.now() - 100 * 86_400_000))))).status).toBe(410);
    expect(setRemindersOff).not.toHaveBeenCalled();
    store = null;
    expect((await POST(oneClick(unsubToken(PEPPER, ACC)))).status).toBe(503);
  });
  it("сбой базы — 503 (клиент может повторить), в ответе нет id аккаунта", async () => {
    setRemindersOff.mockRejectedValueOnce(new Error("db down"));
    const r = await POST(oneClick(unsubToken(PEPPER, ACC)));
    expect(r.status).toBe(503);
    expect(JSON.stringify([...r.headers])).not.toContain(ACC);
  });
});

describe("HEAD /api/mail/unsubscribe", () => {
  it("проверка ссылки сканером почты ничего не меняет", async () => {
    const r = await HEAD();
    expect(r.status).toBe(200);
    expect(setRemindersOff).not.toHaveBeenCalled();
  });
});
