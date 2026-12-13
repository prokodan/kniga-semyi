import { afterEach, describe, expect, it, vi } from "vitest";
import { TransportMailer, type DeliverDeps } from "../deliver";
import { render, type MailTemplate } from "../port";
import { buildMessage } from "../smtp";
import type { Envelope, Transport } from "../transport";
import { renderV3, RU_ONLY } from "./content";
import { sampleParams } from "./samples";

vi.mock("server-only", () => ({}));

const ORIGIN = "https://example.kz";
const samples = sampleParams(ORIGIN);
const ALL = Object.keys(samples) as MailTemplate[];
const CASES = ALL.flatMap((t) => (["ru", "en"] as const).map((lang) => [t, lang] as const));
const CODE_MAIL: MailTemplate[] = ["login_code", "email_change_code"];
const NO_BUTTON: MailTemplate[] = ["login_code", "email_change_code", "email_changed", "owner_claimed", "receipt"];

const envelope = (o: Partial<Envelope> = {}): Envelope => ({
  fromAddress: "no-reply@example.kz",
  fromName: "Книга семьи",
  replyTo: null,
  to: "a@example.com",
  subject: "Тема",
  text: "Привет",
  messageId: "1234-abcd@example.kz",
  date: new Date("2027-01-01T00:00:00Z"),
  ...o,
});

