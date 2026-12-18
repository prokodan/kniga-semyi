import { describe, expect, it } from "vitest";
import { crc32 as zcrc } from "node:zlib";
import { chapterFileName, crc32, zipStream } from "./zip";

const stream = (...parts: string[]) =>
  new ReadableStream<Uint8Array>({
    start(c) {
      for (const p of parts) c.enqueue(new TextEncoder().encode(p));
      c.close();
    },
  });

async function bytes(s: ReadableStream<Uint8Array>) {
  return new Uint8Array(await new Response(s).arrayBuffer());
}

/** Разбор архива по центральному каталогу — как это делает распаковщик. */
function unzip(buf: Uint8Array) {
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const end = buf.length - 22;
  expect(v.getUint32(end, true)).toBe(0x06054b50);
  const count = v.getUint16(end + 10, true);
  let p = v.getUint32(end + 16, true);
  const out: { name: string; data: string; crc: number; flags: number }[] = [];
  for (let k = 0; k < count; k++) {
    expect(v.getUint32(p, true)).toBe(0x02014b50);
    const flags = v.getUint16(p + 8, true);
    const crc = v.getUint32(p + 16, true);
    const size = v.getUint32(p + 20, true);
    const nameLen = v.getUint16(p + 28, true);
    const off = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nameLen));
    expect(v.getUint32(off, true)).toBe(0x04034b50);
    const ln = v.getUint16(off + 26, true);
    const dataStart = off + 30 + ln;
    const data = buf.subarray(dataStart, dataStart + size);
    expect(v.getUint32(dataStart + size, true)).toBe(0x08074b50);
    expect(v.getUint32(dataStart + size + 4, true)).toBe(crc);
    out.push({ name, data: new TextDecoder().decode(data), crc, flags });
    p += 46 + nameLen;
  }
  return out;
}

describe("zip (А3)", () => {
  it("CRC-32 совпадает с zlib и продолжается по кускам", () => {
    const a = new TextEncoder().encode("Глава первая ");
    const b = new TextEncoder().encode("İstanbul ılık");
    const all = new Uint8Array([...a, ...b]);
    expect(crc32(all)).toBe(zcrc(all));
    expect(crc32(b, crc32(a))).toBe(zcrc(all));
    expect(crc32(new Uint8Array())).toBe(0);
  });

  it("архив читается по центральному каталогу: имена UTF-8, данные и CRC на месте, пропуск пустых", async () => {
    const buf = await bytes(
      zipStream([
        { name: "01 Глава 1.mp3", open: async () => stream("ID3", "кадры"), mtime: new Date("2026-12-19T00:00:00Z") },
        { name: "02 нет файла.mp3", open: async () => null },
        { name: "03 Bölüm 3.mp3", open: async () => stream("") },
      ]),
    );
    const files = unzip(buf);
    expect(files.map((f) => f.name)).toEqual(["01 Глава 1.mp3", "03 Bölüm 3.mp3"]);
    expect(files[0]!.data).toBe("ID3кадры");
    expect(files[0]!.crc).toBe(zcrc(Buffer.from("ID3кадры")));
    expect(files[1]!.data).toBe("");
    expect(files.every((f) => f.flags === 0x0808)).toBe(true);
  });

  it("пустой архив — только конец каталога", async () => {
    const buf = await bytes(zipStream([]));
    expect(buf.length).toBe(22);
    expect(unzip(buf)).toEqual([]);
  });

  it("имя главы без опасных символов и с номером", () => {
    expect(chapterFileName(3, 'Глава 3. Дом / сад: "лето"')).toBe("03 Глава 3. Дом сад лето.mp3");
    expect(chapterFileName(12, "   ")).toBe("12 12.mp3");
  });
});
