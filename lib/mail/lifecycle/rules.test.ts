// S4 (#1167): расписание писем «по пути семьи» — когда какое письмо пора слать, а когда нет. Чистые правила, без базы.
import { describe, expect, it } from "vitest";
import { dueType, isQuietHour, LIFECYCLE_LIMITS, REMINDER_TYPES, TEMPLATE_OF, type BookFacts } from "./rules";

const H = 3600_000;
const D = 24 * H;
/** 13:00 по Алматы (UTC+5) — день, не тихие часы */
const NOW = Date.parse("2026-12-14T08:00:00Z");
/** 23:00 по Алматы — ночь */
const NIGHT = Date.parse("2026-12-14T18:00:00Z");
const ago = (ms: number, now = NOW) => new Date(now - ms).toISOString();

const facts = (o: Partial<BookFacts> = {}): BookFacts => ({
  accountId: "00000000-0000-4000-8000-0000000000a1",
  familyId: "00000000-0000-4000-8000-0000000000f1",
  ownedAt: ago(30 * D),
  remindersOff: false,
  firstChapterAt: null,
  rootsReadyAt: null,
  wallAt: null,
  paid: false,
  lastStoryAt: null,
  pdfReadyAt: null,
  recorded: false,
  sent: {},
  ...o,
});

describe("1. «Книга создана — что дальше»", () => {
  it("свежая книга аккаунта без глав — пора, сразу", () => {
    expect(dueType(facts({ ownedAt: ago(5 * 60_000) }), NOW)).toBe("book_created");
  });
  it("и ночью: это веха, а не напоминание", () => {
    expect(dueType(facts({ ownedAt: ago(5 * 60_000, NIGHT) }), NIGHT)).toBe("book_created");
  });
  it("старой книге при включении флага не пишем (> 48 ч)", () => {
    expect(dueType(facts({ ownedAt: ago(LIFECYCLE_LIMITS.welcomeWithinMs + H) }), NOW)).toBeNull();
  });
  it("один раз: после отправки — нет", () => {
    expect(dueType(facts({ ownedAt: ago(H), sent: { book_created: { at: ago(30 * 60_000), times: 1 } } }), NOW)).toBeNull();
  });
  it("глава уже готова — «что дальше» уже не про то", () => {
    expect(dueType(facts({ ownedAt: ago(H), firstChapterAt: ago(10 * 60_000) }), NOW)).toBe("first_chapter");
  });
});

describe("2. «Первая глава готова»", () => {
  it("глава готова, стены оплаты нет — пора", () => {
    expect(dueType(facts({ firstChapterAt: ago(2 * H), lastStoryAt: ago(3 * H) }), NOW)).toBe("first_chapter");
  });
  it("один раз", () => {
    expect(dueType(facts({ firstChapterAt: ago(2 * H), sent: { first_chapter: { at: ago(H), times: 1 } } }), NOW)).toBeNull();
  });
  it("не позже 72 часов после готовности", () => {
    expect(dueType(facts({ firstChapterAt: ago(LIFECYCLE_LIMITS.firstChapterWithinMs + H) }), NOW)).toBeNull();
  });
  it("дошли до стены оплаты — вместо неё письмо про «Корни» (через час)", () => {
    const f = facts({ firstChapterAt: ago(30 * 60_000), rootsReadyAt: ago(30 * 60_000), wallAt: ago(20 * 60_000) });
    expect(dueType(f, NOW)).toBeNull();
    expect(dueType({ ...f, firstChapterAt: ago(3 * H), rootsReadyAt: ago(3 * H), wallAt: ago(2 * H) }, NOW)).toBe("roots_ready");
  });
});

