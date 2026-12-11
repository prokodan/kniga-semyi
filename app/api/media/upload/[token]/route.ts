// А4-1 (флаг files_enc; ADR 0002 §4 «Загрузка аудио»): запись голоса — через приложение, а не PUT прямо в хранилище.
// PUT /api/media/upload/<токен>[?part=<n>&last=0|1] — токен выдаёт ObjectStore.signPut (EncryptedObjectStore) в ответе
// /api/upload-url (право record проверено там): бакет, путь семьи, срок, версия ключа, nonce заголовка, тип файла.
// Сервер шифрует тело потоком и кладёт в хранилище; ключ и открытый файл в хранилище не попадают.
// Без part — файл одним запросом (как прежний PUT по ссылке Supabase: клиент не меняется). Файл больше 4 МБ клиент шлёт
// частями по 4 МБ (`chunkBytes` в ответе /api/upload-url): part=0…n, у последней last=1.
// Заголовок x-upsert: false — не затирать готовый файл (как у Storage). В лог — ни токена, ни пути.
import { isEncryptedStore, ObjectStoreError } from "@/lib/db/storage";
import { UploadError } from "@/lib/db/storage/encrypted";
import { FileCryptoError } from "@/lib/db/storage/crypto";
import { parseMediaSecret, verifyMedia } from "@/lib/db/storage/media";
import { objectStore, objectStoreFor } from "@/lib/db/storage/server";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const reply = (status: number, error: string, message: string) =>
  jsonResponse({ error, message }, { status, headers: { "cache-control": "no-store" } });

async function queuePartsCleanup(bucket: string, path: string, region?: string): Promise<void> {
  try {
    // лениво: очередь тянет клиент базы (server-only), а нужна только первой части загрузки по кускам
    const [{ jobStore, jobStoreFor }, { partsCleanupSpec }, { toRow }] = await Promise.all([import("@/lib/jobs/client"), import("@/lib/jobs/files"), import("@/lib/jobs/queue")]);
    const now = Date.now();
    await (region ? jobStoreFor(region) : jobStore()).enqueue(toRow(partsCleanupSpec({ bucket, path, ...(region ? { region } : {}) }, now), now), now);
  } catch (e) {
    // не повод ронять загрузку: части уберёт удаление семьи; в лог — без пути
    console.warn(`[media] уборка частей не поставлена: ${e instanceof Error ? e.name : "ошибка"}`);
  }
}

export async function PUT(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const secret = parseMediaSecret(process.env.MEDIA_URL_SECRET);
  if (!secret) return reply(503, "not_configured", "Загрузка сейчас недоступна. Попробуйте позже.");
  const c = verifyMedia(secret, (await ctx.params).token, "put");
  if (!c) return reply(403, "expired", "Ссылка на отправку устарела — нажмите «Отправить» ещё раз.");
  if (!req.body) return reply(400, "empty", "Запись пустая — попробуйте ещё раз.");
  const url = new URL(req.url);
  const part = url.searchParams.has("part") ? Number(url.searchParams.get("part")) : 0;
  const last = url.searchParams.has("part") ? url.searchParams.get("last") === "1" : true;
  try {
    const store = c.r ? objectStoreFor(c.r) : objectStore();
    if (!isEncryptedStore(store)) return reply(503, "not_configured", "Загрузка сейчас недоступна. Попробуйте позже.");
    const { bytes } = await store.acceptUpload(c, { part, last, upsert: req.headers.get("x-upsert") !== "false" }, req.body);
    // А4-2 (#1022): первая часть загрузки по кускам — отложенная уборка частей через сутки, если сборка не случится
    if (part === 0 && !last) await queuePartsCleanup(c.b, c.p, c.r);
    return jsonResponse({ ok: true, part, last, bytes }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    if (e instanceof UploadError) {
      const status = e.code === "part_size" ? 413 : e.code === "part_missing" ? 409 : 400;
      return reply(status, e.code, e.message);
    }
    if (e instanceof ObjectStoreError && /exists/i.test(e.message)) return reply(409, "exists", "Эта запись уже отправлена.");
    if (e instanceof FileCryptoError) return reply(400, "bad_part", "Часть записи не подошла — отправьте ещё раз.");
    console.error(`[media] загрузка: ${e instanceof Error ? e.name : "error"}`);
    reportServerError(e, "media-upload", { route: "/api/media/upload/:token" });
    return reply(502, "storage", "Не получилось сохранить запись. Попробуйте ещё раз.");
  }
}
