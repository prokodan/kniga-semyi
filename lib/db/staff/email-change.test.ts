// Ф9 (#2042): смена почты через поддержку — на PGlite со всеми миграциями и настоящим SqlEmailChangeStore. Каждый тест раздела
// «обход» — одна попытка обойти защиту. Почты — выдуманные (example.com).
import { randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { emailHmac, supportEmailHmac } from "@/lib/auth/core";
import { emailAad, encryptField } from "@/lib/auth/crypto";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { LogMailer, MailError, MemoryMailer, type MailParams, type MailTemplate } from "@/lib/mail/port";
import { createEmailChange, MAX_SENDS, PER_ACCOUNT_DAY, PER_IP_HOUR, PER_STAFF_DAY, TTL_HOURS, WAIT_HOURS, type EmailChange } from "@/lib/staff/email-change";
import type { StaffRole } from "@/lib/staff/types";
import { SqlEmailChangeStore } from "./email-change";
import { SqlStaffStore } from "./sql";

vi.mock("server-only", () => ({}));

const keys = { pepper: "p".repeat(40), key: randomBytes(32) };
const OLD = "old-mail@example.com";
const NEW = "new-mail@example.com";
const HOUR = 3600_000;
const T0 = new Date("2026-12-26T06:00:00Z");
const mac = (e: string) => emailHmac(keys.pepper, e);
const enc = (e: string) => encryptField(keys.key, e, emailAad(mac(e)));

let pg: PGlite;
let db: Db;
const clock = { t: T0 };

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

/** Почта, которая не ушла: по адресу — отказ насовсем или сбой. */
class Mail extends MemoryMailer {
  fail = new Map<string, "rejected" | "temporary">();
  override async send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]) {
    const kind = this.fail.get(to);
    if (kind) throw new MailError(kind);
    return super.send(template, to, params);
  }
  last<T extends MailTemplate>(template: T): { to: string; params: MailParams[T] } {
    const m = [...this.sent].reverse().find((s) => s.template === template);
    if (!m) throw new Error(`письма ${template} нет`);
    return { to: m.to, params: m.params as MailParams[T] };
  }
}

let mail: Mail;
let ec: EmailChange;
let anna: string; // начинает
let boris: string; // подтверждает
let account: string;

const make = (o: { mailer?: Mail | LogMailer; origin?: string | null } = {}) => {
  const staff = new SqlStaffStore(db);
  return createEmailChange({
    store: new SqlEmailChangeStore(db),
    staffById: (id) => staff.staffById(id),
    mailer: o.mailer ?? mail,
    keys,
    origin: o.origin === undefined ? "https://kniga.example" : o.origin,
    newId: randomUUID,
    now: () => clock.t,
  });
};
const later = (ms: number) => (clock.t = new Date(clock.t.getTime() + ms));

async function addStaff(email: string, role: StaffRole = "support", at = new Date(T0.getTime() - 24 * HOUR)) {
  return (await new SqlStaffStore(db).upsertStaff({ email_hmac: mac(email), email_enc: enc(email), role, by: "pin", at: at.toISOString() })).id;
}
async function addAccount(email: string, extra: Record<string, unknown> = {}) {
  const r = await db.insertInto("accounts").values({ email_hmac: mac(email), email_enc: enc(email), ...extra } as never).returning("id").executeTakeFirstOrThrow();
  return r.id;
}
async function addSession(accountId: string) {
  const iso = (h: number) => new Date(T0.getTime() + h * HOUR).toISOString();
  const r = await db
    .insertInto("auth_sessions")
    .values({ account_id: accountId, token_hash: randomBytes(32).toString("hex"), created_at: iso(0), last_seen_at: iso(0), expires_at: iso(900), max_expires_at: iso(900) })
    .returning("id")
    .executeTakeFirstOrThrow();
  return r.id;
}

