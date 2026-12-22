import "server-only";
// S1б: вход на сервере — флаг, сборка порта из окружения, cookie, «кто пришёл», проверка опасных действий.
// Доменный код и ручки знают только это и lib/auth/roles; таблицы — в lib/db/auth.
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { authStore, authStoreFor } from "@/lib/db/auth";
import { flag } from "@/lib/flags";
import { getMailer, mailMode } from "@/lib/mail";
import { kickLifecycle } from "@/lib/mail/lifecycle/kick";
import { appEnv, dataRegion, parseOrigin, siteUrl } from "@/lib/hosting";
import { regionHostsInfo } from "@/lib/regions/hosts";
import { REGIONS, regionInfo } from "@/lib/regions/registry";
import { CHALLENGE_TTL_MS, SESSION_MAX_MS, deviceLabel, safeNext } from "./core";
import { authEnv, LOGIN_COOKIE, regionAuthKeys, SESSION_COOKIE } from "./config";
import { googleEndpoints as googleEndpointsFor, GOOGLE_MOCK_ORIGIN_ENV, GOOGLE_CONFIRM_COOKIE, GOOGLE_CONFIRM_TTL_MS, GOOGLE_FLOW_COOKIE, GOOGLE_FLOW_PATH, GOOGLE_FLOW_TTL_MS, GoogleKeys, googleRedirectUri, openConfirm, parseGoogleEnv, type GoogleConfig, type GoogleConfirm } from "./google";
import { can, type FamilyActor, type Need, type Verdict } from "./roles";
import { AuthService, type CurrentSession } from "./service";

/** Флаг accounts_v1 (решается окружением). Выключен — вход, кабинет, почта на /start и баннер владельца скрыты. */
export function accountsOn(): boolean {
  return flag("accounts_v1");
}

/** Р5а: Род узнаёт о новом владельце книги. Флаг rod_v1 выключен — не делаем ничего. */
const rodOwnerChanged = async (familyId: string) => (flag("rod_v1") ? (await import("@/lib/rod/service")).rodService()?.ownerChanged(familyId) : undefined);

export type AuthUnavailable = "env" | "store";

/** Порт входа из окружения или причина, почему его нет (без значений секретов). */
export function authService(): { ok: true; service: AuthService } | { ok: false; reason: AuthUnavailable; missing?: string[] } {
  const e = authEnv();
  if (!e.ok) return { ok: false, reason: "env", missing: e.missing };
  const store = authStore();
  if (!store) return { ok: false, reason: "store", missing: ["DATABASE_URL"] };
  return { ok: true, service: new AuthService({ store, mailer: getMailer(), keys: e.keys, afterOwnerClaimed: kickLifecycle, afterOwnerChanged: rodOwnerChanged }) };
}

/**
 * А2ж (#1067): порт входа над базой РЕГИОНА аккаунта (почта и письмо — те же). Ключи (А2з, #1095 п. 2): перец AUTH_PEPPER
 * общий для регионов (#982), ключ почты — свой у региона (`<ПРЕФИКС>ACCOUNT_KEY`, `regionAuthKeys`). null — вход не
 * настроен, ключа региона нет или регион отсюда недоступен (не активен, нет `<ПРЕФИКС>DATABASE_URL`).
 */
export function authServiceFor(region: string): AuthService | null {
  const keys = regionAuthKeys(region, dataRegion(), regionInfo(region)?.envPrefix ?? null);
  if (!keys) return null;
  let store;
  try {
    store = authStoreFor(region);
  } catch {
    return null; // RegionUnavailableError: регион не активен / не настроен
  }
  return store ? new AuthService({ store, mailer: getMailer(), keys, afterOwnerClaimed: kickLifecycle, afterOwnerChanged: rodOwnerChanged }) : null;
}

/** Раздел auth для /api/health — без значений. google — заданы ли GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET (S1г). */
export function authHealth(): { flag: boolean; configured: boolean; mail: string; google: boolean; missing?: string[] } {
  const a = authService();
  return { flag: accountsOn(), configured: a.ok, mail: mailMode(), google: Boolean(googleConfig()), ...(a.ok ? {} : { missing: a.missing }) };
}

// ── S1г: вход через Google ──

/** GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET или null. */
export function googleConfig(): GoogleConfig | null {
  return parseGoogleEnv({ GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET });
}

/** Показывать ли «Войти через Google»: флаг accounts_v1, вход настроен (перец, ключ, база) и заданы оба GOOGLE_*. */
export function googleOn(): boolean {
  return accountsOn() && Boolean(googleConfig()) && authService().ok;
}

/** Origin запроса за прокси (x-forwarded-proto / -host). */
export function requestOrigin(h: Pick<Headers, "get">): string | null {
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return null;
  const name = host.split(",")[0]!.trim();
  // за прокси (Vercel, контейнер) схема — в x-forwarded-proto; без него — https, кроме localhost (npm run dev / e2e)
  const proto = (h.get("x-forwarded-proto") ?? "").split(",")[0]!.trim() || (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(name) ? "http" : "https");
  return `${proto}://${name}`;
}

/**
 * redirect_uri Google для этого запроса: origin — APP_ORIGIN, адрес сайта (siteUrl: прод, превью = staging) или хост
 * региона (REGION_HOSTS); вне Production — ещё localhost. Иначе null (вход через Google отсюда не начинаем).
 */
export function googleRedirectFor(h: Pick<Headers, "get">): string | null {
  const allowed = [parseOrigin(process.env.APP_ORIGIN), siteUrl(), ...regionHostsInfo(process.env, REGIONS).hosts.values()];
  return googleRedirectUri(requestOrigin(h), allowed, appEnv() !== "production");
}

const g = globalThis as { __googleKeys?: GoogleKeys };

/** Т15 (#1170): адреса token endpoint и JWKS — Google; в e2e (не Production) — мок-сервер из GOOGLE_OIDC_MOCK_ORIGIN. */
export function googleEndpoints(): { tokenUrl: string; jwksUrl: string; mock: boolean } {
  return googleEndpointsFor({ mockOrigin: process.env[GOOGLE_MOCK_ORIGIN_ENV], production: appEnv() === "production" });
}

/** Ключи Google (JWKS) — один кэш на процесс. */
export function googleKeys(): GoogleKeys {
  return (g.__googleKeys ??= new GoogleKeys((url, init) => fetch(url, init), Date.now, googleEndpoints().jwksUrl));
}

/** Cookie хода входа через Google: HttpOnly, Secure (HTTPS), SameSite=Lax (возврат с Google — переход верхнего уровня). */
export async function setGoogleFlow(sealed: string): Promise<void> {
  (await cookies()).set(GOOGLE_FLOW_COOKIE, sealed, {
    httpOnly: true,
    secure: await secureCookie(),
    sameSite: "lax",
    path: GOOGLE_FLOW_PATH,
    maxAge: Math.floor(GOOGLE_FLOW_TTL_MS / 1000),
  });
}

export async function readGoogleFlow(): Promise<string | null> {
  return (await cookies()).get(GOOGLE_FLOW_COOKIE)?.value ?? null;
}

export async function clearGoogleFlow(): Promise<void> {
  (await cookies()).set(GOOGLE_FLOW_COOKIE, "", { path: GOOGLE_FLOW_PATH, maxAge: 0 });
}

/**
 * Т14 (#1171): cookie «подтвердите почту один раз» после входа через Google (почта не на Google). Path=/ — её читают
 * страница /login (форма кода) и /api/auth/verify (запомнить Google-аккаунт после верного кода). HttpOnly, 15 мин.
 */
export async function setGoogleConfirm(sealed: string): Promise<void> {
  (await cookies()).set(GOOGLE_CONFIRM_COOKIE, sealed, {
    httpOnly: true,
    secure: await secureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(GOOGLE_CONFIRM_TTL_MS / 1000),
  });
}

export async function readGoogleConfirm(): Promise<string | null> {
  return (await cookies()).get(GOOGLE_CONFIRM_COOKIE)?.value ?? null;
}

/** Т14 (#1171): открытая cookie подтверждения этого браузера (почта, HMAC Google-аккаунта, next); нет / устарела / подделка — null. */
export async function googleConfirmation(): Promise<GoogleConfirm | null> {
  const env = authEnv();
  return env.ok ? openConfirm(env.keys.pepper, await readGoogleConfirm(), Date.now()) : null;
}

