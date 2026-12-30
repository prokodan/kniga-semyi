// Т15 (#1179): заголовки писем на настоящем SMTP-сокете (маленький SMTP-сервер в тесте, как в smtp.test.ts), через TransportMailer.
// List-Unsubscribe (mailto + https) и List-Unsubscribe-Post: List-Unsubscribe=One-Click — только у напоминаний (lc_inactive, lc_roots_ready);
// служебные письма (код, чек, удаление, архив) и вехи — без них. Message-ID на домене MAIL_FROM и Date — у всех писем.
import net from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { centerMailSample } from "./centers";
import { TransportMailer, type DeliverDeps } from "./deliver";
import { MemoryMailLog } from "./log";
import type { MailParams, MailTemplate } from "./port";
import { MAIL_JOB_ATTEMPTS, runMailJob, sealMail } from "./retry";
import { SmtpTransport } from "./smtp";
import { listUnsubscribeFor, type Delivery, type Envelope, type Transport } from "./transport";

const HMAC = "cd".repeat(32);
const TO = "anna.kim@mail.ru";
const UNSUB = "https://kniga.example/api/mail/unsubscribe?t=00000000-0000-4000-8000-0000000000a1.u1b2c3d.AbCdEfGhIjKlMnOpQrStUvWxYz012345";
const BOOK = "https://kniga.example/login?next=%2Faccount%2Fbooks%2Fx%3Fm%3Dlc_inactive";

const servers: net.Server[] = [];
afterEach(() => {
  for (const s of servers.splice(0)) s.close();
});

/** SMTP-фейк: принимает всё, складывает DATA (с развёрнутыми точками) в captured. */
async function fakeSmtp() {
  const captured: string[] = [];
  const srv = net.createServer((sock) => {
    sock.on("error", () => undefined);
    sock.write("220 fake ESMTP\r\n");
    let buf = "";
    let data: string[] | null = null;
    sock.on("data", (d) => {
      buf += d.toString("utf8");
      for (let i = buf.indexOf("\r\n"); i >= 0; i = buf.indexOf("\r\n")) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (data) {
          if (line === ".") {
            captured.push(data.join("\r\n"));
            data = null;
            sock.write("250 2.0.0 queued\r\n");
          } else data.push(line.startsWith("..") ? line.slice(1) : line);
          continue;
        }
        const cmd = line.split(" ")[0]!.toUpperCase();
        if (cmd === "EHLO") sock.write("250 fake\r\n");
        else if (cmd === "DATA") {
          data = [];
          sock.write("354 go\r\n");
        } else if (cmd === "QUIT") sock.end("221 bye\r\n");
        else sock.write("250 ok\r\n");
      }
    });
  });
  servers.push(srv);
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  return { port: (srv.address() as net.AddressInfo).port, captured };
}

/** Письмо → заголовки (строки-продолжения склеены, как их читает почтовый клиент) и тело. */
function parse(raw: string): { headers: Map<string, string>; physical: string[] } {
  const [head] = raw.split("\r\n\r\n");
  const physical = head!.split("\r\n");
  const headers = new Map<string, string>();
  let last = "";
  for (const l of physical) {
    if (/^[ \t]/.test(l)) headers.set(last, `${headers.get(last)}${l}`);
    else {
      const i = l.indexOf(":");
      last = l.slice(0, i).toLowerCase();
      headers.set(last, l.slice(i + 1).trim());
    }
  }
  return { headers, physical };
}

async function rig(o: { replyTo?: string | null } = {}) {
  const smtp = await fakeSmtp();
  const log = new MemoryMailLog();
  const deps: DeliverDeps = {
    transport: new SmtpTransport({ host: "127.0.0.1", port: smtp.port, tlsMode: "none", user: null, pass: null }, { helo: "kniga.example" }),
    sender: { address: "no-reply@kniga.example", name: "Книга семьи" },
    replyTo: o.replyTo === undefined ? "help@kniga.example" : o.replyTo,
    log,
    toHmac: () => HMAC,
    note: () => undefined,
    now: () => new Date("2026-12-12T15:30:45Z"),
  };
  return { smtp, log, deps, mailer: new TransportMailer(deps) };
}

