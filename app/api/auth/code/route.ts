// S1б: POST /api/auth/code { email, purpose: login | claim | reauth, token? } — отправить код на почту.
// 202 { resendAfterSec, devCode? } — одинаково для новой и знакомой почты; cookie ks_login (challenge, 15 мин).
// claim — token ссылки семьи: можно ли этой почте стать владельцем (Р8) проверяется до письма. Ссылка — через lib/authz
// (#1016 п. 5: requireFamilyActor(token, "read")); нет / неверная / книга удаляется — 404 no_family, как раньше.
// devCode — только адаптер писем dev вне Production (staging, локально): код показывается на экране.
// А2ж (#1067, решение Данила 11.12): ответ одинаков и для аккаунта ДРУГОГО региона (regions_v1 + хост региона): код выдаёт
// и шлёт регион аккаунта (его база), ответ — тот же 202 «код отправлен»; на хост региона браузер переходит только после
// верного кода (/api/auth/verify → билет). Прежнего 409 other_region (выдавал, что аккаунт есть) больше нет.
// Флаг accounts_v1; выключен — 404.
import { headers } from "next/headers";
import { authServiceFor, clientIp, devCodeAllowed, setLoginChallenge } from "@/lib/auth/server";
import { requireFamilyActor } from "@/lib/authz/server";
import { newSecret, RESEND_AFTER_MS } from "@/lib/auth/core";
import { loginRegion } from "@/lib/regions/redirect";
import { body, gate, json, mailFailed, minutes, serverError, str } from "../_lib/http";

export const dynamic = "force-dynamic";

const PURPOSES = ["login", "claim", "reauth"] as const;

export async function POST(req: Request) {
  const g = gate(req);
  if ("response" in g) return g.response;
  try {
    const b = await body(req);
    const purpose = PURPOSES.find((p) => p === b.purpose) ?? "login";
    // А2ж (#1067): аккаунт другого региона с хостом — код выдаёт база региона аккаунта; ответ — как для любой почты
    let service = g.service;
    if (purpose === "login") {
      const other = await loginRegion(str(b.email));
      if (other) {
        const regional = authServiceFor(other.region);
        if (!regional) {
          // регион отсюда недоступен: ответ тот же (не выдаём, что аккаунт там есть), письма нет — в лог только id региона
          console.warn(`[auth] вход: регион аккаунта ${other.region} недоступен с этой выкладки`);
          await setLoginChallenge(newSecret());
          return json({ resendAfterSec: RESEND_AFTER_MS / 1000 }, 202);
        }
        service = regional;
      }
    }
    let familyId: string | null = null;
    if (purpose === "claim") {
      const view = str(b.token) ? await requireFamilyActor(str(b.token), "read").then((r) => r.view, () => null) : null;
      if (!view) return json({ error: "no_family", message: "Ссылка книги не подходит. Откройте её ещё раз из сообщения." }, 404);
      familyId = view.family.id;
    }
    const r = await service.requestCode({ email: str(b.email), purpose, ip: clientIp(await headers()), familyId });
    if (!r.ok) {
      switch (r.error) {
        case "invalid_email":
          return json({ error: r.error, message: "Проверьте почту — похоже, в адресе опечатка." }, 400);
        case "rate_limited":
          return json({ error: r.error, retryAfterSec: r.retryAfterSec, message: `Слишком часто. Попробуйте через ${minutes(r.retryAfterSec)}.` }, 429);
        case "no_family":
          return json({ error: r.error, message: "Книга не найдена. Откройте её ещё раз по ссылке из сообщения." }, 404);
        case "mail_failed":
          return mailFailed(r.kind);
        case "has_owner":
          return json({ error: r.error, message: "У этой книги уже есть владелец. Попросите его пригласить вас." }, 409);
        case "reserved":
          return json(
            {
              error: r.error,
              message: r.hint
                ? `Владельцем книги может стать адрес, указанный при её создании: ${r.hint}. Войдите с этой почтой или напишите нам.`
                : "Владельцем этой книги может стать только тот, кто её оплатил. Войдите с его почтой или напишите нам.",
            },
            409,
          );
      }
    }
    await setLoginChallenge(r.challenge);
    return json({ resendAfterSec: r.resendAfterSec, ...(r.shown && devCodeAllowed() ? { devCode: r.shown } : {}) }, 202);
  } catch (e) {
    return serverError(e);
  }
}
