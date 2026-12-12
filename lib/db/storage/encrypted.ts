// А4-1 (флаг files_enc; ADR 0002 §3–4, E2): шифрование файлов семьи над любым адаптером ObjectStore (supabase, s3, memory).
//
//   запись  `put` / `putStream` → AES-256-GCM блоками (./crypto.ts) ключом файлов семьи → адаптер `put` / `putStream`
//   чтение  `get` / `head` → по магии в начале объекта: шифртекст — расшифровка потоком (с Range — только нужные блоки),
//           открытый файл (старые, демо, общие) — как есть. Перешифровка старых — отдельный workflow (issue в PR).
//   ссылки  `signGet` / `signGetMany` → /api/media/<токен> (сервер расшифровывает); `signPut` → /api/media/upload/<токен>
//           (браузер шлёт запись приложению, сервер шифрует потоком). Только бакеты содержимого семьи; voice-public — как был.
//
// Чей ключ: id семьи — первая папка пути (`<uuid семьи>/…`) или `PutOptions.familyId`; в заголовке файла он записан,
// поэтому чтение само знает ключ. Нет семьи — файл не шифруется (демо `demo/…`, общая озвучка, кэш ИИ).
// `active` (флаг files_enc) — шифровать новые файлы и отдавать ссылки через приложение. Выключен — только читать шифртекст:
// формат файла определяет заголовок, а не флаг (#1146) — ссылка на зашифрованный файл и при выключенном флаге идёт через
// приложение (иначе браузер получил бы шифртекст). Ключей нет, а файл зашифрован — понятная ошибка и тревога (`alarm`).
// В лог и ошибки — без ключей и содержимого.
import { randomBytes } from "node:crypto";
import {
  BLOCK_BYTES,
  bytesStream,
  composedPlainSize,
  concatStreams,
  decodeHeader,
  decryptStream,
  encodeHeader,
  encryptBytes,
  encryptedRange,
  encryptStream,
  ENC_BLOCK_BYTES,
  FileCryptoError,
  FORMAT_COMPOSED,
  HEADER_BYTES,
  INDEX_ENTRY_BYTES,
  indexLength,
  isEncryptedHead,
  isUuid,
  MAX_SEGMENTS,
  newComposedHeader,
  newHeader,
  openIndex,
  peek,
  plainLayout,
  sealIndex,
  segmentHeader,
  sliceStream,
  streamBytes,
  TAG_BYTES,
  TRAILER_BYTES,
  type FileHeader,
  type PlacedSegment,
  type Segment,
} from "./crypto";
import { MEDIA_PREFIX, MEDIA_UPLOAD_PREFIX, signMedia, UPLOAD_PART_BYTES, type MediaPutClaim } from "./media";
import { ObjectStoreError, readBytes, type ComposeOptions, type ObjectEntry, type ObjectInfo, type ObjectStore, type PutOptions, type SignedPut, type StoredObject } from "./types";

/**
 * Бакеты с содержимым семьи (ADR 0002 §3): аудио (рассказы, согласие, копии для iPhone), фото, PDF книг и архив экспорта
 * (books), иллюстрации сказок, А4-2 (#1021) — озвучка семьи (voice). voice-public — общая библиотека без имён: не шифруется.
 */
export const FAMILY_BUCKETS: ReadonlySet<string> = new Set(["audio", "photos", "books", "illustrations", "voice"]);

/**
 * А4-2 (#1021, решение Данила): в этих бакетах содержимое семьи — только в папке семьи (`<uuid>/…`): озвучка с голосом или
 * текстом семьи. Общие системные клипы (`clips/…`, `orig/…`) — как были: открыто, прямая ссылка хранилища.
 */
export const PATH_SCOPED_BUCKETS: ReadonlySet<string> = new Set(["voice"]);

/** Файл семьи (шифруется, ссылка — через приложение): бакет содержимого и, для PATH_SCOPED, путь в папке семьи. */
export function isFamilyObject(bucket: string, path: string): boolean {
  if (!FAMILY_BUCKETS.has(bucket)) return false;
  return !PATH_SCOPED_BUCKETS.has(bucket) || familyOfPath(path) !== null;
}

/**
 * А4-2 (#1020, решение Данила): ссылка /api/media живёт недолго — не дольше часа, сколько бы ни просил вызывающий (плеер
 * главы просил 12 ч). Истекла — страница при обновлении получит новую. Токена семьи в адресе нет.
 */
export const MEDIA_LINK_MAX_TTL_SEC = 60 * 60;

