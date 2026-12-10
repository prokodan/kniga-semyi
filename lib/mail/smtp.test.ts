// S1в (#977): SMTP-транспорт против настоящего сокета — маленький SMTP-сервер в тесте (node:net, локальный порт).
// Здесь — без TLS: главное для безопасности — без STARTTLS пароль и письмо не уходят. Живой STARTTLS / TLS с самоподписанным
// сертификатом — smtp-tls.test.ts (Т7а, #1039).
import net from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildMessage, encodeWords, mailDate, parseSmtpUrl, SmtpTransport } from "./smtp";
import { parseSender, recipientAddress, safeAddress, type Envelope } from "./transport";

interface Script {
  greeting?: string;
  caps?: string[];
  auth?: string;
  mailFrom?: string;
  rcpt?: string;
  dataStart?: string;
  dataEnd?: string;
  silent?: boolean;
}

const servers: net.Server[] = [];
afterEach(() => {
  for (const s of servers.splice(0)) s.close();
});

async function fakeServer(o: Script = {}) {
  const seen: string[] = [];
  const body: string[] = [];
  const srv = net.createServer((sock) => {
    if (o.silent) return;
    sock.write(`${o.greeting ?? "220 fake ESMTP"}\r\n`);
    let buf = "";
    let inData = false;
    sock.on("error", () => undefined);
    sock.on("data", (d) => {
      buf += d.toString("utf8");
      for (let i = buf.indexOf("\r\n"); i >= 0; i = buf.indexOf("\r\n")) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (inData) {
          if (line === ".") {
            inData = false;
            sock.write(`${o.dataEnd ?? "250 2.0.0 queued as 42"}\r\n`);
          } else body.push(line.startsWith("..") ? line.slice(1) : line);
          continue;
        }
        seen.push(line);
        const cmd = line.split(" ")[0]!.toUpperCase();
        if (cmd === "EHLO") sock.write(["250-fake", ...(o.caps ?? ["AUTH PLAIN LOGIN"]).map((c) => `250-${c}`), "250 8BITMIME"].join("\r\n") + "\r\n");
        else if (cmd === "AUTH") sock.write(`${o.auth ?? "235 2.7.0 ok"}\r\n`);
        else if (cmd === "MAIL") sock.write(`${o.mailFrom ?? "250 ok"}\r\n`);
        else if (cmd === "RCPT") sock.write(`${o.rcpt ?? "250 ok"}\r\n`);
        else if (cmd === "DATA") {
          const r = o.dataStart ?? "354 go ahead";
          sock.write(`${r}\r\n`);
          inData = r.startsWith("354");
        } else if (cmd === "QUIT") {
          sock.write("221 bye\r\n");
          sock.end();
        } else sock.write("502 unknown\r\n");
      }
    });
  });
  servers.push(srv);
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const port = (srv.address() as net.AddressInfo).port;
  return { port, seen, body };
}

const msg = (over: Partial<Envelope> = {}): Envelope => ({
  fromAddress: "no-reply@kniga.example",
  fromName: "Книга семьи",
  replyTo: "help@kniga.example",
  to: "ivan.petrov@example.com",
  subject: "Код для входа в «Книгу семьи»: 123456",
  text: "Здравствуйте!\n\nКод: 123456\n.точка в начале строки",
  messageId: "abc123@kniga.example",
  date: new Date("2026-12-10T15:22:09Z"),
  ...over,
});

const plain = (port: number, auth = "") => parseSmtpUrl(`smtp+plain://${auth}127.0.0.1:${port}`)!;

describe("SMTP_URL", () => {
  it("smtp:// — STARTTLS, 587; smtps:// — TLS сразу, 465; логин и пароль в процентной кодировке", () => {
    expect(parseSmtpUrl("smtp://user%40x.kz:p%3Aw@smtp.example.com")).toEqual({ host: "smtp.example.com", port: 587, tlsMode: "starttls", user: "user@x.kz", pass: "p:w" });
    expect(parseSmtpUrl("smtps://u:p@smtp.example.com")).toMatchObject({ port: 465, tlsMode: "implicit" });
    expect(parseSmtpUrl("smtp://smtp.example.com:2525")).toMatchObject({ port: 2525, user: null, pass: null });
  });
  it("без шифрования — только localhost; чужие схемы и мусор не принимаются", () => {
    expect(parseSmtpUrl("smtp+plain://127.0.0.1:1025")).toMatchObject({ tlsMode: "none", port: 1025 });
    expect(parseSmtpUrl("smtp+plain://localhost")).toMatchObject({ tlsMode: "none" });
    expect(parseSmtpUrl("smtp+plain://smtp.example.com")).toBeNull();
    for (const bad of ["", "   ", "https://smtp.example.com", "smtp://", "smtp://host:99999", "smtp://host:0", "not a url", "smtp://u:%E0%A4%A@host"]) {
      expect(parseSmtpUrl(bad), bad).toBeNull();
    }
    expect(parseSmtpUrl(undefined)).toBeNull();
  });
});

