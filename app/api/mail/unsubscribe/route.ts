// S4 (#1167), Т15 (#1179): «Отписаться от напоминаний» одним касанием из письма (lib/mail/lifecycle). Без входа: ссылка подписана HMAC
// (AUTH_PEPPER), подходит только к этому аккаунту и действует UNSUB_TTL_DAYS дней; повтор безвреден (идемпотентно). Касается только
// напоминаний («Давно не записывали», «Корни готовы»); коды входа, чеки и письма об удалении отписки не имеют.
//   GET  — касание ссылки в письме → 303 на страницу «Напоминания отключены»;
//   POST — кнопка «Отписаться» почтового клиента (RFC 8058, заголовки List-Unsubscribe / List-Unsubscribe-Post): один запрос,
//          без входа и без редиректа, 200 при успехе (в том числе при повторе); тело формы почтового клиента не читаем — токен в адресе;
//   HEAD — проверка ссылки сканером почты: ничего не меняет (иначе Next выполнил бы GET и отписал человека без касания).
// Вернуть напоминания — переключатель в /account. Приватность №1: в ответе и в логе — ни адреса, ни id аккаунта.
import { authEnv } from "@/lib/auth/config";
import { lifecycleStore } from "@/lib/db/cabinet";
import { checkUnsubToken } from "@/lib/mail/lifecycle/unsub";

export const dynamic = "force-dynamic";

const HEADERS = { "cache-control": "no-store", "referrer-policy": "no-referrer" };

type Outcome = "ok" | "bad" | "expired" | "error";

async function unsubscribe(token: string | null): Promise<Outcome> {
  const e = authEnv();
  if (!e.ok) return "error";
  const t = checkUnsubToken(e.keys.pepper, token);
  if (!t.ok) return t.reason;
  const store = lifecycleStore();
  if (!store) return "error";
  try {
    // аккаунта уже нет (удалён) — тоже «отключено»: по ответу не узнать, есть ли такой аккаунт
    await store.setRemindersOff(t.accountId, true, new Date());
    return "ok";
  } catch (err) {
    console.error("[mail] отписка:", err instanceof Error ? err.message.slice(0, 120) : "ошибка");
    return "error";
  }
}

const POST_STATUS: Record<Outcome, number> = { ok: 200, bad: 400, expired: 410, error: 503 };

export async function GET(req: Request) {
  const o = await unsubscribe(new URL(req.url).searchParams.get("t"));
  const to = o === "ok" ? "/mail/unsubscribed" : o === "expired" ? "/mail/unsubscribed?err=expired" : "/mail/unsubscribed?err=1";
  return new Response(null, { status: 303, headers: { ...HEADERS, location: to } });
}

export async function POST(req: Request) {
  const o = await unsubscribe(new URL(req.url).searchParams.get("t"));
  return new Response(null, { status: POST_STATUS[o], headers: HEADERS });
}

export function HEAD() {
  return new Response(null, { status: 200, headers: HEADERS });
}
