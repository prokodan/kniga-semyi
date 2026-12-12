// А4-1: формат зашифрованного файла семьи (ADR 0002 §3 «Формат файла»). Чистый модуль: node:crypto + Web Streams,
// без окружения и без хранилища — под тесты. Ключ файлов семьи даёт lib/db/keys (HKDF(DEK, "files")).
//
// Объект = заголовок 48 байт + блоки. Заголовок:
//   0..3   «KSEF» (магия: по ней чтение отличает шифртекст от старых открытых файлов)
//   4      версия формата = 1
//   5      0 (резерв)
//   6..7   длина заголовка = 48 (u16 BE)
//   8..11  версия ключа семьи (u32 BE)
//   12..15 размер блока открытого текста = 65536 (u32 BE)
//   16..27 базовый nonce (12 случайных байт на файл)
//   28..43 family_id (UUID, 16 байт) — чтение само знает, чей ключ нужен
//   44..47 0 (резерв)
// Блок i: AES-256-GCM(ключ файлов, nonce = базовый XOR i в последних 8 байтах, AAD = заголовок ‖ признак «последний»)
//   = шифртекст (≤ 64 КБ) ‖ тег 16 байт. Последний блок всегда есть (пустой файл — один пустой последний блок);
//   признак в AAD ловит обрезку файла, заголовок в AAD — подмену семьи / версии ключа, номер в nonce — перестановку блоков.
// Блоки дают Range без расшифровки всего файла (плеер на iPhone) и потоковую запись / чтение без файла целиком в памяти.
//
// А4-3 (#1060): версия формата 2 — «сборный файл» (склейка зашифрованных без расшифровки):
//   заголовок 48 байт (тот же, версия = 2; nonce — только для оглавления) ‖ сегменты ‖ оглавление ‖ хвост 8 байт.
//   Сегмент — целый файл версии 1 байт в байт (свой заголовок, свой nonce, свои блоки и признак «последний»).
//   Оглавление — AES-256-GCM(ключ файлов версии из заголовка, nonce заголовка, AAD = заголовок ‖ «KSIX») от списка сегментов:
//   размер шифртекста, открытый размер, nonce и версия ключа каждого. Хвост — длина оглавления (u32 BE) ‖ «KSIX».
//   Склейка = новый заголовок + источники как есть (S3 копирует их сам, UploadPartCopy) + оглавление: ни один блок не
//   расшифровывается и не шифруется заново, nonce не переиспользуется (у каждого сегмента свой, у оглавления — свой).
//   Порядок, состав и обрезку сегментов ловит оглавление; содержимое сегмента — его собственные блоки. Пишется только склейкой
//   (compose); обычная запись — версия 1, старые файлы читаются как раньше.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export const MAGIC = Uint8Array.from([0x4b, 0x53, 0x45, 0x46]); // "KSEF"
export const FORMAT_VERSION = 1;
/** А4-3: сборный файл (сегменты + оглавление). */
export const FORMAT_COMPOSED = 2;
export const HEADER_BYTES = 48;
export const BLOCK_BYTES = 64 * 1024;
export const TAG_BYTES = 16;
/** Блок в хранилище: шифртекст полного блока + тег. */
export const ENC_BLOCK_BYTES = BLOCK_BYTES + TAG_BYTES;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string | null | undefined): s is string => Boolean(s && UUID.test(s));

export class FileCryptoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileCryptoError";
  }
}

export interface FileHeader {
  keyVersion: number;
  blockBytes: number;
  nonce: Uint8Array;
  familyId: string;
  /** Версия формата: 1 (по умолчанию) — блоки; 2 — сборный файл (сегменты + оглавление). */
  format?: 1 | 2;
}

/** Новый заголовок файла: случайный базовый nonce. */
export function newHeader(familyId: string, keyVersion: number): FileHeader {
  if (!isUuid(familyId)) throw new FileCryptoError("family_id не UUID");
  return { keyVersion, blockBytes: BLOCK_BYTES, nonce: new Uint8Array(randomBytes(12)), familyId: familyId.toLowerCase() };
}

