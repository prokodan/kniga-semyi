// А1б: ссылки семей по хэшу — поиск, отзыв, перевыпуск, переходный путь, служебный токен (порт TokenRows в памяти).
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { derivedLinkToken, hashToken, newToken, parsePepper, pepperFingerprint, pepperState, systemToken } from "./token-core";
import { MemoryTokenRows, TokenService, TokenTableMissing, TOUCH_EVERY_MS, type TokenRows } from "./tokens";

const PEPPER = "test-pepper-0123456789abcdef-0123456789";
const SECRET = "cron-secret-for-tests";
const FAM = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

function setup(pepper: string | null = PEPPER) {
  const rows = new MemoryTokenRows();
  const clock = { t: new Date("2026-12-09T12:00:00Z") };
  const svc = new TokenService(rows, { pepper, cronSecret: SECRET, now: () => clock.t });
  return { rows, svc, clock };
}

describe("token-core", () => {
  it("HMAC-SHA256 c перцем: 64 hex, другой перец — другой хэш; отпечаток не равен перцу", () => {
    const t = newToken();
    expect(t).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(t, PEPPER)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(t, PEPPER)).not.toBe(hashToken(t, `${PEPPER}x`));
    expect(hashToken(t, PEPPER)).not.toContain(t);
    expect(pepperFingerprint(PEPPER)).toMatch(/^[0-9a-f]{8}$/);
    expect(PEPPER).not.toContain(pepperFingerprint(PEPPER));
  });

  it("перец короче 32 знаков не принимается — сайт остаётся в старом режиме", () => {
    expect(parsePepper("short")).toBeNull();
    expect(parsePepper(undefined)).toBeNull();
    expect(parsePepper(` ${PEPPER} `)).toBe(PEPPER);
    expect(pepperState("")).toBe("missing");
    expect(pepperState("short")).toBe("too_short");
    expect(pepperState(PEPPER)).toBe("set");
  });

  it("служебный токен — свой у каждой семьи", () => {
    expect(systemToken(SECRET, FAM)).toMatch(/^[0-9a-f]{64}$/);
    expect(systemToken(SECRET, FAM)).not.toBe(systemToken(SECRET, OTHER));
    expect(systemToken(SECRET, FAM.toUpperCase())).toBe(systemToken(SECRET, FAM));
  });
});

describe("А1б: поиск семьи по хэшу", () => {
  it("новая семья: в базу пишется только хэш, открытого токена нет; ссылка находит семью", async () => {
    const { rows, svc } = setup();
    const token = await svc.issue(FAM);
    expect(rows.legacy.size).toBe(0); // families.access_token не тронут
    const stored = JSON.stringify([...rows.rows.values()]);
    expect(stored).not.toContain(token);
    expect([...rows.rows.values()][0]).toMatchObject({ family_id: FAM, token_hash: hashToken(token, PEPPER), kind: "family", revoked_at: null });
    expect(await svc.resolve(token)).toMatchObject({ familyId: FAM });
    expect(await svc.matches(FAM, token)).toBe(true);
    expect(await svc.matches(OTHER, token)).toBe(false);
  });

  it("неизвестный токен — null; отпечаток базы без перца не даёт входа", async () => {
    const { svc, rows } = setup();
    const token = await svc.issue(FAM);
    expect(await svc.resolve(newToken())).toBeNull();
    // злоумышленник с копией базы подставляет хэш как токен — не подходит
    expect(await svc.resolve([...rows.rows.values()][0]!.token_hash)).toBeNull();
    expect(await svc.resolve(token)).not.toBeNull();
  });

  it("last_used_at обновляется не чаще раза в час", async () => {
    const { svc, rows, clock } = setup();
    const token = await svc.issue(FAM);
    const touch = vi.spyOn(rows, "touch");
    await svc.resolve(token);
    await svc.resolve(token);
    expect(touch).toHaveBeenCalledTimes(1);
    clock.t = new Date(clock.t.getTime() + TOUCH_EVERY_MS + 1000);
    await svc.resolve(token);
    expect(touch).toHaveBeenCalledTimes(2);
  });

  it("переходный путь: семья до переноса находится по families.access_token и сразу получает строку-хэш", async () => {
    const { svc, rows } = setup();
    const old = newToken();
    rows.legacy.set(FAM, old);
    expect(await svc.resolve(old)).toMatchObject({ familyId: FAM });
    expect(await rows.byHash(hashToken(old, PEPPER))).toMatchObject({ family_id: FAM, revoked_at: null });
    // шаг «обнуление» переноса — ссылка продолжает работать по хэшу
    rows.legacy.set(FAM, null);
    expect(await svc.resolve(old)).toMatchObject({ familyId: FAM });
  });
});

