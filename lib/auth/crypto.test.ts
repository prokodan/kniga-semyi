import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptField, emailAad, encryptField, parseAccountKey } from "./crypto";
import { parseAuthEnv } from "./config";

const key = randomBytes(32);

describe("шифрование почты аккаунта (ADR 0002 §3)", () => {
  it("формат v1.<версия>.<nonce>.<шифртекст>; туда и обратно; каждый раз новый nonce", () => {
    const a = encryptField(key, "anna@mail.ru", emailAad("h1"));
    const b = encryptField(key, "anna@mail.ru", emailAad("h1"));
    expect(a).toMatch(/^v1\.1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]+$/);
    expect(a).not.toBe(b);
    expect(a).not.toContain("anna");
    expect(decryptField(key, a, emailAad("h1"))).toBe("anna@mail.ru");
  });

  it("чужой ключ, чужая строка (AAD) или порча — null без исключения", () => {
    const a = encryptField(key, "anna@mail.ru", emailAad("h1"));
    expect(decryptField(randomBytes(32), a, emailAad("h1"))).toBeNull();
    expect(decryptField(key, a, emailAad("h2"))).toBeNull();
    // Порча детерминированная (#1543): инвертируем первый байт шифртекста. Замена хвоста строки на «AA» иногда
    // ничего не меняла (шифртекст уже кончался на «AA» или менялись только неиспользуемые биты base64url).
    const parts = a.split(".");
    const ct = Buffer.from(parts[3]!, "base64url");
    ct[0] = ct[0]! ^ 0xff;
    const tampered = [...parts.slice(0, 3), ct.toString("base64url")].join(".");
    expect(tampered).not.toBe(a);
    expect(decryptField(key, tampered, emailAad("h1"))).toBeNull();
    expect(decryptField(key, "anna@mail.ru", emailAad("h1"))).toBeNull();
  });

  it("ключ из окружения: 64 hex или base64 на 32 байта", () => {
    expect(parseAccountKey(key.toString("hex"))?.equals(key)).toBe(true);
    expect(parseAccountKey(key.toString("base64"))?.equals(key)).toBe(true);
    expect(parseAccountKey(key.toString("base64url"))?.equals(key)).toBe(true);
    expect(parseAccountKey("short")).toBeNull();
    expect(parseAccountKey(undefined)).toBeNull();
  });

  it("окружение: чего не хватает — по именам, без значений", () => {
    expect(parseAuthEnv({})).toEqual({ ok: false, missing: ["AUTH_PEPPER", "ACCOUNT_KEY"] });
    expect(parseAuthEnv({ AUTH_PEPPER: "x".repeat(32) })).toEqual({ ok: false, missing: ["ACCOUNT_KEY"] });
    expect(parseAuthEnv({ AUTH_PEPPER: "x".repeat(32), ACCOUNT_KEY: key.toString("hex") }).ok).toBe(true);
  });
});
