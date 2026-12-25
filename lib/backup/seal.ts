// Р-Ф2: запечатанный объект резервной копии. Тот, кто делает копию, знает только ОТКРЫТЫЙ ключ: записать может, прочитать — нет.
// Закрытый ключ нужен один раз — при проверке и восстановлении (docs/BACKUP.md). Новой криптографии здесь нет: ключ данных
// запечатывается как в lib/db/keys/sealed.ts (RSA-OAEP), содержимое шифруется форматом KSEF (lib/db/storage/crypto.ts).
//
// Объект = «KBCK» ‖ версия (1 байт) ‖ длина запечатанного ключа (u16 BE) ‖ запечатанный ключ ‖ файл KSEF версии 1.
// Открытое содержимое файла = длина описания (u32 BE) ‖ описание (JSON) ‖ тело. Ключ данных — случайный, свой у каждого объекта;
// имя объекта в копии привязано к ключу (AAD): переставить объекты местами незаметно нельзя, обрезку ловит KSEF.
import { randomBytes, type KeyObject } from "node:crypto";
import { DEK_BYTES } from "../db/keys/index";
import { sealDek, type Unsealer } from "../db/keys/sealed";
import { bytesStream, concatStreams, decodeHeader, decryptStream, encryptStream, HEADER_BYTES, newHeader, peek } from "../db/storage/crypto";

const MAGIC = Buffer.from("KBCK");
const VERSION = 1;
const PREFIX_BYTES = MAGIC.length + 1 + 2;
const MAX_META_BYTES = 64 * 1024;
/** В заголовке KSEF есть место под семью: у копии оно всегда одно и то же — чья это копия, по объекту не видно. */
const NO_FAMILY = "00000000-0000-4000-8000-000000000000";

export type Meta = Record<string, string | number | null>;

/** Ошибка копии. Текст безопасен для журнала: ни путей, ни имён, ни содержимого. */
export class BackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BackupError";
  }
}

const aad = (name: string) => `backup:v1:${name}`;

/** Поток открытого содержимого → поток объекта копии. */
export function seal(pub: KeyObject, name: string, meta: Meta, body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const dek = new Uint8Array(randomBytes(DEK_BYTES));
  const sealed = sealDek(pub, dek, aad(name));
  const prefix = Buffer.alloc(PREFIX_BYTES);
  prefix.set(MAGIC, 0);
  prefix[MAGIC.length] = VERSION;
  prefix.writeUInt16BE(sealed.length, MAGIC.length + 1);
  const json = Buffer.from(JSON.stringify(meta), "utf8");
  if (json.length > MAX_META_BYTES) throw new BackupError("описание объекта слишком длинное");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(json.length, 0);
  const plain = concatStreams([() => bytesStream(new Uint8Array(Buffer.concat([len, json]))), () => body]);
  return concatStreams([
    () => bytesStream(new Uint8Array(Buffer.concat([prefix, sealed]))),
    () => plain.pipeThrough(encryptStream(dek, newHeader(NO_FAMILY, 1))),
  ]);
}

/** Объект копии → описание и поток открытого содержимого. Чужой ключ, чужое имя, порча, обрезка — `BackupError`. */
export async function open(unsealer: Unsealer, name: string, object: ReadableStream<Uint8Array>): Promise<{ meta: Meta; body: ReadableStream<Uint8Array> }> {
  const bad = () => new BackupError("объект копии не открывается: чужой ключ, порча или обрезка");
  try {
    const a = await peek(object, PREFIX_BYTES);
    const head = Buffer.from(a.head);
    if (head.length < PREFIX_BYTES || !head.subarray(0, MAGIC.length).equals(MAGIC) || head[MAGIC.length] !== VERSION) throw bad();
    const n = head.readUInt16BE(MAGIC.length + 1);
    const b = await peek(a.rest(), n + HEADER_BYTES);
    const dek = await unsealer.open(b.head.subarray(0, n), aad(name));
    const header = decodeHeader(b.head.subarray(n));
    const plain = b.rest().pipeThrough(decryptStream(dek, header));
    const c = await peek(plain, 4);
    const m = Buffer.from(c.head).readUInt32BE(0);
    if (m > MAX_META_BYTES) throw bad();
    const d = await peek(c.rest(), m);
    return { meta: JSON.parse(Buffer.from(d.head).toString("utf8")) as Meta, body: d.rest() };
  } catch {
    throw bad();
  }
}