const start = (o: Partial<Parameters<EmailChange["start"]>[0]> = {}) => ec.start({ staffId: anna, accountId: account, newEmail: NEW, basis: "paid_order", ticket: "#77", ipHash: "ip", ...o });
async function started() {
  const r = await start();
  if (!r.ok) throw new Error(r.message);
  return r.value.id;
}
const secretOf = (url: string) => url.split("/").at(-1)!;
const letter = () => {
  const p = mail.last("support_email_confirm").params;
  return { secret: secretOf(p.url), code: p.code };
};
const stopSecret = () => secretOf(mail.last("support_email_notice").params.url);
const confirm = (o: { secret?: string; code?: string; ip?: string } = {}) => ec.confirm({ ...letter(), ip: "1.1.1.1", ...o });
const approve = (id: string, staffId = boris) => ec.approve({ staffId, id, ipHash: null });
const row = (id: string) => db.selectFrom("support_email_changes").selectAll().where("id", "=", id).executeTakeFirstOrThrow();
const acc = (id = account) => db.selectFrom("accounts").selectAll().where("id", "=", id).executeTakeFirstOrThrow();
const journal = () => db.selectFrom("access_log").selectAll().where("action", "like", "support_email_%").orderBy("id").execute();
/** Код принят, другой сотрудник подтвердил, сутки ещё не прошли. */
async function ready() {
  const id = await started();
  expect(await confirm()).toEqual({ ok: true });
  expect(await approve(id)).toMatchObject({ ok: true });
  return id;
}

beforeEach(async () => {
  for (const t of ["support_email_changes", "break_glass_grants", "staff", "family_members", "email_changes", "auth_sessions", "auth_codes", "auth_rate", "accounts"] as const) await db.deleteFrom(t).execute();
  await pg.exec("truncate public.access_log");
  clock.t = T0;
  mail = new Mail();
  ec = make();
  anna = await addStaff("anna@staff.example");
  boris = await addStaff("boris@staff.example", "superadmin");
  account = await addAccount(OLD, { email_bounced_at: T0.toISOString(), google_sub_hmac: "a".repeat(64) });
});

describe("обычный путь", () => {
  it("найти → предупредить старый адрес → код с нового → другой сотрудник → сутки → почта сменилась, входы закрыты", async () => {
    const fam = await db.insertInto("families").values({ name: "Тестовая книга" }).returning("id").executeTakeFirstOrThrow();
    await db.insertInto("family_members").values({ family_id: fam.id, account_id: account, role: "owner" }).execute();
    await addSession(account);
    await addSession(account);
    const other = await addAccount("neighbour@example.com");
    await addSession(other);

    const f = await ec.find({ staffId: anna, email: ` ${OLD.toUpperCase()} `, ipHash: "ip" });
    expect(f).toEqual({ ok: true, value: { accountId: account } });
    const card = await ec.card(account);
    expect(card?.books).toBe(1);
    expect(card?.masked).not.toContain("old-mail");

    const id = await started();
    // порядок: сначала предупреждение на прежний адрес, потом код на новый
    expect(mail.sent.map((s) => [s.template, s.to])).toEqual([
      ["support_email_notice", OLD],
      ["support_email_confirm", NEW],
    ]);
    // адреса — только своей стороне: в письме на новый нет прежнего, в письме на прежний — маска нового
    expect(JSON.stringify(mail.sent[1])).not.toContain("old-mail");
    expect(JSON.stringify(mail.sent[0])).not.toContain("new-mail");

    expect((await ec.confirmView(letter().secret)).state).toBe("enter");
    expect(await confirm()).toEqual({ ok: true });
    expect((await ec.confirmView(letter().secret)).state).toBe("waiting");
    expect(await approve(id)).toMatchObject({ ok: true });

    later(WAIT_HOURS * HOUR);
    expect(await ec.run()).toEqual({ applied: 1, expired: 0, stopped: 0 });
    const a = await acc();
    expect(a).toMatchObject({ email_hmac: mac(NEW), email_bounced_at: null, google_sub_hmac: null });
    const open = await db.selectFrom("auth_sessions").select("account_id").where("revoked_at", "is", null).execute();
    expect(open).toEqual([{ account_id: other }]); // закрыты все сессии этого аккаунта и только его
    expect(mail.sent.slice(2).map((s) => [s.template, s.to, (s.params as { side: string }).side])).toEqual([
      ["support_email_done", OLD, "old"],
      ["support_email_done", NEW, "new"],
    ]);
    expect((await ec.confirmView(letter().secret)).state).toBe("applied");
    // повтор задания ничего не делает
    expect(await ec.run()).toEqual({ applied: 0, expired: 0, stopped: 0 });
    expect(mail.sent).toHaveLength(4);

    const log = await journal();
    expect(log.map((l) => [l.action, l.actor_kind])).toEqual([
      ["support_email_find", "operator"],
      ["support_email_start", "operator"],
      ["support_email_code", "family"],
      ["support_email_approve", "superadmin"],
      ["support_email_apply", "system"],
    ]);
    expect(log[1]).toMatchObject({ actor_id: anna, reason_code: "paid_order", ticket: "#77", resource: `account:${account.slice(0, 8)}`, ip_hash: "ip" });
    expect(log[3]).toMatchObject({ actor_id: boris });
  });

  it("прежнего ящика больше нет (отказ насовсем): заявка идёт дальше с пометкой, письмо «сменилось» — только на новый", async () => {
    mail.fail.set(OLD, "rejected");
    const r = await start();
    expect(r).toMatchObject({ ok: true, value: { oldRejected: true } });
    if (!r.ok) return;
    expect((await row(r.value.id)).old_notice).toBe("rejected");
    expect(await confirm()).toEqual({ ok: true });
    expect(await approve(r.value.id)).toMatchObject({ ok: true });
    later(25 * HOUR);
    expect((await ec.run()).applied).toBe(1);
    expect(mail.sent.filter((s) => s.template === "support_email_done").map((s) => s.to)).toEqual([NEW]);
  });

  it("новое письмо: через минуту, прежние ссылка и код больше не подходят", async () => {
    const id = await started();
    const first = letter();
    expect(await ec.resend({ staffId: anna, id, ipHash: null })).toMatchObject({ ok: false, error: "too_soon" });
    later(61_000);
    expect(await ec.resend({ staffId: anna, id, ipHash: null })).toMatchObject({ ok: true });
    expect(await confirm(first)).toEqual({ ok: false, error: "gone" });
    expect((await ec.confirmView(first.secret)).state).toBe("gone");
    // код из старого письма с новой ссылкой — неверный (если коды не совпали случайно)
    if (first.code !== letter().code) expect(await confirm({ code: first.code })).toMatchObject({ ok: false, error: "wrong" });
    expect(await confirm()).toEqual({ ok: true });
    later(61_000);
    expect(await ec.resend({ staffId: anna, id, ipHash: null })).toMatchObject({ ok: false, error: "gone" }); // код уже принят
  });
});

