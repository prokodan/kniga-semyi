import { describe, expect, it } from "vitest";
import {
  REAUTH_FRESH_MS,
  SESSION_MAX_MS,
  SESSION_TTL_MS,
  cleanCode,
  deviceLabel,
  emailHmac,
  emailInText,
  isEmail,
  logEmail,
  maskEmail,
  newCode,
  newSecret,
  normalizeEmail,
  parsePepper,
  rateCheck,
  reauthFresh,
  safeNext,
  sessionAlive,
  sessionTimes,
  slideSession,
} from "./core";

const P = "p".repeat(32);
const H = 3600_000;

describe("почта", () => {
  it("нормализация: пробелы, регистр, точка в конце; один и тот же HMAC", () => {
    expect(normalizeEmail("  Anna.Kim@Mail.RU. ")).toBe("anna.kim@mail.ru");
    expect(emailHmac(P, " ANNA@mail.ru")).toBe(emailHmac(P, "anna@mail.ru"));
    expect(emailHmac(P, "anna@mail.ru")).toMatch(/^[0-9a-f]{64}$/);
    expect(emailHmac(P, "anna@mail.ru")).not.toBe(emailHmac("q".repeat(32), "anna@mail.ru"));
  });

  it("isEmail: обычные адреса — да; без домена, с пробелом, без зоны — нет", () => {
    for (const e of ["a@b.kz", "anna.kim+book@gmail.com", "x@sub.mail.ru"]) expect(isEmail(e)).toBe(true);
    for (const e of ["", "anna", "anna@", "@mail.ru", "an na@mail.ru", "anna@mail", "a@b.c"]) expect(isEmail(e)).toBe(false);
  });

  it("почта из свободного текста контакта", () => {
    expect(emailInText("Анна, Anna@Mail.ru, +7 701 000 00 00")).toBe("anna@mail.ru");
    expect(emailInText("+7 701 000 00 00")).toBeNull();
    expect(emailInText(null)).toBeNull();
  });

  it("маска для экрана и домен для логов — без адреса целиком", () => {
    expect(maskEmail("danil@gmail.com")).toBe("d•••@g•••.com");
    expect(maskEmail("a@mail.ru")).toBe("a•••@m•••.ru");
    expect(logEmail("danil@gmail.com")).toBe("***@gmail.com");
  });
});

describe("код и секреты", () => {
  it("код — 6 цифр с ведущими нулями; секрет — 64 hex", () => {
    for (let i = 0; i < 200; i++) expect(newCode()).toMatch(/^\d{6}$/);
    expect(newSecret()).toMatch(/^[0-9a-f]{64}$/);
    expect(newSecret()).not.toBe(newSecret());
  });

  it("ввод кода: пробелы и полноширинные цифры чистим; не 6 цифр — null", () => {
    expect(cleanCode("123 456")).toBe("123456");
    expect(cleanCode("１２３４５６")).toBe("123456");
    expect(cleanCode("12345")).toBeNull();
    expect(cleanCode("12345a")).toBeNull();
  });

  it("перец короче 32 знаков — нет перца", () => {
    expect(parsePepper("short")).toBeNull();
    expect(parsePepper(` ${P} `)).toBe(P);
  });
});

describe("лимиты", () => {
  const now = 10 * 24 * H;
  it("почта: 5 в час, 6-й — отказ до выхода самого старого из окна", () => {
    const times = [1, 2, 3, 4, 5].map((m) => now - m * 60_000);
    const r = rateCheck("code_email", times, now);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.retryAfterSec).toBe(55 * 60);
    expect(rateCheck("code_email", times.slice(0, 4), now).ok).toBe(true);
  });

  it("почта: 10 в сутки, даже если в последний час меньше 5", () => {
    const times = Array.from({ length: 10 }, (_, i) => now - (2 + i) * H);
    expect(rateCheck("code_email", times, now).ok).toBe(false);
    expect(rateCheck("code_email", times.slice(1), now).ok).toBe(true);
  });

  it("IP: 20 запросов кода и 30 проверок в час", () => {
    const t = (n: number) => Array.from({ length: n }, (_, i) => now - i * 1000);
    expect(rateCheck("code_ip", t(19), now).ok).toBe(true);
    expect(rateCheck("code_ip", t(20), now).ok).toBe(false);
    expect(rateCheck("verify_ip", t(29), now).ok).toBe(true);
    expect(rateCheck("verify_ip", t(30), now).ok).toBe(false);
  });
});

describe("сессии", () => {
  const start = 1_000_000_000_000;
  it("вход: 30 дней, предел 180 дней", () => {
    expect(sessionTimes(start)).toEqual({ expiresAt: start + SESSION_TTL_MS, maxExpiresAt: start + SESSION_MAX_MS });
  });

  it("скользящая: продление не чаще раза в час и не дальше предела", () => {
    const s = { lastSeenAt: null, createdAt: start, maxExpiresAt: start + SESSION_MAX_MS };
    expect(slideSession(s, start + 30 * 60_000)).toBeNull();
    expect(slideSession(s, start + 2 * H)).toBe(start + 2 * H + SESSION_TTL_MS);
    expect(slideSession(s, start + 170 * 24 * H)).toBe(start + SESSION_MAX_MS);
  });

  it("жива: не отозвана, срок и предел не прошли", () => {
    const base = { expiresAt: start + 10, maxExpiresAt: start + 20, revokedAt: null };
    expect(sessionAlive(base, start)).toBe(true);
    expect(sessionAlive(base, start + 10)).toBe(false);
    expect(sessionAlive({ ...base, expiresAt: start + 30 }, start + 25)).toBe(false);
    expect(sessionAlive({ ...base, revokedAt: start }, start)).toBe(false);
  });

  it("код ещё раз — свежий 10 минут", () => {
    expect(reauthFresh(start, start + REAUTH_FRESH_MS - 1)).toBe(true);
    expect(reauthFresh(start, start + REAUTH_FRESH_MS)).toBe(false);
    expect(reauthFresh(null, start)).toBe(false);
  });

  it("устройство — коротко, без полного User-Agent", () => {
    expect(deviceLabel("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1")).toBe(
      "iPhone · Safari",
    );
    expect(deviceLabel("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36")).toBe("Android · Chrome");
    expect(deviceLabel(null)).toBeNull();
  });
});

describe("next — только свой путь", () => {
  it("чужой хост, //, схема — запасной", () => {
    expect(safeNext("/f/abc?new=1")).toBe("/f/abc?new=1");
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil", "javascript:alert(1)", "", undefined]) expect(safeNext(bad)).toBe("/account");
  });
});