export function encodeHeader(h: FileHeader): Uint8Array {
  if (h.nonce.length !== 12) throw new FileCryptoError("nonce не 12 байт");
  const b = Buffer.alloc(HEADER_BYTES);
  b.set(MAGIC, 0);
  b[4] = h.format ?? FORMAT_VERSION;
  b.writeUInt16BE(HEADER_BYTES, 6);
  b.writeUInt32BE(h.keyVersion, 8);
  b.writeUInt32BE(h.blockBytes, 12);
  b.set(h.nonce, 16);
  b.set(Buffer.from(h.familyId.replace(/-/g, ""), "hex"), 28);
  return new Uint8Array(b);
}

/** Начинается ли объект с магии формата (по первым байтам). */
export function isEncryptedHead(head: Uint8Array): boolean {
  return head.length >= MAGIC.length && MAGIC.every((v, i) => head[i] === v);
}

export function decodeHeader(bytes: Uint8Array): FileHeader {
  if (bytes.length < HEADER_BYTES || !isEncryptedHead(bytes)) throw new FileCryptoError("нет заголовка шифрования");
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, HEADER_BYTES);
  const format = b[4];
  if (format !== FORMAT_VERSION && format !== FORMAT_COMPOSED) throw new FileCryptoError(`неизвестная версия формата: ${format}`);
  if (b.readUInt16BE(6) !== HEADER_BYTES) throw new FileCryptoError("неверная длина заголовка");
  const blockBytes = b.readUInt32BE(12);
  if (blockBytes !== BLOCK_BYTES) throw new FileCryptoError("неверный размер блока");
  const hex = b.subarray(28, 44).toString("hex");
  const familyId = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  return { keyVersion: b.readUInt32BE(8), blockBytes, nonce: new Uint8Array(b.subarray(16, 28)), familyId, format };
}

// ── А4-3 (#1060): сборный файл (версия 2) ──

export const INDEX_MAGIC = Uint8Array.from([0x4b, 0x53, 0x49, 0x58]); // "KSIX"
/** Хвост: длина оглавления (u32 BE) ‖ «KSIX». */
export const TRAILER_BYTES = 8;
/** Запись оглавления: шифртекст сегмента (u64) ‖ открытый размер (u64) ‖ nonce (12) ‖ версия ключа (u32). */
export const INDEX_ENTRY_BYTES = 32;
/** Сегментов в одном сборном файле — не больше (оглавление ≤ 32 КБ: читается одним запросом с хвоста). */
export const MAX_SEGMENTS = 1000;

/** Сегмент сборного файла — целый файл версии 1. */
export interface Segment {
  /** Байт в хранилище (с его заголовком 48 байт). */
  encSize: number;
  plainSize: number;
  nonce: Uint8Array;
  keyVersion: number;
}

/** Сегмент с местом в файле: смещение шифртекста и открытого текста. */
export interface PlacedSegment extends Segment {
  encStart: number;
  plainStart: number;
}

/** Заголовок сборного файла: семья и версия ключа (ключ оглавления), свой случайный nonce. */
export function newComposedHeader(familyId: string, keyVersion: number): FileHeader {
  return { ...newHeader(familyId, keyVersion), format: FORMAT_COMPOSED };
}

/** Заголовок версии 1 сегмента (семья — из заголовка сборного файла: сегмент чужой семьи не откроется её ключом). */
export function segmentHeader(composed: FileHeader, s: Segment): FileHeader {
  return { keyVersion: s.keyVersion, blockBytes: composed.blockBytes, nonce: s.nonce, familyId: composed.familyId };
}

const indexAad = (header: Uint8Array) => Buffer.concat([header, INDEX_MAGIC]);

