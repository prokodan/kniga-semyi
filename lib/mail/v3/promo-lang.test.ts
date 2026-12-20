// Х-финал (#1650, флаг i18n_v1): письма с промокодом и наградой носителю — на языке получателя, 6 языков. ru — байт в байт как
// до правки (хэши сняты с HEAD до изменений); на других языках — ни одной русской строки, «на что действует» по значению (scope),
// позиция чека — по SKU строки заказа.
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { MAIL_LANGS, renderV3, type MailLang } from "./content";
import { sampleParams } from "./samples";

const ORIGIN = "https://example.kz";
const samples = sampleParams(ORIGIN);
const OTHER = MAIL_LANGS.filter((l) => l !== "ru") as Exclude<MailLang, "ru">[];
const hash = (m: { subject: string; text: string; html: string }) => createHash("sha256").update(`${m.subject}\n${m.text}\n${m.html}`).digest("hex").slice(0, 16);
const ru = (t: "promo_code" | "reviewer_reward" | "receipt", p: unknown) => renderV3(t, p as never, { origin: ORIGIN, lang: "ru" });
const cyr = (s: string) => /[А-Яа-яЁё]/.test(s);

describe("Х-финал: ru-путь писем с кодом не изменился", () => {
  it("promo_code, reviewer_reward и чек по-русски — байт в байт (scope и sku на ru не влияют)", () => {
    const promo = samples.promo_code;
    expect(hash(ru("promo_code", promo))).toBe("fc4d94c3f5580050");
    expect(hash(ru("promo_code", { ...promo, until: null }))).toBe("01722529aa89fb0a");
    const rw = samples.reviewer_reward;
    expect(hash(ru("reviewer_reward", rw))).toBe("1705a1e5a1ae43b2");
    expect(hash(ru("reviewer_reward", { ...rw, sessions: 3, label: "100 %", what: "цифровая книга «Стандарт»" }))).toBe("83b8ca60e07d6a31");
    expect(hash(ru("receipt", samples.receipt))).toBe("03c5b569f5e2d28c");
    // SKU строки чека по-русски ничего не меняет
    const withSku = { ...samples.receipt, lines: samples.receipt.lines.map((l) => ({ ...l, sku: "book.digital.standard" })) };
    expect(ru("receipt", withSku).text).toBe(ru("receipt", samples.receipt).text);
  });
});

describe("Х-финал: промокод и награда на языке получателя", () => {
  it.each(OTHER.flatMap((l) => (["promo_code", "reviewer_reward"] as const).map((t) => [t, l] as const)))("%s (%s): язык, тема и текст не русские", (t, lang) => {
    const m = renderV3(t, samples[t] as never, { origin: ORIGIN, lang });
    const r = ru(t, samples[t]);
    expect(m.lang).toBe(lang);
    expect(m.html).toContain(`<html lang="${lang}">`);
    expect(m.subject).not.toBe(r.subject);
    expect(m.text).not.toContain("undefined");
    expect(m.text).toContain("ABCDE-FGHJK"); // код — в самом письме
    // ни одной русской строки: ru-текст целиком отсутствует; у ko и tr кириллицы нет вовсе
    const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter((x) => /[А-Яа-яЁё]{4}/.test(x));
    expect(lines(m.text).filter((x) => lines(r.text).includes(x))).toEqual([]);
    if (lang === "ko" || lang === "tr") expect(cyr(m.text) || cyr(m.subject)).toBe(false);
    // kk и uk — кириллица, но не русская фраза награды / промокода
    expect(m.text).not.toContain("Здравствуйте");
    expect(m.text).not.toContain("Код работает один раз");
  });

  it("«на что действует» — по значению: группы, SKU, всё, подарок; без scope (старое письмо) — как пришла", () => {
    const p = samples.promo_code;
    const en = (scope?: unknown) => renderV3("promo_code", { ...p, scope } as never, { origin: ORIGIN, lang: "en" }).text;
    expect(en({ skus: ["book.digital", "extra.lang", "extra.tale2"] })).toContain("digital book plans, book language, fairy tale");
    expect(en({ skus: [] })).toContain("all purchases");
    expect(en({ skus: ["book.digital.standard"] })).toContain("Digital · Standard");
    expect(en({ gift: "book.digital.standard" })).toContain("book as a gift: Digital · Standard");
    expect(en(undefined)).toContain(p.what);
    // ko: SKU — название каталога на корейском
    expect(renderV3("promo_code", { ...p, scope: { gift: "book.print.standard" } } as never, { origin: ORIGIN, lang: "ko" }).text).toMatch(/인쇄/);
  });

  it("срок действия — на языке письма; нет срока — своя строка", () => {
    const p = samples.promo_code; // until: «8 января 2027 г.»
    expect(renderV3("promo_code", p, { origin: ORIGIN, lang: "en" }).text).toContain("valid until 8 January 2027");
    expect(renderV3("promo_code", p, { origin: ORIGIN, lang: "tr" }).text).toContain("8 Ocak 2027");
    expect(renderV3("promo_code", p, { origin: ORIGIN, lang: "ko" }).text).toContain("2027년 1월 8일");
    expect(renderV3("promo_code", { ...p, until: null }, { origin: ORIGIN, lang: "uk" }).text).toContain("Строку в коду немає");
  });

  it("награда: одна сессия — −50 %, три — цифровая «Стандарт»; название награды — по sessions, не из русской строки", () => {
    const p = samples.reviewer_reward;
    const one = renderV3("reviewer_reward", p, { origin: ORIGIN, lang: "en" }).text;
    expect(one).toContain("plans, book language and fairy tale (print not included)");
    expect(one).toContain("For three accepted reviews");
    const full = renderV3("reviewer_reward", { ...p, sessions: 3, label: "100 %", what: "цифровая книга «Стандарт»" }, { origin: ORIGIN, lang: "kk" }).text;
    expect(full).toContain("100 %");
    expect(full).toContain("Бұл үш қабылданған тексеру үшін сыйлық");
    expect(full).not.toContain("цифровая");
  });

  it("позиция чека: SKU строки заказа даёт название на языке письма, суффикс «доплата с …» не тянется", () => {
    const p = {
      ...samples.receipt,
      lines: [{ title: "Цифровая · Полная — доплата с «Стандарт»", amountKzt: 9000, sku: "book.digital.full" }],
    };
    for (const lang of OTHER) {
      const t = renderV3("receipt", p, { origin: ORIGIN, lang }).text;
      expect(t, lang).not.toContain("доплата");
      if (lang === "ko" || lang === "tr") expect(cyr(t), lang).toBe(false);
    }
    expect(renderV3("receipt", p, { origin: ORIGIN, lang: "en" }).text).toContain("Digital · Complete");
    // без sku (старый заказ) — по русскому названию каталога, как раньше; неизвестное — как в заказе
    expect(renderV3("receipt", { ...samples.receipt, lines: [{ title: "Цифровая · Стандарт", amountKzt: 1 }] }, { origin: ORIGIN, lang: "en" }).text).toContain("Digital · Standard");
    expect(renderV3("receipt", { ...samples.receipt, lines: [{ title: "Пример позиции", amountKzt: 1 }] }, { origin: ORIGIN, lang: "en" }).text).toContain("Пример позиции");
  });
});
