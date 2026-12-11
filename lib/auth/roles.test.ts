// S1б: таблица «роль × действие» (AUTH.md §7, Р6–Р7) и правило владельца (Р8).
import { describe, expect, it } from "vitest";
import { CLAIM_RULES_SINCE, CONTACT_RESERVE_DAYS, OWNER_NOTICE_DAYS, can, claimDecision, ownerNoticeVisible, type FamilyActor, type Need } from "./roles";

const NEEDS: Need[] = ["read", "record", "edit", "pay", "settings", "manage_members", "transfer_owner", "export", "delete"];

// ok · O — нужен владелец · R — нужен код ещё раз · F — роли не хватает
const TABLE: [string, FamilyActor, string][] = [
  ["ссылка семьи, книга без владельца (гость = редактор)", { via: "link" }, "ok ok ok ok O O O O O"],
  // Т9: у книги с владельцем ссылка — рассказчик
  ["ссылка семьи, у книги есть владелец (рассказчик)", { via: "link", narrator: true }, "ok ok ok O O O O O O"],
  ["владелец, код свежий", { via: "account", role: "owner", fresh: true }, "ok ok ok ok ok ok ok ok ok"],
  ["владелец, код старый", { via: "account", role: "owner", fresh: false }, "ok ok ok ok ok R R R R"],
  // Т9: соавтор — без оплаты и удаления; приглашения и экспорт — со свежим кодом
  ["соавтор (editor)", { via: "account", role: "editor", fresh: true }, "ok ok ok O O ok O ok O"],
  ["соавтор (editor), код старый", { via: "account", role: "editor", fresh: false }, "ok ok ok O O R O R O"],
  ["читатель", { via: "account", role: "viewer", fresh: true }, "ok F F O O O O O O"],
];
const CODE = { ok: "ok", O: "need_owner", R: "need_reauth", F: "forbidden" } as const;

describe("can(): роль × действие", () => {
  for (const [name, actor, row] of TABLE) {
    it(name, () => {
      const got = NEEDS.map((n) => can(actor, n));
      expect(got).toEqual(row.split(" ").map((c) => CODE[c as keyof typeof CODE]));
    });
  }
});

describe("claimDecision (Р8): плательщик → контакт → первый вошедший", () => {
  const now = Date.parse("2027-02-01T00:00:00Z");
  const base = { emailHmac: "me", accountId: "acc-me", ownerAccountId: null, payerHmac: null, contactHmac: null, familyCreatedAt: now - 1000, now };

  it("владельца, плательщика и контакта нет — первый вошедший", () => {
    expect(claimDecision(base)).toEqual({ ok: true, already: false });
  });
  it("владелец уже есть — нельзя; это я — уже", () => {
    expect(claimDecision({ ...base, ownerAccountId: "acc-other" })).toEqual({ ok: false, reason: "has_owner" });
    expect(claimDecision({ ...base, ownerAccountId: "acc-me" })).toEqual({ ok: true, already: true });
  });
  it("плательщик: только его почта, без срока", () => {
    expect(claimDecision({ ...base, payerHmac: "payer" })).toEqual({ ok: false, reason: "reserved_payer" });
    expect(claimDecision({ ...base, payerHmac: "me" })).toEqual({ ok: true, already: false });
    expect(claimDecision({ ...base, payerHmac: "payer", contactHmac: "me" })).toEqual({ ok: false, reason: "reserved_payer" });
  });
  it("контакт: 30 дней только его почта, потом — любой", () => {
    expect(claimDecision({ ...base, contactHmac: "contact" })).toEqual({ ok: false, reason: "reserved_contact" });
    expect(claimDecision({ ...base, contactHmac: "me" })).toEqual({ ok: true, already: false });
    const late = base.familyCreatedAt + (CONTACT_RESERVE_DAYS + 1) * 24 * 3600_000;
    expect(claimDecision({ ...base, contactHmac: "contact", now: late })).toEqual({ ok: true, already: false });
  });
  it("старая книга: 30 дней считаются от включения правил, а не от создания", () => {
    const old = Date.parse("2026-11-01T00:00:00Z");
    const inside = Date.parse(CLAIM_RULES_SINCE) + 5 * 24 * 3600_000;
    expect(claimDecision({ ...base, familyCreatedAt: old, contactHmac: "contact", now: inside })).toEqual({ ok: false, reason: "reserved_contact" });
  });
});

describe("баннер «У книги появился владелец»", () => {
  it(`виден ${OWNER_NOTICE_DAYS} дней после привязки`, () => {
    const t = Date.parse("2027-01-01T00:00:00Z");
    expect(ownerNoticeVisible(t, t + 13 * 24 * 3600_000)).toBe(true);
    expect(ownerNoticeVisible(t, t + 14 * 24 * 3600_000)).toBe(false);
    expect(ownerNoticeVisible(null, t)).toBe(false);
  });
});
