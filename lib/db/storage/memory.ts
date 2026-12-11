// Адаптер в памяти: контрактные тесты и локальные прогоны без хранилища. Не для боя — файлы живут, пока жив процесс.
import { joinPath, ObjectChangedError, ObjectStoreError, trimSlashes, type ComposeOptions, type ObjectEntry, type ObjectInfo, type ObjectStore, type PutOptions, type SignedPut, type StoredObject } from "./types";

interface Row {
  bytes: Uint8Array;
  contentType: string;
  updatedAt: string;
  /** А4-4 (#1138): версия записи — etag (меняется при каждой записи, как у S3). */
  gen: number;
}

let generation = 0;

export class MemoryObjectStore implements ObjectStore {
  readonly driver = "memory" as const;
  private readonly files = new Map<string, Row>();
  private readonly key = (b: string, p: string) => `${b}\u0000${p}`;

  async put(bucket: string, path: string, body: Uint8Array, o: PutOptions): Promise<void> {
    const k = this.key(bucket, path);
    if (o.upsert === false && this.files.has(k)) throw new ObjectStoreError("The resource already exists", "put");
    if (o.ifMatch !== undefined && this.etagOf(this.files.get(k)) !== o.ifMatch) throw new ObjectChangedError("put");
    this.files.set(k, { bytes: new Uint8Array(body), contentType: o.contentType, updatedAt: new Date().toISOString(), gen: ++generation });
  }

  async putStream(bucket: string, path: string, body: ReadableStream<Uint8Array>, o: PutOptions): Promise<void> {
    await this.put(bucket, path, new Uint8Array(await new Response(body).arrayBuffer()), o);
  }

  async get(bucket: string, path: string, o?: { range?: [number, number] }): Promise<StoredObject | null> {
    const row = this.files.get(this.key(bucket, path));
    if (!row) return null;
    const bytes = o?.range ? row.bytes.slice(o.range[0], o.range[1] + 1) : row.bytes;
    return { body: new Blob([bytes as BlobPart]).stream() as ReadableStream<Uint8Array>, size: bytes.length, contentType: row.contentType };
  }

  async head(bucket: string, path: string): Promise<ObjectInfo | null> {
    const row = this.files.get(this.key(bucket, path));
    return row ? { size: row.bytes.length, contentType: row.contentType, etag: this.etagOf(row) } : null;
  }

  private etagOf(row: Row | undefined): string | null {
    return row ? `g${row.gen}` : null;
  }

  async delete(bucket: string, paths: string[]): Promise<number> {
    let n = 0;
    for (const p of paths) if (this.files.delete(this.key(bucket, p))) n++;
    return n;
  }

  async list(bucket: string, folder: string, o?: { limit?: number; offset?: number }): Promise<ObjectEntry[]> {
    const dir = trimSlashes(folder);
    const prefix = dir ? `${dir}/` : "";
    const seen = new Map<string, ObjectEntry>();
    for (const [k, row] of this.files) {
      const [b, p] = k.split("\u0000") as [string, string];
      if (b !== bucket || !p.startsWith(prefix)) continue;
      const rest = p.slice(prefix.length);
      const slash = rest.indexOf("/");
      if (slash >= 0) {
        const name = rest.slice(0, slash);
        seen.set(`d:${name}`, { name, path: joinPath(dir, name), isFolder: true, size: 0, contentType: null, updatedAt: null });
      } else if (rest) {
        seen.set(`f:${rest}`, { name: rest, path: p, isFolder: false, size: row.bytes.length, contentType: row.contentType, updatedAt: row.updatedAt });
      }
    }
    const all = [...seen.values()].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    const offset = o?.offset ?? 0;
    return all.slice(offset, offset + (o?.limit ?? 1000));
  }

  async copy(bucket: string, from: string, to: string): Promise<void> {
    const row = this.files.get(this.key(bucket, from));
    if (!row) throw new ObjectStoreError("Object not found", "copy");
    if (this.files.has(this.key(bucket, to))) throw new ObjectStoreError("The resource already exists", "copy");
    this.files.set(this.key(bucket, to), { ...row, bytes: new Uint8Array(row.bytes), gen: ++generation });
  }

  /** Склейка в памяти (для тестов порта и локальных прогонов): те же правила, что у S3 — нет источника ошибка, цель с upsert: false не затирается. */
  async compose(bucket: string, sources: string[], to: string, o: ComposeOptions): Promise<boolean> {
    const parts = sources.map((p) => {
      const row = this.files.get(this.key(bucket, p));
      if (!row) throw new ObjectStoreError("Object not found", "compose");
      return row.bytes;
    });
    if (o.upsert === false && this.files.has(this.key(bucket, to))) throw new ObjectStoreError("The resource already exists", "compose");
    if (o.tail) parts.push(o.tail);
    await this.put(bucket, to, new Uint8Array(Buffer.concat(parts)), o);
    return true;
  }

  async signGet(bucket: string, path: string, ttlSec: number, o?: { downloadName?: string }): Promise<string> {
    if (!this.files.has(this.key(bucket, path))) throw new ObjectStoreError("Object not found", "signGet");
    const q = new URLSearchParams({ exp: String(Math.floor(Date.now() / 1000) + ttlSec), ...(o?.downloadName ? { download: o.downloadName } : {}) });
    return `memory://${bucket}/${path}?${q}`;
  }

  async signGetMany(bucket: string, paths: string[], ttlSec: number): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    for (const p of paths) if (this.files.has(this.key(bucket, p))) out.set(p, await this.signGet(bucket, p, ttlSec));
    return out;
  }

  async signPut(bucket: string, path: string, o?: { ttlSec?: number }): Promise<SignedPut> {
    return { url: `memory://${bucket}/${path}?put=1&exp=${Math.floor(Date.now() / 1000) + (o?.ttlSec ?? 7200)}`, method: "PUT" };
  }

  publicUrl(bucket: string, path: string): string {
    return `memory://${bucket}/${path}`;
  }
}
