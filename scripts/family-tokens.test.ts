// А1б: план переноса ссылок семей (scripts/family-tokens.plan.ts) — confirm, сверка перца с сайтом, отчёт без токенов.
import { describe, expect, it } from "vitest";
import { hashToken, newToken, pepperFingerprint } from "@/lib/db/token-core";
import { checkNullConfirm, checkSite, nullConfirmPhrase, planHashes, planNull, shortIds } from "./family-tokens.plan";

const P = "plan-pepper-0123456789abcdef-01234567";
const A = "aaaaaaaa-0000-4000-8000-000000000001";
const B = "bbbbbbbb-0000-4000-8000-000000000002";

describe("family-tokens: план", () => {
  it("hash: только семьи с открытым токеном, уже перенесённые — не повторяем", () => {
    const ta = newToken();
    const tb = newToken();
    const plan = planHashes(
      [
        { id: A, access_token: ta },
        { id: B, access_token: tb },
        { id: "cccccccc", access_token: null },
      ],
      [{ family_id: A, token_hash: hashToken(ta, P), revoked_at: null }],
      P,
    );
    expect(plan).toMatchObject({ withToken: 2, already: 1, conflicts: [] });
    expect(plan.inserts).toEqual([{ family_id: B, token_hash: hashToken(tb, P), kind: "family" }]);
  });

  it("null: обнуляем только семьи с действующим хэшем именно своего токена", () => {
    const ta = newToken();
    const tb = newToken();
    const plan = planNull(
      [
        { id: A, access_token: ta },
        { id: B, access_token: tb },
      ],
      [
        { family_id: A, token_hash: hashToken(ta, P), revoked_at: null },
        { family_id: B, token_hash: hashToken(newToken(), P), revoked_at: null }, // хэш другого токена (перевыпуск)
      ],
      P,
    );
    expect(plan).toEqual({ withToken: 2, ready: [A], notMigrated: [B] });
  });

  it("confirm — ровно «ОБНУЛИТЬ ТОКЕНЫ <N>»", () => {
    expect(nullConfirmPhrase(3)).toBe("ОБНУЛИТЬ ТОКЕНЫ 3");
    expect(checkNullConfirm(" обнулить  токены 3 ", 3)).toEqual({ ok: true });
    expect(checkNullConfirm("ОБНУЛИТЬ ТОКЕНЫ 2", 3).ok).toBe(false);
    expect(checkNullConfirm("", 3).ok).toBe(false);
    expect(checkNullConfirm("ОБНУЛИТЬ ТОКЕНЫ 0", 0).ok).toBe(false);
  });

  it("сайт: другой перец, нет таблицы или старая выкладка — запись запрещена", () => {
    const ok = { tokens: { table: "ok", pepper_fingerprint: pepperFingerprint(P) } };
    expect(checkSite(ok, P)).toEqual({ ok: true });
    expect(checkSite({ tokens: { table: "ok", pepper_fingerprint: pepperFingerprint(`${P}x`) } }, P).ok).toBe(false);
    expect(checkSite({ tokens: { table: "missing", pepper_fingerprint: pepperFingerprint(P) } }, P).ok).toBe(false);
    expect(checkSite({ tokens: { table: "ok", pepper_fingerprint: null } }, P).ok).toBe(false);
    expect(checkSite({ status: "ok" }, P).ok).toBe(false);
    expect(checkSite(null, P).ok).toBe(false);
  });

  it("в отчёте — короткие id, без токенов", () => {
    expect(shortIds([A, B])).toBe("aaaaaaaa, bbbbbbbb");
    expect(shortIds([])).toBe("—");
    expect(shortIds(Array.from({ length: 22 }, () => A), 20)).toMatch(/… и ещё 2$/);
  });
});