describe("адреса", () => {
  it("отправитель: «ящик» или «Имя <ящик>»; по умолчанию подпись «Книга семьи»", () => {
    expect(parseSender("no-reply@kniga.kz")).toEqual({ address: "no-reply@kniga.kz", name: "Книга семьи" });
    expect(parseSender('"Книга семьи" <no-reply@kniga.kz>')).toEqual({ address: "no-reply@kniga.kz", name: "Книга семьи" });
    expect(parseSender("Семейная книга <hi@kniga.kz>")).toEqual({ address: "hi@kniga.kz", name: "Семейная книга" });
    for (const bad of ["", undefined, "no-reply", "a@b", "a b@c.kz", "x@y.kz\r\nBcc: z@z.kz", "<>"]) expect(parseSender(bad as string | undefined), String(bad)).toBeNull();
  });
  it("получатель: ASCII, домен в punycode; пробелы, скобки и пути не пускаем", () => {
    expect(recipientAddress("Anna.Kim@Пример.рф")).toBe("Anna.Kim@xn--e1afmkfd.xn--p1ai");
    expect(recipientAddress("a@b.kz")).toBe("a@b.kz");
    for (const bad of ["a@b.kz/evil", "a@b.kz:25", "a b@c.kz", "a@b.kz\r\nRCPT TO:<x@y.kz>", "имя@b.kz", "@b.kz", "a@"]) expect(recipientAddress(bad), bad).toBeNull();
    expect(safeAddress("a@b.c")).toBe("a@b.c");
  });
});

describe("письмо", () => {
  it("заголовки, base64-тело в UTF-8 и дата по RFC 5322", () => {
    const raw = buildMessage(msg());
    const [head, ...rest] = raw.split("\r\n\r\n");
    expect(head).toContain("Date: Thu, 10 Dec 2026 15:22:09 +0000");
    expect(head).toContain("To: <ivan.petrov@example.com>");
    expect(head).toContain("Reply-To: <help@kniga.example>");
    expect(head).toContain("Message-ID: <abc123@kniga.example>");
    expect(head).toContain("Content-Type: text/plain; charset=utf-8");
    expect(head).toContain("Content-Transfer-Encoding: base64");
    expect(head).toContain("Auto-Submitted: auto-generated");
    expect(head).toMatch(/From: =\?UTF-8\?B\?[A-Za-z0-9+/=]+\?= <no-reply@kniga\.example>/);
    const text = Buffer.from(rest.join("").replace(/\r\n/g, ""), "base64").toString("utf8");
    expect(text).toBe("Здравствуйте!\r\n\r\nКод: 123456\r\n.точка в начале строки");
    for (const line of raw.split("\r\n")) expect(line.length, line).toBeLessThanOrEqual(78);
  });

  it("тема кириллицей — кодированные слова, каждое ≤ 75 знаков, склейка возвращает тему", () => {
    const subject = "Код для входа в «Книгу семьи» и подтверждения почты: 123456 — действует десять минут";
    const enc = encodeWords(subject);
    const words = enc.split("\r\n ");
    expect(words.length).toBeGreaterThan(1);
    for (const w of words) expect(w.length).toBeLessThanOrEqual(75);
    const back = words.map((w) => Buffer.from(/^=\?UTF-8\?B\?(.*)\?=$/.exec(w)![1]!, "base64").toString("utf8")).join("");
    expect(back).toBe(subject);
    expect(encodeWords("Plain subject")).toBe("Plain subject");
  });

  it("перевод строки в теме, подписи или адресе — отказ (подмена заголовков)", () => {
    expect(() => buildMessage(msg({ subject: "Привет\r\nBcc: x@y.kz" }))).toThrow();
    expect(() => buildMessage(msg({ fromName: "A\nB" }))).toThrow();
    expect(() => buildMessage(msg({ to: "a@b.kz\r\nBcc: x@y.kz" }))).toThrow();
    expect(() => buildMessage(msg({ messageId: "x@y\r\nBcc: z" }))).toThrow();
    expect(mailDate(new Date("2027-01-01T00:00:00Z"))).toBe("Fri, 01 Jan 2027 00:00:00 +0000");
  });
});

