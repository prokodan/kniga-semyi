// S1б: сценарии порта входа — один набор на любое хранилище (память и Kysely над PGlite, lib/db/auth/store.test.ts).
// Часы — подменные; почта — MemoryMailer; ключи — тестовые.
import { randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { MailError, MemoryMailer, type Mailer } from "@/lib/mail/port";
import { CODE_TTL_MS, RESEND_AFTER_MS, SESSION_MAX_MS, SESSION_TTL_MS, emailHmac, normalizeEmail } from "../core";
import { AuthService } from "../service";
import type { AuthStore } from "../store";

export interface Harness {
  store: AuthStore;
  /** Новая семья; вернуть id. */
  addFamily(f?: { contact?: string | null; created_at?: string }): Promise<string>;
  /** Сколько строк access_log с action = claim у семьи. */
  claimLogs(familyId: string): Promise<number>;
  /** Т10 (#1099): записи журнала доступа семьи про приглашения и участников (без claim) — по порядку записи. */
  memberLogs(familyId: string): Promise<{ actor: string; action: string; resource: string | null }[]>;
  /** S1г: записи журнала доступа о входе не кодом (login_google) этого аккаунта — по порядку. */
  loginLogs(accountId: string): Promise<{ action: string; family: string | null; ipHash: string | null }[]>;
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
    /** Р5а: чьи книги сменили владельца; Род при этом недоступен — передаче это не мешает */
    let changed: string[];
    const afterOwnerChanged = async (familyId: string) => {
      changed.push(familyId);
      throw new Error("Род недоступен");
    };
    const keys = { pepper: "test-auth-pepper-0123456789abcdef", key: randomBytes(32) };
    const tick = (ms: number) => (t += ms);
    const ip = "10.0.0.1";

    beforeEach(async () => {
      h = await make();
      mail = new MemoryMailer();
      t = Date.parse("2027-01-10T08:00:00Z");
      payer = null;
      changed = [];
      svc = new AuthService({ store: h.store, mailer: mail, keys, now: () => new Date(t), payerHmac: async () => payer, afterOwnerChanged });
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

    // ── S1г: вход через Google (почта подтверждена Google, id_token проверен в lib/auth/google) ──
    // trust "provider" — Google хозяин почты (Gmail / Workspace, lib/auth/google googleOwnsEmail); Т14 — { subject } ниже
    const google = (email: string, o: { currentToken?: string | null; familyId?: string | null; ip?: string; subject?: string } = {}) =>
      svc.signInVerifiedEmail({
        email,
        provider: "google",
        trust: o.subject ? { subject: o.subject } : "provider",
        ip: o.ip ?? ip,
        device: "Android · Chrome",
        currentToken: o.currentToken,
        familyId: o.familyId,
      });

    it("Т14 (#1171): почта не на Google — без подтверждения кодом не входит: аккаунта и сессии нет, в журнале пусто", async () => {
      const r = await google("anna@mail.ru", { subject: "g-sub-1" });
      expect(r).toEqual({ ok: false, error: "confirm_email", subHash: svc.googleSubjectHash("g-sub-1") });
      if (r.ok || r.error !== "confirm_email") throw new Error();
      expect(r.subHash).toMatch(/^[0-9a-f]{64}$/);
      expect(await h.store.accountByHmac(emailHmac(keys.pepper, "anna@mail.ru"))).toBeNull();
      // аккаунт по коду есть, но этот Google-аккаунт ящик не подтверждал — тоже код
      const a = await login("anna@mail.ru");
      tick(2 * 60_000);
      expect(await google("anna@mail.ru", { subject: "g-sub-1" })).toMatchObject({ ok: false, error: "confirm_email" });
      expect(await h.loginLogs(a.accountId)).toEqual([]);
      expect(await h.dump()).not.toContain("g-sub-1");
    });

    it("Т14 (#1171): верный код после Google запоминает Google-аккаунт — дальше без кода; другой Google-аккаунт — снова код", async () => {
      const first = await google("Anna@Mail.ru ", { subject: "g-sub-1" });
      if (first.ok || first.error !== "confirm_email") throw new Error("ждали confirm_email");
      const a = await login("anna@mail.ru"); // код на почту (форма /login после Google)
      await svc.confirmGoogle(a.accountId, first.subHash);
      tick(2 * 60_000);
      const g = await google("anna@mail.ru", { subject: "g-sub-1" });
      expect(g).toMatchObject({ ok: true, accountId: a.accountId, isNew: false });
      if (!g.ok) throw new Error();
      expect(await svc.getSession(g.token!)).toMatchObject({ fresh: false }); // как и прежде: Google ≠ свежий код
      expect(await google("anna@mail.ru", { subject: "g-sub-2" })).toMatchObject({ ok: false, error: "confirm_email" });
      // не HMAC — ничего не запоминается
      await svc.confirmGoogle(a.accountId, "g-sub-2");
      expect(await google("anna@mail.ru", { subject: "g-sub-2" })).toMatchObject({ ok: false, error: "confirm_email" });
      expect(await h.dump()).not.toContain("g-sub-1");
    });

    it("Т14 (#1171): смена почты гасит подтверждение Google — новый ящик подтверждается заново", async () => {
      const first = await google("was@mail.ru", { subject: "g-sub-9" });
      if (first.ok || first.error !== "confirm_email") throw new Error("ждали confirm_email");
      const a = await login("was@mail.ru");
      await svc.confirmGoogle(a.accountId, first.subHash);
      expect(await h.store.googleSubject(a.accountId)).toBe(first.subHash);
      const me = (await svc.getSession(a.token))!;
      expect(await svc.requestEmailChange({ session: me, newEmail: "now@mail.ru", ip })).toMatchObject({ ok: true });
      const r = await svc.confirmEmailChange({ session: me, oldCode: mail.lastChangeCode("was@mail.ru")!, newCode: mail.lastChangeCode("now@mail.ru")!, ip });
      expect(r).toMatchObject({ ok: true });
      expect(await h.store.googleSubject(a.accountId)).toBeNull();
      tick(2 * 60_000);
      expect(await google("now@mail.ru", { subject: "g-sub-9" })).toMatchObject({ ok: false, error: "confirm_email" });
    });

    it("S1г: Google — тот же аккаунт, что по коду (HMAC почты); новая почта — новый аккаунт; сессия без «кода ещё раз»; вход в журнале", async () => {
      const a = await login("anna.kim@gmail.com");
      tick(2 * 60_000);
      const g = await google("Anna.Kim@Gmail.com ");
      expect(g).toMatchObject({ ok: true, accountId: a.accountId, isNew: false });
      if (!g.ok) throw new Error();
      expect(g.token).toMatch(/^[0-9a-f]{64}$/);
      expect(g.token).not.toBe(a.token);
      // Google-вход не равен свежему коду: опасные действия — только кодом на почту
      expect(await svc.getSession(g.token)).toMatchObject({ accountId: a.accountId, fresh: false });
      const logs = await h.loginLogs(a.accountId);
      expect(logs).toEqual([{ action: "login_google", family: null, ipHash: expect.stringMatching(/^[0-9a-f]{64}$/) }]);
      expect(JSON.stringify(logs)).not.toContain("anna");

      const n = await google("new.person@gmail.com");
      expect(n).toMatchObject({ ok: true, isNew: true });
      if (!n.ok) throw new Error();
      tick(2 * 60_000);
      const c = await login("new.person@gmail.com");
      expect(c).toMatchObject({ isNew: false, accountId: n.accountId });
      expect(await h.dump()).not.toContain("new.person");
    });

    it("S1г: Google в браузере, где уже вошли тем же аккаунтом, — сессия та же и свежесть не меняется; другим аккаунтом — прежняя отозвана", async () => {
      const a = await login("same@g.kz");
      tick(30 * 60_000);
      const again = await google("same@g.kz", { currentToken: a.token });
      expect(again).toMatchObject({ ok: true, token: null, sessionId: a.sessionId });
      expect((await svc.getSession(a.token))?.fresh).toBe(false);
      const other = await google("other@g.kz", { currentToken: a.token });
      expect(other).toMatchObject({ ok: true });
      expect(await svc.getSession(a.token)).toBeNull();
    });

    it("S1г: Google ящик не подтверждает — «почта не принимает письма» остаётся (снимает только код)", async () => {
      const a = await login("bounced@g.kz");
      const hm = emailHmac(keys.pepper, "bounced@g.kz");
      await h.store.setEmailBounced(hm, new Date(t).toISOString());
      tick(2 * 60_000);
      expect(await google("bounced@g.kz")).toMatchObject({ ok: true, accountId: a.accountId });
      expect(await svc.emailBouncedAt(a.accountId)).toBeTruthy();
      tick(2 * 60_000);
      await login("bounced@g.kz");
      expect(await svc.emailBouncedAt(a.accountId)).toBeNull();
    });

    it("S1г: привязка книги через Google — то же правило Р8, что у кода; в журнале claim", async () => {
      const reserved = await h.addFamily({ contact: "anna@mail.ru", created_at: new Date(t).toISOString() });
      expect(await google("someone@gmail.com", { familyId: reserved })).toMatchObject({ ok: true, claim: "reserved" });
      const free = await h.addFamily();
      const r = await google("owner@gmail.com", { familyId: free });
      expect(r).toMatchObject({ ok: true, claim: "claimed" });
      if (!r.ok) throw new Error();
      expect(await svc.role(free, r.accountId)).toBe("owner");
      expect(await h.claimLogs(free)).toBe(1);
      expect(await google("second@gmail.com", { familyId: free })).toMatchObject({ ok: true, claim: "has_owner" });
    });

    it("S1г: не почта — invalid_email; лимит IP — как у проверки кода (30 в час)", async () => {
      expect(await google("не почта")).toEqual({ ok: false, error: "invalid_email" });
      for (let i = 0; i < 30; i++) expect((await google(`u${i}@g.kz`, { ip: "10.9.9.9" })).ok).toBe(true);
      expect(await google("u31@g.kz", { ip: "10.9.9.9" })).toMatchObject({ ok: false, error: "rate_limited" });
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

    it("Ф2, модель аккаунта: аккаунт = человек (почта) → много книг; в «Мои книги» — все свои, чужих нет", async () => {
      const a = await login("owner@two.kz");
      tick(2 * 60_000);
      const b = await login("relative@two.kz");
      const [f1, f2, f3] = [await h.addFamily(), await h.addFamily(), await h.addFamily()];
      // первая книга — раньше, вторая — позже: «Мои книги» новыми сверху
      expect(await h.store.claimOwner(f1, a.accountId, new Date(t).toISOString())).toBe("ok");
      tick(60_000);
      expect(await h.store.claimOwner(f2, a.accountId, new Date(t).toISOString())).toBe("ok");
      expect(await h.store.claimOwner(f3, b.accountId, new Date(t).toISOString())).toBe("ok");
      expect((await svc.myFamilies(a.accountId)).map((x) => [x.family_id, x.role])).toEqual([
        [f2, "owner"],
        [f1, "owner"],
      ]);
      // родственник видит только книгу, где он участник; к чужим книгам у него нет роли
      expect((await svc.myFamilies(b.accountId)).map((x) => x.family_id)).toEqual([f3]);
      expect(await svc.role(f1, b.accountId)).toBeNull();
      expect(await svc.role(f3, a.accountId)).toBeNull();
    });

    it("Ф1: вошедший создаёт книгу — владелец по сессии, без второго кода; чужая книга с владельцем — has_owner", async () => {
      const v = await login("me@kniga.kz");
      if (!v.ok) throw new Error();
      const me = await svc.getSession(v.token);
      if (!me) throw new Error("нет сессии");
      const fam = await h.addFamily({ created_at: new Date(t).toISOString() });
      const sentBefore = mail.sent.filter((m) => m.template === "login_code").length;
      expect(await svc.claimForSession(me, fam)).toBe("claimed");
      expect(await svc.role(fam, me.accountId)).toBe("owner");
      expect(mail.sent.filter((m) => m.template === "login_code").length).toBe(sentBefore); // кода не просили
      expect(await svc.claimForSession(me, fam)).toBe("already");
      tick(2 * 60_000);
      const other = await login("other@kniga.kz");
      if (!other.ok) throw new Error();
      const them = await svc.getSession(other.token);
      expect(await svc.claimForSession(them!, fam)).toBe("has_owner");
      expect(await svc.role(fam, them!.accountId)).toBeNull();
    });

    // ── Т9 (#1080): соавтор — приглашение по почте ──

    async function sessionOf(email: string) {
      const v = await login(email);
      const me = await svc.getSession(v.token);
      if (!me) throw new Error("нет сессии");
      return me;
    }

    it("Т9: приглашение соавтора → вход по своей почте → код → книга в «Мои книги» с ролью editor; карточка — маски почт", async () => {
      const owner = await sessionOf("owner@t9.kz");
      const fam = await h.addFamily();
      expect(await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString())).toBe("ok");
      const r = await svc.invite({ session: owner, familyId: fam, email: "Co@T9.kz ", url: "https://kniga.example/account/invite" });
      expect(r).toMatchObject({ ok: true, masked: "c•••@t•••.kz" });
      const sent = mail.sent.at(-1)!;
      expect(sent.template).toBe("invite");
      expect(sent.to).toBe("co@t9.kz");
      expect(sent.rendered.text).toContain("/account/invite");
      expect(sent.rendered.text).not.toMatch(/\/f\/|[0-9a-f]{64}/); // без ссылки с токеном семьи
      const code = mail.lastInviteCode("co@t9.kz")!;
      expect(code).toMatch(/^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
      expect((await svc.participants(fam, owner.accountId)).invites.map((v) => v.masked)).toEqual(["c•••@t•••.kz"]);

      tick(2 * 60_000);
      const co = await sessionOf("co@t9.kz");
      expect(await svc.acceptInvite({ session: co, code: code.toLowerCase(), ip })).toEqual({ ok: true, familyId: fam, already: false, role: "editor" });
      expect(await svc.role(fam, co.accountId)).toBe("editor");
      expect((await svc.myFamilies(co.accountId)).map((b) => [b.family_id, b.role])).toEqual([[fam, "editor"]]);
      const p = await svc.participants(fam, co.accountId);
      expect(p.members.map((m) => [m.role, m.masked, m.me])).toEqual([
        ["owner", "o•••@t•••.kz", false],
        ["editor", "c•••@t•••.kz", true],
      ]);
      expect(p.invites).toEqual([]);
      // #1973: второе нажатие с тем же кодом — человек уже в книге, а не «приглашений нет»; чужому тот же код ничего не говорит
      expect(await svc.acceptInvite({ session: co, code, ip })).toEqual({ ok: true, familyId: fam, already: true, role: "editor" });
      // уже участник — второе приглашение не нужно
      expect(await svc.invite({ session: owner, familyId: fam, email: "co@t9.kz", url: "u" })).toEqual({ ok: false, error: "member" });
      expect(await svc.invite({ session: owner, familyId: fam, email: "owner@t9.kz", url: "u" })).toEqual({ ok: false, error: "self" });
    });

    it("Т9: код приглашения подходит только к почте приглашённого; 5 неверных — приглашение гаснет", async () => {
      const owner = await sessionOf("own2@t9.kz");
      const fam = await h.addFamily();
      await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString());
      await svc.invite({ session: owner, familyId: fam, email: "invited@t9.kz", url: "u" });
      const code = mail.lastInviteCode("invited@t9.kz")!;
      tick(2 * 60_000);
      const stranger = await sessionOf("stranger@t9.kz");
      expect(await svc.acceptInvite({ session: stranger, code, ip })).toEqual({ ok: false, error: "none" });
      expect(await svc.role(fam, stranger.accountId)).toBeNull();
      tick(2 * 60_000);
      const inv = await sessionOf("invited@t9.kz");
      const bad = code.startsWith("2") ? "3333-3333" : "2222-2222";
      for (let left = 4; left >= 1; left--) expect(await svc.acceptInvite({ session: inv, code: bad, ip })).toEqual({ ok: false, error: "wrong", left });
      expect(await svc.acceptInvite({ session: inv, code: bad, ip })).toEqual({ ok: false, error: "locked" });
      expect(await svc.acceptInvite({ session: inv, code, ip })).toEqual({ ok: false, error: "none" });
      expect(await svc.acceptInvite({ session: inv, code: "нет", ip })).toEqual({ ok: false, error: "invalid" });
    });

    it("Т9: срок 7 дней; повторное приглашение гасит прежнее; отменить приглашение; снять доступ — не владельца", async () => {
      const owner = await sessionOf("own3@t9.kz");
      const fam = await h.addFamily();
      await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString());
      await svc.invite({ session: owner, familyId: fam, email: "late@t9.kz", url: "u" });
      const first = mail.lastInviteCode("late@t9.kz")!;
      tick(2 * 3600_000); // лимит писем на почту — как у кодов входа
      await svc.invite({ session: owner, familyId: fam, email: "late@t9.kz", url: "u" });
      const second = mail.lastInviteCode("late@t9.kz")!;
      expect((await svc.participants(fam, owner.accountId)).invites).toHaveLength(1);
      tick(2 * 60_000);
      const late = await sessionOf("late@t9.kz");
      if (first !== second) expect(await svc.acceptInvite({ session: late, code: first, ip })).toMatchObject({ ok: false, error: "wrong" });
      tick(7 * 24 * 3600_000);
      expect(await svc.acceptInvite({ session: late, code: second, ip })).toEqual({ ok: false, error: "none" }); // срок вышел

      tick(2 * 3600_000);
      await svc.invite({ session: owner, familyId: fam, email: "late@t9.kz", url: "u" });
      const [pending] = (await svc.participants(fam, owner.accountId)).invites;
      expect(await svc.revokeInvite(fam, pending!.id, owner.accountId)).toBe(true);
      expect(await svc.revokeInvite(fam, pending!.id, owner.accountId)).toBe(false);
      expect(await svc.acceptInvite({ session: late, code: mail.lastInviteCode("late@t9.kz")!, ip })).toEqual({ ok: false, error: "none" });

      tick(2 * 3600_000);
      await svc.invite({ session: owner, familyId: fam, email: "late@t9.kz", url: "u" });
      expect(await svc.acceptInvite({ session: late, code: mail.lastInviteCode("late@t9.kz")!, ip })).toMatchObject({ ok: true });
      expect(await svc.removeMember(fam, owner.accountId, owner.accountId)).toBe("not_found"); // владельца не убрать
      expect(await svc.role(fam, owner.accountId)).toBe("owner");
      expect(await svc.removeMember(fam, late.accountId, owner.accountId)).toBe("ok");
      expect(await svc.role(fam, late.accountId)).toBeNull();
      expect(await svc.myFamilies(late.accountId)).toEqual([]);
      expect(await svc.hasOwner(fam)).toBe(true);
      expect(await svc.hasOwner(await h.addFamily())).toBe(false);
    });

    it("Т10: приглашение читателем — письмо «читателем», принятие даёт роль viewer; неизвестная роль — отказ", async () => {
      const owner = await sessionOf("own5@t10.kz");
      const fam = await h.addFamily();
      await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString());
      expect(await svc.invite({ session: owner, familyId: fam, email: "x@t10.kz", url: "u", role: "owner" as never })).toEqual({ ok: false, error: "bad_role" });
      expect(await svc.invite({ session: owner, familyId: fam, email: "reader@t10.kz", url: "u", role: "viewer" })).toMatchObject({ ok: true });
      const sent = mail.sent.at(-1)!;
      expect(sent.rendered.subject).toContain("читателем");
      expect(sent.rendered.text).toContain("читателем");
      expect(sent.rendered.text).not.toContain("соавтор");
      expect((await svc.participants(fam, owner.accountId)).invites.map((v) => v.role)).toEqual(["viewer"]);
      tick(2 * 60_000);
      const reader = await sessionOf("reader@t10.kz");
      expect(await svc.acceptInvite({ session: reader, code: mail.lastInviteCode("reader@t10.kz")!, ip })).toEqual({ ok: true, familyId: fam, already: false, role: "viewer" });
      expect(await svc.role(fam, reader.accountId)).toBe("viewer");
      expect((await svc.myFamilies(reader.accountId)).map((b) => b.role)).toEqual(["viewer"]);
      // без роли — соавтор, как до Т10
      await svc.invite({ session: owner, familyId: fam, email: "plain@t10.kz", url: "u" });
      expect(mail.sent.at(-1)!.rendered.text).toContain("соавтором");
    });

    it("Т10: соавтора и читателя снимает только владелец; выйти из книги может сам участник; владельца не снять — всё в журнале", async () => {
      const owner = await sessionOf("own6@t10.kz");
      const fam = await h.addFamily();
      await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString());
      await svc.invite({ session: owner, familyId: fam, email: "co6@t10.kz", url: "u" });
      tick(2 * 60_000);
      const co = await sessionOf("co6@t10.kz");
      const coCode = mail.lastInviteCode("co6@t10.kz")!;
      await svc.acceptInvite({ session: co, code: coCode, ip });
      await svc.invite({ session: co, familyId: fam, email: "rd6@t10.kz", url: "u", role: "viewer" });
      tick(2 * 60_000);
      const reader = await sessionOf("rd6@t10.kz");
      await svc.acceptInvite({ session: reader, code: mail.lastInviteCode("rd6@t10.kz")!, ip });
      await svc.invite({ session: owner, familyId: fam, email: "late6@t10.kz", url: "u", role: "viewer" });
      const [pending] = (await svc.participants(fam, owner.accountId)).invites;

      // соавтор другого соавтора / читателя не снимает; читатель — тоже; владельца не снимает никто
      expect(await svc.removeMember(fam, reader.accountId, co.accountId)).toBe("owner_only");
      expect(await svc.removeMember(fam, co.accountId, reader.accountId)).toBe("owner_only");
      expect(await svc.removeMember(fam, owner.accountId, co.accountId)).toBe("not_found");
      expect(await svc.removeMember(fam, owner.accountId, owner.accountId)).toBe("not_found");
      expect(await svc.role(fam, reader.accountId)).toBe("viewer");
      expect(await svc.role(fam, co.accountId)).toBe("editor");
      // нет такого участника
      expect(await svc.removeMember(fam, "00000000-0000-4000-8000-000000000000", owner.accountId)).toBe("not_found");

      // читатель выходит сам; владелец снимает соавтора; отменяет приглашение
      expect(await svc.removeMember(fam, reader.accountId, reader.accountId)).toBe("ok");
      expect(await svc.removeMember(fam, co.accountId, owner.accountId)).toBe("ok");
      expect(await svc.revokeInvite(fam, pending!.id, owner.accountId)).toBe(true);
      expect(await svc.role(fam, reader.accountId)).toBeNull();
      expect(await svc.role(fam, co.accountId)).toBeNull();
      // #1973: сняли доступ — прежний код больше не «вы уже в книге» и назад не пускает
      expect(await svc.acceptInvite({ session: co, code: coCode, ip })).toEqual({ ok: false, error: "none" });
      expect(await svc.role(fam, co.accountId)).toBeNull();

      // журнал: кто что сделал (id аккаунтов, роль — в resource), почт и кодов в нём нет
      const log = await h.memberLogs(fam);
      expect(log).toEqual([
        { actor: owner.accountId, action: "invite", resource: "invite:editor" },
        { actor: co.accountId, action: "invite_accept", resource: "invite:editor" },
        { actor: co.accountId, action: "invite", resource: "invite:viewer" },
        { actor: reader.accountId, action: "invite_accept", resource: "invite:viewer" },
        { actor: owner.accountId, action: "invite", resource: "invite:viewer" },
        { actor: reader.accountId, action: "member_leave", resource: "member:viewer" },
        { actor: owner.accountId, action: "member_remove", resource: "member:editor" },
        { actor: owner.accountId, action: "invite_revoke", resource: "invite:viewer" },
      ]);
      expect(JSON.stringify(log)).not.toMatch(/@|t10\.kz/);
    });

    it("А5-2 (#1112): владелец меняет роль соавтор ↔ читатель без снятия и приглашения; остальные и владельца — нельзя; запись в журнале без почт", async () => {
      const owner = await sessionOf("own7@a52.kz");
      const fam = await h.addFamily();
      await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString());
      await svc.invite({ session: owner, familyId: fam, email: "co7@a52.kz", url: "u" });
      tick(2 * 60_000);
      const co = await sessionOf("co7@a52.kz");
      await svc.acceptInvite({ session: co, code: mail.lastInviteCode("co7@a52.kz")!, ip });
      await svc.invite({ session: owner, familyId: fam, email: "rd7@a52.kz", url: "u", role: "viewer" });
      tick(2 * 60_000);
      const reader = await sessionOf("rd7@a52.kz");
      await svc.acceptInvite({ session: reader, code: mail.lastInviteCode("rd7@a52.kz")!, ip });

      // меняет только владелец: ни соавтор, ни читатель, ни сам участник себе; владельца сменить нельзя
      expect(await svc.setMemberRole(fam, reader.accountId, "editor", co.accountId)).toBe("owner_only");
      expect(await svc.setMemberRole(fam, co.accountId, "viewer", reader.accountId)).toBe("owner_only");
      expect(await svc.setMemberRole(fam, reader.accountId, "editor", reader.accountId)).toBe("owner_only");
      expect(await svc.setMemberRole(fam, owner.accountId, "viewer", owner.accountId)).toBe("not_found");
      expect(await svc.setMemberRole(fam, "00000000-0000-4000-8000-000000000000", "viewer", owner.accountId)).toBe("not_found");
      // роль — только соавтор или читатель; та же роль — без изменений
      for (const bad of ["owner", "admin", "", null, undefined, 7]) expect(await svc.setMemberRole(fam, co.accountId, bad, owner.accountId)).toBe("bad_role");
      expect(await svc.setMemberRole(fam, co.accountId, "editor", owner.accountId)).toBe("same");
      expect(await svc.role(fam, reader.accountId)).toBe("viewer");
      expect(await svc.role(fam, co.accountId)).toBe("editor");

      // читатель → соавтор и соавтор → читатель; участники остаются в книге (членство то же), роль действует сразу
      expect(await svc.setMemberRole(fam, reader.accountId, "editor", owner.accountId)).toBe("ok");
      expect(await svc.setMemberRole(fam, co.accountId, "viewer", owner.accountId)).toBe("ok");
      expect(await svc.role(fam, reader.accountId)).toBe("editor");
      expect(await svc.role(fam, co.accountId)).toBe("viewer");
      expect((await svc.participants(fam, owner.accountId)).members.map((m) => m.role).sort()).toEqual(["editor", "owner", "viewer"]);
      expect(await svc.setMemberRole(fam, co.accountId, "viewer", owner.accountId)).toBe("same"); // повтор — без второй записи

      // журнал: только две смены (было → стало), id аккаунтов и роли — почт и кодов нет
      const log = (await h.memberLogs(fam)).filter((r) => r.action === "member_role");
      expect(log).toEqual([
        { actor: owner.accountId, action: "member_role", resource: "role:viewer->editor" },
        { actor: owner.accountId, action: "member_role", resource: "role:editor->viewer" },
      ]);
      expect(JSON.stringify(log)).not.toMatch(/@|a52\.kz/);
    });

    it("Т9: в базе нет почты приглашённого и кода приглашения открытым текстом", async () => {
      const owner = await sessionOf("own4@t9.kz");
      const fam = await h.addFamily();
      await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString());
      await svc.invite({ session: owner, familyId: fam, email: "hidden.person@t9.kz", url: "u" });
      const code = mail.lastInviteCode("hidden.person@t9.kz")!;
      const all = await h.dump();
      expect(all).not.toContain("hidden.person");
      expect(all).not.toContain(code);
      expect(all).not.toContain(code.replace("-", ""));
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

    // ── А-шапка (#1663, флаг account_nav): имя и удаление аккаунта ──

    it("А-шапка: имя шифруется (в базе нет открытым текстом), пустое — стирается, длинное и с разметкой — отказ", async () => {
      const a = await sessionOf("name1@nav.kz");
      expect(await svc.displayName(a.accountId)).toBeNull();
      expect(await svc.setDisplayName(a.accountId, "  Ақбота   Серікқызы ")).toEqual({ ok: true });
      expect(await svc.displayName(a.accountId)).toBe("Ақбота Серікқызы");
      expect(await h.dump()).not.toContain("Серікқызы");
      expect(await svc.setDisplayName(a.accountId, "x".repeat(61))).toEqual({ ok: false, error: "long" });
      expect(await svc.setDisplayName(a.accountId, "<b>Аня</b>")).toEqual({ ok: false, error: "bad" });
      expect(await svc.displayName(a.accountId)).toBe("Ақбота Серікқызы");
      expect(await svc.setDisplayName(a.accountId, "   ")).toEqual({ ok: true });
      expect(await svc.displayName(a.accountId)).toBeNull();
    });

    it("А-шапка: удалить аккаунт — только со свежим кодом; владельцу книги — отказ; участник уходит из книги, сессии гаснут", async () => {
      const owner = await sessionOf("own@nav.kz");
      const fam = await h.addFamily();
      await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString());
      await svc.invite({ session: owner, familyId: fam, email: "co@nav.kz", url: "u" });
      tick(2 * 60_000);
      const coLogin = await login("co@nav.kz");
      const co = (await svc.getSession(coLogin.token))!;
      await svc.acceptInvite({ session: co, code: mail.lastInviteCode("co@nav.kz")!, ip });
      expect(await svc.role(fam, co.accountId)).toBe("editor");

      // владелец: книга не остаётся без владельца
      expect(await svc.deleteAccount({ ...owner, fresh: true })).toBe("owner");
      expect(await svc.role(fam, owner.accountId)).toBe("owner");
      // код старше 10 минут — сначала код ещё раз
      expect(await svc.deleteAccount({ ...co, fresh: false })).toBe("need_reauth");
      expect(await svc.role(fam, co.accountId)).toBe("editor");

      expect(await svc.deleteAccount({ ...co, fresh: true })).toBe("ok");
      expect(await svc.role(fam, co.accountId)).toBeNull();
      expect(await svc.myFamilies(co.accountId)).toEqual([]);
      expect(await svc.getSession(coLogin.token)).toBeNull();
      expect(await svc.deleteAccount({ ...co, fresh: true })).toBe("gone");
      // книга и владелец на месте; та же почта снова входит — новым аккаунтом
      expect(await svc.role(fam, owner.accountId)).toBe("owner");
      tick(2 * 60_000);
      const again = await login("co@nav.kz");
      expect(again.isNew).toBe(true);
      expect(again.accountId).not.toBe(co.accountId);
    });

    // ── А2 (#1666, #1667, флаг account_nav): лимит чека, передача владения, удаление аккаунта ──

    it("А2: повторный чек — раз в 10 минут на заказ и не больше 5 в сутки на аккаунт; в базе — только HMAC id", async () => {
      const a = await sessionOf("rc@a2.kz");
      const o1 = "11111111-1111-4111-8111-111111111111";
      expect(await svc.receiptRate(a.accountId, o1)).toEqual({ ok: true });
      await svc.noteReceipt(a.accountId, o1);
      const again = await svc.receiptRate(a.accountId, o1);
      expect(again.ok).toBe(false);
      if (!again.ok) {
        expect(again.scope).toBe("order");
        expect(again.retryAfterSec).toBe(600);
      }
      tick(10 * 60_000);
      expect(await svc.receiptRate(a.accountId, o1)).toEqual({ ok: true });
      // ещё 4 разных заказа — всего 5 за сутки; шестой — «на аккаунт», даже для нового заказа
      for (let i = 2; i <= 5; i++) await svc.noteReceipt(a.accountId, `${i}`.repeat(8) + "-1111-4111-8111-111111111111");
      const sixth = await svc.receiptRate(a.accountId, "66666666-1111-4111-8111-111111111111");
      expect(sixth.ok).toBe(false);
      if (!sixth.ok) expect(sixth.scope).toBe("account");
      // другой аккаунт — свой счёт
      const b = await sessionOf("rc2@a2.kz");
      expect(await svc.receiptRate(b.accountId, o1)).toEqual({ ok: true });
      tick(24 * H);
      expect(await svc.receiptRate(a.accountId, "66666666-1111-4111-8111-111111111111")).toEqual({ ok: true });
      const all = await h.dump();
      expect(all).not.toContain(o1);
    });

    /** Книга: владелец, соавтор и читатель (все вошли). */
    async function bookWithPeople(tag: string) {
      const owner = await sessionOf(`own-${tag}@a2.kz`);
      const fam = await h.addFamily();
      await h.store.claimOwner(fam, owner.accountId, new Date(t).toISOString());
      const join = async (email: string, role: "editor" | "viewer") => {
        await svc.invite({ session: owner, familyId: fam, email, url: "u", role });
        tick(2 * 60_000);
        const s = await sessionOf(email);
        const r = await svc.acceptInvite({ session: s, code: mail.lastInviteCode(email)!, ip });
        if (!r.ok) throw new Error(`acceptInvite: ${r.error}`);
        return s;
      };
      const co = await join(`co-${tag}@a2.kz`, "editor");
      const reader = await join(`rd-${tag}@a2.kz`, "viewer");
      return { owner: { ...owner, fresh: true }, fam, co, reader };
    }

    const tokenFrom = () => {
      const m = [...mail.sent].reverse().find((s) => s.template === "owner_transfer_ask")!;
      return (m.params as { url: string }).url.split("/").pop()!;
    };

    it("А2: передача владения целиком — соавтору, свежий код, письмо-ссылка, подтверждение → роли поменялись, письма обоим, журнал без почт", async () => {
      const { owner, fam, co, reader } = await bookWithPeople("tr");
      // кому можно — только соавторы
      expect((await svc.transferCandidates(fam)).map((p) => p.accountId)).toEqual([co.accountId]);
      // без свежего кода, читателю, себе, не владельцем — отказ
      const url = (token: string) => `https://x/account/transfer/${token}`;
      expect(await svc.requestTransfer({ session: { ...owner, fresh: false }, familyId: fam, toAccountId: co.accountId, url })).toEqual({ ok: false, error: "need_reauth" });
      expect(await svc.requestTransfer({ session: owner, familyId: fam, toAccountId: reader.accountId, url })).toEqual({ ok: false, error: "not_editor" });
      expect(await svc.requestTransfer({ session: owner, familyId: fam, toAccountId: owner.accountId, url })).toEqual({ ok: false, error: "self" });
      expect(await svc.requestTransfer({ session: { ...co, fresh: true }, familyId: fam, toAccountId: reader.accountId, url })).toEqual({ ok: false, error: "owner_only" });

      const r = await svc.requestTransfer({ session: owner, familyId: fam, toAccountId: co.accountId, url });
      expect(r.ok).toBe(true);
      const sent = mail.sent.at(-1)!;
      expect(sent.template).toBe("owner_transfer_ask");
      expect(sent.to).toBe("co-tr@a2.kz");
      expect((sent.params as { masked: string }).masked).toBe("o•••@a•••.kz");
      const token = tokenFrom();
      expect(token).toMatch(/^[0-9a-f]{64}$/);
      expect(await h.dump()).not.toContain(token); // в базе — только HMAC ссылки
      expect((await svc.openTransfer(fam))?.toAccountId).toBe(co.accountId);
      // повтор тому же получателю — не раньше чем через минуту
      expect(await svc.requestTransfer({ session: owner, familyId: fam, toAccountId: co.accountId, url })).toEqual({ ok: false, error: "rate_limited" });

      // чужой аккаунт по ссылке ничего не узнаёт и подтвердить не может
      expect(await svc.transferForToken(reader, token)).toEqual({ ok: false, error: "other_account" });
      expect(await svc.confirmTransfer(reader, token, () => "u")).toEqual({ ok: false, error: "other_account" });
      expect(await svc.role(fam, owner.accountId)).toBe("owner");

      const view = await svc.transferForToken(co, token);
      expect(view).toMatchObject({ ok: true, familyId: fam, fromMasked: "o•••@a•••.kz" });
      const before = mail.sent.length;
      expect(await svc.confirmTransfer(co, token, (id) => `https://x/login?next=/account/books/${id}`)).toEqual({ ok: true, familyId: fam });
      expect(changed).toEqual([fam]);
      expect(await svc.role(fam, co.accountId)).toBe("owner");
      expect(await svc.role(fam, owner.accountId)).toBe("editor");
      expect(await svc.role(fam, reader.accountId)).toBe("viewer");
      const after = mail.sent.slice(before);
      expect(after.map((m) => [m.template, m.to, (m.params as { side: string }).side])).toEqual([
        ["owner_transferred", "own-tr@a2.kz", "old"],
        ["owner_transferred", "co-tr@a2.kz", "new"],
      ]);
      // повтор ссылки — уже не действует; открытой передачи нет
      expect(await svc.transferForToken(co, token)).toEqual({ ok: false, error: "done" });
      expect(await svc.confirmTransfer(co, token, () => "u")).toEqual({ ok: false, error: "gone" });
      expect(await svc.openTransfer(fam)).toBeNull();

      const logs = (await h.memberLogs(fam)).filter((l) => l.action.startsWith("owner_transfer"));
      const short = (id: string) => id.replace(/-/g, "").slice(0, 8);
      expect(logs).toEqual([
        { actor: owner.accountId, action: "owner_transfer_ask", resource: `to:${short(co.accountId)}` },
        { actor: co.accountId, action: "owner_transfer", resource: `from:${short(owner.accountId)}-to:${short(co.accountId)}` },
      ]);
      expect(JSON.stringify(logs)).not.toContain("@");
      // прежний владелец теперь может удалить аккаунт (книг во владении нет); новый — нет
      expect(await svc.deleteAccount({ ...co, fresh: true })).toBe("owner");
      expect(await svc.deleteAccount(owner)).toBe("ok");
    });

    it("А2: передача — без подтверждения 7 дней отменяется; владелец может отменить; новая передача гасит прежнюю; снятый соавтор — не владелец", async () => {
      const { owner, fam, co, reader } = await bookWithPeople("tx");
      const url = (token: string) => `https://x/t/${token}`;
      await svc.requestTransfer({ session: owner, familyId: fam, toAccountId: co.accountId, url });
      const t1 = tokenFrom();
      tick(7 * 24 * H + 1000);
      expect(await svc.transferForToken(co, t1)).toEqual({ ok: false, error: "expired" });
      expect(await svc.confirmTransfer(co, t1, () => "u")).toEqual({ ok: false, error: "expired" });
      expect(await svc.openTransfer(fam)).toBeNull();
      expect(await svc.role(fam, owner.accountId)).toBe("owner");
      expect((await h.memberLogs(fam)).some((l) => l.action === "owner_transfer_cancel" && l.resource?.endsWith(";expired"))).toBe(true);

      // отмена владельцем
      await svc.requestTransfer({ session: owner, familyId: fam, toAccountId: co.accountId, url });
      const t2 = tokenFrom();
      expect(await svc.cancelTransfer(co, fam)).toBe(false); // не владелец
      expect(await svc.cancelTransfer(owner, fam)).toBe(true);
      expect(await svc.transferForToken(co, t2)).toEqual({ ok: false, error: "gone" });
      expect(await svc.cancelTransfer(owner, fam)).toBe(false);

      // новая передача гасит прежнюю: старая ссылка не действует
      await svc.setMemberRole(fam, reader.accountId, "editor", owner.accountId);
      tick(2 * 60_000);
      await svc.requestTransfer({ session: owner, familyId: fam, toAccountId: co.accountId, url });
      const t3 = tokenFrom();
      tick(2 * 60_000);
      await svc.requestTransfer({ session: owner, familyId: fam, toAccountId: reader.accountId, url });
      const t4 = tokenFrom();
      expect(await svc.confirmTransfer(co, t3, () => "u")).toEqual({ ok: false, error: "gone" });
      // соавтора сняли до подтверждения — передача гаснет, владелец прежний
      expect(await svc.removeMember(fam, reader.accountId, owner.accountId)).toBe("ok");
      expect(await svc.confirmTransfer(reader, t4, () => "u")).toEqual({ ok: false, error: "not_member" });
      expect(await svc.role(fam, owner.accountId)).toBe("owner");
      expect(await svc.openTransfer(fam)).toBeNull();
    });

    it("А2: удаление аккаунта без книг во владении — участие снято с записью в журнал книги, письмо «аккаунт удалён»; владельцу — отказ", async () => {
      const { owner, fam, reader } = await bookWithPeople("del");
      expect(await svc.deleteAccount(owner)).toBe("owner");
      const before = mail.sent.length;
      expect(await svc.deleteAccount({ ...reader, fresh: true }, { url: "https://x/" })).toBe("ok");
      expect(await svc.role(fam, reader.accountId)).toBeNull();
      expect(mail.sent.slice(before).map((m) => [m.template, m.to])).toEqual([["account_deleted", "rd-del@a2.kz"]]);
      const leave = (await h.memberLogs(fam)).filter((l) => l.actor === reader.accountId && l.action === "member_leave");
      expect(leave).toEqual([{ actor: reader.accountId, action: "member_leave", resource: "member:viewer" }]);
      expect(await h.dump()).not.toContain("rd-del");
    });

    // ── S1в (#978): безопасность аккаунта ──

    it("мои сессии: устройство, текущая помечена; выйти на одном; чужую не тронуть; выйти везде", async () => {
      const a1 = await login("sec@s.kz");
      tick(2 * 60_000);
      const a2 = await login("sec@s.kz");
      const other = await login("other@s.kz");
      const me = (await svc.getSession(a1.token))!;
      const list = await svc.sessions(me);
      expect(list).toHaveLength(2);
      expect(list.filter((s) => s.current).map((s) => s.id)).toEqual([a1.sessionId]);
      expect(list.every((s) => s.device === "iPhone · Safari")).toBe(true);
      expect(Object.keys(list[0]!).sort()).toEqual(["createdAt", "current", "device", "id", "lastSeenAt"]); // без токена и IP

      expect(await svc.revokeSession(me, other.sessionId)).toEqual({ ok: false, wasCurrent: false }); // чужого аккаунта
      expect(await svc.getSession(other.token)).not.toBeNull();
      expect(await svc.revokeSession(me, a2.sessionId)).toEqual({ ok: true, wasCurrent: false });
      expect(await svc.getSession(a2.token)).toBeNull();
      expect(await svc.revokeSession(me, a2.sessionId)).toEqual({ ok: false, wasCurrent: false }); // повтор
      expect((await svc.sessions(me)).map((s) => s.id)).toEqual([a1.sessionId]);

      tick(2 * 60_000);
      const a3 = await login("sec@s.kz");
      expect(await svc.logoutEverywhere(me)).toBe(2);
      expect(await svc.getSession(a1.token)).toBeNull();
      expect(await svc.getSession(a3.token)).toBeNull();
      expect(await svc.getSession(other.token)).not.toBeNull(); // другой аккаунт не задет
    });

    it("мои сессии: истёкшая и отозванная в список не попадают", async () => {
      const a = await login("exp@s.kz");
      tick(2 * 60_000);
      const b = await login("exp@s.kz");
      const me = (await svc.getSession(b.token))!;
      await svc.logout(a.token);
      expect((await svc.sessions(me)).map((s) => s.id)).toEqual([b.sessionId]);
      tick(SESSION_TTL_MS + H);
      expect(await h.store.listSessions(b.accountId, new Date(t).toISOString())).toEqual([]);
    });

    it("смена почты: два кода → новая почта, остальные сессии отозваны, прежнему адресу — уведомление", async () => {
      const a = await login("old@e.kz");
      tick(2 * 60_000);
      const b = await login("old@e.kz"); // второй браузер
      const me = (await svc.getSession(a.token))!;
      expect(await svc.requestEmailChange({ session: me, newEmail: " New@E.kz ", ip })).toMatchObject({ ok: true, resendAfterSec: 60 });
      const oc = mail.lastChangeCode("old@e.kz")!;
      const nc = mail.lastChangeCode("new@e.kz")!;
      expect(oc).toMatch(/^\d{6}$/);
      expect(nc).not.toBe(oc);
      const toOld = mail.sent.find((m) => m.template === "email_change_code" && m.to === "old@e.kz")!;
      expect(toOld.rendered.text).toContain("n•••@e•••.kz"); // прежний адрес видит, на какой меняют (маска)
      expect(toOld.rendered.text).not.toContain("new@e.kz");

      const bad = oc === "000000" ? "111111" : "000000";
      expect(await svc.confirmEmailChange({ session: me, oldCode: bad, newCode: nc, ip })).toEqual({ ok: false, error: "wrong", left: 4 });
      expect(await svc.confirmEmailChange({ session: me, oldCode: oc, newCode: nc, ip })).toEqual({ ok: true, masked: "n•••@e•••.kz" });
      expect(await svc.maskedEmail(a.accountId)).toBe("n•••@e•••.kz");
      expect(await svc.getSession(a.token)).toMatchObject({ fresh: true }); // обе почты только что подтверждены
      expect(await svc.getSession(b.token)).toBeNull();
      const last = mail.sent[mail.sent.length - 1]!;
      expect(last).toMatchObject({ template: "email_changed", to: "old@e.kz" });
      expect(last.rendered.text).not.toContain("new@e.kz");

      tick(2 * 60_000);
      const viaNew = await login("new@e.kz");
      expect(viaNew).toMatchObject({ accountId: a.accountId, isNew: false });
      const viaOld = await login("old@e.kz");
      expect(viaOld.isNew).toBe(true); // прежний адрес больше не ведёт в этот аккаунт
      expect(viaOld.accountId).not.toBe(a.accountId);
      expect(await h.store.openEmailChange(a.accountId)).toBeNull();
    });

    it("Т7а (#1036): «почта не принимает письма» — пометка по HMAC, первый отказ не перезаписывается; вход по коду и смена почты снимают", async () => {
      const a = await login("bounce@e.kz");
      const hm = emailHmac(keys.pepper, "bounce@e.kz");
      expect(await h.store.emailBounced(hm)).toBe(false);
      expect(await svc.emailBouncedAt(a.accountId)).toBeNull();
      await h.store.setEmailBounced(hm, "2027-01-10T09:00:00.000Z");
      await h.store.setEmailBounced(hm, "2027-01-10T10:00:00.000Z"); // повторный отказ — время первого остаётся
      expect(await h.store.emailBounced(hm)).toBe(true);
      expect(new Date((await svc.emailBouncedAt(a.accountId))!).toISOString()).toBe("2027-01-10T09:00:00.000Z");
      await h.store.setEmailBounced(emailHmac(keys.pepper, "nobody@e.kz"), "2027-01-10T09:00:00.000Z"); // чужого аккаунта нет — ничего
      // письмо снова принято → снято
      await h.store.setEmailBounced(hm, null);
      expect(await h.store.emailBounced(hm)).toBe(false);
      // вход по коду доказывает, что ящик живой
      await h.store.setEmailBounced(hm, "2027-01-10T09:00:00.000Z");
      tick(2 * 60_000);
      await login("bounce@e.kz");
      expect(await svc.emailBouncedAt(a.accountId)).toBeNull();
      // смена почты — новая почта без пометки
      tick(2 * 60_000);
      const me = (await svc.getSession((await login("bounce@e.kz")).token))!;
      await h.store.setEmailBounced(hm, "2027-01-10T09:00:00.000Z");
      expect(await svc.requestEmailChange({ session: me, newEmail: "fresh@e.kz", ip })).toMatchObject({ ok: true });
      const r = await svc.confirmEmailChange({ session: me, oldCode: mail.lastChangeCode("bounce@e.kz")!, newCode: mail.lastChangeCode("fresh@e.kz")!, ip });
      expect(r).toMatchObject({ ok: true });
      expect(await svc.emailBouncedAt(a.accountId)).toBeNull();
    });

    it("смена почты: 5 неверных — заявка погашена; другая сессия не подтверждает; срок 10 минут; повтор не раньше 60 с", async () => {
      const a = await login("lim@e.kz");
      tick(2 * 60_000);
      const b = await login("lim@e.kz");
      const meA = (await svc.getSession(a.token))!;
      const meB = (await svc.getSession(b.token))!;
      expect(await svc.requestEmailChange({ session: meA, newEmail: "lim2@e.kz", ip })).toMatchObject({ ok: true });
      expect(await svc.requestEmailChange({ session: meA, newEmail: "lim2@e.kz", ip })).toMatchObject({ ok: false, error: "rate_limited" });
      const oc = mail.lastChangeCode("lim@e.kz")!;
      const nc = mail.lastChangeCode("lim2@e.kz")!;
      // заявку подтверждает тот же браузер, что просил
      expect(await svc.confirmEmailChange({ session: meB, oldCode: oc, newCode: nc, ip })).toEqual({ ok: false, error: "expired" });
      expect(await svc.confirmEmailChange({ session: meA, oldCode: "12", newCode: nc, ip })).toEqual({ ok: false, error: "invalid" });
      const bad = oc === "000000" ? "111111" : "000000";
      for (let left = 4; left >= 1; left--) {
        expect(await svc.confirmEmailChange({ session: meA, oldCode: bad, newCode: nc, ip })).toEqual({ ok: false, error: "wrong", left });
      }
      expect(await svc.confirmEmailChange({ session: meA, oldCode: bad, newCode: nc, ip })).toEqual({ ok: false, error: "locked" });
      expect(await svc.confirmEmailChange({ session: meA, oldCode: oc, newCode: nc, ip })).toEqual({ ok: false, error: "expired" }); // верные уже не сработают

      tick(RESEND_AFTER_MS);
      expect(await svc.requestEmailChange({ session: meA, newEmail: "lim2@e.kz", ip })).toMatchObject({ ok: true });
      const oc2 = mail.lastChangeCode("lim@e.kz")!;
      const nc2 = mail.lastChangeCode("lim2@e.kz")!;
      tick(CODE_TTL_MS);
      expect(await svc.confirmEmailChange({ session: meA, oldCode: oc2, newCode: nc2, ip })).toEqual({ ok: false, error: "expired" });
      expect(await svc.maskedEmail(a.accountId)).toBe("l•••@e•••.kz"); // почта не менялась
    });

    it("смена почты: коды друг друга не заменяют (на старый — только old, на новый — только new)", async () => {
      const a = await login("swap@e.kz");
      const me = (await svc.getSession(a.token))!;
      await svc.requestEmailChange({ session: me, newEmail: "swap2@e.kz", ip });
      const oc = mail.lastChangeCode("swap@e.kz")!;
      const nc = mail.lastChangeCode("swap2@e.kz")!;
      expect(await svc.confirmEmailChange({ session: me, oldCode: nc, newCode: oc, ip })).toMatchObject({ ok: false, error: "wrong" });
      expect(await svc.confirmEmailChange({ session: me, oldCode: oc, newCode: nc, ip })).toMatchObject({ ok: true });
    });

    it("смена почты: адрес уже у другого аккаунта — taken, коды сгорают, почта прежняя; свой адрес и опечатка отсеиваются сразу", async () => {
      const x = await login("busy@e.kz");
      tick(2 * 60_000);
      const y = await login("free@e.kz");
      const me = (await svc.getSession(y.token))!;
      expect(await svc.requestEmailChange({ session: me, newEmail: "free@e.kz", ip })).toEqual({ ok: false, error: "same_email" });
      expect(await svc.requestEmailChange({ session: me, newEmail: "не почта", ip })).toEqual({ ok: false, error: "invalid_email" });
      expect(await svc.requestEmailChange({ session: me, newEmail: "busy@e.kz", ip })).toMatchObject({ ok: true }); // занятость не выдаём
      const oc = mail.lastChangeCode("free@e.kz")!;
      const nc = mail.lastChangeCode("busy@e.kz")!;
      expect(await svc.confirmEmailChange({ session: me, oldCode: oc, newCode: nc, ip })).toEqual({ ok: false, error: "taken" });
      expect(await svc.confirmEmailChange({ session: me, oldCode: oc, newCode: nc, ip })).toEqual({ ok: false, error: "expired" });
      expect(await svc.maskedEmail(y.accountId)).toBe("f•••@e•••.kz");
      expect(await svc.getSession(x.token)).not.toBeNull();
    });

    it("смена почты: в базе нет ни адресов, ни кодов открытым текстом", async () => {
      const a = await login("plain.old@e.kz");
      const me = (await svc.getSession(a.token))!;
      await svc.requestEmailChange({ session: me, newEmail: "plain.new@e.kz", ip });
      const oc = mail.lastChangeCode("plain.old@e.kz")!;
      const nc = mail.lastChangeCode("plain.new@e.kz")!;
      const all = await h.dump();
      expect(all).not.toContain("plain.old");
      expect(all).not.toContain("plain.new");
      for (const c of [oc, nc]) expect(all).not.toMatch(new RegExp(`"${c}"`));
      await svc.confirmEmailChange({ session: me, oldCode: oc, newCode: nc, ip });
      expect(await h.dump()).not.toContain("plain.new");
    });

    it("письмо не ушло (SMTP): запрос кода и смена почты отвечают mail_failed, а не 500", async () => {
      for (const kind of ["rejected", "temporary", "failed"] as const) {
        const broken: Mailer = {
          mode: "smtp",
          async send() {
            throw new MailError(kind);
          },
        };
        const s2 = new AuthService({ store: h.store, mailer: broken, keys, now: () => new Date(t) });
        expect(await s2.requestCode({ email: `fail-${kind}@m.kz`, purpose: "login", ip })).toEqual({ ok: false, error: "mail_failed", kind });
        tick(2 * 60_000);
      }
      const a = await login("mailfail@m.kz");
      const me = (await svc.getSession(a.token))!;
      const broken: Mailer = { mode: "smtp", send: async () => Promise.reject(new MailError("temporary")) };
      const s2 = new AuthService({ store: h.store, mailer: broken, keys, now: () => new Date(t) });
      expect(await s2.requestEmailChange({ session: me, newEmail: "mailfail2@m.kz", ip })).toEqual({ ok: false, error: "mail_failed", kind: "temporary" });
    });

    it("#1670: фоновая отмена — только просроченные передачи, порциями, журнал без почт и ссылок; повтор ничего не меняет; ссылка больше не действует", async () => {
      const a = await bookWithPeople("ea");
      const b = await bookWithPeople("eb");
      const url = (token: string) => `https://x/t/${token}`;
      const at = () => new Date(t).toISOString();
      const cancels = async (fam: string) => (await h.memberLogs(fam)).filter((l) => l.action === "owner_transfer_cancel");
      const short = (id: string) => id.replace(/-/g, "").slice(0, 8);
      await svc.requestTransfer({ session: a.owner, familyId: a.fam, toAccountId: a.co.accountId, url });
      const ta = tokenFrom();
      await svc.requestTransfer({ session: b.owner, familyId: b.fam, toAccountId: b.co.accountId, url });
      const tb = tokenFrom();

      tick(7 * 24 * H - 60_000); // минута до срока — обе живы
      expect(await h.store.expireTransfers({ at: at(), limit: 100 })).toBe(0);
      expect((await svc.openTransfer(a.fam))?.toAccountId).toBe(a.co.accountId);

      tick(2 * 60_000); // срок вышел у обеих — порция по одной
      const c = await bookWithPeople("ec");
      await svc.requestTransfer({ session: c.owner, familyId: c.fam, toAccountId: c.co.accountId, url }); // свежая
      expect(await h.store.expireTransfers({ at: at(), limit: 1 })).toBe(1);
      expect(await h.store.expireTransfers({ at: at(), limit: 100 })).toBe(1);
      expect(await h.store.expireTransfers({ at: at(), limit: 100 })).toBe(0);

      expect(await cancels(a.fam)).toEqual([{ actor: a.owner.accountId, action: "owner_transfer_cancel", resource: `to:${short(a.co.accountId)};expired` }]);
      expect(await cancels(b.fam)).toEqual([{ actor: b.owner.accountId, action: "owner_transfer_cancel", resource: `to:${short(b.co.accountId)};expired` }]);
      expect(await cancels(c.fam)).toEqual([]);
      expect((await svc.openTransfer(c.fam))?.toAccountId).toBe(c.co.accountId);

      for (const [p, token] of [[a, ta], [b, tb]] as const) {
        expect((await svc.confirmTransfer(p.co, token, () => "u")).ok).toBe(false);
        expect(await svc.openTransfer(p.fam)).toBeNull();
        expect(await svc.role(p.fam, p.owner.accountId)).toBe("owner");
        expect(await svc.role(p.fam, p.co.accountId)).toBe("editor");
        expect(await cancels(p.fam)).toHaveLength(1); // заход после фоновой отмены второй записи не добавил
      }
    });

    it("чистка: убирает старые коды, лимиты, сессии и заявки; действующее остаётся; повтор ничего не делает", async () => {
      const A = await login("purge-a@p.kz");
      tick(2 * 60_000);
      const B = await login("purge-b@p.kz");
      await svc.logout(B.token); // отозвана сейчас
      const meA = (await svc.getSession(A.token))!;
      await svc.requestEmailChange({ session: meA, newEmail: "purge-a2@p.kz", ip });
      const o = (nowMs: number, limit = 100) => ({
        now: new Date(nowMs).toISOString(),
        olderThan: new Date(nowMs - 24 * H).toISOString(),
        revokedBefore: new Date(nowMs - 30 * 24 * H).toISOString(),
        limit,
      });

      expect(await h.store.purge(o(t))).toEqual({ codes: 0, rate: 0, sessions: 0, changes: 0 }); // свежее не трогаем

      tick(2 * 24 * H); // двое суток спустя: коды, лимиты и заявка устарели, сессия A ещё действует, B отозвана недавно
      const first = await h.store.purge(o(t, 1)); // порция по одной строке
      expect(first.codes).toBe(1);
      expect(first.rate).toBe(1);
      expect(first.sessions).toBe(0);
      expect(first.changes).toBe(1);
      const rest = await h.store.purge(o(t));
      expect(rest.codes).toBe(1);
      expect(rest.rate).toBeGreaterThan(0);
      expect(rest.sessions).toBe(0);
      expect(rest.changes).toBe(0);
      expect(await h.store.rateTimes("code_email", emailHmac(keys.pepper, "purge-a@p.kz"), "1970-01-01T00:00:00.000Z")).toEqual([]);
      expect(await h.store.listSessions(A.accountId, new Date(t).toISOString())).toHaveLength(1);

      tick(29 * 24 * H); // 31 сутки: сессия A истекла (30 дней без захода), отозванная B старше 30 суток
      const late = await h.store.purge(o(t));
      expect(late.sessions).toBe(2);
      expect(await h.store.purge(o(t))).toEqual({ codes: 0, rate: 0, sessions: 0, changes: 0 });
      expect(await svc.getSession(A.token)).toBeNull();
    });
  });
}
