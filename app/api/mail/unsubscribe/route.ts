// S4 (#1167): «Отписаться от напоминаний» одним касанием из письма (lib/mail/lifecycle). Без входа: ссылка подписана HMAC (AUTH_PEPPER) и
// подходит только к этому аккаунту; одно письмо — одна отписка, повтор безвреден. Касается только напоминаний («Давно не записывали»,
// «Корни готовы»); коды входа, чеки и письма об удалении отписки не имеют. GET — касание в письме, POST — RFC 8058 (кнопка почтового клиента).
// Вернуть напоминания — переключатель в /account. Приватность №1: в ответе и в логе — ни адреса, ни id аккаунта.
import { authEnv } from "@/lib/auth/config";
import { lifecycleStore } from "@/lib/db/cabinet";
import { verifyUnsubToken } from "@/lib/mail/lifecycle/unsub";

export const dynamic = "force-dynamic";

const HEADERS = { "cache-control": "no-store", "referrer-policy": "no-referrer" };

async function unsubscribe(token: string | null): Promise<boolean> {
  const e = authEnv();
  if (!e.ok) return false;
  const id = verifyUnsubToken(e.keys.pepper, token);
  if (!id) return false;
  const store = lifecycleStore();
  if (!store) return false;
  try {
    await store.setRemindersOff(id, true, new Date());
    return true;
  } catch (err) {
    console.error("[mail] отписка:", err instanceof Error ? err.message.slice(0, 120) : "ошибка");
    return false;
  }
}

export async function GET(req: Request) {
  const ok = await unsubscribe(new URL(req.url).searchParams.get("t"));
  return new Response(null, { status: 303, headers: { ...HEADERS, location: ok ? "/mail/unsubscribed" : "/mail/unsubscribed?err=1" } });
}

export async function POST(req: Request) {
  const ok = await unsubscribe(new URL(req.url).searchParams.get("t"));
  return new Response(null, { status: ok ? 200 : 400, headers: HEADERS });
}