describe("обход: кто может начать и подтвердить", () => {
  it("тот, кто начал, сам не подтверждает — и в базе тоже", async () => {
    const id = await started();
    await confirm();
    expect(await approve(id, anna)).toMatchObject({ ok: false, error: "need_other" });
    await expect(db.updateTable("support_email_changes").set({ approved_by: anna, approved_at: T0.toISOString() }).where("id", "=", id).execute()).rejects.toThrow(/two_staff/);
    expect((await row(id)).approved_at).toBeNull();
  });

  it("лаборатория, центр, выключенный сотрудник и чужой id ничего не могут", async () => {
    const lab = await addStaff("lab@staff.example", "lab");
    const off = await addStaff("off@staff.example");
    await new SqlStaffStore(db).setStaff(off, { active: false, by: "pin", at: new Date(T0.getTime() - HOUR).toISOString() });
    const id = await started();
    await confirm();
    for (const staffId of [lab, off, randomUUID(), "pin", ""]) {
      expect(await ec.find({ staffId, email: OLD, ipHash: null })).toMatchObject({ ok: false, error: "not_staff" });
      expect(await start({ staffId })).toMatchObject({ ok: false, error: "not_staff" });
      expect(await ec.resend({ staffId, id, ipHash: null })).toMatchObject({ ok: false, error: "not_staff" });
      expect(await ec.stopByStaff({ staffId, id, ipHash: null })).toMatchObject({ ok: false, error: "not_staff" });
      expect(await approve(id, staffId)).toMatchObject({ ok: false, error: "not_staff" });
    }
  });

  it("второго «сотрудника», которого завели или поправили уже после начала заявки, не принимаем", async () => {
    const id = await started();
    await confirm();
    const fresh = await addStaff("fresh@staff.example", "support", new Date(T0.getTime() + 60_000));
    later(2 * 60_000);
    expect(await approve(id, fresh)).toMatchObject({ ok: false, error: "too_new" });
    await new SqlStaffStore(db).setStaff(boris, { role: "support", by: anna, at: clock.t.toISOString() });
    later(60_000);
    expect(await approve(id, boris)).toMatchObject({ ok: false, error: "too_new" });
  });

  it("#2142: второго сотрудника, добавленного или поправленного меньше чем за сутки до начала, не принимаем — и в базе тоже", async () => {
    const fresh = await addStaff("fresh@staff.example", "superadmin", new Date(T0.getTime() - 24 * HOUR + 60_000));
    const id = await started();
    await confirm();
    later(HOUR);
    expect(await approve(id, fresh)).toMatchObject({ ok: false, error: "too_new" });
    const log = { actor_kind: "superadmin" as const, actor_id: fresh, action: "support_email_approve", resource: "account:x", reason_code: null, ticket: null, ip_hash: null };
    expect(await new SqlEmailChangeStore(db).approve(id, { by: fresh, at: clock.t.toISOString() }, log)).toBe(false);
    expect((await row(id)).approved_at).toBeNull();
    // права сменили за час до начала — тоже ждать: лаборатория, ставшая поддержкой, ничем не лучше новой строки
    await ec.stopByStaff({ staffId: anna, id, ipHash: null });
    await new SqlStaffStore(db).setStaff(boris, { role: "support", by: anna, at: clock.t.toISOString() });
    later(HOUR);
    const next = await started();
    await confirm();
    expect(await approve(next, boris)).toMatchObject({ ok: false, error: "too_new" });
  });

  it("#2142: и начать заявку новый сотрудник не может — иначе вторую почту заводят под «начал», а подтверждают прежней", async () => {
    const fresh = await addStaff("fresh@staff.example", "support", new Date(T0.getTime() - HOUR));
    expect(await start({ staffId: fresh })).toMatchObject({ ok: false, error: "too_new" });
    expect(mail.sent).toEqual([]);
    later(23 * HOUR);
    expect(await start({ staffId: fresh })).toMatchObject({ ok: true });
  });

  it("сотрудника выключили, пока шли сутки, — почта не меняется", async () => {
    const id = await ready();
    await new SqlStaffStore(db).setStaff(anna, { active: false, by: boris, at: clock.t.toISOString() });
    later(25 * HOUR);
    expect(await ec.run()).toEqual({ applied: 0, expired: 0, stopped: 1 });
    expect(await row(id)).toMatchObject({ close_reason: "changed", applied_at: null });
    expect((await acc()).email_hmac).toBe(mac(OLD));
  });

  it("подтвердить до кода человека нельзя — ни в коде, ни в базе", async () => {
    const id = await started();
    expect(await approve(id)).toMatchObject({ ok: false, error: "no_code" });
    await expect(db.updateTable("support_email_changes").set({ approved_by: boris, approved_at: T0.toISOString() }).where("id", "=", id).execute()).rejects.toThrow(/approved/);
  });

  it("почту сотрудника этим путём не забрать и не получить", async () => {
    const victim = await addAccount("boris@staff.example");
    expect(await start({ accountId: victim })).toMatchObject({ ok: false, error: "staff_email" });
    expect(await start({ newEmail: "boris@staff.example" })).toMatchObject({ ok: false, error: "staff_email" });
    // новый адрес стал почтой сотрудника уже за время ожидания
    await ready();
    await addStaff(NEW, "superadmin", clock.t);
    later(25 * HOUR);
    expect(await ec.run()).toMatchObject({ applied: 0, stopped: 1 });
    expect((await acc()).email_hmac).toBe(mac(OLD));
  });
});

