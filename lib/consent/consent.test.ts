// #577 (флаг consent_v2): проверка согласия перед записью, документы и разбор markdown.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { legalDoc, legalVersions } from "./docs";
import { parseInline, parseMarkdown, splitFrontMatter } from "./markdown";
import { hasRecordingConsent, isAgreed } from "./rules";

describe("hasRecordingConsent — запись только с согласием любого вида", () => {
  const st = { id: "st-1", consent_at: null };
  it("нет ни голосового, ни галочки — нельзя", () => {
    expect(hasRecordingConsent(st, [])).toBe(false);
    expect(hasRecordingConsent(null, [])).toBe(false);
  });
  it("прежнее голосовое согласие — можно (без галочки)", () => {
    expect(hasRecordingConsent({ id: "st-1", consent_at: "2026-11-20T10:00:00Z" }, [])).toBe(true);
  });
  it("галочка за этого рассказчика или за всю семью — можно", () => {
    expect(hasRecordingConsent(st, [{ storyteller_id: "st-1", kind: "recording" }])).toBe(true);
    expect(hasRecordingConsent(st, [{ storyteller_id: null, kind: "recording" }])).toBe(true);
  });
  it("галочка за другого рассказчика — нельзя", () => {
    expect(hasRecordingConsent(st, [{ storyteller_id: "st-2", kind: "recording" }])).toBe(false);
  });
  it("галочка из формы: 1 / on / true — да, пусто и прочее — нет", () => {
    expect(["1", "on", "true"].every(isAgreed)).toBe(true);
    expect([undefined, "", "0", "нет", null].some(isAgreed)).toBe(false);
  });
});

describe("документы content/legal", () => {
  it("у политики и согласия версия 1.0 и дата", () => {
    for (const slug of ["privacy", "consent"] as const) {
      const { meta } = legalDoc(slug);
      expect(meta.version).toBe("1.0");
      expect(meta.date).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
    }
    expect(legalVersions()).toEqual({ policy_version: "1.0", consent_version: "1.0" });
  });

  it("политика полная: оператор, данные, цели, основание, сроки, обработчики, ИИ, голос, права, контакты", () => {
    const src = readFileSync("content/legal/privacy.ru.md", "utf8");
    for (const must of [
      "№ 94-V",
      "[ОПЕРАТОР: название, БИН/ИИН, адрес, почта]",
      "Голос и аудиозаписи",
      "Фотографии",
      "Сведения о родственниках",
      "Контакты создателя",
      "согласие",
      "Сколько мы храним",
      "Vercel",
      "Supabase",
      "OpenAI",
      "Google",
      "Трансграничная передача",
      "не используются для обучения моделей ИИ",
      "синтетических копий голоса",
      "отозвать согласие",
      "удалить",
    ])
      expect(src, must).toContain(must);
    // регионы — из конфигурации проекта (vercel.json fra1, Supabase eu-central-1), не выдуманные
    expect(src).toMatch(/Vercel[^\n]*Франкфурт/);
    expect(src).toMatch(/Supabase[^\n]*Франкфурт/);
    expect(JSON.parse(readFileSync("vercel.json", "utf8")).regions).toEqual(["fra1"]);
  });

  it("согласие — короткое (5–8 строк текста) и ссылается на политику", () => {
    const { body } = splitFrontMatter(readFileSync("content/legal/consent.ru.md", "utf8"));
    const lines = body.split("\n").filter((l) => l.trim() && !l.startsWith("#"));
    expect(lines.length).toBeGreaterThanOrEqual(5);
    expect(lines.length).toBeLessThanOrEqual(8);
    expect(body).toContain("](/legal/privacy)");
  });
});

describe("markdown документов", () => {
  it("front matter без версии — ошибка", () => {
    expect(() => splitFrontMatter("---\ntitle: X\ndate: 1\n---\nтекст")).toThrow(/version/);
  });
  it("заголовки, абзацы, списки, жирный, ссылки; чужие ссылки — текстом", () => {
    const blocks = parseMarkdown("# Заголовок\n\nПервая строка\nвторая.\n\n- **Голос** — запись\n- [политика](/legal/privacy)\n\n1. раз\n2. два\n");
    expect(blocks.map((b) => b.t)).toEqual(["h", "p", "ul", "ol"]);
    expect(blocks[1]).toEqual({ t: "p", v: [{ t: "text", v: "Первая строка вторая." }] });
    expect(parseInline("см. [тут](javascript:alert(1))").some((p) => p.t === "a")).toBe(false);
    expect(parseInline("[тут](//evil.example)").some((p) => p.t === "a")).toBe(false);
    expect(parseInline("[тут](/legal/consent)")).toEqual([{ t: "a", v: "тут", href: "/legal/consent" }]);
  });
});

describe("галочка согласия по роду рассказчика (аудит 04.12 п. 3.3)", () => {
  it("рассказчица — «её… согласна», рассказчик — «его… согласен», не указан — оба", async () => {
    const { consentCheckbox, agreesWord } = await import("./rules");
    expect(consentCheckbox("f")).toBe("Рассказчица знает, что её рассказ записывается для семейной книги, и согласна");
    expect(consentCheckbox("m")).toBe("Рассказчик знает, что его рассказ записывается для семейной книги, и согласен");
    for (const g of [null, undefined, ""] as const) expect(consentCheckbox(g)).toContain("и согласен (согласна)");
    expect(agreesWord("f")).toBe("согласна");
    expect(agreesWord("m")).toBe("согласен");
    expect(agreesWord(null)).toBe("согласен (согласна)");
  });
});