/** Блоков в части загрузки. */
export const PART_BLOCKS = UPLOAD_PART_BYTES / BLOCK_BYTES;
/** Части загрузки — не больше (4 МБ × 32 = 128 МБ; запись и так ≤ 50 МБ). */
export const MAX_UPLOAD_PARTS = 32;
/** Загрузка одним запросом — не больше (запись с диктофона ≤ 50 МБ; на Vercel тело и так ≤ 4,5 МБ). */
export const MAX_SINGLE_UPLOAD_BYTES = 64 * 1024 * 1024;
/** #1146: сколько заголовков читать за раз, когда ссылки выдаются при выключенном флаге (по заголовку решаем, куда вести). */
const READ_ONLY_HEAD_PARALLEL = 8;
/** Зашифрованная часть загрузки (без заголовка). */
const ENC_PART_BYTES = PART_BLOCKS * ENC_BLOCK_BYTES;

export interface FileKeys {
  forWrite(familyId: string): Promise<{ version: number; key: Uint8Array }>;
  forRead(familyId: string, keyVersion: number): Promise<Uint8Array>;
}

export interface EncryptedStoreOptions {
  /** Ключи семей; null — не настроены (тогда шифртекст не читается, а запись не шифруется). Ленивая загрузка — функцией. */
  keys: FileKeys | null | (() => Promise<FileKeys | null>);
  /** Секрет подписи ссылок /api/media (MEDIA_URL_SECRET). */
  mediaSecret: string;
  /** Флаг files_enc: шифровать новые файлы и отдавать ссылки через приложение. */
  active: boolean;
  /** Регион данных хранилища (не eu — пишется в токен ссылки). */
  region?: string;
  /** База ссылок /api/media (по умолчанию относительные — тот же сайт, что у страницы). */
  baseUrl?: string;
  /** #1146: тревога — файл зашифрован, а ключей семей нет. Без путей, семьи и содержимого; вызывающий сам не даёт ей бросить. */
  alarm?: (code: "no_keys") => void;
  now?: () => number;
}

export class UploadError extends Error {
  constructor(
    readonly code: "part_missing" | "part_size" | "bad_part",
    message: string,
  ) {
    super(message);
    this.name = "UploadError";
  }
}

/** Семья файла по пути: первая папка — UUID. */
export function familyOfPath(path: string): string | null {
  const first = path.replace(/^\/+/, "").split("/", 1)[0] ?? "";
  return isUuid(first) ? first.toLowerCase() : null;
}

const TYPE_BY_EXT: Record<string, string> = {
  m4a: "audio/mp4",
  aac: "audio/aac",
  webm: "audio/webm",
  ogg: "audio/ogg",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  "3gp": "audio/3gpp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
  zip: "application/zip",
};

/** Тип по расширению — для загрузки, где тип в токене не передали. */
export function typeByExt(path: string): string {
  return TYPE_BY_EXT[path.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";
}

/** Путь временной части загрузки (в папке семьи: удаление семьи заберёт и брошенные части). */
export const uploadPartPath = (path: string, part: number) => `${path}.parts/${part}`;

/** Ошибка проверки тела: адаптер хранилища заворачивает ошибку потока в свою — вызывающему нужна исходная. */
interface Bad {
  e?: UploadError;
}

/** Проверить, что поток ровно `n` байт (часть загрузки) или не больше `n` (`exact` = false); иначе — ошибка потока. */
function sized(n: number, exact: boolean, bad: Bad): TransformStream<Uint8Array, Uint8Array> {
  let got = 0;
  const stop = (msg: string) => {
    bad.e = new UploadError("part_size", msg);
    throw bad.e;
  };
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctl) {
      got += chunk.length;
      if (got > n) stop(exact ? "часть загрузки больше 4 МБ" : "запись больше допустимого размера");
      ctl.enqueue(chunk);
    },
    flush() {
      if (exact && got !== n) stop("часть загрузки не 4 МБ");
    },
  });
}

export class EncryptedObjectStore implements ObjectStore {
  readonly driver: ObjectStore["driver"];
  private keysP: Promise<FileKeys | null> | null = null;

  constructor(
    readonly inner: ObjectStore,
    private readonly o: EncryptedStoreOptions,
  ) {
    this.driver = inner.driver;
  }

  /** Шифрует ли новые файлы и подписывает ли ссылки через приложение (флаг files_enc). */
  get active(): boolean {
    return this.o.active;
  }