describe("обход: код с новой почты", () => {
  it("пять неверных кодов — ссылка мертва, верный код уже не подойдёт", async () => {
    const id = await started();
    const { code } = letter();
    const bad = code === "000000" ? "000001" : "000000";
    for (const left of [4, 3, 2, 1]) expect(await confirm({ code: bad })).toEqual({ ok: false, error: "wrong", left });
    expect(await confirm({ code: bad })).toEqual({ ok: false, error: "locked" });
    expect(await confirm()).toEqual({ ok: false, error: "locked" });
    expect((await ec.confirmView(letter().secret)).state).toBe("locked");
    expect((await row(id)).code_ok_at).toBeNull();
  });

  it("одновременные попытки тоже считаются: больше пяти кодов не проверить", async () => {
    await started();
    const { code } = letter();
    const wrong = Array.from({ length: 12 }, (_, i) => String(100000 + i)).filter((c) => c !== code);
    const rs = await Promise.all(wrong.map((c, i) => confirm({ code: c, ip: `9.9.9.${i}` })));
    expect(rs.filter((r) => !r.ok && r.error === "wrong")).toHaveLength(4);
    expect(await confirm()).toEqual({ ok: false, error: "locked" });
  });

  it("код без своей ссылки и чужая ссылка не подходят; код с одной заявки не открывает другую", async () => {
    await started();
    const mine = letter();
    expect(await confirm({ secret: "0".repeat(64) })).toEqual({ ok: false, error: "gone" });
    expect(await confirm({ secret: "не ссылка" })).toEqual({ ok: false, error: "gone" });
    expect(await confirm({ secret: stopSecret() })).toEqual({ ok: false, error: "gone" });
    const second = await addAccount("second@example.com");
    await start({ accountId: second, newEmail: "second-new@example.com" });
    const theirs = letter();
    if (mine.code !== theirs.code) expect(await confirm({ secret: theirs.secret, code: mine.code })).toMatchObject({ ok: false, error: "wrong" });
  });

  it("с одного адреса — не больше PER_IP_HOUR попыток в час", async () => {
    await started();
    for (let i = 0; i < PER_IP_HOUR; i++) await ec.confirm({ secret: "0".repeat(64), code: "123456", ip: "5.5.5.5" });
    expect(await confirm({ ip: "5.5.5.5" })).toEqual({ ok: false, error: "rate" });
    expect(await confirm({ ip: "6.6.6.6" })).toEqual({ ok: true });
  });

  it("код живёт 24 часа; страница по GET ничего не меняет", async () => {
    const id = await started();
    const before = await row(id);
    for (let i = 0; i < 3; i++) {
      await ec.confirmView(letter().secret);
      await ec.cancelView(stopSecret());
    }
    expect(await row(id)).toEqual(before);
    later(24 * HOUR);
    expect(await confirm()).toEqual({ ok: false, error: "code_expired" });
  });

  it("новый адрес уже занят: сотрудник этого не видит, человек узнаёт только после верного кода", async () => {
    await addAccount(NEW);
    const r = await start();
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const bad = letter().code === "000000" ? "000001" : "000000";
    expect(await confirm({ code: bad })).toMatchObject({ error: "wrong" });
    expect(await confirm()).toEqual({ ok: false, error: "taken" });
    expect(await row(r.value.id)).toMatchObject({ close_reason: "taken", code_ok_at: null });
    expect(await approve(r.value.id)).toMatchObject({ ok: false, error: "gone" });
  });
});

