import { randomBytes } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { TransportMailer, hashTag, type DeliverDeps } from "./deliver";
import { MemoryMailLog } from "./log";
import { MailError } from "./port";
import { CODE_TEMPLATES, NO_RETRY_TEMPLATES, type MailTemplate } from "./port";
import { MAIL_JOB_ATTEMPTS, MailTemporary, RETRYABLE, runMailJob, sealMail, unsealMail } from "./retry";
import type { Delivery, Envelope, Transport } from "./transport";

const HMAC = "ab".repeat(32);
const ADDR = "anna.kim@mail.ru";

function setup(results: Delivery[], o: { retryLater?: DeliverDeps["retryLater"] | null; log?: boolean; bounced?: Set<string> } = {}) {
  const sent: Envelope[] = [];
  const notes: string[] = [];
  const log = new MemoryMailLog();
  let i = 0;
  const transport: Transport = {
    name: "smtp",
    async deliver(msg) {
      sent.push(msg);
      return results[Math.min(i++, results.length - 1)]!;
    },
  };
  const retryLater = o.retryLater === null ? undefined : (o.retryLater ?? vi.fn(async () => true));
  const deps: DeliverDeps = {
    transport,
    sender: { address: "no-reply@kniga.example", name: "Книга семьи" },
    replyTo: null,
    log: o.log === false ? null : log,
    toHmac: () => HMAC,
    retryLater,
    ...(o.bounced
      ? {
          bounces: {
            mark: async (h: string) => void o.bounced!.add(h),
            clear: async (h: string) => void o.bounced!.delete(h),
            isBounced: async (h: string) => o.bounced!.has(h),
          },
        }
      : {}),
    note: (l) => notes.push(l),
    now: () => new Date("2026-12-10T10:00:00Z"),
  };
  return { deps, sent, notes, log, retryLater };
}

const LOGIN = { code: "483920", minutes: 10, purpose: "login" as const };
const CLAIMED = { masked: "a•••@m•••.ru" };

describe("TransportMailer", () => {
  it("успех: письмо ушло, в журнале sent, в логе и журнале нет адреса и кода", async () => {
    const t = setup([{ ok: true }]);
    expect(await new TransportMailer(t.deps).send("login_code", ADDR, LOGIN)).toEqual({});
    expect(t.sent).toHaveLength(1);
    expect(t.sent[0]!.to).toBe(ADDR);
    expect(t.log.rows).toHaveLength(1);
    expect(t.log.rows[0]).toMatchObject({ template: "login_code", to_hmac: HMAC, driver: "smtp", status: "sent", attempt: 1, error_code: null });
    expect(t.log.rows[0]!.message_id).toMatch(/@kniga\.example$/);
    const dump = JSON.stringify(t.log.rows) + t.notes.join("\n");
    expect(dump).not.toMatch(/anna|mail\.ru|483920/);
    expect(t.notes[0]).toContain(hashTag(HMAC));
  });

  it("получатель отвергнут насовсем: MailError(rejected), журнал rejected, очередь не нужна", async () => {
    const t = setup([{ ok: false, kind: "reject", code: "smtp-550" }]);
    await expect(new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED)).rejects.toMatchObject({ name: "MailError", kind: "rejected" });
    expect(t.log.rows[0]).toMatchObject({ status: "rejected", error_code: "smtp-550" });
    expect(t.retryLater).not.toHaveBeenCalled();
  });

  it("письмо отклонено насовсем: MailError(failed), журнал failed", async () => {
    const t = setup([{ ok: false, kind: "fail", code: "smtp-554" }]);
    await expect(new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED)).rejects.toBeInstanceOf(MailError);
    expect(t.log.rows[0]!.status).toBe("failed");
  });

  it("временный отказ письма с кодом: в очередь не ставится, MailError(temporary), журнал failed", async () => {
    const t = setup([{ ok: false, kind: "retry", code: "timeout" }]);
    await expect(new TransportMailer(t.deps).send("login_code", ADDR, LOGIN)).rejects.toMatchObject({ kind: "temporary" });
    expect(t.retryLater).not.toHaveBeenCalled();
    expect(t.log.rows[0]).toMatchObject({ status: "failed", error_code: "timeout" });
  });

  it("временный отказ обычного письма: встаёт в очередь, вызывающему не виден, журнал retry", async () => {
    const t = setup([{ ok: false, kind: "retry", code: "smtp-421" }]);
    expect(await new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED)).toEqual({});
    expect(t.retryLater).toHaveBeenCalledOnce();
    expect(t.log.rows[0]).toMatchObject({ status: "retry", error_code: "smtp-421" });
  });

  it("временный отказ, очереди нет (jobs выключен): MailError(temporary)", async () => {
    const t = setup([{ ok: false, kind: "retry", code: "net" }], { retryLater: null });
    await expect(new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED)).rejects.toMatchObject({ kind: "temporary" });
    expect(t.log.rows[0]!.status).toBe("failed");
  });

  it("очередь не приняла: как без очереди", async () => {
    const t = setup([{ ok: false, kind: "retry", code: "net" }], { retryLater: vi.fn(async () => { throw new Error("db"); }) });
    await expect(new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED)).rejects.toMatchObject({ kind: "temporary" });
  });

  it("сбой журнала не отменяет письмо", async () => {
    const t = setup([{ ok: true }]);
    t.deps.log = { record: async () => { throw new Error("db down"); }, purge: async () => 0 };
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED)).toEqual({});
    expect(err.mock.calls.join()).not.toMatch(/anna|mail\.ru/);
    err.mockRestore();
  });

  it("без перца журнал не пишется, письмо уходит", async () => {
    const t = setup([{ ok: true }]);
    t.deps.toHmac = () => null;
    await new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED);
    expect(t.log.rows).toHaveLength(0);
    expect(t.notes[0]).toContain("h:?");
  });

  it("опасный код ответа в журнале приводится к безопасному виду", async () => {
    const t = setup([{ ok: false, kind: "fail", code: "SMTP 550 <anna.kim@mail.ru> no such user" }]);
    await expect(new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED)).rejects.toBeInstanceOf(MailError);
    expect(t.log.rows[0]!.error_code).toMatch(/^[a-z0-9._-]{1,24}$/);
    expect(t.log.rows[0]!.error_code).not.toContain("@");
  });
});

