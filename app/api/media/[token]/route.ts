// А4-1 (флаг files_enc; ADR 0002 §4 «Плеер, QR, фото, PDF»): файл семьи по подписанной ссылке приложения.
// GET / HEAD /api/media/<токен> — токен выдаёт ObjectStore.signGet (EncryptedObjectStore) вместо ссылки хранилища: подпись
// MEDIA_URL_SECRET, срок, бакет и путь. Сервер читает объект, расшифровывает только нужные блоки и отвечает на Range
// (плеер iPhone). Права — как у прежней подписанной ссылки хранилища: у кого ссылка до срока, тот и читает. А4-2 (#1020,
// решение Данила): только подпись MEDIA_URL_SECRET и короткий срок (≤ 1 ч, MEDIA_LINK_MAX_TTL_SEC), токена семьи в адресе нет.
// В лог — ни токена, ни пути, ни содержимого.
import { isEncryptedStore, isFamilyObject, type ObjectStore } from "@/lib/db/storage";
import { parseMediaSecret, parseRange, verifyMedia } from "@/lib/db/storage/media";
import { objectStore, objectStoreFor } from "@/lib/db/storage/server";
import { typeByExt } from "@/lib/db/storage/encrypted";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const text = (status: number, body: string, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...extra } });

/** Content-Disposition с русским именем: ASCII-запасное + filename* (RFC 6266). */
function disposition(name: string): string {
  const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

async function open(store: ObjectStore, b: string, p: string, header: string | null) {
  if (isEncryptedStore(store)) return store.getRanged(b, p, (size) => parseRange(header, size));
  const info = await store.head(b, p);
  if (!info) return null;
  const range = parseRange(header, info.size);
  if (range === "bad") return "bad" as const;
  const obj = await store.get(b, p, range ? { range } : undefined);
  return obj ? { obj, total: info.size, range } : null;
}

async function serve(req: Request, token: string, headOnly: boolean): Promise<Response> {
  const secret = parseMediaSecret(process.env.MEDIA_URL_SECRET);
  if (!secret) return text(404, "Файл недоступен.");
  const c = verifyMedia(secret, token, "get");
  if (!c || !isFamilyObject(c.b, c.p)) return text(403, "Ссылка устарела — обновите страницу.");
  try {
    const store = c.r ? objectStoreFor(c.r) : objectStore();
    const t0 = performance.now();
    const r = await open(store, c.b, c.p, req.headers.get("range"));
    const openMs = Math.round(performance.now() - t0);
    if (r === null) return text(404, "Файл не найден.");
    if (r === "bad") return text(416, "Неверный диапазон.", { "content-range": "bytes */*" });
    const left = Math.max(0, c.e - Math.floor(Date.now() / 1000));
    const headers: Record<string, string> = {
      "content-type": r.obj.contentType || typeByExt(c.p),
      "content-length": String(r.obj.size),
      "accept-ranges": "bytes",
      "cache-control": `private, max-age=${Math.min(left, 3600)}`,
      "x-content-type-options": "nosniff",
      // Ф1: сколько ушло на ключ семьи и хранилище до первого байта — видно во вкладке «Сеть» (замер первого ответа озвучки)
      "server-timing": `open;dur=${openMs}`,
      ...(c.d ? { "content-disposition": disposition(c.d) } : {}),
      ...(r.range ? { "content-range": `bytes ${r.range[0]}-${r.range[1]}/${r.total}` } : {}),
    };
    if (headOnly) {
      await r.obj.body.cancel().catch(() => undefined);
      return new Response(null, { status: r.range ? 206 : 200, headers });
    }
    return new Response(r.obj.body, { status: r.range ? 206 : 200, headers });
  } catch (e) {
    // без пути и токена: только вид ошибки
    console.error(`[media] чтение: ${e instanceof Error ? e.name : "error"}`);
    reportServerError(e, "media", { route: "/api/media/:token" });
    return text(404, "Файл недоступен.");
  }
}

export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }) {
  return serve(req, (await ctx.params).token, false);
}

export async function HEAD(req: Request, ctx: { params: Promise<{ token: string }> }) {
  return serve(req, (await ctx.params).token, true);
}