/** Оглавление ‖ хвост — дописывается после сегментов. Ключ — ключ файлов версии `h.keyVersion`. */
export function sealIndex(key: Uint8Array, h: FileHeader, segments: readonly Segment[]): Uint8Array {
  if (h.format !== FORMAT_COMPOSED) throw new FileCryptoError("оглавление — только у сборного файла");
  if (segments.length > MAX_SEGMENTS) throw new FileCryptoError("слишком много сегментов");
  const plain = Buffer.alloc(4 + segments.length * INDEX_ENTRY_BYTES);
  plain.writeUInt32BE(segments.length, 0);
  segments.forEach((s, i) => {
    if (s.nonce.length !== 12) throw new FileCryptoError("nonce сегмента не 12 байт");
    if (encryptedSize(s.plainSize, h.blockBytes) !== s.encSize) throw new FileCryptoError("размер сегмента не сходится");
    const o = 4 + i * INDEX_ENTRY_BYTES;
    plain.writeBigUInt64BE(BigInt(s.encSize), o);
    plain.writeBigUInt64BE(BigInt(s.plainSize), o + 8);
    plain.set(s.nonce, o + 16);
    plain.writeUInt32BE(s.keyVersion, o + 28);
  });
  const header = encodeHeader(h);
  const c = createCipheriv("aes-256-gcm", key, Buffer.from(h.nonce));
  c.setAAD(indexAad(header));
  const sealed = Buffer.concat([c.update(plain), c.final(), c.getAuthTag()]);
  const trailer = Buffer.alloc(TRAILER_BYTES);
  trailer.writeUInt32BE(sealed.length, 0);
  trailer.set(INDEX_MAGIC, 4);
  return new Uint8Array(Buffer.concat([sealed, trailer]));
}

/** Длина оглавления по хвосту (последние 8 байт файла). */
export function indexLength(trailer: Uint8Array): number {
  if (trailer.length !== TRAILER_BYTES || !INDEX_MAGIC.every((v, i) => trailer[4 + i] === v)) throw new FileCryptoError("сборный файл: нет оглавления");
  const n = Buffer.from(trailer.buffer, trailer.byteOffset, TRAILER_BYTES).readUInt32BE(0);
  if (n < 4 + TAG_BYTES || n > 4 + MAX_SEGMENTS * INDEX_ENTRY_BYTES + TAG_BYTES) throw new FileCryptoError("сборный файл: неверная длина оглавления");
  return n;
}

/**
 * Открыть оглавление (`sealed` — без хвоста) и разложить сегменты по файлу размера `encSize`. Подмена заголовка, порча
 * оглавления, лишние / недостающие байты между сегментами — ошибка.
 */
export function openIndex(key: Uint8Array, h: FileHeader, sealed: Uint8Array, encSize: number): PlacedSegment[] {
  let plain: Buffer;
  try {
    const d = createDecipheriv("aes-256-gcm", key, Buffer.from(h.nonce));
    d.setAAD(indexAad(encodeHeader(h)));
    d.setAuthTag(sealed.subarray(sealed.length - TAG_BYTES));
    plain = Buffer.concat([d.update(sealed.subarray(0, sealed.length - TAG_BYTES)), d.final()]);
  } catch {
    throw new FileCryptoError("файл не расшифровывается: чужой ключ, порча или обрезка");
  }
  const n = plain.readUInt32BE(0);
  if (plain.length !== 4 + n * INDEX_ENTRY_BYTES) throw new FileCryptoError("сборный файл: оглавление повреждено");
  const out: PlacedSegment[] = [];
  let encStart = HEADER_BYTES;
  let plainStart = 0;
  for (let i = 0; i < n; i++) {
    const o = 4 + i * INDEX_ENTRY_BYTES;
    const s: Segment = {
      encSize: Number(plain.readBigUInt64BE(o)),
      plainSize: Number(plain.readBigUInt64BE(o + 8)),
      nonce: new Uint8Array(plain.subarray(o + 16, o + 28)),
      keyVersion: plain.readUInt32BE(o + 28),
    };
    if (encryptedSize(s.plainSize, h.blockBytes) !== s.encSize) throw new FileCryptoError("сборный файл: оглавление повреждено");
    out.push({ ...s, encStart, plainStart });
    encStart += s.encSize;
    plainStart += s.plainSize;
  }
  if (encStart + sealed.length + TRAILER_BYTES !== encSize) throw new FileCryptoError("сборный файл обрезан или дополнен");
  return out;
}

