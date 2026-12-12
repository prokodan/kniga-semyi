// S1г (флаг accounts_v1): GET /api/auth/google/callback?code&state — возврат с Google. Проверки: cookie хода входа
// (ks_google: запечатана, 10 мин, одноразовая — гасится сразу), state (за постоянное время), redirect_uri этого запроса =
// записанному, обмен кода с code_verifier (PKCE), id_token — подпись по JWKS Google, iss, aud, exp, nonce, email_verified.
// Почта из Google → тот же аккаунт, что у входа кодом (HMAC почты), иначе новый; сессия — как у кода, но без «кода ещё
// раз» (опасные действия — только свежим кодом на почту, docs/v3/AUTH.md §0г); вход — в access_log (login_google).
// Регионы — как у входа кодом (#1067, docs/REGIONS.md §4а): аккаунт другого региона с хостом — сессия в базе его региона,
// 303 на `<хост региона>/login/continue#<билет>` (cookie ставит хост региона); регион недоступен — «не работает».
// claim (кнопка на /start после создания книги): привязка по правилу Р8; не вышло — /account?claim=<итог>.
// Ошибки — 303 на /login?google=<вид>. В лог — только вид ошибки, без почты, кода и токенов.
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { authEnv } from "@/lib/auth/config";
import { exchangeCode, openFlow, sameValue, verifyIdToken, type GoogleFlow } from "@/lib/auth/google";
import {
  accountsOn,
  authService,
  authServiceFor,
  clearGoogleFlow,
  clientIp,
  deviceFrom,
  googleConfig,
  googleKeys,
  googleRedirectFor,
  readGoogleFlow,
  requestOrigin,
  sessionToken,
  setSessionCookie,
} from "@/lib/auth/server";
import { indexAccount } from "@/lib/db/region-index";
import { dataRegion } from "@/lib/hosting";
import { globalHostLimitOn, loginRegion } from "@/lib/regions/redirect";
import { json, serverError } from "../../_lib/http";

export const dynamic = "force-dynamic";

function go(url: URL | string): NextResponse {
  const res = NextResponse.redirect(url, 303);
  res.headers.set("cache-control", "no-store");
  res.headers.set("referrer-policy", "no-referrer"); // в адресе — code и state Google
  return res;
}

export async function GET(req: Request) {
  if (!accountsOn()) return json({ error: "not_found" }, 404);
  const h = await headers();
  const base = requestOrigin(h) ?? req.url;
  const back = (reason: string, flow?: GoogleFlow | null) => {
    const u = new URL("/login", base);
    u.searchParams.set("google", reason);
    if (flow?.purpose === "login" && flow.next !== "/account") u.searchParams.set("next", flow.next);
    return go(u);
  };
  try {
    const cfg = googleConfig();
    const env = authEnv();
    const local = authService();
    if (!cfg || !env.ok || !local.ok) return back("unavailable");

    const flow = openFlow(env.keys.pepper, await readGoogleFlow(), Date.now());
    await clearGoogleFlow(); // одноразовая: повтор адреса с code не пройдёт
    if (!flow) return back("expired");
    const q = new URL(req.url).searchParams;
    const err = q.get("error");
    if (err) return back(err === "access_denied" ? "cancelled" : "failed", flow);
    if (!sameValue(q.get("state"), flow.state) || googleRedirectFor(h) !== flow.redirectUri) return back("expired", flow);
    const code = q.get("code");
    if (!code || code.length > 2048) return back("failed", flow);

    if (globalHostLimitOn()) {
      const lim = await local.service.hostLimit(clientIp(h));
      if (!lim.ok) return back("rate_limited", flow);
    }

    const ex = await exchangeCode((url, init) => fetch(url, init), {
      clientId: cfg.clientId,
      clientSecret: cfg.clientSecret,
      code,
      verifier: flow.verifier,
      redirectUri: flow.redirectUri,
    });
    if (!ex.ok) {
      console.warn(`[auth] google: ${ex.error}`);
      return back("failed", flow);
    }
    const v = await verifyIdToken(ex.idToken, googleKeys(), { clientId: cfg.clientId, nonce: flow.nonce, now: Date.now() });
    if (!v.ok) {
      console.warn(`[auth] google: id_token ${v.error}`);
      return back(v.error === "email_unverified" ? "unverified" : "failed", flow);
    }
    const email = v.identity.email;

    // #1067: аккаунт другого региона с хостом — вход в базе его региона, cookie ставит его хост (билет во фрагменте)
    const other = await loginRegion(email);
    const service = other ? authServiceFor(other.region) : local.service;
    if (!service) {
      console.warn(`[auth] google: регион аккаунта ${other?.region ?? "?"} недоступен с этой выкладки`);
      return back("unavailable", flow);
    }
    const r = await service.signInVerifiedEmail({
      email,
      provider: "google",
      ip: clientIp(h),
      device: deviceFrom(h),
      currentToken: other ? null : await sessionToken(), // сессия этого хоста к региону аккаунта не относится
      familyId: !other && flow.purpose === "claim" ? flow.familyId : null, // книга и аккаунт в разных базах не связываются
    });
    if (!r.ok) return back(r.error === "rate_limited" ? "rate_limited" : "failed", flow);

    if (other) {
      if (!r.token) return back("failed", flow);
      const ticket = service.handoffTicket(r.token, other.region, service.handoffBinding(clientIp(h), h.get("user-agent")));
      return go(`${other.origin}/login/continue#${ticket}`);
    }
    if (r.token) await setSessionCookie(r.token);
    // А2г-2 (#982, флаг regions_v1): новый аккаунт — в account_index (HMAC почты → регион этой выкладки); сбой вход не ломает
    if (r.isNew) await indexAccount(email, dataRegion());

    if (flow.purpose === "claim" && r.claim !== "claimed" && r.claim !== "already") {
      return go(new URL(`/account?claim=${r.claim ?? "no_family"}`, base));
    }
    return go(new URL(flow.next, base));
  } catch (e) {
    return serverError(e);
  }
}