  private async keys(): Promise<FileKeys | null> {
    const k = this.o.keys;
    if (typeof k !== "function") return k;
    return (this.keysP ??= k().catch((e: unknown) => {
      this.keysP = null; // следующая попытка — заново (база могла не ответить)
      throw e;
    }));
  }

  private async keysOrThrow(): Promise<FileKeys> {
    const k = await this.keys();
    if (!k) {
      try {
        this.o.alarm?.("no_keys");
      } catch {
        /* тревога не должна ломать ответ */
      }
      throw new ObjectStoreError("файл зашифрован, а ключи семей не настроены (FAMILY_KEK, DATABASE_URL)", "keys");
    }
    return k;
  }

  private nowSec(): number {
    return Math.floor((this.o.now?.() ?? Date.now()) / 1000);
  }

  /** Семья, чьим ключом шифровать запись; null — писать открыто. */
  private writeFamily(bucket: string, path: string, o?: PutOptions): string | null {
    if (!this.o.active || !FAMILY_BUCKETS.has(bucket)) return null;
    if (PATH_SCOPED_BUCKETS.has(bucket)) return familyOfPath(path); // общие клипы озвучки — открыто, как были
    if (o?.familyId) {
      if (!isUuid(o.familyId)) throw new ObjectStoreError("familyId не UUID", "put");
      return o.familyId.toLowerCase();
    }
    return familyOfPath(path);
  }

  private async headerFor(familyId: string): Promise<{ h: FileHeader; key: Uint8Array }> {
    const { version, key } = await (await this.keysOrThrow()).forWrite(familyId);
    return { h: newHeader(familyId, version), key };
  }

  private async keyOf(h: FileHeader): Promise<Uint8Array> {
    return (await this.keysOrThrow()).forRead(h.familyId, h.keyVersion);
  }

  // ── запись ──

  async put(bucket: string, path: string, body: Uint8Array, o: PutOptions): Promise<void> {
    const fam = this.writeFamily(bucket, path, o);
    if (!fam) return this.inner.put(bucket, path, body, o);
    const { h, key } = await this.headerFor(fam);
    return this.inner.put(bucket, path, encryptBytes(key, h, body), o);
  }

  async putStream(bucket: string, path: string, body: ReadableStream<Uint8Array>, o: PutOptions): Promise<void> {
    const fam = this.writeFamily(bucket, path, o);
    if (!fam) return this.inner.putStream(bucket, path, body, o);
    const { h, key } = await this.headerFor(fam);
    return this.inner.putStream(bucket, path, body.pipeThrough(encryptStream(key, h)), o);
  }

  // ── чтение ──

  async get(bucket: string, path: string, o?: { range?: [number, number] }): Promise<StoredObject | null> {
    if (o?.range) return this.getRange(bucket, path, o.range);
    const obj = await this.inner.get(bucket, path);
    if (!obj) return null;
    const { head, whole, rest } = await peek(obj.body, HEADER_BYTES);
    if (!isEncryptedHead(head)) return { ...obj, body: whole() };
    const h = decodeHeader(head);
    // размер без Content-Length (поток chunked) — из head
    const sizeOf = async () => (obj.size >= HEADER_BYTES + TAG_BYTES ? obj.size : ((await this.inner.head(bucket, path))?.size ?? 0));
    if (h.format === FORMAT_COMPOSED) {
      // сборный файл (#1060): сегменты читаются по оглавлению кусками, поток целиком не нужен
      await rest().cancel().catch(() => undefined);
      const segs = await this.composedIndex(bucket, path, h, await sizeOf());
      const total = composedPlainSize(segs);
      return { body: await this.composedBody(bucket, path, h, segs, 0, total - 1), size: total, contentType: obj.contentType };
    }
    let key: Uint8Array;
    try {
      key = await this.keyOf(h);
    } catch (e) {
      await rest().cancel().catch(() => undefined);
      throw e instanceof ObjectStoreError ? e : new ObjectStoreError(e instanceof Error ? e.message : "ключ не открылся", "get");
    }
    const encSize = await sizeOf();
    const { plainSize } = plainLayout(encSize, h.blockBytes);
    return { body: rest().pipeThrough(decryptStream(key, h)), size: plainSize, contentType: obj.contentType };
  }

  /** Заголовок объекта или null (открытый файл). Нет файла — undefined. */
  private async readHeader(bucket: string, path: string): Promise<FileHeader | null | undefined> {
    const first = await this.inner.get(bucket, path, { range: [0, HEADER_BYTES - 1] });
    if (!first) return undefined;
    const head = await streamBytes(first.body);
    return isEncryptedHead(head) && head.length >= HEADER_BYTES ? decodeHeader(head) : null;
  }

