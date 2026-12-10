import { describe, expect, it } from "vitest";
import { MemoryMailLog } from "@/lib/mail/log";
import { BATCH, cleanupAuth } from "./cleanup";
import { MemoryAuthStore, type CodeRow } from "./store";

const NOW = Date.parse("2026-12-10T12:00:00Z");
const ago = (ms: number) => new Date(NOW - ms).toISOString();
const H = 3600_000;
const D = 24 * H;
const code = (i: number, created: string): CodeRow & { ip_hash: null } => ({ id: `c${i}`, email_hmac: "e", code_hmac: "c", challenge_hmac: "h", purpose: "login", family_id: null, attempts: 0, created_at: created, expires_at: created, used_at: null, ip_hash: null });
const session = (id: string, o: { exp: number; max: number; revoked?: number }) => ({ id, account_id: "a", device: null, token_hash: id, created_at: ago(40 * D), last_seen_at: null, reauth_at: null, expires_at: new Date(NOW + o.exp).toISOString(), max_expires_at: new Date(NOW + o.max).toISOString(), revoked_at: o.revoked === undefined ? null : ago(o.revoked) });
const run = (store: MemoryAuthStore, mailLog: MemoryMailLog | null = null, deadline = NOW + 40_000) => cleanupAuth({ store, mailLog, now: () => NOW, deadline });

describe("чистка входа (#975)", () => {
  it("убирает старое, живое не трогает", async () => {
    const s = new MemoryAuthStore();
    s.codes.push(code(1, ago(2 * D)), code(2, ago(H)));
    s.rates.push({ scope: "email" as never, key: "k", at: ago(2 * D) }, { scope: "email" as never, key: "k", at: ago(H) });
    s.sessions.push(
      session("live", { exp: D, max: 100 * D }),
      session("expired", { exp: -H, max: 100 * D }),
      session("too-old", { exp: D, max: -H }),
      session("revoked-long", { exp: D, max: 100 * D, revoked: 31 * D }),
      session("revoked-fresh", { exp: D, max: 100 * D, revoked: D }),
    );
    const r = await run(s);
    expect(r).toMatchObject({ codes: 1, rate: 1, sessions: 3, partial: false });
    expect(s.codes.map((c) => c.id)).toEqual(["c2"]);
    expect(s.rates).toHaveLength(1);
    expect(s.sessions.map((x) => x.id).sort()).toEqual(["live", "revoked-fresh"]);
  });

  it("повторный запуск ничего не меняет", async () => {
    const s = new MemoryAuthStore();
    s.codes.push(code(1, ago(2 * D)));
    await run(s);
    expect(await run(s)).toMatchObject({ codes: 0, rate: 0, sessions: 0, changes: 0, mail: 0, batches: 1 });
  });

  it("заявка на смену почты уходит вместе с сессией и сама, когда старше суток", async () => {
    const s = new MemoryAuthStore();
    s.sessions.push(session("gone", { exp: -H, max: D }), session("live", { exp: D, max: D * 100 }));
    const ch = (id: string, sid: string, created: string) => ({ id, account_id: "a", session_id: sid, new_email_hmac: "n", new_email_enc: "e", old_code_hmac: "o", new_code_hmac: "n", attempts: 0, created_at: created, expires_at: created, used_at: null });
    s.changes.push(ch("x1", "gone", ago(H)), ch("x2", "live", ago(2 * D)), ch("x3", "live", ago(H)));
    await run(s);
    expect(s.changes.map((c) => c.id)).toEqual(["x3"]);
  });

  it("порциями: больше BATCH строк убирается за несколько кругов", async () => {
    const s = new MemoryAuthStore();
    for (let i = 0; i < BATCH * 2 + 10; i++) s.codes.push(code(i, ago(2 * D)));
    const r = await run(s);
    expect(r.codes).toBe(BATCH * 2 + 10);
    expect(r.batches).toBe(3);
    expect(s.codes).toHaveLength(0);
  });

  it("журнал писем: старше 90 суток уходит, свежие остаются", async () => {
    const s = new MemoryAuthStore();
    const m = new MemoryMailLog();
    const row = { template: "owner_claimed", to_hmac: "a".repeat(64), driver: "smtp" as const, status: "sent" as const, attempt: 1, error_code: null, message_id: null };
    await m.record(row, ago(91 * D));
    await m.record(row, ago(10 * D));
    expect((await run(s, m)).mail).toBe(1);
    expect(m.rows).toHaveLength(1);
  });

  it("срок вышел до начала — ничего не делает, partial=false (работа не начиналась)", async () => {
    const s = new MemoryAuthStore();
    s.codes.push(code(1, ago(2 * D)));
    const r = await run(s, null, NOW);
    expect(r).toMatchObject({ batches: 0, partial: false });
    expect(s.codes).toHaveLength(1);
  });

  it("срок вышел посреди работы — partial=true, остальное возьмёт следующий час", async () => {
    const s = new MemoryAuthStore();
    for (let i = 0; i < BATCH * 3; i++) s.codes.push(code(i, ago(2 * D)));
    let t = NOW;
    const r = await cleanupAuth({ store: s, mailLog: null, now: () => (t += 10_000), deadline: NOW + 25_000 });
    expect(r.partial).toBe(true);
    expect(r.codes).toBeGreaterThan(0);
    expect(s.codes.length).toBeGreaterThan(0);
  });
});