/** Открытый размер сборного файла. */
export const composedPlainSize = (segments: readonly PlacedSegment[]) => segments.reduce((n, s) => n + s.plainSize, 0);

function blockNonce(base: Uint8Array, index: number): Buffer {
  const n = Buffer.from(base);
  const i = BigInt(index);
  const tail = n.readBigUInt64BE(4) ^ i;
  n.writeBigUInt64BE(tail, 4);
  return n;
}

function aad(header: Uint8Array, last: boolean): Buffer {
  return Buffer.concat([header, Buffer.from([last ? 1 : 0])]);
}

function sealBlock(key: Uint8Array, header: Uint8Array, nonce: Uint8Array, index: number, last: boolean, plain: Uint8Array): Uint8Array {
  const c = createCipheriv("aes-256-gcm", key, blockNonce(nonce, index));
  c.setAAD(aad(header, last));
  return new Uint8Array(Buffer.concat([c.update(plain), c.final(), c.getAuthTag()]));
}

function openBlock(key: Uint8Array, header: Uint8Array, nonce: Uint8Array, index: number, last: boolean, enc: Uint8Array): Uint8Array {
  if (enc.length < TAG_BYTES) throw new FileCryptoError("блок короче тега");
  try {
    const d = createDecipheriv("aes-256-gcm", key, blockNonce(nonce, index));
    d.setAAD(aad(header, last));
    d.setAuthTag(enc.subarray(enc.length - TAG_BYTES));
    return new Uint8Array(Buffer.concat([d.update(enc.subarray(0, enc.length - TAG_BYTES)), d.final()]));
  } catch {
    // без подробностей: ни ключа, ни содержимого в тексте ошибки
    throw new FileCryptoError("файл не расшифровывается: чужой ключ, порча или обрезка");
  }
}

/** Склейка кусков без лишних копий, пока буфер мал. */
class Buf {
  private parts: Uint8Array[] = [];
  length = 0;
  push(c: Uint8Array) {
    if (c.length) {
      this.parts.push(c);
      this.length += c.length;
    }
  }
  /** Забрать первые n байт. */
  take(n: number): Uint8Array {
    const all = this.parts.length === 1 ? this.parts[0]! : new Uint8Array(Buffer.concat(this.parts));
    const out = all.subarray(0, n);
    const rest = all.subarray(n);
    this.parts = rest.length ? [rest] : [];
    this.length = rest.length;
    return out;
  }
}

export interface EncryptOptions {
  /** Писать заголовок перед блоками (по умолчанию да). Часть загрузки по кускам — без заголовка. */
  emitHeader?: boolean;
  /** Номер первого блока (часть загрузки: номер части × блоков в части). */
  startBlock?: number;
  /**
   * Конец потока — конец файла (по умолчанию да): последний блок с признаком «последний». false — часть загрузки
   * не последняя: длина обязана быть кратной блоку и больше нуля.
   */
  final?: boolean;
}

