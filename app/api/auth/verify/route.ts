// S1б: POST /api/auth/verify { email, code } — проверить код из письма.
// 200 { ok, isNew, claim? } + cookie ks_session (HttpOnly, Secure по HTTPS, SameSite=Lax, без Domain);
// 401 { error: wrong | expired | locked | invalid, left?, message }; 429 при лимите IP. Флаг accounts_v1; выключен — 404.
// А2ж (#1067): аккаунт другого региона с хостом — код проверяет база региона; верный → 200 { ok, redirect } — адрес
// `<хост региона>/login/continue#<билет>` (cookie сессии ставит хост региона, POST /api/auth/handoff). Ошибки — те же.
// А2з (#1095): так же — claim и reauth (п. 3; claim книги этого хоста аккаунтом другого региона не привязывается — книга и
// аккаунт в разных базах: claim: "other_region"); билет мягко привязан к сети IP и user-agent (п. 4); общий лимит IP
// глобального хоста (п. 5).
// Т14 (#1171): после входа через Google с почтой не на Google (cookie подтверждения ks_google_confirm) верный код на ЭТУ почту
// запоминает Google-аккаунт — дальше он входит без кода. Другая почта в форме — подтверждения нет, cookie не трогаем.
import { headers } from "next/headers";
import { authEnv } from "@/lib/auth/config";
import { normalizeEmail } from "@/lib/auth/core";
import { openConfirm } from "@/lib/auth/google";
import {
  authServiceFor,
  clearGoogleConfirm,
  clearLoginChallenge,
  clientIp,
  deviceFrom,
  readGoogleConfirm,
  readLoginChallenge,
  sessionToken,
  setSessionCookie,
} from "@/lib/auth/server";
import { globalHostLimitOn, loginRegion } from "@/lib/regions/redirect";
import { indexAccount } from "@/lib/db/region-index";
import { dataRegion } from "@/lib/hosting";
import { body, gate, json, minutes, serverError, str } from "../_lib/http";

export const dynamic = "force-dynamic";

const CLAIM_MESSAGE = {
  claimed: "Готово: книга сохранена в ваш аккаунт.",
  already: "Книга уже в вашем аккаунте.",
  has_owner: "Вы вошли, но у этой книги уже есть владелец — попросите его пригласить вас.",
  reserved: "Вы вошли, но владельцем этой книги может стать только адрес, указанный при её создании.",
  no_family: "Вы вошли, но книга не найдена.",
  other_region: "Вы вошли. Книга хранится в другом регионе, чем ваш аккаунт, — привязать её пока нельзя. Напишите нам, и мы поможем.",
} as const;

export async function POST(req: Request) {
  const g = gate(req);
  if ("response" in g) return g.response;
  try {
    const b = await body(req);
    const h = await headers();
    if (globalHostLimitOn()) {
      const lim = await g.service.hostLimit(clientIp(h));
      if (!lim.ok) return json({ error: "rate_limited", message: `Слишком много попыток. Попробуйте через ${minutes(lim.retryAfterSec)}.` }, 429);
    }
    const other = await loginRegion(str(b.email));
    const service = other ? authServiceFor(other.region) : g.service;
    if (!service) return json({ error: "expired", message: "Код устарел — отправим новый?" }, 401); // регион недоступен — как «кода нет»
    const r = await service.verifyCode({
      email: str(b.email),
      code: str(b.code),
      challenge: await readLoginChallenge(),
      ip: clientIp(h),
      device: deviceFrom(h),
      currentToken: other ? null : await sessionToken(), // сессия этого хоста к региону аккаунта не относится
    });
    if (!r.ok) {
      if (r.error === "rate_limited") {
        return json({ error: r.error, message: `Слишком много попыток. Попробуйте через ${minutes(r.retryAfterSec)}.` }, 429);
      }
      const message =
        r.error === "wrong"
          ? `Код не подошёл. Осталось попыток: ${r.left}.`
          : r.error === "invalid"
            ? "Введите шесть цифр из письма."
            : r.error === "locked"
              ? "Попытки закончились. Отправим новый код?"
              : "Код устарел — отправим новый?";
      return json({ error: r.error, ...(r.left !== undefined ? { left: r.left } : {}), message }, 401);
    }
    // Т14 (#1171): ящик подтверждён кодом — запомнить Google-аккаунт, с которым пришли (та же почта, cookie ещё жива)
    const env = authEnv();
    const confirm = env.ok ? openConfirm(env.keys.pepper, await readGoogleConfirm(), Date.now()) : null;
    if (confirm && normalizeEmail(confirm.email) === normalizeEmail(str(b.email))) {
      await service.confirmGoogle(r.accountId, confirm.subHash);
      await clearGoogleConfirm();
    }
    if (other && r.token) {
      // #1067: вход прошёл в базе региона аккаунта — cookie ставит его хост; билет — во фрагменте адреса (на сервер не уходит)
      await clearLoginChallenge();
      const ticket = service.handoffTicket(r.token, other.region, service.handoffBinding(clientIp(h), h.get("user-agent")));
      const otherRegion = r.purpose === "claim" || confirm?.claim === "other_region";
      const claim = otherRegion ? { claim: "other_region" as const, message: CLAIM_MESSAGE.other_region } : {};
      // #1172: причина видна и на хосте региона (/login/continue → «Мои книги» с объяснением)
      return json({ ok: true, isNew: r.isNew, redirect: `${other.origin}/login/continue${otherRegion ? "?claim=other_region" : ""}#${ticket}`, ...claim });
    }
    if (r.token) await setSessionCookie(r.token);
    await clearLoginChallenge();
    // А2г-2 (#982, флаг regions_v1): новый аккаунт — в account_index (HMAC почты → регион этой выкладки); сбой вход не ломает
    if (r.isNew) await indexAccount(str(b.email), dataRegion());
    return json({ ok: true, isNew: r.isNew, ...(r.claim ? { claim: r.claim, message: CLAIM_MESSAGE[r.claim] } : {}) });
  } catch (e) {
    return serverError(e);
  }
}