describe("обход: «Это не я»", () => {
  const steps: [string, () => Promise<string>][] = [
    ["сразу после начала", started],
    [
      "после кода",
      async () => {
        const id = await started();
        await confirm();
        return id;
      },
    ],
    ["после подтверждения вторым сотрудником", ready],
    [
      "в последнюю минуту суток",
      async () => {
        const id = await ready();
        later(WAIT_HOURS * HOUR - 1000);
        return id;
      },
    ],
  ];
  it.each(steps)("останавливает %s: почта не меняется, код и подтверждение больше ничего не дают", async (_name, go) => {
    const id = await go();
    const secret = stopSecret();
    expect(await ec.cancelView(secret)).toEqual({ state: "can" });
    expect(await ec.cancel({ secret, ip: "2.2.2.2" })).toBe("stopped");
    expect(await row(id)).toMatchObject({ close_reason: "owner", applied_at: null });
    expect(await confirm()).toEqual({ ok: false, error: "gone" });
    expect(await approve(id)).toMatchObject({ ok: false, error: "gone" });
    expect(await ec.resend({ staffId: anna, id, ipHash: null })).toMatchObject({ ok: false, error: "gone" });
    later(30 * HOUR);
    expect(await ec.run()).toEqual({ applied: 0, expired: 0, stopped: 0 });
    expect((await acc()).email_hmac).toBe(mac(OLD));
    // второй раз ссылка ничего не делает и новой строки в журнал не пишет
    const n = (await journal()).length;
    expect(await ec.cancel({ secret, ip: "2.2.2.2" })).toBe("stopped");
    expect((await journal()).length).toBe(n);
  });

  it("старая ссылка «Это не я» не останавливает следующую заявку, у неё своя", async () => {
    await started();
    const first = stopSecret();
    await ec.cancel({ secret: first, ip: "2.2.2.2" });
    later(HOUR);
    const id = await started();
    expect(await ec.cancel({ secret: first, ip: "2.2.2.2" })).toBe("stopped");
    expect((await row(id)).closed_at).toBeNull();
    expect(await ec.cancel({ secret: stopSecret(), ip: "2.2.2.2" })).toBe("stopped");
    expect((await row(id)).close_reason).toBe("owner");
  });

  it("#2143: прежний ящик не работает — хозяин видит заявку в кабинете и останавливает её оттуда, чужую не может", async () => {
    mail.fail.set(OLD, "rejected");
    expect(await ec.openFor(account)).toBeNull();
    const id = await ready();
    expect(await ec.openFor(account)).toEqual({ id, notBefore: (await row(id)).not_before });
    const other = await addAccount("neighbour@example.com");
    expect(await ec.openFor(other)).toBeNull();
    expect(await ec.cancelByOwner({ accountId: other, id })).toBe("gone");
    expect((await row(id)).closed_at).toBeNull();
    expect(await ec.cancelByOwner({ accountId: account, id })).toBe("stopped");
    expect(await row(id)).toMatchObject({ close_reason: "owner", applied_at: null });
    expect((await journal()).at(-1)).toMatchObject({ action: "support_email_cancel", actor_kind: "family", actor_id: account });
    expect(await ec.openFor(account)).toBeNull();
    // второе нажатие ничего не меняет, а сутки спустя почта прежняя
    expect(await ec.cancelByOwner({ accountId: account, id })).toBe("stopped");
    later(30 * HOUR);
    expect(await ec.run()).toEqual({ applied: 0, expired: 0, stopped: 0 });
    expect((await acc()).email_hmac).toBe(mac(OLD));
  });

  it("#2143: почта уже сменилась или срок вышел — в кабинете заявки нет, кнопка отвечает честно", async () => {
    const id = await ready();
    later(25 * HOUR);
    await ec.run();
    expect(await ec.openFor(account)).toBeNull();
    expect(await ec.cancelByOwner({ accountId: account, id })).toBe("applied");
    const second = await addAccount("second@example.com");
    const r = await start({ accountId: second, newEmail: "second-new@example.com" });
    if (!r.ok) throw new Error(r.message);
    later(TTL_HOURS * HOUR);
    expect(await ec.openFor(second)).toBeNull();
    expect(await ec.cancelByOwner({ accountId: second, id: r.value.id })).toBe("gone");
  });

  it("подбор: неверные ссылки ограничены по адресу, верная после смены говорит «уже сменилась»", async () => {
    await ready();
    for (let i = 0; i < PER_IP_HOUR; i++) expect(await ec.cancel({ secret: "f".repeat(64), ip: "7.7.7.7" })).toBe("gone");
    expect(await ec.cancel({ secret: "f".repeat(64), ip: "7.7.7.7" })).toBe("rate");
    later(25 * HOUR);
    await ec.run();
    expect(await ec.cancel({ secret: stopSecret(), ip: "8.8.8.8" })).toBe("applied");
    expect((await acc()).email_hmac).toBe(mac(NEW));
    // верная ссылка следующей заявки срабатывает и с адреса, где перебирали
    const id = await ec.start({ staffId: anna, accountId: account, newEmail: "third@example.com", basis: "in_person", ticket: "", ipHash: null });
    expect(id.ok).toBe(true);
    for (let i = 0; i < PER_IP_HOUR; i++) await ec.cancel({ secret: "e".repeat(64), ip: "7.7.7.7" });
    expect(await ec.cancel({ secret: stopSecret(), ip: "7.7.7.7" })).toBe("stopped");
  });

  it("предупредить прежний адрес не вышло (сбой, не отказ) — смены нет и письма на новый нет", async () => {
    mail.fail.set(OLD, "temporary");
    expect(await start()).toMatchObject({ ok: false, error: "mail_failed" });
    expect(mail.sent).toEqual([]);
    expect(await db.selectFrom("support_email_changes").select("close_reason").execute()).toEqual([{ close_reason: "mail_failed" }]);
  });

  it("письма не отправляются (адаптер log) или адрес сайта не задан — начать нельзя", async () => {
    expect(await make({ mailer: new LogMailer(() => undefined) }).start({ staffId: anna, accountId: account, newEmail: NEW, basis: "paid_order", ticket: "", ipHash: null })).toMatchObject({ error: "mail_off" });
    expect(await make({ origin: null }).start({ staffId: anna, accountId: account, newEmail: NEW, basis: "paid_order", ticket: "", ipHash: null })).toMatchObject({ error: "mail_off" });
    expect(await db.selectFrom("support_email_changes").select("id").execute()).toEqual([]);
  });
});