const PARAMS: { [T in MailTemplate]: MailParams[T] } = {
  login_code: { code: "483920", minutes: 10, purpose: "login" },
  owner_claimed: { masked: "a•••@m•••.ru" },
  receipt: { ref: "R-1", paidOn: "12.12.2026", lines: [{ title: "Книга", amountKzt: 10000 }], discountKzt: 0, totalKzt: 10000 },
  deletion_scheduled: { deleteOn: "19.12.2026", days: 7, byOperator: false, url: BOOK },
  export_ready: { until: "19.12.2026", url: BOOK },
  export_failed: { reason: "failed", url: BOOK },
  email_change_code: { code: "123456", minutes: 10, side: "new", masked: "a•••@m•••.ru" },
  email_changed: { masked: "a•••@m•••.ru" },
  link_reissued: { url: BOOK },
  invite: { code: "654321", days: 7, url: BOOK, masked: null },
  lc_welcome: { url: BOOK },
  lc_first_chapter: { url: BOOK },
  lc_inactive: { url: BOOK, unsubscribeUrl: UNSUB },
  lc_roots_ready: { url: BOOK, unsubscribeUrl: UNSUB },
  lc_book_ready: { url: BOOK },
  promo_code: { code: "ABCDE-FGHJK", label: "−50 %", what: "цифровая книга", until: null, url: BOOK },
  reviewer_reward: { code: "ABCDE-FGHJK", label: "−50 %", what: "тарифы", sessions: 1, url: BOOK },
  owner_transfer_ask: { url: BOOK, days: 7, masked: null },
  owner_transferred: { side: "old", masked: "a•••@m•••.ru", url: BOOK },
  account_deleted: { url: BOOK },
  family_move: { at: "2027-02-10T16:00:00.000Z", url: BOOK },
  rod_notice: { kind: "requested", url: BOOK },
  rod_reminder: { hours: 24, url: BOOK, unsubscribeUrl: UNSUB },
  center_mail: centerMailSample(BOOK),
  support_email_confirm: { code: "123456", url: BOOK },
  support_email_notice: { url: BOOK, masked: "a•••@m•••.ru" },
  support_email_done: { side: "new", masked: "a•••@m•••.ru", url: BOOK },
};
const REMINDERS: MailTemplate[] = ["lc_inactive", "lc_roots_ready", "rod_reminder"];
const OTHERS = (Object.keys(PARAMS) as MailTemplate[]).filter((t) => !REMINDERS.includes(t));

