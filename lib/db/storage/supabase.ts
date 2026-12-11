// Адаптер Supabase Storage: поведение прежнее — те же вызовы `db.storage.from(b)…`, что были разбросаны по коду.
import type { SupabaseClient } from "@supabase/supabase-js";
import { joinPath, ObjectChangedError, ObjectStoreError, trimSlashes, type ObjectEntry, type ObjectInfo, type ObjectStore, type PutOptions, type SignedPut, type StoredObject } from "./types";

type Meta = { size?: number; mimetype?: string; eTag?: string; contentLength?: number } | null | undefined;

/** Нет файла: Supabase отвечает 400 / 404 «Object not found»; остальное — настоящая ошибка. */
function isMissing(e: { message?: string; status?: number | string; statusCode?: number | string } | null | undefined): boolean {
  if (!e) return false;
  const code = String(e.statusCode ?? e.status ?? "");
  return code === "404" || /not.?found|no such/i.test(e.message ?? "");
}

const fail = (op: string, e: { message?: string } | null | undefined): never => {
  throw new ObjectStoreError(e?.message ?? "ошибка хранилища", op);
};

/** Пропустить `skip` байт, отдать `take`. */
function sliceBody(skip: number, take: number): TransformStream<Uint8Array, Uint8Array> {
  let pos = 0;
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctl) {
      const from = Math.max(0, skip - pos);
      const to = Math.min(chunk.length, skip + take - pos);
      if (to > from) ctl.enqueue(chunk.subarray(from, to));
      pos += chunk.length;
    },
  });
}

/** Внутренности storage-js, которыми пользуется `download()` (адрес объекта, fetch с ключом, заголовки). */
interface RawApi {
  _getRequestUrl?: (route: string, path: string) => string;
  fetch?: typeof fetch;
  headers?: Record<string, string>;
}

export interface SupabaseStoreOptions {
  /**
   * #958 / А4-1: чтение потоком и Range хранилища (тот же адрес и ключ, что у `download()`, но без Blob в памяти) и
   * `putStream` без сборки тела в памяти. Включает обёртка шифрования (флаг files_enc); выключено — поведение прежнее.
   */
  stream?: boolean;
}

export class SupabaseObjectStore implements ObjectStore {
  readonly driver = "supabase" as const;
  constructor(
    private readonly db: SupabaseClient,
    private readonly opts: SupabaseStoreOptions = {},
  ) {}

  private bucket(b: string) {
    return this.db.storage.from(b);
  }

  /** GET объекта напрямую (поток, Range). undefined — у клиента нет нужных внутренностей: вызывающий берёт `download()`. */
  private async rawGet(bucket: string, path: string, range?: [number, number]): Promise<StoredObject | null | undefined> {
    const api = this.bucket(bucket) as unknown as RawApi;
    if (typeof api._getRequestUrl !== "function" || typeof api.fetch !== "function") return undefined;
    const res = await api.fetch(api._getRequestUrl("object", path), {
      headers: { ...(api.headers ?? {}), ...(range ? { Range: `bytes=${range[0]}-${range[1]}` } : {}) },
    });
    if (!res.ok || !res.body) {
      const e = (await res.json().catch(() => null)) as { message?: string; statusCode?: string; error?: string } | null;
      await res.body?.cancel().catch(() => undefined);
      if (res.status === 404 || isMissing({ message: e?.message ?? e?.error, statusCode: e?.statusCode })) return null;
      if (res.status === 416) return { body: new Blob([]).stream() as ReadableStream<Uint8Array>, size: 0, contentType: res.headers.get("content-type") ?? "" };
      return fail("get", { message: e?.message ?? `HTTP ${res.status}` });
    }
    const len = Number(res.headers.get("content-length") ?? NaN);
    const ctype = res.headers.get("content-type") ?? "";
    // хранилище без Range (200 на запрос куска) — режем поток сами
    if (range && res.status === 200) {
      const take = range[1] - range[0] + 1;
      const size = Number.isFinite(len) ? Math.max(0, Math.min(take, len - range[0])) : take;
      return { body: res.body.pipeThrough(sliceBody(range[0], take)), size, contentType: ctype };
    }
    return { body: res.body as ReadableStream<Uint8Array>, size: Number.isFinite(len) ? len : 0, contentType: ctype };
  }

  /**
   * А4-4 (#1138): у Supabase Storage нет условной записи — `ifMatch` сверяем с `head` прямо перед записью. Окно гонки
   * сужается до времени одного запроса (было — всё время между чтением и записью); атомарно — только S3 и memory.
   */
  private async checkIfMatch(bucket: string, path: string, o: PutOptions): Promise<void> {
    if (o.ifMatch === undefined) return;
    const now = await this.head(bucket, path);
    if ((now?.etag ?? null) !== o.ifMatch) throw new ObjectChangedError("put");
  }