describe("письма v3: все шаблоны", () => {
  it.each(CASES)("%s (%s): тема, текст, HTML без внешнего, ≤ 600, ссылки абсолютные", (t, lang) => {
    const m = renderV3(t, samples[t], { origin: ORIGIN, lang });
    expect(m.subject).toBeTruthy();
    expect(m.text.length).toBeGreaterThan(50);
    expect(m.text).not.toMatch(/<[a-z!/]/i);
    expect(m.text).not.toContain("undefined");
    expect(m.html).not.toContain("undefined");
    // без внешних шрифтов, стилей и скриптов
    expect(m.html).not.toMatch(/<script|<link|@import|@font-face|fonts\.googleapis|url\(/i);
    // ширина ≤ 600: фиксированные ширины в атрибутах и max-width
    const widths = [...m.html.matchAll(/(?:max-width:|\swidth=")(\d+)(?!%)/g)].map((x) => Number(x[1]));
    expect(widths.length).toBeGreaterThan(0);
    for (const w of widths) expect(w).toBeLessThanOrEqual(600);
    // все ссылки и картинки абсолютные
    for (const [, url] of m.html.matchAll(/\s(?:href|src)="([^"]*)"/g)) expect(url).toMatch(/^(https:\/\/|mailto:)/);
    expect(m.html).toContain("prefers-color-scheme: dark");
    expect(m.html).toContain('name="color-scheme"');
    expect(m.html).toContain("help@memoroots.com");
    expect(m.text).toContain("help@memoroots.com");
    // язык и «что дальше» 2–3 пункта
    const real = RU_ONLY.has(t) ? "ru" : lang;
    expect(m.html).toContain(`<html lang="${real}">`);
    expect(m.text).toContain(real === "en" ? "What's next:" : "Что дальше:");
    expect(m.text.match(/^\d\. /gm)?.length).toBeGreaterThanOrEqual(2);
    expect(m.text.match(/^\d\. /gm)?.length).toBeLessThanOrEqual(3);
  });

  it("новых ссылок не появляется: кнопка — только из params, в письмах с кодом ссылок входа нет", () => {
    for (const t of ALL) {
      const m = renderV3(t, samples[t], { origin: ORIGIN });
      const url = (samples[t] as { url?: string }).url;
      const hrefs = [...m.html.matchAll(/href="(https:[^"]*)"/g)].map((x) => x[1]!.replace(/&amp;/g, "&"));
      if (NO_BUTTON.includes(t)) expect(hrefs, t).toEqual([]);
      else expect(hrefs, t).toContain(url);
      for (const h of hrefs) expect(h.startsWith(ORIGIN), h).toBe(true);
    }
    for (const t of CODE_MAIL) expect(renderV3(t, samples[t], { origin: ORIGIN }).text).not.toMatch(/https?:\/\//);
  });

  it("код — в тексте и HTML, в preheader его нет", () => {
    const m = renderV3("login_code", samples.login_code, { origin: ORIGIN });
    expect(m.text).toContain("482913");
    expect(m.html).toContain("482913");
    expect(m.html.match(/mso-hide:all[^>]*>([^<]*)</)![1]).not.toContain("482913");
    // ru — тема прежняя
    expect(m.subject).toBe(render("login_code", samples.login_code).subject);
  });

  it("отписка и «Настроить письма» — у писем цикла", () => {
    const m = renderV3("lc_inactive", samples.lc_inactive, { origin: ORIGIN });
    expect(m.unsubscribeUrl).toBe(samples.lc_inactive.unsubscribeUrl);
    expect(m.html).toContain(`href="${ORIGIN}/account"`);
    expect(m.html).toContain("Отписаться от напоминаний");
    expect(renderV3("lc_welcome", samples.lc_welcome, { origin: ORIGIN }).html).not.toContain("Отписаться");
    expect(renderV3("receipt", samples.receipt, { origin: ORIGIN }).html).not.toContain("Настроить письма");
  });

  it("параметры экранируются", () => {
    const m = renderV3("owner_claimed", { masked: '<img src=x onerror="1">' }, { origin: ORIGIN });
    expect(m.html).not.toContain("<img src=x");
    expect(m.html).toContain("&lt;img src=x");
  });

  it("без адреса сайта: ни картинок, ни относительных ссылок", () => {
    const m = renderV3("lc_welcome", { url: "/login?next=x" }, { origin: null });
    expect(m.html).not.toContain("<img");
    expect(m.html).not.toContain('href="/');
    expect(m.html).toContain("Книга семьи");
  });
});

describe("SMTP: HTML и текст", () => {
  it("без html — прежний text/plain", () => {
    const raw = buildMessage(envelope());
    expect(raw).toContain("Content-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\nAuto-Submitted");
    expect(raw).not.toContain("multipart");
    expect(raw.endsWith(`\r\n\r\n${Buffer.from("Привет").toString("base64")}\r\n`)).toBe(true);
  });

  it("с html — multipart/alternative: сначала текст, потом HTML", () => {
    const raw = buildMessage(envelope({ html: "<p>Привет</p>" }));
    const boundary = /boundary="([^"]+)"/.exec(raw)![1]!;
    const parts = raw.split(`--${boundary}`);
    expect(parts).toHaveLength(4);
    expect(parts[1]).toContain("Content-Type: text/plain");
    expect(parts[2]).toContain("Content-Type: text/html");
    expect(parts[2]).toContain(Buffer.from("<p>Привет</p>").toString("base64"));
    expect(parts[3]).toBe("--\r\n");
  });
});

describe("флаг design_v3", () => {
  const transport = () => {
    const sent: Envelope[] = [];
    const t: Transport = { name: "smtp", deliver: async (m) => (sent.push(m), { ok: true }) };
    return { sent, t };
  };
  const deps = (t: Transport): DeliverDeps => ({
    transport: t,
    sender: { address: "no-reply@example.kz", name: "Книга семьи" },
    replyTo: null,
    log: null,
    toHmac: () => null,
    note: () => undefined,
  });

  it("без render (флаг выключен) — письмо байт в байт как раньше: тот же текст и нет html", async () => {
    for (const t of ALL) {
      const x = transport();
      await new TransportMailer(deps(x.t)).send(t, "a@example.com", samples[t] as never);
      const old = render(t, samples[t] as never);
      expect(x.sent[0]!.subject, t).toBe(old.subject);
      expect(x.sent[0]!.text, t).toBe(old.text);
      expect("html" in x.sent[0]!, t).toBe(false);
      expect(old.html).toBeUndefined();
    }
  });

  it("с render — html и текст v3", async () => {
    const x = transport();
    const d: DeliverDeps = { ...deps(x.t), render: (t, p) => renderV3(t, p, { origin: ORIGIN }) };
    await new TransportMailer(d).send("lc_welcome", "a@example.com", samples.lc_welcome);
    expect(x.sent[0]!.html).toContain("<!doctype html>");
    expect(x.sent[0]!.text).toContain("Что дальше:");
  });

  describe("проводка getMailer / deliverDeps", () => {
    afterEach(() => vi.unstubAllEnvs());
    const smtp = () => {
      vi.stubEnv("MAIL_DRIVER", "smtp");
      vi.stubEnv("MAIL_FROM", "no-reply@example.kz");
      vi.stubEnv("SMTP_URL", "smtp://u:p@smtp.example.kz:587");
    };

    it("выключен — своего render нет", async () => {
      smtp();
      vi.stubEnv("FLAGS_ON", "none");
      const { deliverDeps } = await import("../index");
      expect(deliverDeps()!.render).toBeUndefined();
    });

    it("включён — письма v3; без i18n_v1 — по-русски", async () => {
      smtp();
      vi.stubEnv("FLAGS_ON", "design_v3");
      vi.stubEnv("APP_ORIGIN", ORIGIN);
      const { deliverDeps } = await import("../index");
      const m = await deliverDeps()!.render!("login_code", samples.login_code);
      expect(m.html).toContain(`${ORIGIN}/brand/mail-emblem-light.png`);
      expect(m.lang).toBe("ru");
    });
  });
});