/** Поток шифрования: открытые байты → [заголовок] + блоки. Память — не больше двух блоков. */
export function encryptStream(key: Uint8Array, h: FileHeader, o: EncryptOptions = {}): TransformStream<Uint8Array, Uint8Array> {
  const header = encodeHeader(h);
  const final = o.final ?? true;
  let index = o.startBlock ?? 0;
  const buf = new Buf();
  let any = false;
  return new TransformStream<Uint8Array, Uint8Array>({
    start(ctl) {
      if (o.emitHeader ?? true) ctl.enqueue(header);
    },
    transform(chunk, ctl) {
      buf.push(chunk);
      any ||= chunk.length > 0;
      // блок уходит, только когда точно известно, что за ним есть ещё байты (иначе он может оказаться последним)
      while (buf.length > h.blockBytes) ctl.enqueue(sealBlock(key, header, h.nonce, index++, false, buf.take(h.blockBytes)));
    },
    flush(ctl) {
      if (final) {
        ctl.enqueue(sealBlock(key, header, h.nonce, index++, true, buf.take(buf.length)));
        return;
      }
      if (!any || buf.length !== h.blockBytes) throw new FileCryptoError("часть загрузки не кратна блоку");
      ctl.enqueue(sealBlock(key, header, h.nonce, index++, false, buf.take(buf.length)));
    },
  });
}

/** Зашифровать байты целиком (для `put` с готовым телом). */
export function encryptBytes(key: Uint8Array, h: FileHeader, plain: Uint8Array): Uint8Array {
  const header = encodeHeader(h);
  const n = Math.max(1, Math.ceil(plain.length / h.blockBytes));
  const out: Uint8Array[] = [header];
  for (let i = 0; i < n; i++) out.push(sealBlock(key, header, h.nonce, i, i === n - 1, plain.subarray(i * h.blockBytes, (i + 1) * h.blockBytes)));
  return new Uint8Array(Buffer.concat(out));
}

export interface DecryptOptions {
  /** Номер первого блока во входе (чтение с Range). */
  startBlock?: number;
  /** Конец входа — конец файла (по умолчанию да). Range, не доходящий до конца, — false. */
  endIsFileEnd?: boolean;
}

/** Поток расшифровки блоков (без заголовка): шифртекст → открытые байты. Порча, обрезка, чужой ключ — ошибка потока. */
export function decryptStream(key: Uint8Array, h: FileHeader, o: DecryptOptions = {}): TransformStream<Uint8Array, Uint8Array> {
  const header = encodeHeader(h);
  const encBlock = h.blockBytes + TAG_BYTES;
  const endIsFileEnd = o.endIsFileEnd ?? true;
  let index = o.startBlock ?? 0;
  const buf = new Buf();
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctl) {
      buf.push(chunk);
      while (buf.length > encBlock) ctl.enqueue(openBlock(key, header, h.nonce, index++, false, buf.take(encBlock)));
    },
    flush(ctl) {
      if (endIsFileEnd) {
        if (buf.length < TAG_BYTES) throw new FileCryptoError("файл обрезан");
        ctl.enqueue(openBlock(key, header, h.nonce, index++, true, buf.take(buf.length)));
        return;
      }
      if (buf.length === 0) return;
      if (buf.length !== encBlock) throw new FileCryptoError("кусок файла обрезан");
      ctl.enqueue(openBlock(key, header, h.nonce, index++, false, buf.take(buf.length)));
    },
  });
}

/** Сколько блоков и открытых байт в зашифрованном объекте размера `encSize`. */
export function plainLayout(encSize: number, blockBytes = BLOCK_BYTES): { blocks: number; plainSize: number } {
  const body = encSize - HEADER_BYTES;
  const encBlock = blockBytes + TAG_BYTES;
  if (body < TAG_BYTES) throw new FileCryptoError("зашифрованный файл короче одного блока");
  const full = Math.floor(body / encBlock);
  const rem = body % encBlock;
  if (rem !== 0 && rem < TAG_BYTES) throw new FileCryptoError("зашифрованный файл обрезан");
  const blocks = rem === 0 ? full : full + 1;
  return { blocks, plainSize: body - blocks * TAG_BYTES };
}

/** Размер шифртекста для открытого размера (заголовок + блоки). */
export function encryptedSize(plainSize: number, blockBytes = BLOCK_BYTES): number {
  return HEADER_BYTES + plainSize + Math.max(1, Math.ceil(plainSize / blockBytes)) * TAG_BYTES;
}