  private async getRange(bucket: string, path: string, range: [number, number]): Promise<StoredObject | null> {
    const r = await this.getRanged(bucket, path, () => range);
    return r === null || r === "bad" ? null : r.obj;
  }

  /**
   * Для ручки /api/media: размер открытого файла и кусок по правилу `pick(размер)` (разбор Range) за 3 запроса к хранилищу
   * (заголовок, размер, данные). `pick` → null — файл целиком; "bad" — Range вне файла (416). Нет файла — null.
   */
  async getRanged(
    bucket: string,
    path: string,
    pick: (size: number) => [number, number] | null | "bad",
  ): Promise<{ obj: StoredObject; total: number; range: [number, number] | null } | null | "bad"> {
    const h = await this.readHeader(bucket, path);
    if (h === undefined) return null;
    const info = await this.inner.head(bucket, path);
    if (!info) return null;
    if (h === null) {
      const range = pick(info.size);
      if (range === "bad") return "bad";
      const obj = await this.inner.get(bucket, path, range ? { range } : undefined);
      return obj ? { obj, total: info.size, range } : null;
    }
    if (h.format === FORMAT_COMPOSED) {
      const segs = await this.composedIndex(bucket, path, h, info.size);
      const total = composedPlainSize(segs);
      const picked = pick(total);
      if (picked === "bad") return "bad";
      const contentType = info.contentType ?? "";
      if (picked === null) return { obj: { body: await this.composedBody(bucket, path, h, segs, 0, total - 1), size: total, contentType }, total, range: null };
      const from = picked[0];
      const to = Math.min(picked[1], total - 1);
      if (from > to) return { obj: { body: bytesStream(new Uint8Array(0)), size: 0, contentType }, total, range: [from, from - 1] };
      return { obj: { body: await this.composedBody(bucket, path, h, segs, from, to), size: to - from + 1, contentType }, total, range: [from, to] };
    }
    const key = await this.keyOf(h).catch((e: unknown) => {
      throw e instanceof ObjectStoreError ? e : new ObjectStoreError(e instanceof Error ? e.message : "ключ не открылся", "get");
    });
    const { plainSize } = plainLayout(info.size, h.blockBytes);
    const picked = pick(plainSize);
    if (picked === "bad") return "bad";
    if (picked === null) {
      const enc = await this.inner.get(bucket, path, { range: [HEADER_BYTES, info.size - 1] });
      if (!enc) return null;
      return { obj: { body: enc.body.pipeThrough(decryptStream(key, h)), size: plainSize, contentType: enc.contentType || info.contentType || "" }, total: plainSize, range: null };
    }
    const from = picked[0];
    const to = Math.min(picked[1], plainSize - 1);
    if (from > to) return { obj: { body: bytesStream(new Uint8Array(0)), size: 0, contentType: info.contentType ?? "" }, total: plainSize, range: [from, from - 1] };
    const r = encryptedRange(from, to, info.size, h.blockBytes);
    const enc = await this.inner.get(bucket, path, { range: r.range });
    if (!enc) return null;
    const take = to - from + 1;
    const body = enc.body
      .pipeThrough(decryptStream(key, h, { startBlock: r.startBlock, endIsFileEnd: r.endIsFileEnd }))
      .pipeThrough(sliceStream(r.skip, take));
    return { obj: { body, size: take, contentType: enc.contentType || info.contentType || "" }, total: plainSize, range: [from, to] };
  }

  async head(bucket: string, path: string): Promise<ObjectInfo | null> {
    const info = await this.inner.head(bucket, path);
    if (!info || info.size < HEADER_BYTES + TAG_BYTES) return info;
    const h = await this.readHeader(bucket, path);
    if (!h) return info;
    if (h.format === FORMAT_COMPOSED) return { ...info, size: composedPlainSize(await this.composedIndex(bucket, path, h, info.size)) };
    return { ...info, size: plainLayout(info.size, h.blockBytes).plainSize };
  }

  // ── А4-3 (#1060): сборный файл (формат 2) ──

  /** Ключ версии; ошибка ключа — ошибка хранилища (без подробностей). */
  private async keyOrStoreError(h: FileHeader): Promise<Uint8Array> {
    try {
      return await this.keyOf(h);
    } catch (e) {
      throw e instanceof ObjectStoreError ? e : new ObjectStoreError(e instanceof Error ? e.message : "ключ не открылся", "get");
    }
  }

