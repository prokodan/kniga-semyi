// Адаптер Supabase Storage: поведение прежнее — те же вызовы `db.storage.from(b)…`, что были разбросаны по коду.
import type { SupabaseClient } from "@supabase/supabase-js";
import { joinPath, ObjectStoreError, trimSlashes, type ObjectEntry, type ObjectInfo, type ObjectStore, type PutOptions, type SignedPut, type StoredObject } from "./types";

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

export class SupabaseObjectStore implements ObjectStore {
  readonly driver = "supabase" as const;
  constructor(private readonly db: SupabaseClient) {}

  private bucket(b: string) {
    return this.db.storage.from(b);
  }

  async put(bucket: string, path: string, body: Uint8Array, o: PutOptions): Promise<void> {
    const { error } = await this.bucket(bucket).upload(path, body as Buffer, {
      contentType: o.contentType,
      upsert: o.upsert ?? true,
      ...(o.cacheControl !== undefined ? { cacheControl: o.cacheControl } : {}),
    });
    if (error) fail("put", error);
  }

  async get(bucket: string, path: string, o?: { range?: [number, number] }): Promise<StoredObject | null> {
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