describe("А1б: отзыв и перевыпуск", () => {
  it("перевыпуск: старая ссылка отозвана (revoked, а не «не найдена»), новая работает, открытый токен обнулён", async () => {
    const { svc, rows } = setup();
    const old = newToken();
    rows.legacy.set(FAM, old); // ещё не перенесена
    await svc.resolve(old); // получила строку-хэш
    const { token, revoked } = await svc.reissue(FAM);
    expect(revoked).toBe(1);
    expect(token).not.toBe(old);
    expect(await svc.resolve(old)).toEqual({ revoked: true });
    expect(await svc.isRevoked(old)).toBe(true);
    expect(await svc.matches(FAM, old)).toBe(false);
    expect(rows.legacy.get(FAM)).toBeNull(); // переходный путь закрыт: старый токен не войдёт и через families
    expect(await svc.resolve(token)).toMatchObject({ familyId: FAM });
    expect(await svc.isRevoked(token)).toBe(false);
  });

  it("отозванный хэш не пускает, даже если открытый токен ещё лежит в families (переходный путь не проверяется)", async () => {
    const { svc, rows } = setup();
    const old = await svc.issue(FAM);
    await svc.reissue(FAM);
    rows.legacy.set(FAM, old); // например, откат кода записал старый токен
    expect(await svc.resolve(old)).toEqual({ revoked: true });
  });

  it("перевыпуск отзывает и ссылку киоска / центра; новая ссылка киоска — другая", async () => {
    const { svc } = setup();
    await svc.issue(FAM);
    const kiosk = await svc.serviceToken(FAM);
    expect(await svc.serviceToken(FAM)).toBe(kiosk); // показывается повторно — та же
    const { revoked } = await svc.reissue(FAM);
    expect(revoked).toBe(2);
    expect(await svc.resolve(kiosk!)).toEqual({ revoked: true });
    const next = await svc.serviceToken(FAM);
    expect(next).not.toBe(kiosk);
    expect(await svc.resolve(next!)).toMatchObject({ familyId: FAM });
  });

  it("ссылка киоска выводится из id строки и перца — в базе её нет", async () => {
    const { svc, rows } = setup();
    const kiosk = await svc.serviceToken(FAM);
    const row = [...rows.rows.values()][0]!;
    expect(row.kind).toBe("kiosk");
    expect(kiosk).toBe(derivedLinkToken(PEPPER, row.id));
    expect(JSON.stringify(row)).not.toContain(kiosk!);
  });
});

describe("А1б: служебный токен (kick без токена семьи)", () => {
  it("HMAC(CRON_SECRET, id) подходит только своей семье и не открывает страницы (resolve)", async () => {
    const { svc } = setup();
    const sys = systemToken(SECRET, FAM);
    expect(await svc.matches(FAM, sys)).toBe(true);
    expect(await svc.matches(OTHER, sys)).toBe(false);
    expect(await svc.resolve(sys)).toBeNull();
  });

  it("без CRON_SECRET служебного входа нет", async () => {
    const svc = new TokenService(new MemoryTokenRows(), { pepper: PEPPER, cronSecret: null });
    expect(await svc.matches(FAM, systemToken(SECRET, FAM))).toBe(false);
  });
});

describe("А1б: без TOKEN_PEPPER — всё по-старому", () => {
  it("legacy: поиск по families.access_token, новая ссылка пишется туда же, перевыпуск меняет её", async () => {
    const { svc, rows } = setup(null);
    expect(svc.mode).toBe("legacy");
    const token = await svc.issue(FAM);
    expect(rows.legacy.get(FAM)).toBe(token);
    expect(rows.rows.size).toBe(0);
    expect(await svc.resolve(token)).toMatchObject({ familyId: FAM });
    const { token: next } = await svc.reissue(FAM);
    expect(await svc.resolve(token)).toBeNull();
    expect(await svc.resolve(next)).toMatchObject({ familyId: FAM });
    expect(await svc.serviceToken(FAM)).toBe(next);
  });

  it("перец есть, а таблицы ещё нет (выкладка раньше migrate) — вход и новые семьи по-старому", async () => {
    const rows = new MemoryTokenRows();
    const missing = async () => {
      throw new TokenTableMissing();
    };
    const broken: TokenRows = Object.assign(Object.create(rows) as TokenRows, { byHash: missing, insert: missing, active: missing, revokeAll: missing });
    const svc = new TokenService(broken, { pepper: PEPPER, cronSecret: null });
    const old = newToken();
    rows.legacy.set(FAM, old);
    expect(await svc.resolve(old)).toMatchObject({ familyId: FAM });
    expect(await svc.register(OTHER, "a".repeat(64))).toBe("legacy");
    expect(rows.legacy.get(OTHER)).toBe("a".repeat(64));
    expect(await svc.serviceToken(FAM)).toBe(old);
    const { token } = await svc.reissue(FAM); // перевыпуск по-старому: новая ссылка — в families, прежняя не откроется
    expect(rows.legacy.get(FAM)).toBe(token);
    expect(await svc.resolve(old)).toBeNull();
    expect(await svc.resolve(token)).toMatchObject({ familyId: FAM });
  });
});