  /** Оглавление сборного файла: хвост и оглавление — одним запросом с конца файла (оглавление ≤ 32 КБ). */
  private async composedIndex(bucket: string, path: string, h: FileHeader, encSize: number): Promise<PlacedSegment[]> {
    if (encSize < HEADER_BYTES + TRAILER_BYTES + 4 + TAG_BYTES) throw new FileCryptoError("сборный файл обрезан");
    const want = Math.min(encSize - HEADER_BYTES, 4 + MAX_SEGMENTS * INDEX_ENTRY_BYTES + TAG_BYTES + TRAILER_BYTES);
    const obj = await this.inner.get(bucket, path, { range: [encSize - want, encSize - 1] });
    if (!obj) throw new ObjectStoreError("Object not found", "get");
    const tail = await streamBytes(obj.body);
    if (tail.length !== want) throw new FileCryptoError("сборный файл обрезан");
    const len = indexLength(tail.subarray(tail.length - TRAILER_BYTES));
    if (len + TRAILER_BYTES > tail.length) throw new FileCryptoError("сборный файл: неверная длина оглавления");
    const key = await this.keyOrStoreError(h);
    try {
      return openIndex(key, h, tail.subarray(tail.length - TRAILER_BYTES - len, tail.length - TRAILER_BYTES), encSize);
    } finally {
      key.fill(0);
    }
  }

  /**
   * Открытые байты [from, to] сборного файла: каждый задетый сегмент — свой запрос с Range и расшифровка только его блоков
   * (ключ версии сегмента; заголовок сегмента — из оглавления). Ключи открываются заранее: ошибка ключа — до первого байта.
   */
  private async composedBody(bucket: string, path: string, h: FileHeader, segs: PlacedSegment[], from: number, to: number): Promise<ReadableStream<Uint8Array>> {
    const parts: (() => Promise<ReadableStream<Uint8Array>>)[] = [];
    const keys = new Map<number, Uint8Array>();
    for (const s of segs) {
      const a = Math.max(from, s.plainStart);
      const b = Math.min(to, s.plainStart + s.plainSize - 1);
      if (s.plainSize === 0 || a > b) continue;
      const sh = segmentHeader(h, s);
      if (!keys.has(s.keyVersion)) keys.set(s.keyVersion, await this.keyOrStoreError(sh));
      const key = keys.get(s.keyVersion)!;
      parts.push(async () => {
        const r = encryptedRange(a - s.plainStart, b - s.plainStart, s.encSize, h.blockBytes);
        const enc = await this.inner.get(bucket, path, { range: [s.encStart + r.range[0], s.encStart + r.range[1]] });
        if (!enc) throw new ObjectStoreError("Object not found", "get");
        return enc.body.pipeThrough(decryptStream(key, sh, { startBlock: r.startBlock, endIsFileEnd: r.endIsFileEnd })).pipeThrough(sliceStream(r.skip, b - a + 1));
      });
    }
    return concatStreams(parts);
  }

  /**
   * Склейка файлов семьи без расшифровки (#1060): каждый источник — целый файл формата 1 этой семьи — становится сегментом
   * сборного файла как есть; новыми байтами идут только заголовок (48 байт), хвост вызывающего (`tail`, шифруется своим
   * сегментом) и оглавление. Хранилище склеивает само (`inner.compose`; S3 — UploadPartCopy). false — так нельзя: хранилище
   * не умеет склеивать (Supabase), источник открытый / сборный / чужой семьи, слишком много сегментов — вызывающий склеивает
   * потоком (расшифровка → шифрование, память — пара блоков).
   */
  private async composeEncrypted(bucket: string, sources: string[], to: string, fam: string, o: ComposeOptions): Promise<boolean> {
    if (this.inner.driver === "supabase") return false; // склейки на стороне хранилища нет — не пишем временный заголовок зря
    if (sources.length + 1 > MAX_SEGMENTS) return false;
    const segs: Segment[] = [];
    for (const p of sources) {
      const h = await this.readHeader(bucket, p);
      if (h === undefined) throw new ObjectStoreError("Object not found: источник склейки", "compose");
      if (h === null || h.format === FORMAT_COMPOSED || h.familyId !== fam) return false;
      const info = await this.inner.head(bucket, p);
      if (!info) throw new ObjectStoreError("Object not found: источник склейки", "compose");
      segs.push({ encSize: info.size, plainSize: plainLayout(info.size, h.blockBytes).plainSize, nonce: h.nonce, keyVersion: h.keyVersion });
    }
    const { version, key } = await (await this.keysOrThrow()).forWrite(fam);
    const headPath = `${to}.ksef-head`;
    try {
      const tail: Uint8Array[] = [];
      if (o.tail?.length) {
        const th = newHeader(fam, version);
        const enc = encryptBytes(key, th, o.tail);
        tail.push(enc);
        segs.push({ encSize: enc.length, plainSize: o.tail.length, nonce: th.nonce, keyVersion: version });
      }
      const ch = newComposedHeader(fam, version);
      tail.push(sealIndex(key, ch, segs));
      await this.inner.put(bucket, headPath, encodeHeader(ch), { contentType: "application/octet-stream", upsert: true });
      return await this.inner.compose(bucket, [headPath, ...sources], to, { ...o, tail: new Uint8Array(Buffer.concat(tail)) });
    } finally {
      key.fill(0);
      await this.inner.delete(bucket, [headPath]).catch(() => 0);
    }
  }

