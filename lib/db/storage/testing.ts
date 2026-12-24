// Двойники для тестов порта: Supabase Storage в памяти и HTTP-заглушка S3. Только тесты — в продовый код не импортировать.
import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { SupabaseClient } from "@supabase/supabase-js";

type Err = { message: string; statusCode?: string } | null;
const NOT_FOUND: Err = { message: "Object not found", statusCode: "404" };
const bytesOf = async (body: unknown): Promise<Uint8Array> =>
  body instanceof Blob
    ? new Uint8Array(await body.arrayBuffer())
    : body instanceof ReadableStream
      ? new Uint8Array(await new Response(body).arrayBuffer())
      : new Uint8Array(body as ArrayBuffer | Uint8Array);

/**
 * Storage API supabase-js в памяти: те же ответы `{ data, error }` и те же правила (copy / upload без upsert — ошибка).
 * `log` — что приходило: «upload:stream» / «upload:bytes» (поток или байты), «fetch:<range>» (чтение потоком, А4-1).
 * Внутренности `_getRequestUrl` / `fetch` / `headers` — как у storage-js: GET объекта с Range, «нет файла» — 400 Object not found.
 */
export function fakeSupabaseStorage(o: { log?: string[] } = {}): SupabaseClient {
  const files = new Map<string, { bytes: Uint8Array; type: string; at: string; etag?: string }>(); // «бакет\0путь»
  let gen = 0; // А4-4 (#1138): eTag в metadata листинга меняется при каждой записи, как у Supabase
  const key = (b: string, p: string) => `${b}\u0000${p}`;
  const from = (b: string) => ({
    _getRequestUrl: (route: string, path: string) => `https://sb.test/storage/v1/${route}/${b}/${path}`,
    headers: { authorization: "Bearer test" } as Record<string, string>,
    async fetch(url: string, init?: { headers?: Record<string, string> }) {
      const path = decodeURI(url.split(`/object/${b}/`)[1] ?? "");
      const f = files.get(key(b, path));
      const range = init?.headers?.Range ?? init?.headers?.range;
      o.log?.push(`fetch:${range ?? "all"}`);
      if (!f) return Response.json({ statusCode: "404", error: "not_found", message: "Object not found" }, { status: 400 });
      const m = /^bytes=(\d+)-(\d+)$/.exec(range ?? "");
      const part = m ? f.bytes.subarray(Number(m[1]), Number(m[2]) + 1) : f.bytes;
      return new Response(part as BodyInit, { status: m ? 206 : 200, headers: { "content-type": f.type, "content-length": String(part.length) } });
    },
    async upload(path: string, body: unknown, o2?: { contentType?: string; upsert?: boolean }) {
      o.log?.push(`upload:${body instanceof ReadableStream ? "stream" : "bytes"}`);
      if (!o2?.upsert && files.has(key(b, path))) return { data: null, error: { message: "The resource already exists", statusCode: "409" } };
      files.set(key(b, path), { bytes: await bytesOf(body), type: o2?.contentType ?? "application/octet-stream", at: new Date().toISOString(), etag: `sb${++gen}` });
      return { data: { path }, error: null };
    },
    async download(path: string) {
      const f = files.get(key(b, path));
      return f ? { data: new Blob([f.bytes as BlobPart], { type: f.type }), error: null } : { data: null, error: NOT_FOUND };
    },
    async remove(paths: string[]) {
      const gone = paths.filter((p) => files.delete(key(b, p)));
      return { data: gone.map((name) => ({ name })), error: null };
    },
    async list(folder: string, o?: { limit?: number; offset?: number; search?: string }) {
      const dir = folder.replace(/^\/+|\/+$/g, "");
      const prefix = dir ? `${dir}/` : "";
      const seen = new Map<string, Record<string, unknown>>();
      for (const [k, f] of files) {
        const [kb, p] = k.split("\u0000") as [string, string];
        if (kb !== b || !p.startsWith(prefix)) continue;
        const rest = p.slice(prefix.length);
        const i = rest.indexOf("/");
        if (i >= 0) seen.set(`d${rest.slice(0, i)}`, { name: rest.slice(0, i), id: null, updated_at: null, metadata: null });
        else if (rest && (!o?.search || rest.includes(o.search))) seen.set(`f${rest}`, { name: rest, id: `id-${p}`, updated_at: f.at, created_at: f.at, metadata: { size: f.bytes.length, mimetype: f.type, ...(f.etag ? { eTag: f.etag } : {}) } });
      }
      const all = [...seen.values()].sort((x, y) => (String(x.name) < String(y.name) ? -1 : 1));
      return { data: all.slice(o?.offset ?? 0, (o?.offset ?? 0) + (o?.limit ?? 100)), error: null };
    },
    async copy(from_: string, to: string) {
      const f = files.get(key(b, from_));
      if (!f) return { data: null, error: NOT_FOUND };
      if (files.has(key(b, to))) return { data: null, error: { message: "The resource already exists", statusCode: "409" } };
      files.set(key(b, to), { ...f, bytes: new Uint8Array(f.bytes) });
      return { data: { path: to }, error: null };
    },
    async createSignedUrl(path: string, ttl: number, o?: { download?: string }) {
      if (!files.has(key(b, path))) return { data: null, error: NOT_FOUND };
      return { data: { signedUrl: `https://sb.test/storage/v1/object/sign/${b}/${path}?token=t&exp=${ttl}${o?.download ? `&download=${o.download}` : ""}` }, error: null };
    },
    async createSignedUrls(paths: string[], ttl: number) {
      return {
        data: paths.map((path) =>
          files.has(key(b, path))
            ? { path, signedUrl: `https://sb.test/storage/v1/object/sign/${b}/${path}?token=t&exp=${ttl}`, error: null }
            : { path, signedUrl: null, error: "Object not found" },
        ),
        error: null,
      };
    },
    async createSignedUploadUrl(path: string) {
      return { data: { signedUrl: `https://sb.test/storage/v1/object/upload/sign/${b}/${path}?token=t`, token: "t", path }, error: null };
    },
    getPublicUrl: (path: string) => ({ data: { publicUrl: `https://sb.test/storage/v1/object/public/${b}/${path}` } }),
  });
  return { storage: { from } } as unknown as SupabaseClient;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unesc = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const body = (req: IncomingMessage) =>
  new Promise<Buffer>((res) => {
    const parts: Buffer[] = [];
    req.on("data", (c: Buffer) => parts.push(c));
    req.on("end", () => res(Buffer.concat(parts)));
  });

/**
 * Минимальный S3 по HTTP (path-style): PUT / copy / GET с Range / HEAD / ListObjectsV2 с delimiter / DeleteObjects.
 * Подпись не проверяет — за подписью следит SDK; тест смотрит, что в ссылках есть X-Amz-Signature.
 * Бакеты создаются сами при первом обращении. Multipart: UploadPartCopy с `x-amz-copy-source-range` (#1049);
 * `minPartBytes` — как настоящий S3: не последняя часть меньше порога — EntityTooSmall (по умолчанию не проверяется).
 */
export async function startS3Stub(
  o: { minPartBytes?: number } = {},
): Promise<{ endpoint: string; close: () => Promise<void>; requests: string[]; objects: Map<string, { bytes: Buffer; type: string }> }> {
  const objects = new Map<string, { bytes: Buffer; type: string; cache?: string; at: Date; etag?: string }>(); // «бакет/ключ»
  let gen = 0; // А4-4 (#1138): etag меняется при каждой записи; If-Match у PutObject / CompleteMultipartUpload — 412, если не совпал
  const etagOf = (k: string) => `"${objects.get(k)?.etag ?? "x"}"`;
  const ifMatchFails = (req: import("node:http").IncomingMessage, k: string) => {
    const want = req.headers["if-match"];
    return typeof want === "string" && (!objects.has(k) || etagOf(k) !== want);
  };
  const uploads = new Map<string, { type: string; parts: Map<number, Buffer> }>(); // multipart: UploadId → части
  const requests: string[] = [];
  const xml = (res: import("node:http").ServerResponse, status: number, text: string) => {
    res.writeHead(status, { "content-type": "application/xml" }).end(`<?xml version="1.0" encoding="UTF-8"?>${text}`);
  };
  const noKey = (res: import("node:http").ServerResponse) => xml(res, 404, "<Error><Code>NoSuchKey</Code><Message>The specified key does not exist.</Message></Error>");

  const server: Server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://stub");
    const [bucket = "", ...rest] = decodeURIComponent(url.pathname).replace(/^\/+/, "").split("/");
    const key = rest.join("/");
    const data = await body(req);
    requests.push(`${req.method} ${url.pathname}${url.search ? "?…" : ""}`);

    // бакет: HeadBucket / CreateBucket (S3_TEST_* проект гоняется и на заглушке)
    if (!key && (req.method === "HEAD" || (req.method === "PUT" && url.search === ""))) return void res.writeHead(200).end();

    // multipart (#958): создать, часть, собрать, отменить
    if (req.method === "POST" && key && url.searchParams.has("uploads")) {
      const id = `u${uploads.size + 1}`;
      uploads.set(id, { type: String(req.headers["content-type"] ?? "application/octet-stream"), parts: new Map() });
      return xml(res, 200, `<InitiateMultipartUploadResult><Bucket>${bucket}</Bucket><Key>${esc(key)}</Key><UploadId>${id}</UploadId></InitiateMultipartUploadResult>`);
    }
    if (req.method === "PUT" && key && url.searchParams.has("uploadId")) {
      const up = uploads.get(url.searchParams.get("uploadId")!);
      if (!up) return xml(res, 404, "<Error><Code>NoSuchUpload</Code></Error>");
      const copy = req.headers["x-amz-copy-source"];
      if (typeof copy === "string") {
        // UploadPartCopy: кусок готового объекта (диапазон включительно), без передачи тела через клиента
        const src = objects.get(decodeURIComponent(copy).replace(/^\/+/, ""));
        if (!src) return noKey(res);
        requests.push(`UPLOADPARTCOPY /${bucket}/${key}`);
        const m = /^bytes=(\d+)-(\d+)$/.exec(String(req.headers["x-amz-copy-source-range"] ?? ""));
        up.parts.set(Number(url.searchParams.get("partNumber")), m ? src.bytes.subarray(Number(m[1]), Number(m[2]) + 1) : src.bytes);
        return xml(res, 200, `<CopyPartResult><ETag>"p${url.searchParams.get("partNumber")}"</ETag></CopyPartResult>`);
      }
      up.parts.set(Number(url.searchParams.get("partNumber")), data);
      return void res.writeHead(200, { etag: `"p${url.searchParams.get("partNumber")}"` }).end();
    }
    if (req.method === "POST" && key && url.searchParams.has("uploadId")) {
      const id = url.searchParams.get("uploadId")!;
      const up = uploads.get(id);
      if (!up) return xml(res, 404, "<Error><Code>NoSuchUpload</Code></Error>");
      const nums = [...data.toString().matchAll(/<PartNumber>(\d+)<\/PartNumber>/g)].map((m) => Number(m[1]));
      if (o.minPartBytes && nums.slice(0, -1).some((n) => (up.parts.get(n)?.length ?? 0) < o.minPartBytes!)) {
        return xml(res, 400, "<Error><Code>EntityTooSmall</Code><Message>Your proposed upload is smaller than the minimum allowed size</Message></Error>");
      }
      if (req.headers["if-match"] && !objects.has(`${bucket}/${key}`)) return noKey(res); // как настоящий S3
      if (ifMatchFails(req, `${bucket}/${key}`)) return xml(res, 412, "<Error><Code>PreconditionFailed</Code><Message>At least one of the pre-conditions you specified did not hold</Message></Error>");
      objects.set(`${bucket}/${key}`, { bytes: Buffer.concat(nums.map((n) => up.parts.get(n)!)), type: up.type, at: new Date(), etag: `e${++gen}` });
      uploads.delete(id);
      return xml(res, 200, `<CompleteMultipartUploadResult><Bucket>${bucket}</Bucket><Key>${esc(key)}</Key><ETag>"x"</ETag></CompleteMultipartUploadResult>`);
    }
    if (req.method === "DELETE" && key && url.searchParams.has("uploadId")) {
      uploads.delete(url.searchParams.get("uploadId")!);
      return void res.writeHead(204).end();
    }
    if (req.method === "POST" && url.searchParams.has("delete")) {
      const keys = [...data.toString().matchAll(/<Key>([\s\S]*?)<\/Key>/g)].map((m) => unesc(m[1]!));
      for (const k of keys) objects.delete(`${bucket}/${k}`);
      return xml(res, 200, `<DeleteResult>${keys.map((k) => `<Deleted><Key>${esc(k)}</Key></Deleted>`).join("")}</DeleteResult>`);
    }
    if (req.method === "GET" && !key && url.searchParams.get("list-type") === "2") {
      const prefix = url.searchParams.get("prefix") ?? "";
      const delim = url.searchParams.get("delimiter");
      const files: string[] = [];
      const dirs = new Set<string>();
      for (const k of [...objects.keys()].filter((x) => x.startsWith(`${bucket}/`)).map((x) => x.slice(bucket.length + 1)).sort()) {
        if (!k.startsWith(prefix)) continue;
        const i = delim ? k.slice(prefix.length).indexOf(delim) : -1;
        if (i >= 0) dirs.add(k.slice(0, prefix.length + i + 1));
        else files.push(k);
      }
      return xml(
        res,
        200,
        `<ListBucketResult><Name>${bucket}</Name><Prefix>${esc(prefix)}</Prefix><IsTruncated>false</IsTruncated>` +
          files.map((k) => `<Contents><Key>${esc(k)}</Key><LastModified>${objects.get(`${bucket}/${k}`)!.at.toISOString()}</LastModified><Size>${objects.get(`${bucket}/${k}`)!.bytes.length}</Size></Contents>`).join("") +
          [...dirs].map((d) => `<CommonPrefixes><Prefix>${esc(d)}</Prefix></CommonPrefixes>`).join("") +
          "</ListBucketResult>",
      );
    }
    if (req.method === "PUT" && key) {
      const copy = req.headers["x-amz-copy-source"];
      if (typeof copy === "string") {
        const src = objects.get(decodeURIComponent(copy).replace(/^\/+/, ""));
        if (!src) return noKey(res);
        objects.set(`${bucket}/${key}`, { ...src, at: new Date(), etag: `e${++gen}` });
        return xml(res, 200, `<CopyObjectResult><ETag>"x"</ETag></CopyObjectResult>`);
      }
      if (req.headers["if-none-match"] === "*" && objects.has(`${bucket}/${key}`)) return xml(res, 412, "<Error><Code>PreconditionFailed</Code><Message>exists</Message></Error>");
      if (req.headers["if-match"] && !objects.has(`${bucket}/${key}`)) return noKey(res); // как настоящий S3
      if (ifMatchFails(req, `${bucket}/${key}`)) return xml(res, 412, "<Error><Code>PreconditionFailed</Code><Message>At least one of the pre-conditions you specified did not hold</Message></Error>");
      objects.set(`${bucket}/${key}`, { bytes: data, type: String(req.headers["content-type"] ?? "application/octet-stream"), cache: req.headers["cache-control"] as string | undefined, at: new Date(), etag: `e${++gen}` });
      return void res.writeHead(200, { etag: etagOf(`${bucket}/${key}`) }).end();
    }
    if ((req.method === "GET" || req.method === "HEAD") && key) {
      const o = objects.get(`${bucket}/${key}`);
      if (!o) return req.method === "HEAD" ? void res.writeHead(404).end() : noKey(res);
      const m = /^bytes=(\d+)-(\d+)$/.exec(String(req.headers.range ?? ""));
      const part = m ? o.bytes.subarray(Number(m[1]), Number(m[2]) + 1) : o.bytes;
      const disp = url.searchParams.get("response-content-disposition");
      res.writeHead(m ? 206 : 200, { "content-type": o.type, "content-length": part.length, etag: etagOf(`${bucket}/${key}`), "last-modified": o.at.toUTCString(), ...(disp ? { "content-disposition": disp } : {}) });
      return void res.end(req.method === "HEAD" ? undefined : part);
    }
    xml(res, 400, "<Error><Code>InvalidRequest</Code></Error>");
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  return {
    endpoint: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    requests,
    objects,
    close: () => new Promise<void>((ok) => server.close(() => ok())),
  };
}
