// S4 (#1167), Т15 (#1179): подписанная ссылка отписки — подходит только к своему аккаунту, только с тем же перцем и только до срока.
import { describe, expect, it } from "vitest";
import { checkUnsubToken, unsubToken, UNSUB_TTL_DAYS, verifyUnsubToken } from "./unsub";

const PEPPER = "p".repeat(40);
const ACC = "00000000-0000-4000-8000-0000000000a1";
const OTHER = "00000000-0000-4000-8000-0000000000a2";
const NOW = new Date("2026-12-12T12:00:00Z");
const DAY = 86_400_000;
const at = (days: number) => new Date(NOW.getTime() + days * DAY);

describe("токен отписки", () => {
  it("круг: подписали — проверили — тот же аккаунт", () => {
    expect(verifyUnsubToken(PEPPER, unsubToken(PEPPER, ACC, NOW), NOW)).toBe(ACC);
  });
  it("чужой перец, подмена аккаунта, обрезка и мусор — null (bad)", () => {
    const t = unsubToken(PEPPER, ACC, NOW);
    const [, exp, mac] = t.split(".");
    expect(verifyUnsubToken("q".repeat(40), t, NOW)).toBeNull();
    expect(verifyUnsubToken(PEPPER, `${OTHER}.${exp}.${mac}`, NOW)).toBeNull();
    expect(verifyUnsubToken(PEPPER, t.slice(0, -1), NOW)).toBeNull();
    for (const bad of [null, undefined, "", "abc", `${ACC}.`, `${ACC}..`, `${ACC}.${exp}.`, `${ACC}.${"x".repeat(200)}`, `${t}.лишнее`, "not-a-uuid-not-a-uuid-not-a-uuid-xx.aa.bbbb"]) {
      expect(checkUnsubToken(PEPPER, bad, NOW)).toEqual({ ok: false, reason: "bad" });
    }
  });
  it("срок: до UNSUB_TTL_DAYS — работает, после — «устарела»; срок входит в подпись", () => {
    expect(UNSUB_TTL_DAYS).toBe(90);
    const t = unsubToken(PEPPER, ACC, NOW);
    expect(checkUnsubToken(PEPPER, t, at(89))).toEqual({ ok: true, accountId: ACC });
    expect(checkUnsubToken(PEPPER, t, at(91))).toEqual({ ok: false, reason: "expired" });
    expect(verifyUnsubToken(PEPPER, t, at(91))).toBeNull();
    // срок нельзя продлить, подменив его в ссылке: подпись перестанет сходиться (bad, а не «устарела»)
    const [id, , mac] = t.split(".");
    const later = Math.floor(at(400).getTime() / 1000).toString(36);
    expect(checkUnsubToken(PEPPER, `${id}.${later}.${mac}`, at(91))).toEqual({ ok: false, reason: "bad" });
  });
  it("в токене нет адреса; вид — id аккаунта, срок, подпись", () => {
    expect(unsubToken(PEPPER, ACC, NOW)).toMatch(/^[0-9a-f-]{36}\.[0-9a-z]{6,8}\.[A-Za-z0-9_-]{32}$/);
  });
  it("токен прежнего вида (без срока) не принимается", () => {
    expect(checkUnsubToken(PEPPER, `${ACC}.${"A".repeat(32)}`, NOW)).toEqual({ ok: false, reason: "bad" });
  });
});
