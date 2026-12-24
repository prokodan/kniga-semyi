// Адаптер S3-совместимого хранилища (Yandex Object Storage для kz1, MinIO в тестах, Supabase Storage по S3-протоколу).
// SDK грузится лениво — при STORAGE_DRIVER=supabase (по умолчанию) @aws-sdk в процесс не попадает.
import type { S3Client } from "@aws-sdk/client-s3";
import { joinPath, ObjectChangedError, ObjectStoreError, trimSlashes, type ComposeOptions, type ObjectEntry, type ObjectInfo, type ObjectStore, type PutOptions, type SignedPut, type StoredObject } from "./types";

export interface S3Config {
  endpoint?: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Реальное имя бакета = prefix + логическое (имена в облаке глобально уникальны). */
  bucketPrefix: string;
  /** MinIO и большинство облаков с endpoint — path-style; по умолчанию да. */
  forcePathStyle: boolean;
  /** База публичных ссылок бакета voice-public (CDN); нет — endpoint/<бакет>/<путь>. */
  publicBaseUrl?: string;
  /** Часть multipart в `putStream` (по умолчанию 8 МБ; у S3 не меньше 5 МБ, кроме последней). Тесты ставят меньше. */
  multipartBytes?: number;
  /** `compose`: наименьшая часть, кроме последней (у S3 и MinIO — 5 МиБ; тесты на заглушке ставят меньше). */
  composeMinPartBytes?: number;
  /** `compose`: самый большой кусок одного UploadPartCopy (по умолчанию 64 МиБ — копии идут по 4 параллельно). */
  composeCopyBytes?: number;
}

const MULTIPART_BYTES = 8 * 1024 * 1024;
/** Нижняя граница части multipart у S3 (все части, кроме последней). */
export const S3_MIN_PART_BYTES = 5 * 1024 * 1024;
const COMPOSE_COPY_BYTES = 64 * 1024 * 1024;
const COMPOSE_CONCURRENCY = 4;

/** Кусок источника (`src` — номер в списке) или хвост из памяти. */
export type ComposePiece = { src: number; from: number; to: number } | { tail: true; len: number };
/** Одна часть multipart: серверная копия куска одного файла или байты (границы файлов и хвост — читаются и отправляются). */
export type ComposePart = { copy: { src: number; from: number; to: number } } | { bytes: ComposePiece[] };

/**
 * План склейки (чистая функция — проверяется тестом на инвариантах): как разложить `sizes` + хвост по частям multipart, чтобы
 * каждая часть, кроме последней, была не меньше `min`. Что ≥ min и стоит на «чистой» границе — копируется на стороне S3 кусками
 * не больше `copyMax`; мелкое и склейки на границах файлов (не больше `min` байт на границу) — читается и уходит байтами.
 */
export function planCompose(sizes: number[], tail: number, min: number, copyMax: number): ComposePart[] {
  const parts: ComposePart[] = [];
  let pend: ComposePiece[] = [];
  let pendLen = 0;
  const flush = () => {
    if (pend.length) parts.push({ bytes: pend });
    pend = [];
    pendLen = 0;
  };
  sizes.forEach((size, src) => {
    let off = 0;
    while (off < size) {
      if (pendLen === 0 && size - off >= min) {
        const n = Math.min(size - off, copyMax);
        parts.push({ copy: { src, from: off, to: off + n - 1 } });
        off += n;
        continue;
      }
      const want = pendLen === 0 ? size - off : Math.min(size - off, min - pendLen);
      pend.push({ src, from: off, to: off + want - 1 });
      pendLen += want;
      off += want;
      if (pendLen >= min) flush();
    }
  });
  if (tail > 0) pend.push({ tail: true, len: tail });
  flush();
  return parts;
}

/** Читатель «до n байт»: копит куски потока, остаток переносит в следующий вызов. */
function chunker(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  let carry: Uint8Array[] = [];
  let carried = 0;
  let ended = false;
  return {
    /** Следующие ≤ n байт (меньше — только в конце потока) и кончился ли поток. */
    async next(n: number): Promise<{ bytes: Uint8Array; done: boolean }> {
      while (carried < n && !ended) {
        const r = await reader.read();
        if (r.done) ended = true;
        else if (r.value.length) {
          carry.push(r.value);
          carried += r.value.length;
        }
      }
      const all = carry.length === 1 ? carry[0]! : new Uint8Array(Buffer.concat(carry));
      const bytes = all.subarray(0, n);
      const rest = all.subarray(n);
      carry = rest.length ? [rest] : [];
      carried = rest.length;
      return { bytes, done: ended && carried === 0 };
    },
    cancel: (e: unknown) => reader.cancel(e).catch(() => undefined),
  };
}