describe("доставка (SMTP-сервер в тесте)", () => {
  it("успех: AUTH PLAIN, конверт, DATA; письмо читается; строка с точкой не теряется", async () => {
    const s = await fakeServer();
    const t = new SmtpTransport(plain(s.port, "user%40x.kz:s3cret@"), { helo: "kniga.example" });
    expect(await t.deliver(msg())).toEqual({ ok: true });
    expect(s.seen[0]).toBe("EHLO kniga.example");
    const auth = s.seen.find((l) => l.startsWith("AUTH PLAIN "))!;
    expect(Buffer.from(auth.slice(11), "base64").toString("utf8")).toBe("\0user@x.kz\0s3cret");
    expect(s.seen).toContain("MAIL FROM:<no-reply@kniga.example>");
    expect(s.seen).toContain("RCPT TO:<ivan.petrov@example.com>");
    await vi.waitFor(() => expect(s.seen.at(-1)).toBe("QUIT"));
    const text = Buffer.from(s.body.slice(s.body.indexOf("") + 1).join(""), "base64").toString("utf8");
    expect(text).toContain(".точка в начале строки");
  });

  it("AUTH LOGIN, если PLAIN не предложен; без логина AUTH не отправляется", async () => {
    const a = await fakeServer({ caps: ["AUTH LOGIN"], auth: "334 x" });
    // 334 на каждый шаг; после пароля сервер должен ответить 235 — для теста достаточно проверить порядок команд
    const t = new SmtpTransport(plain(a.port, "u:p@"), { helo: "h.example" });
    const r = await t.deliver(msg());
    expect(a.seen.filter((l) => l.startsWith("AUTH"))).toEqual(["AUTH LOGIN"]);
    expect(r).toMatchObject({ ok: false, kind: "retry" }); // 334 вместо 235 на последнем шаге — отказ входа
    const b = await fakeServer();
    expect(await new SmtpTransport(plain(b.port), { helo: "h.example" }).deliver(msg())).toEqual({ ok: true });
    expect(b.seen.some((l) => l.startsWith("AUTH"))).toBe(false);
  });

  it("получатель отклонён насовсем (550) — reject без текста ответа; временный отказ (451) — retry", async () => {
    const a = await fakeServer({ rcpt: "550 5.1.1 <ivan.petrov@example.com> no such user here" });
    const r = await new SmtpTransport(plain(a.port), { helo: "h.example" }).deliver(msg());
    expect(r).toEqual({ ok: false, kind: "reject", code: "smtp-550" });
    expect(JSON.stringify(r)).not.toMatch(/ivan|petrov|no such/);
    const b = await fakeServer({ rcpt: "451 4.3.0 try later" });
    expect(await new SmtpTransport(plain(b.port), { helo: "h.example" }).deliver(msg())).toEqual({ ok: false, kind: "retry", code: "smtp-451" });
  });

  it("письмо отклонено на DATA (554) — fail; занят сервер при знакомстве (421) и вход отклонён (535) — retry", async () => {
    const a = await fakeServer({ dataEnd: "554 5.7.1 rejected as spam" });
    expect(await new SmtpTransport(plain(a.port), { helo: "h.example" }).deliver(msg())).toEqual({ ok: false, kind: "fail", code: "smtp-554" });
    const b = await fakeServer({ greeting: "421 4.3.2 shutting down" });
    expect(await new SmtpTransport(plain(b.port), { helo: "h.example" }).deliver(msg())).toEqual({ ok: false, kind: "retry", code: "smtp-421" });
    const c = await fakeServer({ auth: "535 5.7.8 bad credentials" });
    expect(await new SmtpTransport(plain(c.port, "u:p@"), { helo: "h.example" }).deliver(msg())).toEqual({ ok: false, kind: "retry", code: "smtp-535" });
  });

  it("smtp:// без STARTTLS у сервера: ни пароль, ни письмо не уходят", async () => {
    const s = await fakeServer({ caps: ["AUTH PLAIN LOGIN"] });
    const t = new SmtpTransport(parseSmtpUrl(`smtp://user:s3cret@127.0.0.1:${s.port}`)!, { helo: "h.example" });
    expect(await t.deliver(msg())).toEqual({ ok: false, kind: "retry", code: "no-starttls" });
    expect(s.seen.join("\n")).not.toMatch(/AUTH|MAIL FROM|RCPT|DATA|s3cret/);
  });

  it("сервер молчит — timeout; порт закрыт — conn; кривое письмо — fail без обращения к серверу", async () => {
    const quiet = await fakeServer({ silent: true });
    expect(await new SmtpTransport(plain(quiet.port), { helo: "h.example", timeoutMs: 250 }).deliver(msg())).toEqual({ ok: false, kind: "retry", code: "timeout" });
    const dead = await fakeServer();
    servers.pop()!.close();
    expect(await new SmtpTransport(plain(dead.port), { helo: "h.example" }).deliver(msg())).toEqual({ ok: false, kind: "retry", code: "conn" });
    const live = await fakeServer();
    expect(await new SmtpTransport(plain(live.port), { helo: "h.example" }).deliver(msg({ subject: "a\r\nBcc: x@y.kz" }))).toEqual({ ok: false, kind: "fail", code: "message" });
    expect(live.seen).toEqual([]);
  });
});