export async function clearGoogleConfirm(): Promise<void> {
  (await cookies()).set(GOOGLE_CONFIRM_COOKIE, "", { path: "/", maxAge: 0 });
}

/** Показывать ли код на экране (адаптер dev; в Production — никогда). */
export function devCodeAllowed(): boolean {
  return appEnv() !== "production" && mailMode() === "dev";
}

/** IP клиента за прокси: первый адрес x-forwarded-for, иначе x-real-ip. В базу — только HMAC. */
export function clientIp(h: Pick<Headers, "get">): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "unknown";
}

export function deviceFrom(h: Pick<Headers, "get">): string | null {
  return deviceLabel(h.get("user-agent"));
}

/** CSRF (AUTH.md §4): изменения — только с Origin этого же хоста. Нет Origin — отказ. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Secure — только по HTTPS: на http://localhost (e2e, телефон по Wi-Fi) Safari не сохраняет Secure-cookie. */
async function secureCookie(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") return false;
  const h = await headers();
  const proto = (h.get("x-forwarded-proto") ?? "").split(",")[0]!.trim();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  return proto !== "http" && !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
}

/** Cookie сессии: HttpOnly, Secure (HTTPS), SameSite=Lax, Path=/, без Domain — только хост региона. */
export async function setSessionCookie(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: await secureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(SESSION_MAX_MS / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Challenge входа: код подходит только в браузере, который его запросил. */
export async function setLoginChallenge(challenge: string): Promise<void> {
  (await cookies()).set(LOGIN_COOKIE, challenge, {
    httpOnly: true,
    secure: await secureCookie(),
    sameSite: "lax",
    path: "/api/auth",
    maxAge: Math.floor(CHALLENGE_TTL_MS / 1000),
  });
}

export async function readLoginChallenge(): Promise<string | null> {
  return (await cookies()).get(LOGIN_COOKIE)?.value ?? null;
}

export async function clearLoginChallenge(): Promise<void> {
  (await cookies()).set(LOGIN_COOKIE, "", { path: "/api/auth", maxAge: 0 });
}

export async function sessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** Кто вошёл (или null: флаг выключен, вход не настроен, нет cookie, сессия истекла). */
export async function currentAccount(): Promise<(CurrentSession & { service: AuthService }) | null> {
  if (!accountsOn()) return null;
  const a = authService();
  if (!a.ok) return null;
  const s = await a.service.getSession(await sessionToken()).catch((e: unknown) => {
    console.error("[auth] сессия:", e instanceof Error ? e.message : "ошибка");
    return null;
  });
  return s ? { ...s, service: a.service } : null;
}

/** Страница только для вошедших: нет сессии — на /login с возвратом сюда. */
export async function requireAccount(next: string): Promise<CurrentSession & { service: AuthService }> {
  const s = await currentAccount();
  if (!s) redirect(`/login?next=${encodeURIComponent(safeNext(next))}`);
  return s;
}

/**
 * Кто пришёл к семье: аккаунт с ролью (если вошёл и состоит в семье) или гость по ссылке (права редактора, Р7).
 * Флаг выключен — всегда ссылка: гостевой путь без флага не меняется.
 */
export async function familyActor(familyId: string): Promise<FamilyActor> {
  const s = await currentAccount();
  if (!s) return { via: "link" };
  const role = await s.service.role(familyId, s.accountId).catch(() => null);
  return role ? { via: "account", role, fresh: s.fresh } : { via: "link" };
}

/**
 * Проверка перед действием над семьёй (опасные — удаление, экспорт, смена владельца, участники: только владелец и код
 * не старше 10 минут). Вызывать в ручке ПОСЛЕ проверки ссылки семьи (requireFamily).
 */
export async function checkFamilyNeed(familyId: string, need: Need): Promise<Verdict> {
  return can(await familyActor(familyId), need);
}

/** Тексты отказа для ответа ручки. */
export const VERDICT_MESSAGE: Record<Exclude<Verdict, "ok">, string> = {
  need_owner: "Это может сделать только владелец книги. Войдите в аккаунт владельца.",
  need_reauth: "Для этого действия подтвердите вход: мы отправим код ещё раз.",
  forbidden: "У вашей роли в книге нет прав на это действие.",
};
