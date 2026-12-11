// S1б: окружение входа. Чистое правило parseAuthEnv — под тесты; чтение process.env — authEnv().
//   AUTH_PEPPER  — перец HMAC почт, кодов, сессий (≥ 32 знаков). Отдельный от TOKEN_PEPPER — docs/DECISIONS.md.
//   ACCOUNT_KEY  — ключ шифрования почты аккаунта, 32 байта (64 hex или base64). До порта Kms (А4).
// Чего-то нет — вход «не настроен»: /login и /api/auth/* отвечают «вход пока не работает», /api/health — auth.warning.
import { parsePepper } from "./core";
import { parseAccountKey } from "./crypto";

export interface AuthKeys {
  pepper: string;
  key: Buffer;
}

export type AuthEnvState = { ok: true; keys: AuthKeys } | { ok: false; missing: ("AUTH_PEPPER" | "ACCOUNT_KEY")[] };

export function parseAuthEnv(src: { AUTH_PEPPER?: string; ACCOUNT_KEY?: string }): AuthEnvState {
  const pepper = parsePepper(src.AUTH_PEPPER);
  const key = parseAccountKey(src.ACCOUNT_KEY);
  if (pepper && key) return { ok: true, keys: { pepper, key } };
  const missing: ("AUTH_PEPPER" | "ACCOUNT_KEY")[] = [];
  if (!pepper) missing.push("AUTH_PEPPER");
  if (!key) missing.push("ACCOUNT_KEY");
  return { ok: false, missing };
}

export function authEnv(): AuthEnvState {
  return parseAuthEnv({ AUTH_PEPPER: process.env.AUTH_PEPPER, ACCOUNT_KEY: process.env.ACCOUNT_KEY });
}

/** Cookie: сессия — 30 дней (срок держит база; cookie чуть дольше не нужна), challenge входа — 15 минут. */
export const SESSION_COOKIE = "ks_session";
export const LOGIN_COOKIE = "ks_login";

/**
 * А2з (решение Данила 11.12 по #1095, п. 2): ключи входа для базы РЕГИОНА `region` с этой выкладки. Перец HMAC
 * (`AUTH_PEPPER`) — общий для всех регионов (#982); ключ шифрования почты — СВОЙ у каждого региона: `<ПРЕФИКС>ACCOUNT_KEY`
 * (`KZ1_ACCOUNT_KEY`). Регион этой выкладки (`ownRegion`) — `ACCOUNT_KEY` без префикса (в контейнере kz1 это ключ kz1).
 * У чужого региона без префикса (eu из контейнера региона) ключа отсюда нет — null. Нет ключа — null: вход через этот
 * регион «недоступен» (тот же 202 без письма), почта не шифруется чужим ключом.
 */
export function regionAuthKeys(
  region: string,
  ownRegion: string,
  envPrefix: string | null,
  src: Record<string, string | undefined> = process.env,
): AuthKeys | null {
  const pepper = parsePepper(src.AUTH_PEPPER);
  if (!pepper) return null;
  const raw = region === ownRegion ? src.ACCOUNT_KEY : envPrefix ? src[`${envPrefix}ACCOUNT_KEY`] : undefined;
  const key = parseAccountKey(raw);
  return key ? { pepper, key } : null;
}
