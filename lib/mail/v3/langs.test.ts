// Ф2 (#1198, флаг i18n_v1): письма на языке семьи — шесть языков. ru и en — прежние строки (байт в байт, остальные тесты
// v3.test.ts); здесь — kk / ko / uk / tr: тема, заголовок, шаги, помощь и подписи на языке письма, даты чека, удаления и архива —
// по значению на языке письма; в журнале и логе доставки — только хэш адреса, без адреса и кода.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { TransportMailer, type DeliverDeps } from "../deliver";
import { MemoryMailLog } from "../log";
import type { MailTemplate } from "../port";
import type { Envelope, Transport } from "../transport";
import { mailLang, MAIL_LANGS, parseMailDate, renderV3, RU_ONLY } from "./content";
import { sampleParams } from "./samples";

const ORIGIN = "https://example.kz";
const samples = sampleParams(ORIGIN);
const ALL = Object.keys(samples) as MailTemplate[];
const OTHER = ["kk", "ko", "uk", "tr"] as const;
const STEPS = { kk: "Әрі қарай:", ko: "다음 단계:", uk: "Що далі:", tr: "Sırada ne var:" } as const;
const BRAND = { kk: "Отбасы кітабы", ko: "가족의 책", uk: "Книга родини", tr: "Aile Kitabı" } as const;

describe("письма v3 на kk / ko / uk / tr", () => {
  it.each(ALL.flatMap((t) => OTHER.map((lang) => [t, lang] as const)))("%s (%s): язык письма, тема и текст не русские", (t, lang) => {
    const m = renderV3(t, samples[t], { origin: ORIGIN, lang });
    const ru = renderV3(t, samples[t], { origin: ORIGIN, lang: "ru" });
    if (RU_ONLY.has(t)) {
      expect(m.lang).toBe("ru");
      return;
    }
    expect(m.lang).toBe(lang);
    expect(m.html).toContain(`<html lang="${lang}">`);
    expect(m.text).toContain(STEPS[lang]);
    expect(m.text).toContain(BRAND[lang]);
    expect(m.text).not.toContain("undefined");
    expect(m.subject).not.toBe(ru.subject);
    // ни одной строки русского письма (кроме кода, ссылок и данных из параметров)
    const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter((x) => /[А-Яа-яЁё]{4}/.test(x));
    const same = lines(m.text).filter((x) => lines(ru.text).includes(x) && !x.includes("Пример позиции"));
    expect(same).toEqual([]);
    // ko и tr — без кириллицы, кроме данных параметров (позиция чека, которой нет в каталоге)
    if (lang === "ko" || lang === "tr") expect(m.text.replace("Пример позиции", "")).not.toMatch(/[А-Яа-яЁё]/);
  });

  it("даты чека, удаления и архива — по значению на языке письма; русские — как пришли", () => {
    expect(parseMailDate("8 января 2027 г.")?.toISOString()).toBe("2027-01-08T12:00:00.000Z");
    expect(parseMailDate("05.01.2027")?.toISOString()).toBe("2027-01-05T12:00:00.000Z");
    expect(parseMailDate("скоро")).toBeNull();
    expect(renderV3("deletion_scheduled", samples.deletion_scheduled, { origin: ORIGIN, lang: "en" }).subject).toContain("8 January 2027");
    expect(renderV3("export_ready", samples.export_ready, { origin: ORIGIN, lang: "tr" }).text).toContain("8 Ocak 2027");
    expect(renderV3("receipt", { ...samples.receipt, paidOn: "05.01.2027" }, { origin: ORIGIN, lang: "ko" }).text).toContain("2027년 1월 5일");
    expect(renderV3("deletion_scheduled", samples.deletion_scheduled, { origin: ORIGIN, lang: "ru" }).subject).toContain("8 января 2027 г.");
  });

  it("позиции чека — по каталогу на языке письма; скидка — своей подписью", () => {
    const p = { ...samples.receipt, lines: [{ title: "Цифровая · Стандарт", amountKzt: 12900 }], discountKzt: 500, discountLabel: "Скидка по промокоду" };
    const en = renderV3("receipt", p, { origin: ORIGIN, lang: "en" }).text;
    expect(en).toContain("Digital · Standard");
    expect(en).toContain("Promo code discount");
    expect(renderV3("receipt", p, { origin: ORIGIN, lang: "ru" }).text).toContain("Цифровая · Стандарт");
  });

  it("язык интерфейса → язык письма: шесть языков, другой — ru", () => {
    expect(MAIL_LANGS).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    for (const l of MAIL_LANGS) expect(mailLang(l)).toBe(l);
    expect(mailLang("de")).toBe("ru");
    expect(mailLang(null)).toBe("ru");
  });

  it("письмо с кодом на kk: в журнале и логе — хэш адреса, без адреса и кода; код — только в самом письме", async () => {
    const ADDR = "anna.kim@mail.ru";
    const HMAC = "ab".repeat(32);
    const sent: Envelope[] = [];
    const notes: string[] = [];
    const log = new MemoryMailLog();
    const transport: Transport = {
      name: "smtp",
      async deliver(msg) {
        sent.push(msg);
        return { ok: true };
      },
    };
    const deps: DeliverDeps = {
      transport,
      sender: { address: "no-reply@kniga.example", name: "Книга семьи" },
      replyTo: null,
      log,
      toHmac: () => HMAC,
      note: (l) => notes.push(l),
      now: () => new Date("2026-12-20T10:00:00Z"),
      render: (template, params) => renderV3(template, params, { origin: ORIGIN, lang: "kk" }),
    };
    expect(await new TransportMailer(deps).send("login_code", ADDR, { code: "483920", minutes: 10, purpose: "login" })).toEqual({});
    expect(sent[0]!.subject).toContain("483920");
    expect(sent[0]!.text).toContain("Кіру коды");
    expect(log.rows[0]).toMatchObject({ template: "login_code", to_hmac: HMAC, status: "sent" });
    const dump = JSON.stringify(log.rows) + notes.join("\n");
    expect(dump).not.toMatch(/anna|mail\.ru|483920/);
  });
});