describe("запечатанное письмо для очереди", () => {
  const key = randomBytes(32);

  it("в шифртексте нет адреса; обратно — тот же шаблон и адрес", () => {
    const s = sealMail(key, { template: "owner_claimed", to: ADDR, params: CLAIMED });
    expect(s).not.toMatch(/anna|mail\.ru/);
    expect(unsealMail(key, s)).toEqual({ template: "owner_claimed", to: ADDR, params: CLAIMED });
  });

  it("чужой ключ, порча, не строка — null", () => {
    const s = sealMail(key, { template: "owner_claimed", to: ADDR, params: CLAIMED });
    expect(unsealMail(randomBytes(32), s)).toBeNull();
    // Порча детерминированная (#1543): инвертируем первый байт шифртекста, а не подменяем хвост строки.
    const parts = s.split(".");
    const ct = Buffer.from(parts[3]!, "base64url");
    ct[0] = ct[0]! ^ 0xff;
    expect(unsealMail(key, [...parts.slice(0, 3), ct.toString("base64url")].join("."))).toBeNull();
    expect(unsealMail(key, undefined)).toBeNull();
    expect(unsealMail(key, 42)).toBeNull();
  });

  it("#1775: каждое письмо, которое deliver ставит в очередь, очередь умеет повторить", () => {
    // запись по всем шаблонам: новый шаблон без строки здесь не соберётся (tsc)
    const ALL: Record<MailTemplate, true> = {
      login_code: true, owner_claimed: true, receipt: true, deletion_scheduled: true, export_ready: true, export_failed: true,
      email_change_code: true, email_changed: true, link_reissued: true, invite: true, lc_welcome: true, lc_first_chapter: true,
      lc_inactive: true, lc_roots_ready: true, lc_book_ready: true, promo_code: true, reviewer_reward: true, owner_transfer_ask: true,
      owner_transferred: true, account_deleted: true, family_move: true, rod_notice: true, rod_reminder: true, center_mail: true,
      support_email_confirm: true, support_email_notice: true, support_email_done: true,
    };
    const queued = (Object.keys(ALL) as MailTemplate[]).filter((x) => !CODE_TEMPLATES.has(x) && !NO_RETRY_TEMPLATES.has(x));
    expect([...RETRYABLE].sort()).toEqual([...queued].sort());
    for (const template of queued) expect(unsealMail(key, sealMail(key, { template, to: ADDR, params: { masked: "a***" } })), template).not.toBeNull();
  });

  it("шаблоны с кодом и неизвестные из очереди не принимаются", () => {
    for (const template of ["login_code", "email_change_code", "nope"]) {
      const s = sealMail(key, { template: template as never, to: ADDR, params: { code: "111111" } });
      expect(unsealMail(key, s)).toBeNull();
    }
  });
});

