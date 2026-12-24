import { requireTablet } from "@/lib/authz/server";
import { passFamily } from "@/lib/centers/kiosk/pass";
import { relayFor } from "@/lib/centers/kiosk/relay";
import { requireTabletStore } from "@/lib/db/centers/kiosk";
import { serviceLinkToken } from "@/lib/db/access";
import { systemToken } from "@/lib/db/token-core";
import { env } from "@/lib/env";
import { chainWith } from "@/lib/pipeline/chain";
import { getKioskStore } from "../../../_lib/store";
import { kioskError, ok, readJson } from "../../../_lib/http";

export const dynamic = "force-dynamic";
// как у самой долгой из вызываемых ручек (/api/stories/:id/process)
export const maxDuration = 60;

// Ц4 (docs/v3/CENTERS.md §5.6): запись с планшета центра. Экран знает только id книги; ключ книги сервер берёт сам и наружу не отдаёт.
// Пускает планшет с открытым днём и только к книге, которую он сейчас записывает (org_tablets.family_id). Отключили планшет, выключили
// волонтёра, книга закрылась — следующий же запрос получает отказ.
async function relay(req: Request, ctx: { params: Promise<{ path: string[] }> }): Promise<Response> {
  try {
    const { actor, org } = await requireTablet("kiosk");
    const familyId = passFamily(req.headers.get("x-family-token"));
    const path = (await ctx.params).path.map(encodeURIComponent).join("/");
    const to = relayFor(req.method, path);
    if (!to) return ok({ error: "not_found", message: "Такой страницы нет." }, 404);
    if (actor.via !== "tablet" || !actor.tabletId || !familyId || actor.bookId !== familyId) return ok({ error: "forbidden", message: "Нужен код волонтёра" }, 401);
    // РД-07: семья забрала книгу, пока планшет её держал, — дальше пишет только она
    if (!(await getKioskStore().records(org.id, familyId))) return ok({ error: "forbidden", message: "Книга уже у семьи. Продолжить можно с телефона семьи." }, 401);

    const link = await serviceLinkToken(familyId);
    const cron = env.cronSecret();
    const service = cron ? systemToken(cron, familyId) : link;
    if (!link || !service) return ok({ error: "not_found", message: "Книга не найдена" }, 404);
    await requireTabletStore().touch(org.id, actor.tabletId, new Date());

    const headers = new Headers(req.headers);
    headers.set("x-family-token", to.process ? service : link);
    headers.delete("content-length");
    let body: string | undefined;
    if (req.method === "POST") {
      const raw = { ...((await readJson(req)) ?? {}) };
      delete raw.token; // ключ — только из заголовка
      if (to.start) {
        raw.familyId = familyId;
        raw.volunteerId = actor.volunteerId ?? null; // кто записывает — по коду, а не со слов экрана
      }
      body = JSON.stringify(raw);
    }
    const url = new URL(req.url);
    url.pathname = `/api/${path}`;
    const inner = new Request(url, { method: req.method, headers, body });
    // дальше главу собирает сервер сам, без планшета и его cookie: ссылка книги за замком центра ему бы не открылась
    if (service) chainWith(inner, service);
    return await (await to.load())(inner, { params: Promise.resolve({ id: to.id ?? "" }) });
  } catch (e) {
    return kioskError(e);
  }
}

export { relay as GET, relay as POST };
