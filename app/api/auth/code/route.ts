// S1б: POST /api/auth/code { email, purpose: login | claim | reauth, token? } — отправить код на почту.
// 202 { resendAfterSec, devCode? } — одинаково для новой и знакомой почты; cookie ks_login (challenge, 15 мин).
// claim — token ссылки семьи: можно ли этой почте стать владельцем (Р8) проверяется до письма. Ссылка — через lib/authz
// (#1016 п. 5: requireFamilyActor(token, "read")); нет / неверная / книга удаляется — 404 no_family, как раньше.
// devCode — только адаптер писем dev вне Production (staging, локально): код показывается на экране.
// А2ж (#1067, решение Данила 11.12): ответ одинаков и для аккаунта ДРУГОГО региона (regions_v1 + хост региона): код выдаёт
// и шлёт регион аккаунта (его база), ответ — тот же 202 «код отправлен»; на хост региона браузер переходит только после
// верного кода (/api/auth/verify → билет). Прежнего 409 other_region (выдавал, что аккаунт есть) больше нет.
// А2з (решения Данила 11.12 по #1095): тем же переходом идут claim и reauth (п. 3) — код у региона аккаунта; для claim книгу
// (Р8) проверяет база книги здесь до письма. Глобальный хост считает общий лимит IP (п. 5, host_ip) до поиска в индексе.
// Флаг accounts_v1; выключен — 404.
import { headers } from "next/headers";
import { authServiceFor, clientIp, devCodeAllowed, setLoginChallenge } from "@/lib/auth/server";
import { requireFamilyActor } from "@/lib/authz/server";
import { newSecret, RESEND_AFTER_MS } from "@/lib/auth/core";
import { globalHostLimitOn, loginRegion } from "@/lib/regions/redirect";
import { body, gate, json, mailFailed, serverError, str } from "../_lib/http";
import { apiT, waitText } from "@/app/api/_lib/t";
import { flag } from "@/lib/flags";

export const dynamic = "force-dynamic";

const PURPOSES = ["login", "claim", "reauth"] as const;

/** П1 (флаг steps_forward): форма проверит код сама после шестой цифры. Поле одинаково для любой почты; выключен — поля нет. */
const autoField = () => (flag("steps_forward") ? { auto: true } : {});

export async function POST(req: Request) {
  const g = gate(req);
  if ("response" in g) return g.response;
  try {
    const b = await body(req);
    const purpose = PURPOSES.find((p) => p === b.purpose) ?? "login";
    const ip = clientIp(await headers());
    if (globalHostLimitOn()) {
      const lim = await g.service.hostLimit(ip);
      if (!lim.ok) return json({ error: "rate_limited", retryAfterSec: lim.retryAfterSec, message: (await apiT())("api.tooOften", { time: waitText(await apiT(), lim.retryAfterSec) }) }, 429);
    }
    let familyId: string | null = null;
    if (purpose === "claim") {
      const view = str(b.token) ? await requireFamilyActor(str(b.token), "read").then((r) => r.view, () => null) : null;
      if (!view) return json({ error: "no_family", message: (await apiT())("api.auth.badLink") }, 404);
      familyId = view.family.id;
    }
    // А2ж (#1067) + А2з (#1095 п. 3): аккаунт другого региона с хостом — код выдаёт база региона аккаунта (вход, claim,
    // reauth); ответ — как для любой почты
    let service = g.service;
    let claimChecked = false;
    const other = await loginRegion(str(b.email));
    if (other) {
      const regional = authServiceFor(other.region);
      if (!regional) {
        // регион отсюда недоступен: ответ тот же (не выдаём, что аккаунт там есть), письма нет — в лог только id региона
        console.warn(`[auth] код: регион аккаунта ${other.region} недоступен с этой выкладки`);
        await setLoginChallenge(newSecret());
        return json({ resendAfterSec: RESEND_AFTER_MS / 1000, ...autoField() }, 202);
      }
      if (purpose === "claim" && familyId) {
        // книга — здесь (её ссылка не увела на хост региона): правило владельца Р8 проверяет её база, до письма
        const c = await g.service.claimPrecheck(str(b.email), familyId);
        if (!c.ok) return claimRefused(c.error, c.hint ?? null);
        claimChecked = true;
      }
      service = regional;
    }
    const r = await service.requestCode({ email: str(b.email), purpose, ip, familyId: claimChecked ? null : familyId, claimChecked });
    if (!r.ok) {
      switch (r.error) {
        case "rate_limited":
          return json({ error: r.error, retryAfterSec: r.retryAfterSec, message: (await apiT())("api.tooOften", { time: waitText(await apiT(), r.retryAfterSec) }) }, 429);
        case "mail_failed":
          return mailFailed(r.kind);
        default:
          return claimRefused(r.error, r.error === "reserved" ? (r.hint ?? null) : null);
      }
    }
    await setLoginChallenge(r.challenge);
    return json({ resendAfterSec: r.resendAfterSec, ...autoField(), ...(r.shown && devCodeAllowed() ? { devCode: r.shown } : {}) }, 202);
  } catch (e) {
    return serverError(e);
  }
}

/** Отказ до письма: опечатка в почте или книга (Р8) — одинаково для аккаунта этого и другого региона. */
async function claimRefused(error: "invalid_email" | "no_family" | "has_owner" | "reserved", hint: string | null) {
  switch (error) {
    case "invalid_email":
      return json({ error, message: (await apiT())("api.auth.badEmail") }, 400);
    case "no_family":
      return json({ error, message: (await apiT())("api.auth.bookNotFound") }, 404);
    case "has_owner":
      return json({ error, message: (await apiT())("api.auth.hasOwner") }, 409);
    case "reserved":
      return json(
        {
          error,
          message: hint ? (await apiT())("api.auth.reservedHint", { hint }) : (await apiT())("api.auth.reservedPaid"),
        },
        409,
      );
  }
}
