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

import { GET, POST } from "./route";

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

describe("POST /api/mail/unsubscribe (RFC 8058)", () => {
  it("верный токен → 200, неверный → 400", async () => {
    expect((await POST(new Request(url(unsubToken(PEPPER, ACC)), { method: "POST" }))).status).toBe(200);
    expect(setRemindersOff).toHaveBeenCalledTimes(1);
    expect((await POST(new Request(url("bad"), { method: "POST" }))).status).toBe(400);
    expect(setRemindersOff).toHaveBeenCalledTimes(1);
  });
});
