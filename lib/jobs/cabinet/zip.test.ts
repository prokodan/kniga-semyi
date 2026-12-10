// S2d: ZIP без сжатия для архива книги — обратное чтение, UTF-8 имена, контрольные суммы, защита имён.
import { describe, expect, it } from "vitest";
import { crc32, unzipStore, zipStore } from "./zip";

const enc = new TextEncoder();

describe("zipStore", () => {
  it("crc32 — эталон", () => {
    expect(crc32(enc.encode("123456789"))).toBe(0xcbf43926);
  });
  it("собирает и читает обратно, имена в UTF-8, пустой файл", () => {
    const zip = zipStore([
      { name: "README.txt", data: enc.encode("Книга семьи") },
      { name: "chapters/ko/01-childhood.md", data: enc.encode("# 어린 시절") },
      { name: "пусто.txt", data: new Uint8Array() },
    ]);
    const out = unzipStore(zip);
    expect(out.map((e) => e.name)).toEqual(["README.txt", "chapters/ko/01-childhood.md", "пусто.txt"]);
    expect(new TextDecoder().decode(out[1]!.data)).toBe("# 어린 시절");
    // сигнатура начала — локальный заголовок ZIP
    expect([...zip.subarray(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
  });
  it("плохие имена — ошибка, не битый архив", () => {
    expect(() => zipStore([{ name: "../etc/passwd", data: new Uint8Array() }])).toThrow();
    expect(() => zipStore([{ name: "", data: new Uint8Array() }])).toThrow();
  });
  it("порча данных ловится контрольной суммой", () => {
    const zip = zipStore([{ name: "a.txt", data: enc.encode("hello") }]);
    zip[30 + 5] = "j".charCodeAt(0);
    expect(() => unzipStore(zip)).toThrow(/контрольная сумма/);
  });
});
