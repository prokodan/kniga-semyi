// А2д (флаг jobs_heavy): ZIP потоком — для архива «Экспорт книги» больших книг. Метод store, имена UTF-8, без ZIP64 (≤ 4 ГБ).
// Запись в хранилище идёт кусками-«частями» по нескольким тикам, поэтому заголовок файла, который читается потоком, пишется
// до данных — с флагом «размер и CRC после данных» (бит 3, data descriptor), а настоящие CRC / размер / смещение попадают в
// центральный каталог, который пишется один раз в конце. Мелкие записи из памяти (тексты глав, древо) — с обычным заголовком.
// Без server-only и окружения: тесты гоняют это без Next. Читает такие архивы любой распаковщик, смотрящий на каталог.
import { dosTime } from "./zip";

const LIMIT = 0xffffffff;
const FLAG_UTF8 = 0x0800;
const FLAG_DESCRIPTOR = 0x0008;

/** Запись архива, уже записанная в часть: всё, что нужно центральному каталогу. offset — внутри части. */
export interface PartEntry {
  name: string;
  part: number;
  offset: number;
  size: number;
  crc: number;
  /** Размер и CRC записаны после данных (потоковая запись из хранилища) */
  dd: boolean;
  /** Время и дата DOS на момент записи */
  time: number;
  date: number;
}

const enc = new TextEncoder();

export function cleanName(name: string): string {
  const clean = name.replace(/^\/+/, "");
  if (!clean || clean.split("/").includes("..")) throw new Error("zip: плохое имя файла");
  return clean;
}

/** Локальный заголовок. descriptor = true — CRC и размер нулевые, их напишет `descriptorBytes` после данных. */
export function localHeader(name: string, o: { crc: number; size: number; date: Date; descriptor: boolean }): { bytes: Uint8Array; time: number; date: number } {
  const n = enc.encode(cleanName(name));
  const { time, date } = dosTime(o.date);
  const b = new Uint8Array(30 + n.length);
  const v = new DataView(b.buffer);
  v.setUint32(0, 0x04034b50, true);
  v.setUint16(4, 20, true);
  v.setUint16(6, FLAG_UTF8 | (o.descriptor ? FLAG_DESCRIPTOR : 0), true);
  v.setUint16(8, 0, true); // store
  v.setUint16(10, time, true);
  v.setUint16(12, date, true);
  v.setUint32(14, o.descriptor ? 0 : o.crc, true);
  v.setUint32(18, o.descriptor ? 0 : o.size, true);
  v.setUint32(22, o.descriptor ? 0 : o.size, true);
  v.setUint16(26, n.length, true);
  b.set(n, 30);
  return { bytes: b, time, date };
}

export const DESCRIPTOR_BYTES = 16;
/** Хвост записи с потоковыми данными: подпись, CRC, сжатый и исходный размеры (при store — равны). */
export function descriptorBytes(crc: number, size: number): Uint8Array {
  if (size >= LIMIT) throw new Error("zip: файл больше 4 ГБ");
  const b = new Uint8Array(DESCRIPTOR_BYTES);
  const v = new DataView(b.buffer);
  v.setUint32(0, 0x08074b50, true);
  v.setUint32(4, crc, true);
  v.setUint32(8, size, true);
  v.setUint32(12, size, true);
  return b;
}

/** Сколько байт запись занимает в архиве (заголовок + данные + хвост). */
export const recordBytes = (name: string, size: number, dd: boolean): number => 30 + enc.encode(cleanName(name)).length + size + (dd ? DESCRIPTOR_BYTES : 0);

/**
 * Центральный каталог и конец архива. partBase[i] — смещение начала части i в итоговом архиве; запись лежит по partBase[part] + offset.
 * Порядок записей в каталоге — как записаны (по частям и смещениям).
 */
export function centralDirectory(entries: readonly PartEntry[], partBase: readonly number[]): Uint8Array {
  if (entries.length > 0xffff) throw new Error("zip: слишком много файлов");
  const parts: Uint8Array[] = [];
  let cdSize = 0;
  let end = 0;
  for (const e of entries) {
    const base = partBase[e.part];
    if (base === undefined) throw new Error("zip: нет части записи");
    const offset = base + e.offset;
    const n = enc.encode(cleanName(e.name));
    if (e.size >= LIMIT || offset >= LIMIT) throw new Error("zip: архив больше 4 ГБ");
    const b = new Uint8Array(46 + n.length);
    const v = new DataView(b.buffer);
    v.setUint32(0, 0x02014b50, true);
    v.setUint16(4, 20, true);
    v.setUint16(6, 20, true);
    v.setUint16(8, FLAG_UTF8 | (e.dd ? FLAG_DESCRIPTOR : 0), true);
    v.setUint16(10, 0, true);
    v.setUint16(12, e.time, true);
    v.setUint16(14, e.date, true);
    v.setUint32(16, e.crc, true);
    v.setUint32(20, e.size, true);
    v.setUint32(24, e.size, true);
    v.setUint16(28, n.length, true);
    v.setUint32(42, offset, true);
    b.set(n, 46);
    parts.push(b);
    cdSize += b.length;
    end = Math.max(end, offset + recordBytes(e.name, e.size, e.dd));
  }
  if (end + cdSize >= LIMIT) throw new Error("zip: архив больше 4 ГБ");
  const tail = new Uint8Array(22);
  const tv = new DataView(tail.buffer);
  tv.setUint32(0, 0x06054b50, true);
  tv.setUint16(8, entries.length, true);
  tv.setUint16(10, entries.length, true);
  tv.setUint32(12, cdSize, true);
  tv.setUint32(16, end, true);
  const out = new Uint8Array(cdSize + tail.length);
  let p = 0;
  for (const x of [...parts, tail]) {
    out.set(x, p);
    p += x.length;
  }
  return out;
}
