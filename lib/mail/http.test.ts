import { describe, expect, it, vi } from "vitest";
import { httpTransport } from "./http";
import type { Envelope } from "./transport";

const msg: Envelope = { fromAddress: "no-reply@kniga.example", fromName: "Книга семьи", replyTo: null, to: "a@b.kz", subject: "Тема", text: "Текст", messageId: "x@kniga.example", date: new Date("2026-12-10T10:00:00Z") };
const spec = (fetch: typeof globalThis.fetch) => ({ url: "https://mail.example/v1/send", headers: { authorization: "Bearer test" }, body: (m: Envelope) => JSON.stringify({ to: m.to, subject: m.subject }), fetch });

describe("httpTransport", () => {
  it("2xx — принято; запрос: POST, ключ в заголовке, без редиректов", async () => {
    const f = vi.fn(async (_u: string | URL | Request, _i?: RequestInit) => new Response(null, { status: 202 }));
    expect(await httpTransport(spec(f as never)).deliver(msg)).toEqual({ ok: true });
    const [url, init] = f.mock.calls[0]!;
    expect(url).toBe("https://mail.example/v1/send");
    expect(init).toMatchObject({ method: "POST", redirect: "error", body: JSON.stringify({ to: "a@b.kz", subject: "Тема" }) });
    expect((init!.headers as Record<string, string>).authorization).toBe("Bearer test");
  });

  it.each([408, 425, 429, 500, 503])("%i — повторить позже", async (status) => {
    const f = async () => new Response("a@b.kz rejected", { status });
    expect(await httpTransport(spec(f as never)).deliver(msg)).toEqual({ ok: false, kind: "retry", code: `http-${status}` });
  });

  it.each([400, 401, 403, 422])("%i — насовсем, письмо не повторяется", async (status) => {
    const f = async () => new Response("ключ неверный", { status });
    expect(await httpTransport(spec(f as never)).deliver(msg)).toEqual({ ok: false, kind: "fail", code: `http-${status}` });
  });

  it("обрыв связи и таймаут — повтор; текст ошибки наружу не идёт", async () => {
    const net = async () => { throw new TypeError("fetch failed: a@b.kz"); };
    expect(await httpTransport(spec(net as never)).deliver(msg)).toEqual({ ok: false, kind: "retry", code: "net" });
    const slow = async () => { throw Object.assign(new Error("t"), { name: "TimeoutError" }); };
    expect(await httpTransport(spec(slow as never)).deliver(msg)).toEqual({ ok: false, kind: "retry", code: "timeout" });
  });

  it("редирект (fetch бросает при redirect:error) — повтор, а не переход на чужой адрес", async () => {
    const r = async () => { throw new TypeError("redirect"); };
    expect((await httpTransport(spec(r as never)).deliver(msg)).ok).toBe(false);
  });
});
