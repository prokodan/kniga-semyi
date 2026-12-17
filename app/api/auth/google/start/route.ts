// S1г (флаг accounts_v1, кнопка — только при заданных GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET): POST /api/auth/google/start
// — начать вход через Google. Тело — обычная форма (или JSON): purpose (login | claim), token (claim — ссылка книги),
// next (свой путь). Ответ — 303 на accounts.google.com (Authorization Code + PKCE S256, state, nonce); state, nonce,
// code_verifier, redirect_uri, id книги и next — в запечатанной cookie ks_google (AES-256-GCM, 10 мин, path /api/auth/google).
// Токен ссылки книги в cookie и в адрес Google не попадает — только id книги (проверка ссылки — lib/authz).
// redirect_uri — только с origin из APP_ORIGIN / адреса сайта / хостов регионов (вне Production — ещё localhost); иначе
// назад на /login с «Вход через Google сейчас не работает». Флаг выключен — 404; чужой Origin — 403 (CSRF).
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { safeNext } from "@/lib/auth/core";
import { authEnv } from "@/lib/auth/config";
import { GOOGLE_FLOW_TTL_MS, authorizeUrl, randomToken, sealFlow, type GooglePurpose } from "@/lib/auth/google";
import { accountsOn, authService, googleConfig, googleRedirectFor, requestOrigin, sameOrigin, setGoogleFlow } from "@/lib/auth/server";
import { requireFamilyActor } from "@/lib/authz/server";
import { json, serverError } from "../../_lib/http";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

async function fields(req: Request): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  try {
    if ((req.headers.get("content-type") ?? "").includes("application/json")) {
      const b: unknown = await req.json();
      if (b && typeof b === "object") for (const [k, v] of Object.entries(b)) if (typeof v === "string") out[k] = v;
    } else {
      for (const [k, v] of (await req.formData()).entries()) if (typeof v === "string") out[k] = v;
    }
  } catch {
    /* пустое тело — как вход без параметров */
  }
  return out;
}

export async function POST(req: Request) {
  if (!accountsOn()) return json({ error: "not_found" }, 404);
  if (!sameOrigin(req)) return json({ error: "forbidden", message: (await apiT())("api.auth.reopenLogin") }, 403);
  const h = await headers();
  const base = requestOrigin(h) ?? req.url;
  const back = (reason: string) => NextResponse.redirect(new URL(`/login?google=${reason}`, base), 303);
  try {
    const cfg = googleConfig();
    const env = authEnv();
    if (!cfg || !env.ok || !authService().ok) return back("unavailable");
    const redirectUri = googleRedirectFor(h);
    if (!redirectUri) {
      console.warn("[auth] google: адрес сайта не из APP_ORIGIN / REGION_HOSTS — вход через Google не начат");
      return back("unavailable");
    }
    const f = await fields(req);
    const purpose: GooglePurpose = f.purpose === "claim" ? "claim" : "login";
    let familyId: string | null = null;
    if (purpose === "claim") {
      const view = f.token ? await requireFamilyActor(f.token, "read").then((r) => r.view, () => null) : null;
      if (!view) return back("no_family");
      familyId = view.family.id;
    }
    const state = randomToken();
    const nonce = randomToken();
    const verifier = randomToken();
    await setGoogleFlow(
      sealFlow(env.keys.pepper, { state, nonce, verifier, redirectUri, purpose, familyId, next: safeNext(f.next), exp: Date.now() + GOOGLE_FLOW_TTL_MS }),
    );
    const res = NextResponse.redirect(authorizeUrl({ clientId: cfg.clientId, redirectUri, state, nonce, verifier }), 303);
    res.headers.set("cache-control", "no-store");
    res.headers.set("referrer-policy", "no-referrer");
    return res;
  } catch (e) {
    return serverError(e);
  }
}