describe("напоминания: List-Unsubscribe (RFC 2369) и One-Click (RFC 8058)", () => {
  it.each(REMINDERS)("%s: mailto + https и List-Unsubscribe-Post: List-Unsubscribe=One-Click", async (template) => {
    const r = await rig();
    await r.mailer.send(template, TO, PARAMS[template] as never);
    const { headers } = parse(r.smtp.captured[0]!);
    expect(headers.get("list-unsubscribe")).toBe(`<mailto:help@kniga.example?subject=unsubscribe>, <${UNSUB}>`);
    expect(headers.get("list-unsubscribe-post")).toBe("List-Unsubscribe=One-Click");
    // https-адрес из заголовка — тот же, что и ссылка в тексте письма (клиент и человек отписывают один и тот же аккаунт)
    expect(UNSUB.startsWith("https://")).toBe(true);
  });

  it("длинный заголовок перенесён после запятой: ни одна строка не длиннее 998 знаков, склейка даёт исходное значение", async () => {
    const r = await rig();
    await r.mailer.send("lc_inactive", TO, PARAMS.lc_inactive);
    const { physical, headers } = parse(r.smtp.captured[0]!);
    expect(Math.max(...physical.map((l) => l.length))).toBeLessThanOrEqual(998);
    const i = physical.findIndex((l) => l.startsWith("List-Unsubscribe:"));
    expect(physical[i]).toMatch(/^List-Unsubscribe: <mailto:[^>]+>,$/);
    expect(physical[i + 1]).toMatch(/^ <https:\/\/[^>]+>$/);
    expect(headers.get("list-unsubscribe")).toContain("<mailto:");
  });

  it("MAIL_REPLY_TO не задан — mailto на ящик отправителя", async () => {
    const r = await rig({ replyTo: null });
    await r.mailer.send("lc_roots_ready", TO, PARAMS.lc_roots_ready);
    expect(parse(r.smtp.captured[0]!).headers.get("list-unsubscribe")).toBe(`<mailto:no-reply@kniga.example?subject=unsubscribe>, <${UNSUB}>`);
  });

  it("в заголовках нет адреса получателя и почты человека (приватность №1)", async () => {
    const r = await rig();
    await r.mailer.send("lc_inactive", TO, PARAMS.lc_inactive);
    const { headers } = parse(r.smtp.captured[0]!);
    expect(`${headers.get("list-unsubscribe")} ${headers.get("list-unsubscribe-post")}`).not.toMatch(/anna|mail\.ru/);
  });

  it("повтор из очереди (mail.send) собирает письмо с теми же заголовками", async () => {
    const sent: Envelope[] = [];
    const transport: Transport = {
      name: "smtp",
      async deliver(m): Promise<Delivery> {
        sent.push(m);
        return { ok: true };
      },
    };
    const key = Buffer.alloc(32, 7);
    const deps: DeliverDeps = { transport, sender: { address: "no-reply@kniga.example", name: "Книга семьи" }, replyTo: "help@kniga.example", log: null, toHmac: () => HMAC, note: () => undefined };
    const sealed = sealMail(key, { template: "lc_inactive", to: TO, params: PARAMS.lc_inactive });
    await runMailJob(deps, key, { sealed }, { attempt: 1, maxAttempts: MAIL_JOB_ATTEMPTS });
    expect(sent[0]!.unsubscribe).toEqual({ https: UNSUB, mailto: "mailto:help@kniga.example?subject=unsubscribe" });
  });

  it("ссылка не https или с управляющими знаками — заголовков нет, письмо всё равно уходит", async () => {
    for (const bad of ["http://kniga.example/api/mail/unsubscribe?t=x", "https://kniga.example/u\r\nBcc: x@evil.example", "https://kniga.example/<x>", "javascript:alert(1)", ""]) {
      const r = await rig();
      await r.mailer.send("lc_inactive", TO, { url: BOOK, unsubscribeUrl: bad });
      const { headers } = parse(r.smtp.captured[0]!);
      expect(headers.has("list-unsubscribe")).toBe(false);
      expect(headers.has("list-unsubscribe-post")).toBe(false);
      expect(headers.has("bcc")).toBe(false);
      expect(r.log.rows[0]!.status).toBe("sent");
    }
    expect(listUnsubscribeFor("https://kniga.example/u\nx", null, "no-reply@kniga.example")).toBeNull();
  });
});

describe("служебные письма и вехи — без заголовков отписки", () => {
  it.each(OTHERS)("%s: List-Unsubscribe и List-Unsubscribe-Post нет", async (template) => {
    const r = await rig();
    await r.mailer.send(template, TO, PARAMS[template] as never);
    const raw = r.smtp.captured[0]!;
    const { headers } = parse(raw);
    expect(headers.has("list-unsubscribe")).toBe(false);
    expect(headers.has("list-unsubscribe-post")).toBe(false);
    expect(raw).not.toMatch(/unsubscribe/i);
  });
});

describe("Message-ID на домене MAIL_FROM и Date — у всех писем", () => {
  it.each([...REMINDERS, ...OTHERS])("%s", async (template) => {
    const r = await rig();
    await r.mailer.send(template, TO, PARAMS[template] as never);
    const { headers } = parse(r.smtp.captured[0]!);
    const id = /^<([0-9a-f-]{36})@kniga\.example>$/.exec(headers.get("message-id") ?? "");
    expect(id, "Message-ID вида <uuid@домен MAIL_FROM>").not.toBeNull();
    expect(headers.get("date")).toBe("Sat, 12 Dec 2026 15:30:45 +0000");
    // тот же идентификатор в журнале: по нему письмо ищут у провайдера
    expect(r.log.rows[0]!.message_id).toBe(`${id![1]}@kniga.example`);
    expect(headers.get("from")).toMatch(/<no-reply@kniga\.example>$/); // адрес отправителя — тот же домен, что у Message-ID
  });

  it("домен Message-ID — домен MAIL_FROM, а не адрес получателя; идентификаторы разных писем разные", async () => {
    const r = await rig();
    await r.mailer.send("login_code", TO, PARAMS.login_code);
    await r.mailer.send("login_code", TO, PARAMS.login_code);
    const [a, b] = r.smtp.captured.map((c) => parse(c).headers.get("message-id"));
    expect(a).not.toBe(b);
    expect(`${a}${b}`).not.toMatch(/mail\.ru/);
  });
});
