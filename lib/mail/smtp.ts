// S1в (#977): SMTP-транспорт без зависимостей — node:net и node:tls (ADR: не тянем nodemailer ради одного письма за раз).
// Что умеет: smtp:// (порт 587, STARTTLS обязателен), smtps:// (порт 465, TLS сразу), AUTH PLAIN / LOGIN, одно письмо за соединение,
// текст UTF-8 в base64, тема и подпись отправителя — кодированные слова (RFC 2047), точки в начале строки удваиваются (RFC 5321 §4.5.2).
// Чего не умеет и не должен: вложения, HTML, пул соединений, SMTPUTF8 (адрес получателя — ASCII, домен в punycode).
// Безопасность: пароль уходит только по TLS (исключение — smtp+plain:// и только для localhost: локальный ловец почты);
// сертификат всегда проверяется; текст ответа сервера наружу не уходит (в нём бывает адрес) — только код «smtp-421».
// Чистый модуль без окружения и server-only: настройки и приветствие приходят параметрами.
import net from "node:net";
import tls from "node:tls";
import type { Delivery, Envelope, Transport } from "./transport";
import { recipientAddress, safeAddress } from "./transport";

export interface SmtpConfig {
  host: string;
  port: number;
  /** implicit — TLS сразу (smtps); starttls — обычное соединение, потом обязательный STARTTLS; none — без шифрования (только localhost). */
  tlsMode: "implicit" | "starttls" | "none";
  user: string | null;
  pass: string | null;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

/**
 * SMTP_URL: «smtp://логин:пароль@хост:587» (STARTTLS), «smtps://логин:пароль@хост:465» (TLS сразу),
 * «smtp+plain://127.0.0.1:1025» (без шифрования — только localhost). Логин и пароль — в процентной кодировке (@ → %40).
 */
export function parseSmtpUrl(raw: string | undefined | null): SmtpConfig | null {
  const v = raw?.trim();
  if (!v) return null;
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host) return null;
  let tlsMode: SmtpConfig["tlsMode"];
  let port: number;
  if (u.protocol === "smtps:") [tlsMode, port] = ["implicit", 465];
  else if (u.protocol === "smtp:") [tlsMode, port] = ["starttls", 587];
  else if (u.protocol === "smtp+plain:" && LOCAL_HOSTS.has(host)) [tlsMode, port] = ["none", 25];
  else return null;
  if (u.port) port = Number(u.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  try {
    return { host, port, tlsMode, user: u.username ? decodeURIComponent(u.username) : null, pass: u.password ? decodeURIComponent(u.password) : null };
  } catch {
    return null;
  }
}

// ── письмо ──

const CRLF = "\r\n";

/** Значение заголовка без управляющих символов: перевод строки в теме или адресе — подмена заголовков. */
function header(value: string): string {
  // eslint-disable-next-line no-control-regex -- именно управляющие символы здесь и запрещены
  if (/[\u0000-\u001f\u007f]/.test(value)) throw new Error("header");
  return value;
}

/** RFC 2047: «=?UTF-8?B?…?=» кусками, чтобы строка заголовка не превышала 76 знаков; куски режем по символам, не по байтам. */
export function encodeWords(text: string): string {
  header(text);
  if (/^[\x20-\x7e]*$/.test(text) && !text.includes("=?")) return text;
  const words: string[] = [];
  let cur = "";
  for (const ch of text) {
    if (Buffer.byteLength(cur + ch, "utf8") > 42) {
      words.push(cur);
      cur = "";
    }
    cur += ch;
  }
  if (cur) words.push(cur);
  return words.map((w) => `=?UTF-8?B?${Buffer.from(w, "utf8").toString("base64")}?=`).join(`${CRLF} `);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Date по RFC 5322 в UTC: «Thu, 10 Dec 2026 15:22:00 +0000». */
export function mailDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${DAYS[d.getUTCDay()]}, ${p(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} +0000`;
}

/**
 * Т15 (#1179): `List-Unsubscribe: <mailto:…>, <https://…>` + `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 2369, RFC 8058) —
 * только у напоминаний. Длинный заголовок переносится после запятой (строка ≤ 78 знаков по возможности, продолжение — с пробела).
 */
function unsubscribeHeaders(m: Envelope): string[] {
  const u = m.unsubscribe;
  if (!u) return [];
  const https = header(u.https);
  if (/[<>\s]/.test(https) || !https.startsWith("https://")) throw new Error("unsubscribe");
  const mailto = u.mailto ? header(u.mailto) : null;
  if (mailto && (/[<>\s]/.test(mailto) || !mailto.startsWith("mailto:"))) throw new Error("unsubscribe");
  const parts = [...(mailto ? [`<${mailto}>`] : []), `<${https}>`];
  return [`List-Unsubscribe: ${parts.join(`,${CRLF} `)}`, "List-Unsubscribe-Post: List-Unsubscribe=One-Click"];
}

/** Всё письмо для DATA: заголовки + тело (base64 по 76 знаков), строки через CRLF, без завершающей «.». */
export function buildMessage(m: Envelope): string {
  const from = safeAddress(m.fromAddress);
  const to = recipientAddress(m.to);
  const replyTo = m.replyTo ? safeAddress(m.replyTo) : null;
  if (!from || !to || (m.replyTo && !replyTo)) throw new Error("address");
  const name = encodeWords(m.fromName.replace(/["\\]/g, ""));
  const b64 = (s: string) => Buffer.from(s.replace(/\r?\n/g, CRLF), "utf8").toString("base64").match(/.{1,76}/g) ?? [];
  // v3: multipart/alternative, текст первым (RFC 2046 §5.1.4). В base64 нет «_» и «=_», граница с телом не совпадёт.
  const boundary = `=_ks_${header(m.messageId).replace(/[^A-Za-z0-9]/g, "").slice(0, 40)}`;
  const part = (type: string, body: string) => [`--${boundary}`, `Content-Type: ${type}; charset=utf-8`, "Content-Transfer-Encoding: base64", "", ...b64(body)];
  const lines = [
    `Date: ${mailDate(m.date)}`,
    `From: ${/^[\x20-\x7e]*$/.test(m.fromName) ? `"${header(m.fromName.replace(/["\\]/g, ""))}"` : name} <${from}>`,
    `To: <${to}>`,
    ...(replyTo ? [`Reply-To: <${replyTo}>`] : []),
    `Subject: ${encodeWords(m.subject)}`,
    `Message-ID: <${header(m.messageId)}>`,
    "MIME-Version: 1.0",
    ...(m.html
      ? [`Content-Type: multipart/alternative; boundary="${boundary}"`]
      : ["Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: base64"]),
    "Auto-Submitted: auto-generated",
    "X-Auto-Response-Suppress: All",
    ...unsubscribeHeaders(m),
    "",
    ...(m.html ? [...part("text/plain", m.text), ...part("text/html", m.html), `--${boundary}--`] : b64(m.text)),
  ];
  return lines.join(CRLF) + CRLF;
}

// ── сессия ──

type Kind = "retry" | "reject" | "fail";
class SmtpFail extends Error {
  constructor(
    readonly kind: Kind,
    readonly code: string,
  ) {
    super(code);
  }
}

interface Reply {
  code: number;
  lines: string[];
}

/** Ошибка сети → код без текста системы (в нём бывает адрес сервера). */
function netFail(e: unknown): SmtpFail {
  const c = String((e as { code?: unknown })?.code ?? "");
  if (/^(ERR_TLS|ERR_SSL|CERT_|DEPTH_ZERO|SELF_SIGNED|UNABLE_TO_|HOSTNAME_MISMATCH|ERR_OSSL)/.test(c)) return new SmtpFail("retry", "tls");
  if (c === "ECONNREFUSED" || c === "ENOTFOUND" || c === "EAI_AGAIN" || c === "EHOSTUNREACH" || c === "ENETUNREACH") return new SmtpFail("retry", "conn");
  return new SmtpFail("retry", "net");
}

/** Разбор ответов сервера по строкам: «250-…» продолжает ответ, «250 …» завершает. */
class Wire {
  private text = "";
  private cur: Reply | null = null;
  private ready: Reply[] = [];
  private waiting: { ok(r: Reply): void; bad(e: Error): void }[] = [];
  private failure: Error | null = null;

  constructor(
    public socket: net.Socket,
    private onFail: () => void,
  ) {
    this.hook(socket);
  }

  hook(s: net.Socket) {
    this.socket = s;
    s.on("data", (b: Buffer) => this.feed(b.toString("utf8")));
    s.on("error", (e) => this.fail(netFail(e)));
    s.on("close", () => this.fail(new SmtpFail("retry", "closed")));
  }

  private feed(chunk: string) {
    this.text += chunk;
    if (this.text.length > 64_000) return this.fail(new SmtpFail("retry", "overflow"));
    let i: number;
    while ((i = this.text.indexOf("\n")) >= 0) {
      const line = this.text.slice(0, i).replace(/\r$/, "");
      this.text = this.text.slice(i + 1);
      const m = /^(\d{3})([ -])(.*)$/.exec(line);
      if (!m) continue;
      const code = Number(m[1]);
      if (!this.cur) this.cur = { code, lines: [] };
      this.cur.lines.push(m[3]!);
      if (m[2] === " ") {
        const r = this.cur;
        this.cur = null;
        const w = this.waiting.shift();
        if (w) w.ok(r);
        else this.ready.push(r);
      }
    }
  }

  fail(e: Error) {
    if (this.failure) return;
    this.failure = e;
    this.onFail();
    for (const w of this.waiting.splice(0)) w.bad(e);
  }

  read(): Promise<Reply> {
    const r = this.ready.shift();
    if (r) return Promise.resolve(r);
    if (this.failure) return Promise.reject(this.failure);
    return new Promise((ok, bad) => this.waiting.push({ ok, bad }));
  }

  write(line: string) {
    this.socket.write(line);
  }
}

/** Что делать с ответом сервера, зависит от этапа: отказ на получателе — адрес не принят, остальное — сервер или письмо. */
type Phase = "setup" | "rcpt" | "data";
function check(r: Reply, ok: readonly number[], phase: Phase): void {
  if (ok.includes(r.code)) return;
  const code = `smtp-${r.code}`;
  if (r.code >= 500 && phase === "rcpt") throw new SmtpFail("reject", code);
  if (r.code >= 500 && phase === "data") throw new SmtpFail("fail", code);
  throw new SmtpFail("retry", code);
}

function openSocket(cfg: SmtpConfig, ca?: string): Promise<net.Socket> {
  return new Promise((ok, bad) => {
    const s =
      cfg.tlsMode === "implicit"
        ? tls.connect({ host: cfg.host, port: cfg.port, servername: net.isIP(cfg.host) ? undefined : cfg.host, ...(ca ? { ca } : {}) })
        : net.connect({ host: cfg.host, port: cfg.port });
    s.once(cfg.tlsMode === "implicit" ? "secureConnect" : "connect", () => ok(s));
    s.once("error", (e) => bad(netFail(e)));
  });
}

function upgrade(raw: net.Socket, host: string, ca?: string): Promise<tls.TLSSocket> {
  return new Promise((ok, bad) => {
    const s = tls.connect({ socket: raw, servername: net.isIP(host) ? undefined : host, ...(ca ? { ca } : {}) });
    s.once("secureConnect", () => ok(s));
    s.once("error", (e) => bad(netFail(e)));
  });
}

export class SmtpTransport implements Transport {
  readonly name = "smtp" as const;
  constructor(
    private cfg: SmtpConfig,
    private o: {
      /** имя в EHLO — домен отправителя */ helo: string;
      timeoutMs?: number;
      /**
       * Т7а (#1039): корневой сертификат, которому доверять ВМЕСТО системных (PEM) — только тесты с локальным самоподписанным
       * сервером. Проверка сертификата и имени хоста не отключается никогда; из окружения не задаётся.
       */
      ca?: string;
    },
  ) {}

  async deliver(msg: Envelope): Promise<Delivery> {
    let data: string;
    try {
      data = buildMessage(msg);
    } catch {
      return { ok: false, kind: "fail", code: "message" };
    }
    const from = safeAddress(msg.fromAddress)!;
    const to = recipientAddress(msg.to)!;
    try {
      await this.session(from, to, data);
      return { ok: true };
    } catch (e) {
      return e instanceof SmtpFail ? { ok: false, kind: e.kind, code: e.code } : { ok: false, kind: "retry", code: "net" };
    }
  }

  private async session(from: string, to: string, data: string): Promise<void> {
    const cfg = this.cfg;
    let wire: Wire | null = null;
    let timer: NodeJS.Timeout | undefined;
    const kill = () => {
      clearTimeout(timer);
      wire?.socket.destroy();
    };
    const timedOut = new Promise<never>((_, bad) => {
      timer = setTimeout(() => bad(new SmtpFail("retry", "timeout")), this.o.timeoutMs ?? 20_000);
    });
    const run = async (): Promise<void> => {
      const first = await openSocket(cfg, this.o.ca);
      wire = new Wire(first, () => undefined);
      const w = wire;
      const say = async (line: string, ok: readonly number[], phase: Phase = "setup") => {
        w.write(line + CRLF);
        const r = await w.read();
        check(r, ok, phase);
        return r;
      };
      check(await w.read(), [220], "setup");
      let caps = (await say(`EHLO ${this.o.helo}`, [250])).lines.map((l) => l.toUpperCase());
      if (cfg.tlsMode === "starttls") {
        if (!caps.includes("STARTTLS")) throw new SmtpFail("retry", "no-starttls"); // без шифрования ни пароль, ни письмо не отдаём
        await say("STARTTLS", [220]);
        const raw = w.socket;
        raw.removeAllListeners("data");
        raw.removeAllListeners("close");
        raw.removeAllListeners("error");
        raw.on("error", () => undefined);
        const secure = await upgrade(raw, cfg.host, this.o.ca);
        w.hook(secure);
        caps = (await say(`EHLO ${this.o.helo}`, [250])).lines.map((l) => l.toUpperCase());
      }
      if (cfg.user !== null && cfg.pass !== null) {
        const auth = caps.find((l) => l.startsWith("AUTH ") || l.startsWith("AUTH="));
        if (!auth) throw new SmtpFail("retry", "no-auth");
        const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
        if (/\bPLAIN\b/.test(auth)) await say(`AUTH PLAIN ${b64(`\0${cfg.user}\0${cfg.pass}`)}`, [235]);
        else if (/\bLOGIN\b/.test(auth)) {
          await say("AUTH LOGIN", [334]);
          await say(b64(cfg.user), [334]);
          await say(b64(cfg.pass), [235]);
        } else throw new SmtpFail("retry", "no-auth");
      }
      await say(`MAIL FROM:<${from}>`, [250]);
      await say(`RCPT TO:<${to}>`, [250, 251], "rcpt");
      await say("DATA", [354], "data");
      w.write(`${data.replace(/^\./gm, "..")}.${CRLF}`);
      check(await w.read(), [250], "data");
      // письмо принято; вежливо прощаемся и дожидаемся отправки QUIT (ответа не ждём — оно уже у сервера)
      await new Promise<void>((done) => w.socket.end(`QUIT${CRLF}`, () => done()));
    };
    try {
      await Promise.race([run(), timedOut]);
    } finally {
      kill();
    }
  }
}