type Sdk = typeof import("@aws-sdk/client-s3");
type Presigner = typeof import("@aws-sdk/s3-request-presigner");

const HEAD_CONCURRENCY = 8;

const status = (e: unknown): number | undefined => (e as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
const isMissing = (e: unknown): boolean => status(e) === 404 || ["NoSuchKey", "NotFound"].includes((e as { name?: string })?.name ?? "");
const msg = (e: unknown): string => (e instanceof Error ? e.message : String(e));
/** А4-4 (#1138): If-Match не совпал — 412 PreconditionFailed (409 ConditionalRequestConflict — параллельная условная запись). */
const isChanged = (e: unknown): boolean => status(e) === 412 || ["PreconditionFailed", "ConditionalRequestConflict"].includes((e as { name?: string })?.name ?? "");
/** Условная запись поверх файла, которого уже нет: настоящий S3 отвечает 404 NoSuchKey, а не 412 (найдено на versitygw, workflow kz1). */
const isGone = (e: unknown, o?: PutOptions): boolean => o?.ifMatch !== undefined && (e as { name?: string })?.name === "NoSuchKey";
const fail = (op: string, e: unknown, o?: PutOptions): never => {
  if (isChanged(e) || isGone(e, o)) throw new ObjectChangedError(op);
  throw new ObjectStoreError(msg(e), op);
};
/** Заголовок If-Match: etag в кавычках, как его отдаёт S3 (head их снимает). */
const ifMatch = (o: PutOptions) => (o.ifMatch !== undefined ? { IfMatch: `"${o.ifMatch.replace(/"/g, "")}"` } : {});

export class S3ObjectStore implements ObjectStore {
  readonly driver = "s3" as const;
  private sdkP: Promise<{ sdk: Sdk; signer: Presigner; client: S3Client }> | null = null;

  constructor(private readonly cfg: S3Config) {}

  private lib() {
    this.sdkP ??= (async () => {
      const [sdk, signer] = await Promise.all([import("@aws-sdk/client-s3"), import("@aws-sdk/s3-request-presigner")]);
      const client = new sdk.S3Client({
        region: this.cfg.region,
        ...(this.cfg.endpoint ? { endpoint: this.cfg.endpoint } : {}),
        forcePathStyle: this.cfg.forcePathStyle,
        credentials: { accessKeyId: this.cfg.accessKeyId, secretAccessKey: this.cfg.secretAccessKey },
        // ссылки подписываются без контрольных сумм: браузер грузит тело сам
        requestChecksumCalculation: "WHEN_REQUIRED",
        responseChecksumValidation: "WHEN_REQUIRED",
      });
      return { sdk, signer, client };
    })();
    return this.sdkP;
  }

  private name(bucket: string) {
    return `${this.cfg.bucketPrefix}${bucket}`;
  }

  async put(bucket: string, path: string, body: Uint8Array, o: PutOptions): Promise<void> {
    const { sdk, client } = await this.lib();
    try {
      await client.send(
        new sdk.PutObjectCommand({
          Bucket: this.name(bucket),
          Key: path,
          Body: body,
          ContentType: o.contentType,
          ...(o.cacheControl !== undefined ? { CacheControl: `max-age=${o.cacheControl}` } : {}),
          // upsert: false — не затирать (S3 поддерживает If-None-Match: *)
          ...(o.upsert === false ? { IfNoneMatch: "*" } : {}),
          ...ifMatch(o), // А4-4 (#1138): перезапись тем же путём — только если файл не менялся после чтения
        }),
      );
    } catch (e) {
      fail("put", e, o);
    }
  }

  /**
   * #958: запись потоком. Влезло в одну часть — обычный PutObject; больше — multipart частями по `multipartBytes`
   * (в памяти не больше одной части), сбой — AbortMultipartUpload. upsert: false у multipart — проверка HEAD до начала.
   */
  async putStream(bucket: string, path: string, body: ReadableStream<Uint8Array>, o: PutOptions): Promise<void> {
    const partBytes = Math.max(1, this.cfg.multipartBytes ?? MULTIPART_BYTES);
    const src = chunker(body);
    const first = await src.next(partBytes);
    if (first.done) return this.put(bucket, path, first.bytes, o);
    const { sdk, client } = await this.lib();
    if (o.upsert === false && (await this.head(bucket, path))) {
      await src.cancel("exists");
      throw new ObjectStoreError("The resource already exists", "put");
    }
    let uploadId: string | undefined;
    try {
      const created = await client.send(
        new sdk.CreateMultipartUploadCommand({
          Bucket: this.name(bucket),
          Key: path,
          ContentType: o.contentType,
          ...(o.cacheControl !== undefined ? { CacheControl: `max-age=${o.cacheControl}` } : {}),
        }),
      );
      uploadId = created.UploadId;
      if (!uploadId) throw new Error("S3 не выдал UploadId");
      const parts: { ETag: string; PartNumber: number }[] = [];
      let chunk = first;
      for (let n = 1; ; n++) {
        const r = await client.send(
          new sdk.UploadPartCommand({ Bucket: this.name(bucket), Key: path, UploadId: uploadId, PartNumber: n, Body: chunk.bytes, ContentLength: chunk.bytes.length }),
        );
        parts.push({ ETag: r.ETag ?? "", PartNumber: n });
        if (chunk.done) break;
        chunk = await src.next(partBytes);
        if (chunk.bytes.length === 0 && chunk.done) break;
      }
      await client.send(
        new sdk.CompleteMultipartUploadCommand({ Bucket: this.name(bucket), Key: path, UploadId: uploadId, MultipartUpload: { Parts: parts }, ...ifMatch(o) }),
      );
    } catch (e) {
      await src.cancel(e);
      if (uploadId) await client.send(new sdk.AbortMultipartUploadCommand({ Bucket: this.name(bucket), Key: path, UploadId: uploadId })).catch(() => undefined);
      fail("put", e, o);
    }
  }

  async get(bucket: string, path: string, o?: { range?: [number, number] }): Promise<StoredObject | null> {
    const { sdk, client } = await this.lib();
    try {
      const r = await client.send(
        new sdk.GetObjectCommand({ Bucket: this.name(bucket), Key: path, ...(o?.range ? { Range: `bytes=${o.range[0]}-${o.range[1]}` } : {}) }),
      );
      if (!r.Body) return null;
      return {
        body: r.Body.transformToWebStream() as ReadableStream<Uint8Array>,
        size: Number(r.ContentLength ?? 0),
        contentType: r.ContentType ?? "",
      };
    } catch (e) {
      if (isMissing(e)) return null;
      return fail("get", e);
    }
  }

  async head(bucket: string, path: string): Promise<ObjectInfo | null> {
    const { sdk, client } = await this.lib();
    try {
      const r = await client.send(new sdk.HeadObjectCommand({ Bucket: this.name(bucket), Key: path }));
      return { size: Number(r.ContentLength ?? 0), contentType: r.ContentType ?? null, etag: r.ETag?.replace(/"/g, "") ?? null };
    } catch (e) {
      if (isMissing(e)) return null;
      return fail("head", e);
    }
  }

  async delete(bucket: string, paths: string[]): Promise<number> {
    if (!paths.length) return 0;
    const { sdk, client } = await this.lib();
    let removed = 0;
    for (let i = 0; i < paths.length; i += 1000) {
      try {
        const r = await client.send(
          new sdk.DeleteObjectsCommand({ Bucket: this.name(bucket), Delete: { Objects: paths.slice(i, i + 1000).map((Key) => ({ Key })), Quiet: false } }),
        );
        if (r.Errors?.length) throw new Error(r.Errors[0]?.Message ?? r.Errors[0]?.Code ?? "ошибка удаления");
        removed += r.Deleted?.length ?? 0;
      } catch (e) {
        fail("delete", e);
      }
    }
    return removed;
  }

  async list(bucket: string, folder: string, o?: { limit?: number; offset?: number }): Promise<ObjectEntry[]> {
    const { sdk, client } = await this.lib();
    const dir = trimSlashes(folder);
    const prefix = dir ? `${dir}/` : "";
    const limit = o?.limit ?? 1000;
    const offset = o?.offset ?? 0;
    const all: ObjectEntry[] = [];
    try {
      let token: string | undefined;
      do {
        const r = await client.send(
          new sdk.ListObjectsV2Command({ Bucket: this.name(bucket), Prefix: prefix, Delimiter: "/", ContinuationToken: token, MaxKeys: 1000 }),
        );
        for (const p of r.CommonPrefixes ?? []) {
          const name = (p.Prefix ?? "").slice(prefix.length).replace(/\/$/, "");
          if (name) all.push({ name, path: joinPath(dir, name), isFolder: true, size: 0, contentType: null, updatedAt: null });
        }
        for (const c of r.Contents ?? []) {
          const name = (c.Key ?? "").slice(prefix.length);
          if (!name) continue; // «пустой файл-папка» самой папки
          all.push({ name, path: joinPath(dir, name), isFolder: false, size: Number(c.Size ?? 0), contentType: null, updatedAt: c.LastModified?.toISOString() ?? null });
        }
        token = r.IsTruncated ? r.NextContinuationToken : undefined;
      } while (token && all.length < offset + limit);
    } catch (e) {
      fail("list", e);
    }
    all.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)); // как Supabase: по имени
    return all.slice(offset, offset + limit);
  }

  async copy(bucket: string, from: string, to: string): Promise<void> {
    const { sdk, client } = await this.lib();
    if (await this.head(bucket, to)) throw new ObjectStoreError("The resource already exists", "copy"); // как у Supabase
    try {
      await client.send(
        new sdk.CopyObjectCommand({ Bucket: this.name(bucket), Key: to, CopySource: `${this.name(bucket)}/${from.split("/").map(encodeURIComponent).join("/")}` }),
      );
    } catch (e) {
      fail("copy", e);
    }
  }

  /**
   * #1049: склейка на стороне S3 — multipart, где куски файлов-источников копирует сам S3 (UploadPartCopy), а через приложение
   * идут только границы файлов (не больше 5 МиБ на границу) и хвост. Любая часть, кроме последней, ≥ `composeMinPartBytes`
   * (иначе S3 отвечает EntityTooSmall): план — `planCompose`. Сбой — AbortMultipartUpload и исключение.
   * Итог маленький (меньше одной части) — обычный PutObject из прочитанных байт.
   */
  async compose(bucket: string, sources: string[], to: string, o: ComposeOptions): Promise<boolean> {
    const { sdk, client } = await this.lib();
    const min = Math.max(1, this.cfg.composeMinPartBytes ?? S3_MIN_PART_BYTES);
    const tail = o.tail ?? new Uint8Array(0);
    const infos = await Promise.all(sources.map((p) => this.head(bucket, p)));
    const sizes = infos.map((i, n) => {
      if (!i) throw new ObjectStoreError(`Object not found: источник ${n + 1} из ${sources.length}`, "compose");
      return i.size;
    });
    if (o.upsert === false && (await this.head(bucket, to))) throw new ObjectStoreError("The resource already exists", "compose");
    const total = sizes.reduce((a, b) => a + b, 0) + tail.length;
    const readRange = async (src: number, from: number, last: number): Promise<Uint8Array> => {
      const r = await this.get(bucket, sources[src]!, { range: [from, last] });
      if (!r) throw new ObjectStoreError("Object not found", "compose");
      const bytes = new Uint8Array(await new Response(r.body).arrayBuffer());
      if (bytes.length !== last - from + 1) throw new ObjectStoreError("источник изменился во время склейки", "compose");
      return bytes;
    };
    const bytesOf = async (pieces: ComposePiece[]): Promise<Uint8Array> =>
      new Uint8Array(Buffer.concat(await Promise.all(pieces.map((p) => ("tail" in p ? Promise.resolve(tail) : readRange(p.src, p.from, p.to))))));

    if (total < min) {
      // одной части достаточно: читать нечего экономить
      const whole = planCompose(sizes, tail.length, total + 1, total + 1)[0]; // порог выше всего — одна часть «байтами»
      await this.put(bucket, to, whole && "bytes" in whole ? await bytesOf(whole.bytes) : new Uint8Array(0), o);
      return true;
    }
    const plan = planCompose(sizes, tail.length, min, Math.max(min, this.cfg.composeCopyBytes ?? COMPOSE_COPY_BYTES));
    let uploadId: string | undefined;
    try {
      const created = await client.send(
        new sdk.CreateMultipartUploadCommand({
          Bucket: this.name(bucket),
          Key: to,
          ContentType: o.contentType,
          ...(o.cacheControl !== undefined ? { CacheControl: `max-age=${o.cacheControl}` } : {}),
        }),
      );
      uploadId = created.UploadId;
      if (!uploadId) throw new Error("S3 не выдал UploadId");
      const id = uploadId;
      const done: { ETag: string; PartNumber: number }[] = new Array(plan.length);
      let next = 0;
      const worker = async () => {
        while (next < plan.length) {
          const i = next++;
          const part = plan[i]!;
          const PartNumber = i + 1;
          if ("copy" in part) {
            const c = part.copy;
            const r = await client.send(
              new sdk.UploadPartCopyCommand({
                Bucket: this.name(bucket),
                Key: to,
                UploadId: id,
                PartNumber,
                CopySource: `${this.name(bucket)}/${sources[c.src]!.split("/").map(encodeURIComponent).join("/")}`,
                CopySourceRange: `bytes=${c.from}-${c.to}`,
              }),
            );
            done[i] = { ETag: r.CopyPartResult?.ETag ?? "", PartNumber };
          } else {
            const body = await bytesOf(part.bytes);
            const r = await client.send(new sdk.UploadPartCommand({ Bucket: this.name(bucket), Key: to, UploadId: id, PartNumber, Body: body, ContentLength: body.length }));
            done[i] = { ETag: r.ETag ?? "", PartNumber };
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(COMPOSE_CONCURRENCY, plan.length) }, worker));
      await client.send(new sdk.CompleteMultipartUploadCommand({ Bucket: this.name(bucket), Key: to, UploadId: id, MultipartUpload: { Parts: done } }));
      return true;
    } catch (e) {
      if (uploadId) await client.send(new sdk.AbortMultipartUploadCommand({ Bucket: this.name(bucket), Key: to, UploadId: uploadId })).catch(() => undefined);
      return fail("compose", e);
    }
  }

  async signGet(bucket: string, path: string, ttlSec: number, o?: { downloadName?: string }): Promise<string> {
    const { sdk, signer, client } = await this.lib();
    try {
      return await signer.getSignedUrl(
        client,
        new sdk.GetObjectCommand({
          Bucket: this.name(bucket),
          Key: path,
          ...(o?.downloadName ? { ResponseContentDisposition: `attachment; filename="${o.downloadName.replace(/["\\\r\n]/g, "_")}"` } : {}),
        }),
        { expiresIn: ttlSec },
      );
    } catch (e) {
      return fail("signGet", e);
    }
  }

  /**
   * Подпись S3 делается без сети и не знает, есть ли файл, а Supabase ссылку на отсутствующий файл не выдаёт
   * (на этом держится «нет копии для iPhone → берём оригинал»). Поэтому перед подписью — HEAD (по 8 параллельно).
   */
  async signGetMany(bucket: string, paths: string[], ttlSec: number): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    let next = 0;
    const worker = async () => {
      while (next < paths.length) {
        const p = paths[next++]!;
        if (await this.head(bucket, p)) out.set(p, await this.signGet(bucket, p, ttlSec));
      }
    };
    await Promise.all(Array.from({ length: Math.min(HEAD_CONCURRENCY, paths.length) }, worker));
    return out;
  }

  async signPut(bucket: string, path: string, o?: { ttlSec?: number }): Promise<SignedPut> {
    const { sdk, signer, client } = await this.lib();
    try {
      // Content-Type в подпись не входит: браузер шлёт тип записи как есть. Предел размера на ссылке S3 не задаёт
      // (нужен POST-policy) — до шифрования (ADR 0002 §4, загрузка частями через приложение) его держит сама запись ≤ 19 МБ.
      const url = await signer.getSignedUrl(client, new sdk.PutObjectCommand({ Bucket: this.name(bucket), Key: path }), { expiresIn: o?.ttlSec ?? 2 * 60 * 60 });
      return { url, method: "PUT" };
    } catch (e) {
      return fail("signPut", e);
    }
  }

  publicUrl(bucket: string, path: string): string {
    const key = path.split("/").map(encodeURIComponent).join("/");
    if (this.cfg.publicBaseUrl) return `${this.cfg.publicBaseUrl.replace(/\/+$/, "")}/${key}`;
    return `${(this.cfg.endpoint ?? "").replace(/\/+$/, "")}/${this.name(bucket)}/${key}`;
  }
}