  async put(bucket: string, path: string, body: Uint8Array, o: PutOptions): Promise<void> {
    await this.checkIfMatch(bucket, path, o);
    const { error } = await this.bucket(bucket).upload(path, body as Buffer, {
      contentType: o.contentType,
      upsert: o.upsert ?? true,
      ...(o.cacheControl !== undefined ? { cacheControl: o.cacheControl } : {}),
    });
    if (error) fail("put", error);
  }

  async putStream(bucket: string, path: string, body: ReadableStream<Uint8Array>, o: PutOptions): Promise<void> {
    if (!this.opts.stream) return this.put(bucket, path, new Uint8Array(await new Response(body).arrayBuffer()), o);
    await this.checkIfMatch(bucket, path, o).catch(async (e: unknown) => {
      await body.cancel().catch(() => undefined);
      throw e;
    });
    // storage-js сам ставит duplex: "half" для ReadableStream — тело уходит потоком (chunked)
    const { error } = await this.bucket(bucket).upload(path, body as unknown as Blob, {
      contentType: o.contentType,
      upsert: o.upsert ?? true,
      ...(o.cacheControl !== undefined ? { cacheControl: o.cacheControl } : {}),
    });
    if (error) fail("put", error);
  }

  async get(bucket: string, path: string, o?: { range?: [number, number] }): Promise<StoredObject | null> {
    if (this.opts.stream) {
      const raw = await this.rawGet(bucket, path, o?.range);
      if (raw !== undefined) return raw;
    }
    const { data, error } = await this.bucket(bucket).download(path);
    if (error || !data) {
      if (!error || isMissing(error)) return null;
      return fail("get", error);
    }
    // download не умеет Range — режем на нашей стороне (Range нужен проигрывателю после шифрования, там будет прокси)
    const blob = o?.range ? data.slice(o.range[0], o.range[1] + 1) : data;
    return { body: blob.stream() as ReadableStream<Uint8Array>, size: blob.size, contentType: data.type };
  }

  async head(bucket: string, path: string): Promise<ObjectInfo | null> {
    const i = path.lastIndexOf("/");
    const folder = i < 0 ? "" : path.slice(0, i);
    const name = path.slice(i + 1);
    const { data, error } = await this.bucket(bucket).list(folder, { limit: 100, search: name });
    if (error) return fail("head", error);
    const hit = (data ?? []).find((f) => f.name === name && f.id !== null);
    if (!hit) return null;
    const m = (hit.metadata ?? {}) as Meta;
    return { size: Number(m?.size ?? m?.contentLength ?? 0), contentType: m?.mimetype ?? null, etag: m?.eTag ?? null };
  }

  async delete(bucket: string, paths: string[]): Promise<number> {
    if (!paths.length) return 0;
    const { data, error } = await this.bucket(bucket).remove(paths);
    if (error) return fail("delete", error);
    return data?.length ?? 0;
  }

  async list(bucket: string, folder: string, o?: { limit?: number; offset?: number }): Promise<ObjectEntry[]> {
    const dir = trimSlashes(folder);
    const { data, error } = await this.bucket(bucket).list(dir, { limit: o?.limit ?? 1000, offset: o?.offset ?? 0 });
    if (error) return fail("list", error);
    return (data ?? []).map((f) => {
      const m = (f.metadata ?? {}) as Meta;
      return {
        name: f.name,
        path: joinPath(dir, f.name),
        isFolder: f.id === null,
        size: Number(m?.size ?? 0),
        contentType: m?.mimetype ?? null,
        updatedAt: f.updated_at ?? f.created_at ?? null,
      };
    });
  }

  async copy(bucket: string, from: string, to: string): Promise<void> {
    const { error } = await this.bucket(bucket).copy(from, to);
    if (error) fail("copy", error);
  }

  /** Supabase Storage (REST) серверной склейки не имеет: `false` — вызывающий склеивает потоком, как раньше (#1049). */
  async compose(): Promise<boolean> {
    return false;
  }

  async signGet(bucket: string, path: string, ttlSec: number, o?: { downloadName?: string }): Promise<string> {
    const { data, error } = await this.bucket(bucket).createSignedUrl(path, ttlSec, o?.downloadName ? { download: o.downloadName } : undefined);
    if (error || !data) return fail("signGet", error);
    return data.signedUrl;
  }

  async signGetMany(bucket: string, paths: string[], ttlSec: number): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    if (!paths.length) return out;
    const { data, error } = await this.bucket(bucket).createSignedUrls(paths, ttlSec);
    if (error || !data) return fail("signGetMany", error);
    for (const r of data) if (r.path && r.signedUrl && !r.error) out.set(r.path, r.signedUrl);
    return out;
  }

  async signPut(bucket: string, path: string): Promise<SignedPut> {
    const { data, error } = await this.bucket(bucket).createSignedUploadUrl(path);
    if (error || !data) return fail("signPut", error);
    return { url: data.signedUrl, method: "PUT" };
  }

  publicUrl(bucket: string, path: string): string {
    return this.bucket(bucket).getPublicUrl(path).data.publicUrl;
  }
}
