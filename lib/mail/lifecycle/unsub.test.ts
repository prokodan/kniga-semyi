// S4 (#1167): подписанная ссылка отписки — подходит только к своему аккаунту и только с тем же перцем.
import { describe, expect, it } from "vitest";
import { unsubToken, verifyUnsubToken } from "./unsub";

const PEPPER = "p".repeat(40);
const ACC = "00000000-0000-4000-8000-0000000000a1";
const OTHER = "00000000-0000-4000-8000-0000000000a2";

describe("токен отписки", () => {
  it("круг: подписали — проверили — тот же аккаунт", () => {
    expect(verifyUnsubToken(PEPPER, unsubToken(PEPPER, ACC))).toBe(ACC);
  });
  it("чужой перец, подмена аккаунта, обрезка и мусор — null", () => {
    const t = unsubToken(PEPPER, ACC);
    expect(verifyUnsubToken("q".repeat(40), t)).toBeNull();
    expect(verifyUnsubToken(PEPPER, `${OTHER}.${t.split(".")[1]}`)).toBeNull();
    expect(verifyUnsubToken(PEPPER, t.slice(0, -1))).toBeNull();
    for (const bad of [null, undefined, "", "abc", `${ACC}.`, `${ACC}.${"x".repeat(200)}`, "not-a-uuid-not-a-uuid-not-a-uuid-xx.aaaa"]) expect(verifyUnsubToken(PEPPER, bad)).toBeNull();
  });
  it("в токене нет адреса; токен не годится как токен семьи (только id аккаунта и подпись)", () => {
    const t = unsubToken(PEPPER, ACC);
    expect(t).toMatch(/^[0-9a-f-]{36}\.[A-Za-z0-9_-]{32}$/);
  });
});