describe("runMailJob", () => {
  const key = randomBytes(32);
  const payload = () => ({ sealed: sealMail(key, { template: "owner_claimed", to: ADDR, params: CLAIMED }) });

  it("успех со второй попытки: журнал sent, номер попытки +1", async () => {
    const t = setup([{ ok: true }]);
    expect(await runMailJob(t.deps, key, payload(), { attempt: 1, maxAttempts: MAIL_JOB_ATTEMPTS })).toEqual({ note: { sent: 1 } });
    expect(t.log.rows[0]).toMatchObject({ status: "sent", attempt: 2 });
  });

  it("временный отказ: исключение для повтора, журнал retry", async () => {
    const t = setup([{ ok: false, kind: "retry", code: "smtp-451" }]);
    await expect(runMailJob(t.deps, key, payload(), { attempt: 2, maxAttempts: MAIL_JOB_ATTEMPTS })).rejects.toBeInstanceOf(MailTemporary);
    expect(t.log.rows[0]).toMatchObject({ status: "retry", attempt: 3 });
  });

  it("последняя попытка: журнал failed, всё равно исключение (задание → dead)", async () => {
    const t = setup([{ ok: false, kind: "retry", code: "timeout" }]);
    await expect(runMailJob(t.deps, key, payload(), { attempt: MAIL_JOB_ATTEMPTS, maxAttempts: MAIL_JOB_ATTEMPTS })).rejects.toBeInstanceOf(MailTemporary);
    expect(t.log.rows[0]).toMatchObject({ status: "failed" });
  });

  it("отказ насовсем: задание завершается без повтора", async () => {
    const t = setup([{ ok: false, kind: "reject", code: "smtp-550" }]);
    expect(await runMailJob(t.deps, key, payload(), { attempt: 1, maxAttempts: MAIL_JOB_ATTEMPTS })).toEqual({ note: { status: "rejected" } });
  });

  it("неразборчивое задание пропускается, письмо не уходит", async () => {
    const t = setup([{ ok: true }]);
    expect(await runMailJob(t.deps, key, { sealed: "мусор" }, { attempt: 1, maxAttempts: 6 })).toEqual({ note: { skipped: "payload" } });
    expect(t.sent).toHaveLength(0);
  });
});

describe("Т7а (#1036): почта не принимает письма", () => {
  it("отказ насовсем (5xx) помечает адрес; принятое письмо снимает пометку; временный отказ не трогает", async () => {
    const bounced = new Set<string>();
    const rej = setup([{ ok: false, kind: "reject", code: "smtp-550" }], { bounced });
    await expect(new TransportMailer(rej.deps).send("login_code", ADDR, LOGIN)).rejects.toMatchObject({ kind: "rejected" });
    expect(bounced.has(HMAC)).toBe(true);
    const tmp = setup([{ ok: false, kind: "retry", code: "smtp-421" }], { bounced, retryLater: null });
    await expect(new TransportMailer(tmp.deps).send("login_code", ADDR, LOGIN)).rejects.toMatchObject({ kind: "temporary" });
    expect(bounced.has(HMAC)).toBe(true);
    const ok = setup([{ ok: true }], { bounced });
    await new TransportMailer(ok.deps).send("login_code", ADDR, LOGIN); // код входа уходит и на помеченный адрес
    expect(ok.sent).toHaveLength(1);
    expect(bounced.has(HMAC)).toBe(false);
  });

  it("пока адрес помечен — письма без кода не шлём (журнал skipped / bounced, без адреса); коды — шлём", async () => {
    const bounced = new Set([HMAC]);
    const t = setup([{ ok: true }], { bounced });
    const m = new TransportMailer(t.deps);
    expect(await m.send("owner_claimed", ADDR, CLAIMED)).toEqual({});
    expect(await m.send("link_reissued", ADDR, { url: "https://x/login" })).toEqual({});
    expect(t.sent).toHaveLength(0);
    expect(t.log.rows.map((r) => [r.template, r.status, r.error_code])).toEqual([
      ["owner_claimed", "skipped", "bounced"],
      ["link_reissued", "skipped", "bounced"],
    ]);
    expect(t.notes.join("\n")).not.toMatch(/anna|mail\.ru/);
    await m.send("email_change_code", ADDR, { code: "123456", minutes: 10, side: "old", masked: "n•••@e•••.kz" });
    expect(t.sent).toHaveLength(1);
  });

  it("сбой пометки не ломает письмо", async () => {
    const t = setup([{ ok: false, kind: "reject", code: "smtp-550" }]);
    t.deps.bounces = { mark: async () => Promise.reject(new Error("db")), clear: async () => undefined, isBounced: async () => false };
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(new TransportMailer(t.deps).send("owner_claimed", ADDR, CLAIMED)).rejects.toMatchObject({ kind: "rejected" });
    expect(t.log.rows[0]).toMatchObject({ status: "rejected" });
    err.mockRestore();
  });
});