describe("3. «Давно не записывали»", () => {
  const base = { firstChapterAt: ago(20 * D), lastStoryAt: ago(8 * D) };
  it("7+ дней без рассказов после первого — пора", () => {
    expect(dueType(facts(base), NOW)).toBe("inactive");
  });
  it("6 дней — рано; без единого рассказа — нечего «давно»", () => {
    expect(dueType(facts({ ...base, lastStoryAt: ago(6 * D) }), NOW)).toBeNull();
    expect(dueType(facts({ ...base, lastStoryAt: null }), NOW)).toBeNull();
  });
  it("давно заброшенную книгу первым письмом не будим (> 60 дней)", () => {
    expect(dueType(facts({ ...base, lastStoryAt: ago(70 * D) }), NOW)).toBeNull();
  });
  it("не чаще раза в 14 дней", () => {
    expect(dueType(facts({ ...base, sent: { inactive: { at: ago(10 * D), times: 1 } } }), NOW)).toBeNull();
    expect(dueType(facts({ ...base, sent: { inactive: { at: ago(14 * D), times: 1 } } }), NOW)).toBe("inactive");
  });
  it("не больше трёх напоминаний на книгу", () => {
    expect(dueType(facts({ ...base, lastStoryAt: ago(70 * D), sent: { inactive: { at: ago(20 * D), times: 3 } } }), NOW)).toBeNull();
    expect(dueType(facts({ ...base, lastStoryAt: ago(70 * D), sent: { inactive: { at: ago(20 * D), times: 2 } } }), NOW)).toBe("inactive");
  });
  it("не после завершения книги: PDF собран или книга записана", () => {
    expect(dueType(facts({ ...base, pdfReadyAt: ago(30 * D) }), NOW)).toBeNull();
    expect(dueType(facts({ ...base, recorded: true }), NOW)).toBeNull();
  });
  it("отписался — нет; ночью — нет", () => {
    expect(dueType(facts({ ...base, remindersOff: true }), NOW)).toBeNull();
    expect(dueType(facts(base), NIGHT)).toBeNull();
  });
});

describe("4. «Корни готовы — дальше по тарифу»", () => {
  const wall = { firstChapterAt: ago(3 * D), rootsReadyAt: ago(3 * D), wallAt: ago(2 * H) };
  it("стена достигнута, не оплачено — пора", () => {
    expect(dueType(facts(wall), NOW)).toBe("roots_ready");
  });
  it("час на раздумье: стена только что — ждём", () => {
    expect(dueType(facts({ ...wall, wallAt: ago(30 * 60_000) }), NOW)).toBeNull();
  });
  it("оплачено — нет; один раз; отписался — нет; ночью — нет; книга завершена — нет", () => {
    expect(dueType(facts({ ...wall, paid: true }), NOW)).toBeNull();
    expect(dueType(facts({ ...wall, sent: { roots_ready: { at: ago(H), times: 1 } } }), NOW)).toBeNull();
    expect(dueType(facts({ ...wall, remindersOff: true }), NOW)).toBeNull();
    expect(dueType(facts(wall), NIGHT)).toBeNull();
    expect(dueType(facts({ ...wall, recorded: true }), NOW)).toBeNull();
  });
  it("«Корни» не готовы — стена одна письма не вызывает; стена старше недели — нет", () => {
    expect(dueType(facts({ ...wall, rootsReadyAt: null }), NOW)).toBeNull();
    expect(dueType(facts({ ...wall, wallAt: ago(8 * D), rootsReadyAt: ago(9 * D) }), NOW)).toBeNull();
  });
  it("не вместе с «давно не записывали»: за запуск одно письмо на книгу", () => {
    expect(dueType(facts({ ...wall, lastStoryAt: ago(10 * D) }), NOW)).toBe("roots_ready");
  });
});

describe("5. «Книга собрана — PDF готов»", () => {
  it("PDF собран — пора; один раз; не позже недели", () => {
    expect(dueType(facts({ pdfReadyAt: ago(H) }), NOW)).toBe("book_ready");
    expect(dueType(facts({ pdfReadyAt: ago(H), sent: { book_ready: { at: ago(30 * 60_000), times: 1 } } }), NOW)).toBeNull();
    expect(dueType(facts({ pdfReadyAt: ago(8 * D) }), NOW)).toBeNull();
  });
  it("важнее остальных, и работает при отписке от напоминаний, и ночью (это не напоминание)", () => {
    expect(dueType(facts({ pdfReadyAt: ago(H), remindersOff: true, lastStoryAt: ago(10 * D) }), NIGHT)).toBe("book_ready");
  });
});

describe("справочники", () => {
  it("напоминания — ровно «давно не записывали» и «корни готовы» (отписка — только от них)", () => {
    expect([...REMINDER_TYPES].sort()).toEqual(["inactive", "roots_ready"]);
  });
  it("шаблоны — короткие латинские имена под mail_log.template и props событий (≤ 24 знаков)", () => {
    for (const t of Object.values(TEMPLATE_OF)) expect(t).toMatch(/^[a-z_]{1,24}$/);
  });
  it("тихие часы — с 21:00 до 9:00 по Алматы (UTC+5)", () => {
    expect(isQuietHour(Date.parse("2026-12-14T03:59:00Z"))).toBe(true); // 08:59
    expect(isQuietHour(Date.parse("2026-12-14T04:00:00Z"))).toBe(false); // 09:00
    expect(isQuietHour(Date.parse("2026-12-14T15:59:00Z"))).toBe(false); // 20:59
    expect(isQuietHour(Date.parse("2026-12-14T16:00:00Z"))).toBe(true); // 21:00
  });
});