describe("обход: сутки ожидания", () => {
  it("раньше 24 часов не меняется — ни заданием, ни прямой записью в базу", async () => {
    const id = await ready();
    later(WAIT_HOURS * HOUR - 1000);
    expect(await ec.run()).toEqual({ applied: 0, expired: 0, stopped: 0 });
    const at = clock.t.toISOString();
    const log = { actor_kind: "system" as const, actor_id: "support_email", action: "support_email_apply", resource: "account:x", reason_code: null, ticket: null, ip_hash: null };
    expect(await new SqlEmailChangeStore(db).apply(id, at, log)).toBe("gone");
    await expect(db.updateTable("support_email_changes").set({ applied_at: at }).where("id", "=", id).execute()).rejects.toThrow(/applied/);
    await expect(db.updateTable("support_email_changes").set({ not_before: at }).where("id", "=", id).execute()).rejects.toThrow(/wait/);
  });

  it("без кода или без второго сотрудника не меняется никогда: через трое суток заявка гаснет", async () => {
    const id = await started();
    await confirm();
    later(WAIT_HOURS * HOUR);
    expect(await ec.run()).toEqual({ applied: 0, expired: 0, stopped: 0 });
    later((TTL_HOURS - WAIT_HOURS) * HOUR);
    expect(await approve(id)).toMatchObject({ ok: false, error: "gone" });
    expect(await ec.run()).toEqual({ applied: 0, expired: 1, stopped: 0 });
    expect(await row(id)).toMatchObject({ close_reason: "expired", applied_at: null });
  });

  it("новый адрес заняли за сутки или почту сменили обычным путём — заявка закрывается, аккаунт не тронут", async () => {
    const a = await ready();
    await addAccount(NEW);
    later(25 * HOUR);
    expect((await ec.run()).stopped).toBe(1);
    expect(await row(a)).toMatchObject({ close_reason: "taken" });

    await db.deleteFrom("accounts").where("email_hmac", "=", mac(NEW)).execute();
    const b = await ready();
    await db.updateTable("accounts").set({ email_hmac: mac("third@example.com"), email_enc: enc("third@example.com") }).where("id", "=", account).execute();
    later(25 * HOUR);
    expect((await ec.run()).stopped).toBe(1);
    expect(await row(b)).toMatchObject({ close_reason: "changed" });
    expect((await acc()).email_hmac).toBe(mac("third@example.com"));
  });
});

