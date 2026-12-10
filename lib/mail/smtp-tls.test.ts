// Т7а (#1039): SMTP-транспорт по-настоящему через TLS — локальный сервер с самоподписанным сертификатом (openssl в тесте,
// в репозиторий ни сертификат, ни ключ не кладём). Проверяем: STARTTLS (587) и TLS сразу (465) доставляют письмо, пароль и
// письмо идут только после рукопожатия; сертификат, которому не доверяем, или чужое имя хоста — отказ «tls», пароль не уходит.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import net from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import tls from "node:tls";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { parseSmtpUrl, SmtpTransport } from "./smtp";
import type { Envelope } from "./transport";

function hasOpenssl(): boolean {
  try {
    execFileSync("openssl", ["version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** Самоподписанный сертификат на имя host (SAN) — в отдельной временной папке, удаляется после тестов. */
function selfSigned(dir: string, name: string, san: string): { key: string; cert: string } {
  const key = path.join(dir, `${name}.key`);
  const cert = path.join(dir, `${name}.crt`);
  execFileSync(
    "openssl",
    ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", key, "-out", cert, "-days", "2", "-subj", `/CN=${name}`, "-addext", `subjectAltName=${san}`],
    { stdio: "ignore" },
  );
  return { key: readFileSync(key, "utf8"), cert: readFileSync(cert, "utf8") };
}

interface Seen {
  /** строки команд с пометкой, шли ли они по TLS */
  lines: { line: string; secure: boolean }[];
  body: string[];
}

/**
 * Мини-сервер SMTP. mode starttls — обычное соединение и STARTTLS в EHLO; implicit — TLS с первого байта.
 * После STARTTLS сокет оборачивается в TLSSocket (isServer), диалог продолжается уже по нему.
 */
async function server(mode: "starttls" | "implicit", pem: { key: string; cert: string }) {
  const seen: Seen = { lines: [], body: [] };
  const talk = (sock: net.Socket, secure: boolean) => {
    let buf = "";
    let inData = false;
    sock.on("error", () => undefined);
    const onData = (d: Buffer) => {
      buf += d.toString("utf8");
      for (let i = buf.indexOf("\r\n"); i >= 0; i = buf.indexOf("\r\n")) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (inData) {
          if (line === ".") {
            inData = false;
            sock.write("250 2.0.0 queued\r\n");
          } else seen.body.push(line);
          continue;
        }
        seen.lines.push({ line, secure });
        const cmd = line.split(" ")[0]!.toUpperCase();
        if (cmd === "EHLO") {
          const caps = secure ? ["AUTH PLAIN"] : mode === "starttls" ? ["STARTTLS"] : [];
          sock.write(["250-tls-test", ...caps.map((c) => `250-${c}`), "250 8BITMIME"].join("\r\n") + "\r\n");
        } else if (cmd === "STARTTLS" && !secure) {
          sock.removeListener("data", onData);
          sock.write("220 2.0.0 go ahead\r\n", () => {
            const t = new tls.TLSSocket(sock, { isServer: true, key: pem.key, cert: pem.cert });
            t.on("error", () => undefined);
            talk(t, true);
          });
          return;
        } else if (cmd === "AUTH") sock.write("235 2.7.0 ok\r\n");
        else if (cmd === "MAIL" || cmd === "RCPT") sock.write("250 ok\r\n");
        else if (cmd === "DATA") {
          sock.write("354 go ahead\r\n");
          inData = true;
        } else if (cmd === "QUIT") {
          sock.write("221 bye\r\n");
          sock.end();
        } else sock.write("502 unknown\r\n");
      }
    };
    sock.on("data", onData);
  };
  const srv =
    mode === "implicit"
      ? tls.createServer({ key: pem.key, cert: pem.cert }, (s) => {
          s.write("220 tls-test ESMTP\r\n");
          talk(s, true);
        })
      : net.createServer((s) => {
          s.write("220 tls-test ESMTP\r\n");
          talk(s, false);
        });
  srv.on("tlsClientError", () => undefined);
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  return { srv, port: (srv.address() as net.AddressInfo).port, seen };
}

const msg: Envelope = {
  fromAddress: "no-reply@kniga.example",
  fromName: "Книга семьи",
  replyTo: null,
  to: "ivan.petrov@example.com",
  subject: "Код для входа: 123456",
  text: "Здравствуйте!",
  messageId: "t7a@kniga.example",
  date: new Date("2026-12-10T15:00:00Z"),
};

const PASS = "s3cret-pass";
const dir = mkdtempSync(path.join(tmpdir(), "smtp-tls-"));
let good: { key: string; cert: string };
let other: { key: string; cert: string };
const servers: { close(): void }[] = [];

describe.skipIf(!hasOpenssl())("SMTP по TLS против локального сервера (самоподписанный сертификат)", () => {
  beforeAll(() => {
    good = selfSigned(dir, "smtp-local", "IP:127.0.0.1,DNS:localhost");
    other = selfSigned(dir, "smtp-other", "DNS:mail.example.org");
  });
  afterAll(() => {
    for (const s of servers) s.close();
    rmSync(dir, { recursive: true, force: true });
  });

  const transport = (scheme: "smtp" | "smtps", port: number, ca?: string) =>
    new SmtpTransport(parseSmtpUrl(`${scheme}://robot:${PASS}@127.0.0.1:${port}`)!, { helo: "kniga.example", timeoutMs: 5_000, ...(ca ? { ca } : {}) });

  it("STARTTLS: письмо доставлено; AUTH, MAIL, RCPT и DATA — только после рукопожатия", async () => {
    const s = await server("starttls", good);
    servers.push(s.srv);
    expect(await transport("smtp", s.port, good.cert).deliver(msg)).toEqual({ ok: true });
    const cmds = s.seen.lines.map((l) => [l.line.split(" ")[0], l.secure]);
    expect(cmds.slice(0, 3)).toEqual([
      ["EHLO", false],
      ["STARTTLS", false],
      ["EHLO", true],
    ]);
    for (const c of ["AUTH", "MAIL", "RCPT", "DATA"]) expect(s.seen.lines.find((l) => l.line.startsWith(c))?.secure).toBe(true);
    expect(s.seen.lines.filter((l) => !l.secure).some((l) => l.line.includes(Buffer.from(PASS).toString("base64").slice(0, 8)))).toBe(false);
    expect(s.seen.body.join("\n")).toContain("Message-ID: <t7a@kniga.example>");
  });

  it("TLS сразу (smtps, 465): письмо доставлено, всё по TLS", async () => {
    const s = await server("implicit", good);
    servers.push(s.srv);
    expect(await transport("smtps", s.port, good.cert).deliver(msg)).toEqual({ ok: true });
    expect(s.seen.lines.length).toBeGreaterThan(3);
    expect(s.seen.lines.every((l) => l.secure)).toBe(true);
  });

  it("сертификату не доверяем (системные корни) — отказ «tls» с повтором; пароль и письмо не ушли", async () => {
    for (const mode of ["starttls", "implicit"] as const) {
      const s = await server(mode, good);
      servers.push(s.srv);
      const r = await transport(mode === "implicit" ? "smtps" : "smtp", s.port).deliver(msg);
      expect(r).toEqual({ ok: false, kind: "retry", code: "tls" });
      expect(s.seen.lines.some((l) => /^(AUTH|MAIL|RCPT|DATA)/.test(l.line))).toBe(false);
    }
  });

  it("сертификат на другое имя хоста — отказ «tls», пароль не ушёл", async () => {
    const s = await server("starttls", other);
    servers.push(s.srv);
    expect(await transport("smtp", s.port, other.cert).deliver(msg)).toEqual({ ok: false, kind: "retry", code: "tls" });
    expect(s.seen.lines.some((l) => l.line.startsWith("AUTH"))).toBe(false);
  });
});
