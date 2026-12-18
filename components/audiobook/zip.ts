// А3 (#1552): zip «MP3 по главам» потоком, без зависимостей и без буфера целиком в памяти. Метод STORE (MP3 уже сжат),
// размеры и CRC — в дескрипторе после данных (флаг 3), имена в UTF-8 (флаг 11). Без ZIP64: аудиокнига семьи — десятки
// мегабайт, предел формата — 4 ГБ и 65 535 файлов (сверх — ошибка, а не битый архив).
export interface ZipEntry {
  name: string;
  /** Тело файла потоком — открывается, только когда до него дошла очередь. */
  open: () => Promise<ReadableStream<Uint8Array> | null>;
  mtime?: Date;
}

const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

/** CRC-32 (IEEE), с продолжением: crc32(b, crc32(a)) = crc32(a + b). */
export function crc32(bytes: Uint8Array, prev = 0): number {
  let c = (prev ^ 0xffffffff) >>> 0;
  for (const b of bytes) c = TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosTime(d: Date): { time: number; date: number } {
  const y = Math.max(1980, d.getUTCFullYear());
  return {
    time: (d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | Math.floor(d.getUTCSeconds() / 2),
    date: ((y - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate(),
  };
}

const FLAGS = 0x0808; // 3 — дескриптор данных, 11 — имя в UTF-8
const LIMIT = 0xffffffff;

function header(size: number, fill: (v: DataView) => void, name?: Uint8Array): Uint8Array {
  const out = new Uint8Array(size + (name?.length ?? 0));
  fill(new DataView(out.buffer));
  if (name) out.set(name, size);
  return out;
}

/** Архив потоком. Файл, который не открылся (null), пропускается целиком — архив остаётся целым. */
export function zipStream(entries: ZipEntry[]): ReadableStream<Uint8Array> {
  if (entries.length > 0xffff) throw new Error("zip: too many files");
  const enc = new TextEncoder();
  const central: Uint8Array[] = [];
  let offset = 0;
  let count = 0;
  let i = 0;
  let done = false;

  return new ReadableStream<Uint8Array>({
    async pull(ctrl) {
      if (done) return;
      while (i < entries.length) {
        const e = entries[i++]!;
        const body = await e.open();
        if (!body) continue;
        const name = enc.encode(e.name);
        const { time, date } = dosTime(e.mtime ?? new Date());
        const start = offset;
        const local = header(30, (v) => {
          v.setUint32(0, 0x04034b50, true);
          v.setUint16(4, 20, true);
          v.setUint16(6, FLAGS, true);
          v.setUint16(8, 0, true);
          v.setUint16(10, time, true);
          v.setUint16(12, date, true);
          v.setUint16(26, name.length, true);
        }, name);
        ctrl.enqueue(local);
        offset += local.length;
        let crc = 0;
        let size = 0;
        const reader = body.getReader();
        for (;;) {
          const { value, done: end } = await reader.read();
          if (end) break;
          if (!value?.length) continue;
          crc = crc32(value, crc);
          size += value.length;
          if (size > LIMIT || offset + value.length > LIMIT) throw new Error("zip: too large");
          ctrl.enqueue(value);
          offset += value.length;
        }
        const desc = header(16, (v) => {
          v.setUint32(0, 0x08074b50, true);
          v.setUint32(4, crc, true);
          v.setUint32(8, size, true);
          v.setUint32(12, size, true);
        });
        ctrl.enqueue(desc);
        offset += desc.length;
        central.push(
          header(46, (v) => {
            v.setUint32(0, 0x02014b50, true);
            v.setUint16(4, 20, true);
            v.setUint16(6, 20, true);
            v.setUint16(8, FLAGS, true);
            v.setUint16(10, 0, true);
            v.setUint16(12, time, true);
            v.setUint16(14, date, true);
            v.setUint32(16, crc, true);
            v.setUint32(20, size, true);
            v.setUint32(24, size, true);
            v.setUint16(28, name.length, true);
            v.setUint32(42, start, true);
          }, name),
        );
        count++;
        return; // по одному файлу за pull — поток отдаёт байты по мере чтения
      }
      const cdStart = offset;
      let cdSize = 0;
      for (const c of central) {
        ctrl.enqueue(c);
        cdSize += c.length;
      }
      if (cdStart + cdSize > LIMIT) throw new Error("zip: too large");
      ctrl.enqueue(
        header(22, (v) => {
          v.setUint32(0, 0x06054b50, true);
          v.setUint16(8, count, true);
          v.setUint16(10, count, true);
          v.setUint32(12, cdSize, true);
          v.setUint32(16, cdStart, true);
        }),
      );
      done = true;
      ctrl.close();
    },
  });
}

/** Имя файла главы внутри архива: «01 Глава 1. Детство.mp3» — без символов, которые ломают файловые системы. */
export function chapterFileName(n: number, label: string, width = 2): string {
  const safe = label.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return `${String(n).padStart(width, "0")} ${safe || String(n)}.mp3`;
}