describe("обход: лимиты, журнал, утечки", () => {
  it("на аккаунт — одна открытая заявка; в сутки — не больше предела на аккаунт и на сотрудника", async () => {
    let id = await started();
    expect(await start({ newEmail: "another@example.com" })).toMatchObject({ ok: false, error: "busy" });
    for (let i = 1; i < PER_ACCOUNT_DAY; i++) {
      await ec.stopByStaff({ staffId: boris, id, ipHash: null });
      later(60_000);
      id = await started();
    }
    await ec.stopByStaff({ staffId: boris, id, ipHash: null });
    expect(await start()).toMatchObject({ ok: false, error: "limit" });
    for (let i = PER_ACCOUNT_DAY; i < PER_STAFF_DAY; i++) expect((await start({ accountId: await addAccount(`a${i}@example.com`), newEmail: `b${i}@example.com` })).ok).toBe(true);
    const extra = await addAccount("extra@example.com");
    expect(await start({ accountId: extra, newEmail: "extra-new@example.com" })).toMatchObject({ ok: false, error: "limit" });
    expect(await start({ staffId: boris, accountId: extra, newEmail: "extra-new@example.com" })).toMatchObject({ ok: true });
  });

  it("писем с кодом по одной заявке — не больше MAX_SENDS: лимит попыток не обнулить бесконечно", async () => {
    const id = await started();
    for (let i = 1; i < MAX_SENDS; i++) {
      later(61_000);
      expect(await ec.resend({ staffId: anna, id, ipHash: null })).toMatchObject({ ok: true });
    }
    later(61_000);
    expect(await ec.resend({ staffId: anna, id, ipHash: null })).toMatchObject({ ok: false, error: "too_soon" });
  });

  it("без основания, с чужими словами в основании или номере обращения — не начинаем", async () => {
    for (const basis of ["", "toString", "другое", undefined]) expect(await start({ basis })).toMatchObject({ ok: false, error: "bad_basis" });
    expect(await start({ ticket: "Мария, +7 777" })).toMatchObject({ ok: false, error: "bad_ticket" });
    expect(await start({ newEmail: OLD })).toMatchObject({ ok: false, error: "same_email" });
    expect(await start({ newEmail: "не почта" })).toMatchObject({ ok: false, error: "bad_email" });
    expect(await start({ accountId: randomUUID() })).toMatchObject({ ok: false, error: "not_found" });
    expect(mail.sent).toEqual([]);
  });

  it("журнал не пишется — действия нет: ни заявки, ни письма, ни подтверждения, ни смены", async () => {
    const id = await ready();
    const other = await addAccount("other@example.com");
    const sent = mail.sent.length;
    await pg.exec("alter table public.access_log rename to access_log_off");
    try {
      await expect(ec.find({ staffId: anna, email: OLD, ipHash: null })).rejects.toThrow();
      await expect(start({ accountId: other, newEmail: "other-new@example.com" })).rejects.toThrow();
      later(25 * HOUR);
      await expect(ec.run()).rejects.toThrow();
    } finally {
      await pg.exec("alter table public.access_log_off rename to access_log");
    }
    expect(mail.sent).toHaveLength(sent);
    expect(await db.selectFrom("support_email_changes").select("id").execute()).toEqual([{ id }]);
    expect((await row(id)).applied_at).toBeNull();
    expect((await acc()).email_hmac).toBe(mac(OLD));
  });

  it("в базе и журнале нет ни адресов, ни кода, ни ссылок открытым текстом", async () => {
    await ready();
    const { secret, code } = letter();
    const rows = await db.selectFrom("support_email_changes").selectAll().execute();
    const dump = JSON.stringify([rows, await journal(), await db.selectFrom("auth_rate").selectAll().execute()]);
    for (const s of [OLD, NEW, "old-mail", "new-mail", secret, stopSecret(), "1.1.1.1"]) expect(dump).not.toContain(s);
    expect(dump).not.toContain(`"${code}"`);
    expect(rows[0]!.code_hmac).toBe(supportEmailHmac(keys.pepper, "code", `${secret}:${code}`));
    // ответ «такой почты нет» и найденный аккаунт пишутся одинаково подробно: без адреса
    await ec.find({ staffId: anna, email: "nobody@example.com", ipHash: null });
    expect((await journal()).at(-1)).toMatchObject({ action: "support_email_find", resource: "account:none" });
  });

  it("обычная смена почты, начатая до этого, вместе со сменой через поддержку гаснет", async () => {
    await ready();
    later(WAIT_HOURS * HOUR);
    const cols = { account_id: account, session_id: await addSession(account), created_at: clock.t.toISOString(), new_email_hmac: mac("third@example.com"), new_email_enc: enc("third@example.com"), old_code_hmac: "b".repeat(64), new_code_hmac: "c".repeat(64) };
    await db.insertInto("email_changes").values({ ...cols, expires_at: new Date(clock.t.getTime() + 600_000).toISOString() }).execute();
    expect((await ec.run()).applied).toBe(1);
    expect(await db.selectFrom("email_changes").select("used_at").execute()).toEqual([{ used_at: expect.any(String) }]);
  });
});
