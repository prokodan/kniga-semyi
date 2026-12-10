// S1б: сценарии порта входа — один набор на любое хранилище (память и Kysely над PGlite, lib/db/auth/store.test.ts).
// Часы — подменные; почта — MemoryMailer; ключи — тестовые.
import { randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { MemoryMailer } from "@/lib/mail/port";
import { CODE_TTL_MS, RESEND_AFTER_MS, SESSION_MAX_MS, SESSION_TTL_MS, emailHmac, normalizeEmail } from "../core";
import { AuthService } from "../service";
import type { AuthStore } from "../store";

export interface Harness {
  store: AuthStore;
  /** Новая семья; вернуть id. */
  addFamily(f?: { contact?: string | null; created_at?: string }): Promise<string>;
  /** Сколько строк access_log с action = claim у семьи. */
  claimLogs(familyId: string): Promise<number>;
  /** Все строки всех таблиц входа одной строкой — проверка «нет почты и кода открытым текстом». */
  dump(): Promise<string>;
}

const H = 3600_000;

export function authServiceContract(name: string, make: () => Promise<Harness>) {
  describe(`AuthService: ${name}`, () => {
    let h: Harness;
    let mail: MemoryMailer;
    let t: number;
    let payer: string | null;
    let svc: AuthService;
    const keys = { pepper: "test-auth-pepper-0123456789abcdef", key: randomBytes(32) };
    const tick = (ms: number) => (t += ms);
    const ip = "10.0.0.1";

    beforeEach(async () => {
      h = await make();
      mail = new MemoryMailer();
      t = Date.parse("2027-01-10T08:00:00Z");
      payer = null;
      svc = new AuthService({ store: h.store, mailer: mail, keys, now: () => new Date(t), payerHmac: async () => payer });
    });

    async function login(email: string, o: { ip?: string; currentToken?: string | null } = {}) {
      const r = await svc.requestCode({ email, purpose: "login", ip: o.ip ?? ip });
      if (!r.ok) throw new Error(`requestCode: ${r.error}`);
      const v = await svc.verifyCode({ email, code: mail.lastCode(normalizeEmail(email))!, challenge: r.challenge, ip: o.ip ?? ip, device: "iPhone · Safari", currentToken: o.currentToken });
      if (!v.ok) throw new Error(`verifyCode: ${v.error}`);
      return v;
    }

    it("код → вход: аккаунт создаётся при первом входе, второй вход — тот же аккаунт", async () => {
      const a = await login("Anna@Mail.ru");
      expect(a.isNew).toBe(true);
      expect(a.token).toMatch(/^[0-9a-f]{64}$/);
      tick(2 * 60_000);
      const b = await login("anna@mail.ru ");
      expect(b.isNew).toBe(false);
      expect(b.accountId).toBe(a.accountId);
      expect(await svc.maskedEmail(a.accountId)).toBe("a•••@m•••.ru");
    });

    it("в базе нет почты, кода и токена сессии открытым текстом", async () => {
      const v = await login("secret.person@example.com");
      const code = mail.lastCode()!;
      const all = await h.dump();
      expect(all).not.toContain("secret.person");
      expect(all).not.toContain(v.token!);
      expect(all).not.toMatch(new RegExp(`"${code}"`));
      expect(all).toContain(emailHmac(keys.pepper, "secret.person@example.com"));
    });

    it("неверный код: «осталось N», после 5 — код погашен и верный уже не входит", async () => {
      const r = await svc.requestCode({ email: "b@b.kz", purpose: "login", ip });
      if (!r.ok) throw new Error();
      const good = mail.lastCode()!;
      const bad = good === "000000" ? "111111" : "000000";
      for (let left = 4; left >= 1; left--) {
        expect(await svc.verifyCode({ email: "b@b.kz", code: bad, challenge: r.challenge, ip, device: null })).toEqual({ ok: false, error: "wrong", left });
      }
      expect(await svc.verifyCode({ email: "b@b.kz", code: bad, challenge: r.challenge, ip, device: null })).toEqual({ ok: false, error: "locked" });
      expect((await svc.verifyCode({ email: "b@b.kz", code: good, challenge: r.challenge, ip, device: null })).ok).toBe(false);
    });

    it("код живёт 10 минут; повтор письма — не раньше 60 с; новый код гасит прежний", async () => {
      const r1 = await svc.requestCode({ email: "c@c.kz", purpose: "login", ip });
      if (!r1.ok) throw new Error();
      const c1 = mail.lastCode()!;
      const again = await svc.requestCode({ email: "c@c.kz", purpose: "login", ip });
      expect(again).toMatchObject({ ok: false, error: "rate_limited" });
      tick(RESEND_AFTER_MS);
      const r2 = await svc.requestCode({ email: "c@c.kz", purpose: "login", ip });
      if (!r2.ok) throw new Error();
      expect((await svc.verifyCode({ email: "c@c.kz", code: c1, challenge: r1.challenge, ip, device: null })).ok).toBe(false);
      tick(CODE_TTL_MS);
      expect(await svc.verifyCode({ email: "c@c.kz", code: mail.lastCode()!, challenge: r2.challenge, ip, device: null })).toEqual({ ok: false, error: "expired" });
    });

    it("код из другого браузера (чужой challenge) не входит и тратит попытку", async () => {
      const r = await svc.requestCode({ email: "d@d.kz", purpose: "login", ip });
      if (!r.ok) throw new Error();
      const code = mail.lastCode()!;
      expect(await svc.verifyCode({ email: "d@d.kz", code, challenge: "f".repeat(64), ip, device: null })).toEqual({ ok: false, error: "wrong", left: 4 });
      expect(await svc.verifyCode({ email: "d@d.kz", code, challenge: null, ip, device: null })).toEqual({ ok: false, error: "wrong", left: 3 });
      expect((await svc.verifyCode({ email: "d@d.kz", code, challenge: r.challenge, ip, device: null })).ok).toBe(true);
    });

    it("ответ на запрос кода одинаков для новой и знакомой почты", async () => {
      await login("known@k.kz");
      tick(2 * 60_000);
      const known = await svc.requestCode({ email: "known@k.kz", purpose: "login", ip });
      const fresh = await svc.requestCode({ email: "new@k.kz", purpose: "login", ip });
      const shape = (r: typeof known) => (r.ok ? { ok: r.ok, resendAfterSec: r.resendAfterSec, keys: Object.keys(r).sort() } : r);
      expect(shape(known)).toEqual(shape(fresh));
    });

    it("лимит почты: 5 кодов в час", async () => {
      for (let i = 0; i < 5; i++) {
        expect((await svc.requestCode({ email: "e@e.kz", purpose: "login", ip: `10.1.0.${i}` })).ok).toBe(true);
        tick(RESEND_AFTER_MS);
      }
      expect(await svc.requestCode({ email: "e@e.kz", purpose: "login", ip: "10.1.0.9" })).toMatchObject({ ok: false, error: "rate_limited" });
      tick(H);
      expect((await svc.requestCode({ email: "e@e.kz", purpose: "login", ip: "10.1.0.9" })).ok).toBe(true);
    });

    it("лимит IP: 20 запросов кода в час с одного адреса", async () => {
      for (let i = 0; i < 20; i++) expect((await svc.requestCode({ email: `u${i}@ip.kz`, purpose: "login", ip: "10.9.9.9" })).ok).toBe(true);
      expect(await svc.requestCode({ email: "u99@ip.kz", purpose: "login", ip: "10.9.9.9" })).toMatchObject({ ok: false, error: "rate_limited" });
      expect((await svc.requestCode({ email: "u99@ip.kz", purpose: "login", ip: "10.9.9.10" })).ok).toBe(true);
    });

    it("лимит IP: 30 проверок кода в час", async () => {
      for (let i = 0; i < 30; i++) await svc.verifyCode({ email: `v${i}@ip.kz`, code: "123456", challenge: null, ip: "10.8.8.8", device: null });
      expect(await svc.verifyCode({ email: "x@ip.kz", code: "123456", challenge: null, ip: "10.8.8.8", device: null })).toMatchObject({ ok: false, error: "rate_limited" });
    });

    it("сессия: 30 дней скользящая (продление раз в час), предел 180 дней, выход", async () => {
      const v = await login("s@s.kz");
      expect(await svc.getSession(v.token)).toMatchObject({ accountId: v.accountId, fresh: true });
      tick(11 * 60_000);
      expect(await svc.getSession(v.token)).toMatchObject({ fresh: false });
      // заходит раз в 20 дней — живёт, но не дольше 180 дней от входа
      for (let d = 20; d < 180; d += 20) {
        tick(20 * 24 * H);
        expect(await svc.getSession(v.token), `день ${d}`).not.toBeNull();
      }
      tick(SESSION_MAX_MS);
      expect(await svc.getSession(v.token)).toBeNull();

      const w = await login("s2@s.kz");
      tick(SESSION_TTL_MS + 1);
      expect(await svc.getSession(w.token)).toBeNull(); // не заходил 30 дней

      const x = await login("s3@s.kz");
      await svc.logout(x.token);
      expect(await svc.getSession(x.token)).toBeNull();
      expect(await svc.getSession("0".repeat(64))).toBeNull();
    });

    it("код ещё раз в той же сессии: токен прежний, свежесть 10 минут", async () => {
      const v = await login("r@r.kz");
      tick(30 * 60_000);
      expect((await svc.getSession(v.token))?.fresh).toBe(false);
      const r = await svc.requestCode({ email: "r@r.kz", purpose: "reauth", ip });
      if (!r.ok) throw new Error();
      const again = await svc.verifyCode({ email: "r@r.kz", code: mail.lastCode()!, challenge: r.challenge, ip, device: null, currentToken: v.token });
      expect(again).toMatchObject({ ok: true, token: null, sessionId: v.sessionId });
      expect((await svc.getSession(v.token))?.fresh).toBe(true);
    });

    it("вход другим аккаунтом в том же браузере — прежняя сессия отозвана", async () => {
      const a = await login("first@x.kz");
      tick(2 * 60_000);
      const b = await login("second@x.kz", { currentToken: a.token });
      expect(b.token).not.toBeNull();
      expect(await svc.getSession(a.token)).toBeNull();
    });

    it("привязка (Р8): первый вошедший — владелец; второй — «есть владелец»; в журнале claim", async () => {
      const fam = await h.addFamily();
      const r = await svc.requestCode({ email: "owner@o.kz", purpose: "claim", ip, familyId: fam });
      if (!r.ok) throw new Error();
      const v = await svc.verifyCode({ email: "owner@o.kz", code: mail.lastCode()!, challenge: r.challenge, ip, device: null });
      expect(v).toMatchObject({ ok: true, claim: "claimed", familyId: fam });
      if (!v.ok) throw new Error();
      expect(await svc.role(fam, v.accountId)).toBe("owner");
      expect(await h.claimLogs(fam)).toBe(1);
      expect(mail.sent.map((s) => s.template)).toContain("owner_claimed");
      const n = await svc.ownerNotice(fam);
      expect(n).toMatchObject({ hasOwner: true, masked: "o•••@o•••.kz" });
      expect(n?.claimedAt).toBeTruthy();
      expect(await svc.myFamilies(v.accountId)).toEqual([expect.objectContaining({ family_id: fam, role: "owner" })]);

      expect(await svc.requestCode({ email: "other@o.kz", purpose: "claim", ip, familyId: fam })).toEqual({ ok: false, error: "has_owner" });
      tick(2 * 60_000);
      // владелец ещё раз — «уже ваша», вторая строка журнала не пишется
      const r2 = await svc.requestCode({ email: "owner@o.kz", purpose: "claim", ip, familyId: fam });
      if (!r2.ok) throw new Error(r2.error);
      const v2 = await svc.verifyCode({ email: "owner@o.kz", code: mail.lastCode()!, challenge: r2.challenge, ip, device: null });
      expect(v2).toMatchObject({ ok: true, claim: "already" });
      expect(await h.claimLogs(fam)).toBe(1);
    });

    it("привязка: почта из контакта держит книгу 30 дней; плательщик — всегда", async () => {
      const fam = await h.addFamily({ contact: "Анна, Anna@Mail.ru", created_at: new Date(t).toISOString() });
      expect(await svc.requestCode({ email: "other@o.kz", purpose: "claim", ip, familyId: fam })).toEqual({ ok: false, error: "reserved", hint: "a•••@m•••.ru" });
      const r = await svc.requestCode({ email: "anna@mail.ru", purpose: "claim", ip, familyId: fam });
      expect(r.ok).toBe(true);

      const fam2 = await h.addFamily({ created_at: new Date(t).toISOString() });
      payer = emailHmac(keys.pepper, "payer@p.kz");
      expect(await svc.requestCode({ email: "first@p.kz", purpose: "claim", ip, familyId: fam2 })).toEqual({ ok: false, error: "reserved", hint: null });
      expect((await svc.requestCode({ email: "payer@p.kz", purpose: "claim", ip, familyId: fam2 })).ok).toBe(true);
    });

    it("привязка: книги нет — no_family", async () => {
      expect(await svc.requestCode({ email: "a@a.kz", purpose: "claim", ip, familyId: "00000000-0000-4000-8000-000000000000" })).toEqual({
        ok: false,
        error: "no_family",
      });
    });

    it("два владельца одновременно не появятся: второй claimOwner — taken", async () => {
      const fam = await h.addFamily();
      const a = await login("one@two.kz");
      tick(2 * 60_000);
      const b = await login("two@two.kz");
      expect(await h.store.claimOwner(fam, a.accountId, new Date(t).toISOString())).toBe("ok");
      expect(await h.store.claimOwner(fam, b.accountId, new Date(t).toISOString())).toBe("taken");
      expect(await svc.role(fam, b.accountId)).toBeNull();
    });
  });
}