/**
 * Какие байты шифртекста читать для открытого куска [от, до] (включительно; `до` уже не больше конца файла):
 * первый блок, диапазон в хранилище и доходит ли он до конца файла.
 */
export function encryptedRange(
  from: number,
  to: number,
  encSize: number,
  blockBytes = BLOCK_BYTES,
): { startBlock: number; range: [number, number]; endIsFileEnd: boolean; skip: number } {
  const { blocks } = plainLayout(encSize, blockBytes);
  const encBlock = blockBytes + TAG_BYTES;
  const i = Math.floor(from / blockBytes);
  const j = Math.min(Math.floor(to / blockBytes), blocks - 1);
  const start = HEADER_BYTES + i * encBlock;
  const end = Math.min(HEADER_BYTES + (j + 1) * encBlock, encSize) - 1;
  return { startBlock: i, range: [start, end], endIsFileEnd: j === blocks - 1, skip: from - i * blockBytes };
}

/** Поток «пропустить skip байт, отдать take байт, остальное отбросить». */
export function sliceStream(skip: number, take: number): TransformStream<Uint8Array, Uint8Array> {
  let pos = 0;
  const end = skip + take;
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctl) {
      const from = Math.max(0, skip - pos);
      const to = Math.min(chunk.length, end - pos);
      if (to > from) ctl.enqueue(chunk.subarray(from, to));
      pos += chunk.length;
    },
  });
}

/**
 * Первые `n` байт потока и поток «всё целиком» (те же байты заново + остаток) — по голове решаем, шифртекст ли это,
 * не читая файл в память.
 */
export async function peek(body: ReadableStream<Uint8Array>, n: number): Promise<{ head: Uint8Array; whole: () => ReadableStream<Uint8Array>; rest: () => ReadableStream<Uint8Array> }> {
  const reader = body.getReader();
  const got = new Buf();
  let done = false;
  while (got.length < n) {
    const r = await reader.read();
    if (r.done) {
      done = true;
      break;
    }
    got.push(r.value);
  }
  const all = got.take(got.length);
  const head = all.subarray(0, n);
  const tail = all.subarray(Math.min(n, all.length));
  const stream = (first: Uint8Array) =>
    new ReadableStream<Uint8Array>({
      start(ctl) {
        if (first.length) ctl.enqueue(first);
        if (done) ctl.close();
      },
      async pull(ctl) {
        if (done) return;
        const r = await reader.read();
        if (r.done) {
          done = true;
          ctl.close();
        } else ctl.enqueue(r.value);
      },
      cancel(reason) {
        return reader.cancel(reason);
      },
    });
  return { head, whole: () => stream(all), rest: () => stream(tail) };
}

/** Склейка потоков по очереди (сборка загрузки по частям). Потоки создаются лениво — открыт всегда один. */
export function concatStreams(parts: (() => Promise<ReadableStream<Uint8Array>> | ReadableStream<Uint8Array>)[]): ReadableStream<Uint8Array> {
  let i = 0;
  let cur: ReadableStreamDefaultReader<Uint8Array> | null = null;
  return new ReadableStream<Uint8Array>({
    async pull(ctl) {
      for (;;) {
        if (!cur) {
          if (i >= parts.length) return ctl.close();
          cur = (await parts[i++]!()).getReader();
        }
        const r = await cur.read();
        if (!r.done) return ctl.enqueue(r.value);
        cur = null;
      }
    },
    cancel(reason) {
      return cur?.cancel(reason);
    },
  });
}

/** Байты потока целиком (тесты и маленькие тела). */
export async function streamBytes(s: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  return new Uint8Array(await new Response(s).arrayBuffer());
}

/** Поток из байт. */
export function bytesStream(b: Uint8Array): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(ctl) {
      if (b.length) ctl.enqueue(b);
      ctl.close();
    },
  });
}