  // ── А4-3 (#1045): ротация DEK ──

  /** Какими версиями ключа зашифрован файл (у сборного — заголовок и все сегменты). Открытый — null; нет файла — undefined. */
  async keyVersions(bucket: string, path: string): Promise<number[] | null | undefined> {
    const h = await this.readHeader(bucket, path);
    if (!h) return h;
    if (h.format !== FORMAT_COMPOSED) return [h.keyVersion];
    const info = await this.inner.head(bucket, path);
    if (!info) return undefined;
    const segs = await this.composedIndex(bucket, path, h, info.size);
    return [...new Set([h.keyVersion, ...segs.map((s) => s.keyVersion)])].sort((a, b) => a - b);
  }

  /**
   * Переписать файл семьи версией ключа `version` (ротация DEK): прочитать (расшифровка по версии из заголовка) → записать
   * тем же путём форматом 1. Всегда шифртекстом, даже при выключенном files_enc: это перешифровка, понижать до открытого нельзя.
   * До `maxInMemory` байт — через память, больше — потоком. Нет файла — null. `ifMatch` — etag файла в хранилище, прочитанный
   * до вызова: изменился — `ObjectChangedError`, ничего не записано (#1138).
   */
  async rewriteWithVersion(
    bucket: string,
    path: string,
    familyId: string,
    version: number,
    o: { contentType: string; maxInMemory?: number; ifMatch?: string },
  ): Promise<{ plainSize: number } | null> {
    const obj = await this.get(bucket, path);
    if (!obj) return null;
    const key = await (await this.keysOrThrow()).forRead(familyId, version);
    try {
      const h = newHeader(familyId, version);
      // А4-4 (#1138): etag, прочитанный до чтения тела, — запись не затрёт файл, который семья успела переписать
      const opts: PutOptions = { contentType: o.contentType, upsert: true, ...(o.ifMatch !== undefined ? { ifMatch: o.ifMatch } : {}) };
      if (obj.size <= (o.maxInMemory ?? 64 * 1024 * 1024)) {
        const bytes = await readBytes(obj);
        await this.inner.put(bucket, path, encryptBytes(key, h, bytes), opts);
        return { plainSize: bytes.length };
      }
      let n = 0;
      const count = new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, ctl) {
          n += chunk.length;
          ctl.enqueue(chunk);
        },
      });
      await this.inner.putStream(bucket, path, obj.body.pipeThrough(count).pipeThrough(encryptStream(key, h)), opts);
      return { plainSize: n };
    } finally {
      key.fill(0);
    }
  }

  /** Зашифрован ли объект (по заголовку); нет файла — null. Для решений «где обрабатывать» (копия для iPhone и т. п.). */
  async isEncrypted(bucket: string, path: string): Promise<boolean | null> {
    const h = await this.readHeader(bucket, path);
    return h === undefined ? null : h !== null;
  }

  // ── без изменений ──

  delete(bucket: string, paths: string[]): Promise<number> {
    return this.inner.delete(bucket, paths);
  }
  /** Размеры в листинге — размеры в хранилище (у зашифрованных на 48 байт + 16 на блок больше). */
  list(bucket: string, folder: string, o?: { limit?: number; offset?: number }): Promise<ObjectEntry[]> {
    return this.inner.list(bucket, folder, o);
  }
  /**
   * #1049: склейка на стороне хранилища. Открытые файлы — как у адаптера. А4-3 (#1060): файл семьи при включённом шифровании —
   * сборный файл (формат 2, `composeEncrypted`): источники-шифртексты становятся сегментами без расшифровки. Склеить нельзя
   * (Supabase, открытый или сборный источник) — `false`: вызывающий склеивает потоком через get / putStream (расшифровка →
   * шифрование, память — пара блоков). Шифрование выключено, а источник шифртекст (флаг включали посреди сбора) — тоже `false`.
   * Источник не найден — ошибка, как у адаптера.
   */
  async compose(bucket: string, sources: string[], to: string, o: ComposeOptions): Promise<boolean> {
    const fam = this.writeFamily(bucket, to, o);
    if (fam) return this.composeEncrypted(bucket, sources, to, fam, o);
    for (const p of sources) {
      const h = await this.readHeader(bucket, p);
      if (h === undefined) throw new ObjectStoreError("Object not found: источник склейки", "compose");
      if (h !== null) return false;
    }
    return this.inner.compose(bucket, sources, to, o);
  }

  /** Копия байт в байт: AAD не привязан к пути, копия читается тем же ключом семьи. */
  copy(bucket: string, from: string, to: string): Promise<void> {
    return this.inner.copy(bucket, from, to);
  }
  publicUrl(bucket: string, path: string): string {
    return this.inner.publicUrl(bucket, path);
  }

  // ── ссылки ──

  private proxied(bucket: string, path: string): boolean {
    return this.o.active && isFamilyObject(bucket, path);
  }

  private mediaUrl(prefix: string, token: string): string {
    return `${(this.o.baseUrl ?? "").replace(/\/+$/, "")}${prefix}${token}`;
  }

  private getUrl(bucket: string, path: string, ttlSec: number, downloadName?: string): string {
    const e = this.nowSec() + Math.min(MEDIA_LINK_MAX_TTL_SEC, Math.max(1, Math.floor(ttlSec)));
    const claim = { op: "get" as const, b: bucket, p: path, e, ...(downloadName ? { d: downloadName } : {}), ...(this.o.region ? { r: this.o.region } : {}) };
    return this.mediaUrl(MEDIA_PREFIX, signMedia(this.o.mediaSecret, claim));
  }

  /**
   * #1146: флаг files_enc выключен (read_only), а файл семьи уже зашифрован (заголовок KSEF) — ссылка тоже через приложение:
   * прямая ссылка хранилища отдала бы браузеру шифртекст. Открытый файл (и нет файла) — как у адаптера. Ключей нет — ошибка
   * и тревога (`keysOrThrow`), ссылка не выдаётся.
   */
  private async cipherInReadOnly(bucket: string, path: string): Promise<boolean> {
    if (this.o.active || !isFamilyObject(bucket, path)) return false;
    const h = await this.readHeader(bucket, path);
    if (!h) return false;
    await this.keysOrThrow();
    return true;
  }

  async signGet(bucket: string, path: string, ttlSec: number, o?: { downloadName?: string }): Promise<string> {
    if (!this.proxied(bucket, path) && !(await this.cipherInReadOnly(bucket, path))) return this.inner.signGet(bucket, path, ttlSec, o);
    // проверка «файл есть» — как у адаптера (Supabase на отсутствующий файл ссылку не выдаёт, S3 — выдаёт)
    await this.inner.signGet(bucket, path, ttlSec, o);
    return this.getUrl(bucket, path, ttlSec, o?.downloadName);
  }

  async signGetMany(bucket: string, paths: string[], ttlSec: number): Promise<Map<string, string>> {
    const found = await this.inner.signGetMany(bucket, paths, ttlSec); // те же правила «файла нет — пути нет»
    const own = new Set(paths.filter((p) => this.proxied(bucket, p)));
    if (!this.o.active) {
      // read_only: заголовок каждого найденного файла семьи — по нескольку запросов за раз
      const cand = [...found.keys()].filter((p) => isFamilyObject(bucket, p));
      for (let i = 0; i < cand.length; i += READ_ONLY_HEAD_PARALLEL) {
        const part = cand.slice(i, i + READ_ONLY_HEAD_PARALLEL);
        const heads = await Promise.all(part.map((p) => this.readHeader(bucket, p)));
        part.forEach((p, j) => heads[j] && own.add(p));
      }
      if (own.size) await this.keysOrThrow();
    }
    if (!own.size) return found;
    const out = new Map<string, string>();
    for (const [p, url] of found) out.set(p, own.has(p) ? this.getUrl(bucket, p, ttlSec) : url);
    return out;
  }

  async signPut(bucket: string, path: string, o?: { ttlSec?: number; contentType?: string }): Promise<SignedPut> {
    const fam = this.proxied(bucket, path) ? familyOfPath(path) : null;
    if (!fam) return this.inner.signPut(bucket, path, o);
    const { version } = await (await this.keysOrThrow()).forWrite(fam); // ключ создаётся сейчас: все части — одной версией
    const claim: MediaPutClaim = {
      op: "put",
      b: bucket,
      p: path,
      e: this.nowSec() + (o?.ttlSec ?? 2 * 60 * 60),
      f: fam,
      k: version,
      n: Buffer.from(randomBytes(12)).toString("base64url"),
      m: o?.contentType ?? typeByExt(path),
      ...(this.o.region ? { r: this.o.region } : {}),
    };
    return { url: this.mediaUrl(MEDIA_UPLOAD_PREFIX, signMedia(this.o.mediaSecret, claim)), method: "PUT" };
  }

  /**
   * Приём загрузки по токену /api/media/upload (браузер → приложение → хранилище). Одна часть (`part` 0, `last`) — сразу
   * потоком в файл. По кускам (файл больше 4 МБ: тело функции Vercel ≤ 4,5 МБ) — каждая часть ровно 4 МБ шифруется своими
   * номерами блоков во временный объект `<путь>.parts/<n>`; последняя часть собирает файл потоком (заголовок + части +
   * последний кусок) и убирает временные. Память — не больше части multipart адаптера.
   */
  async acceptUpload(c: MediaPutClaim, p: { part: number; last: boolean; upsert: boolean }, body: ReadableStream<Uint8Array>): Promise<{ bytes: number }> {
    if (!Number.isInteger(p.part) || p.part < 0 || p.part >= MAX_UPLOAD_PARTS) throw new UploadError("bad_part", "неверный номер части");
    const key = await (await this.keysOrThrow()).forRead(c.f, c.k);
    const nonce = new Uint8Array(Buffer.from(c.n, "base64url"));
    if (nonce.length !== 12) throw new UploadError("bad_part", "неверный токен загрузки");
    const h: FileHeader = { keyVersion: c.k, blockBytes: BLOCK_BYTES, nonce, familyId: c.f };
    const opts: PutOptions = { contentType: c.m, upsert: p.upsert };
    let bytes = 0;
    const count = new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, ctl) {
        bytes += chunk.length;
        ctl.enqueue(chunk);
      },
    });

    const bad: Bad = {};
    const put = (path: string, s: ReadableStream<Uint8Array>, o: PutOptions) =>
      this.inner.putStream(c.b, path, s, o).catch((e: unknown) => {
        throw bad.e ?? e;
      });

    if (!p.last) {
      const enc = body
        .pipeThrough(sized(UPLOAD_PART_BYTES, true, bad))
        .pipeThrough(count)
        .pipeThrough(encryptStream(key, h, { emitHeader: false, startBlock: p.part * PART_BLOCKS, final: false }));
      await put(uploadPartPath(c.p, p.part), enc, { contentType: "application/octet-stream", upsert: true });
      return { bytes };
    }

    const tail = body.pipeThrough(sized(p.part === 0 ? MAX_SINGLE_UPLOAD_BYTES : UPLOAD_PART_BYTES, false, bad)).pipeThrough(count);
    if (p.part === 0) {
      await put(c.p, tail.pipeThrough(encryptStream(key, h)), opts);
      return { bytes };
    }
    const earlier = Array.from({ length: p.part }, (_, i) => uploadPartPath(c.p, i));
    for (const [i, part] of earlier.entries()) {
      const info = await this.inner.head(c.b, part);
      if (!info) throw new UploadError("part_missing", `часть ${i + 1} не дошла — отправьте запись ещё раз`);
      if (info.size !== ENC_PART_BYTES) throw new UploadError("part_size", `часть ${i + 1} повреждена — отправьте запись ещё раз`);
    }
    const whole = concatStreams([
      () => bytesStream(encodeHeader(h)),
      ...earlier.map((part) => async () => {
        const obj = await this.inner.get(c.b, part);
        if (!obj) throw (bad.e = new UploadError("part_missing", "часть загрузки пропала во время сборки"));
        return obj.body;
      }),
      () => tail.pipeThrough(encryptStream(key, h, { emitHeader: false, startBlock: p.part * PART_BLOCKS })),
    ]);
    await put(c.p, whole, opts);
    await this.inner.delete(c.b, earlier).catch(() => 0);
    return { bytes: p.part * UPLOAD_PART_BYTES + bytes };
  }
}

export function isEncryptedStore(s: ObjectStore | null | undefined): s is EncryptedObjectStore {
  return s instanceof EncryptedObjectStore;
}

export { FileCryptoError };
