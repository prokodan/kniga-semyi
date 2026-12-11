// А4-3 (#1060): склейка зашифрованных файлов семьи без расшифровки — сборный файл (формат KSEF 2: сегменты = исходные файлы
// формата 1 байт в байт + оглавление). Главное свойство: «склейка зашифрованных = расшифровка склейки» (на памяти и на HTTP-заглушке
// S3 с UploadPartCopy), Range через швы, подмена / обрезка / перестановка ловятся, источники разных версий ключа (ротация DEK).
import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "../keys";
import { noise } from "./contract";
import { FORMAT_COMPOSED, HEADER_BYTES, streamBytes } from "./crypto";
import { EncryptedObjectStore } from "./encrypted";
import { MemoryObjectStore } from "./memory";
import { S3ObjectStore } from "./s3";
import { startS3Stub } from "./testing";
import { getBytes, type ObjectStore } from "./types";

const FAM = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const OTHER = "9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b";
const KB = 1024;
const same = (a: Uint8Array, b: Uint8Array) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;
const cat = (xs: Uint8Array[]) => new Uint8Array(Buffer.concat(xs.map((x) => Buffer.from(x))));

function wrap(inner: ObjectStore, active = true) {
  const keyStore = new MemoryKeyStore();
  const keys = new FamilyKeys(keyStore, new EnvKms(new Uint8Array(randomBytes(32))));
  return { keys, keyStore, store: new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active }) };
}

async function raw(inner: ObjectStore, path: string): Promise<Uint8Array> {
  return (await getBytes(inner, "books", path))!.bytes;
}

async function bodyOf(s: EncryptedObjectStore, path: string, range?: [number, number]): Promise<Uint8Array> {
  const obj = await s.get("books", path, range ? { range } : undefined);
  return streamBytes(obj!.body);
}

/** Разные размеры: пустой, ровно блок, блок + 1, несколько блоков с хвостом. */
const SIZES = [0, 1, 64 * KB, 64 * KB + 1, 200 * KB + 7, 3];

describe("#1060 сборный файл: склейка зашифрованных = расшифровка склейки", () => {
  it("память: итог читается как конкатенация открытых + хвост; шифртекст источников лежит в итоге байт в байт; источники целы", async () => {
    const inner = new MemoryObjectStore();
    const { store } = wrap(inner);
    const srcs = SIZES.map((n, i) => noise(n, 10 + i));
    const paths = srcs.map((_, i) => `${FAM}/export/work/part-${i}.bin`);
    for (const [i, b] of srcs.entries()) await store.put("books", paths[i]!, b, { contentType: "application/octet-stream" });
    const tail = noise(2500, 99);
    const want = cat([...srcs, tail]);

    expect(await store.compose("books", paths, `${FAM}/export/archive.zip`, { contentType: "application/zip", upsert: true, tail })).toBe(true);
    expect(same(await bodyOf(store, `${FAM}/export/archive.zip`), want)).toBe(true);
    expect((await store.head("books", `${FAM}/export/archive.zip`))?.size).toBe(want.length);

    // без расшифровки: каждый источник (шифртекст формата 1) — подряд, байт в байт, сразу после заголовка сборного файла
    const out = Buffer.from(await raw(inner, `${FAM}/export/archive.zip`));
    expect(out[4]).toBe(FORMAT_COMPOSED);
    let at = HEADER_BYTES;
    for (const p of paths) {
      const r = Buffer.from(await raw(inner, p));
      expect(out.subarray(at, at + r.length).equals(r)).toBe(true);
      at += r.length;
    }
    // временный заголовок убран; источники читаются как раньше
    expect(await inner.head("books", `${FAM}/export/archive.zip.ksef-head`)).toBeNull();
    for (const [i, p] of paths.entries()) expect(same((await getBytes(store, "books", p))!.bytes, srcs[i]!)).toBe(true);
    expect(await store.keyVersions("books", `${FAM}/export/archive.zip`)).toEqual([1]);
  });

  it("Range через швы сегментов и getRanged (/api/media): каждый кусок = кусок конкатенации; вне файла — bad", async () => {
    const inner = new MemoryObjectStore();
    const { store } = wrap(inner);
    const srcs = [noise(70 * KB, 1), noise(10, 2), noise(130 * KB, 3)];
    for (const [i, b] of srcs.entries()) await store.put("books", `${FAM}/p${i}`, b, { contentType: "x/y" });
    const tail = noise(100, 4);
    await store.compose("books", srcs.map((_, i) => `${FAM}/p${i}`), `${FAM}/all`, { contentType: "x/y", tail });
    const want = cat([...srcs, tail]);
    const seam = 70 * KB;
    for (const [a, b] of [
      [0, 0],
      [seam - 5, seam + 5],
      [seam - 1, seam + 10 + 64 * KB],
      [64 * KB - 1, 64 * KB],
      [want.length - 150, want.length - 1],
      [5, want.length + 999], // конец за файлом — до конца
    ] as [number, number][]) {
      const got = await bodyOf(store, `${FAM}/all`, [a, b]);
      expect(same(got, want.subarray(a, Math.min(b, want.length - 1) + 1)), `${a}-${b}`).toBe(true);
    }
    const r = await store.getRanged("books", `${FAM}/all`, (size) => [size - 10, size + 10]);
    expect(r && r !== "bad" && r.total).toBe(want.length);
    if (r && r !== "bad") expect(same(await streamBytes(r.obj.body), want.subarray(want.length - 10))).toBe(true);
    expect(await store.getRanged("books", `${FAM}/all`, () => "bad")).toBe("bad");
    const whole = await store.getRanged("books", `${FAM}/all`, () => null);
    if (whole && whole !== "bad") expect(same(await streamBytes(whole.obj.body), want)).toBe(true);
  });

  it("HTTP-заглушка S3 (UploadPartCopy, порог части): крупные сегменты копирует хранилище, итог = конкатенация открытых", async () => {
    const stub = await startS3Stub({ minPartBytes: 64 * KB });
    try {
      const s3 = new S3ObjectStore({
        region: "us-east-1",
        accessKeyId: "test",
        secretAccessKey: "test-secret",
        bucketPrefix: "kniga-",
        forcePathStyle: true,
        endpoint: stub.endpoint,
        composeMinPartBytes: 64 * KB,
        composeCopyBytes: 100 * KB,
      });
      const { store } = wrap(s3);
      const srcs = [noise(300 * KB, 1), noise(5, 2), noise(250 * KB, 3)];
      for (const [i, b] of srcs.entries()) await store.put("books", `${FAM}/export/work/part-${i}.bin`, b, { contentType: "application/octet-stream" });
      const tail = noise(3000, 9);
      stub.requests.length = 0;
      const ok = await store.compose("books", srcs.map((_, i) => `${FAM}/export/work/part-${i}.bin`), `${FAM}/export/archive.zip`, { contentType: "application/zip", tail });
      expect(ok).toBe(true);
      expect(stub.requests.filter((r) => r.startsWith("UPLOADPARTCOPY")).length).toBeGreaterThanOrEqual(4);
      expect(same((await getBytes(store, "books", `${FAM}/export/archive.zip`))!.bytes, cat([...srcs, tail]))).toBe(true);
      const mid = await store.get("books", `${FAM}/export/archive.zip`, { range: [300 * KB - 3, 300 * KB + 7] });
      expect(same(await streamBytes(mid!.body), cat([...srcs, tail]).subarray(300 * KB - 3, 300 * KB + 8))).toBe(true);
    } finally {
      await stub.close();
    }
  });

  it("подмена ловится: переставленные сегменты, обрезка, порча оглавления или блока сегмента, сегмент чужого файла", async () => {
    const inner = new MemoryObjectStore();
    const { store } = wrap(inner);
    const a = noise(80 * KB, 1);
    const b = noise(90 * KB, 2);
    await store.put("books", `${FAM}/a`, a, { contentType: "x/y" });
    await store.put("books", `${FAM}/b`, b, { contentType: "x/y" });
    await store.compose("books", [`${FAM}/a`, `${FAM}/b`], `${FAM}/ab`, { contentType: "x/y" });
    const ab = Buffer.from(await raw(inner, `${FAM}/ab`));
    const ra = await raw(inner, `${FAM}/a`);
    const rb = await raw(inner, `${FAM}/b`);
    const idx = ab.subarray(HEADER_BYTES + ra.length + rb.length); // оглавление ‖ хвост
    const head = ab.subarray(0, HEADER_BYTES);
    const bad = async (bytes: Uint8Array, name: string) => {
      await inner.put("books", `${FAM}/bad`, bytes, { contentType: "x/y", upsert: true });
      await expect(getBytes(store, "books", `${FAM}/bad`), name).rejects.toThrow();
    };
    await bad(cat([head, rb, ra, idx]), "перестановка сегментов");
    await bad(new Uint8Array(ab.subarray(0, ab.length - 1)), "обрезка хвоста");
    await bad(cat([head, ra, rb.subarray(0, rb.length - 16), idx]), "обрезка сегмента");
    const flip = (at: number) => {
      const c = Buffer.from(ab);
      c[at] = (c[at] ?? 0) ^ 1;
      return new Uint8Array(c);
    };
    await bad(flip(ab.length - 20), "порча оглавления");
    await bad(flip(HEADER_BYTES + 100), "порча блока сегмента");
    await bad(flip(28), "подмена семьи в заголовке");
    // сегмент из другого файла той же семьи с тем же размером — nonce не тот, что в оглавлении
    const c = noise(90 * KB, 3);
    await store.put("books", `${FAM}/c`, c, { contentType: "x/y" });
    await bad(cat([head, ra, await raw(inner, `${FAM}/c`), idx]), "чужой сегмент");
  });

  it("нельзя склеить шифртекст — false, вызывающий склеивает потоком: открытый источник, сборный источник, источник чужой семьи", async () => {
    const inner = new MemoryObjectStore();
    const { store } = wrap(inner);
    const off = new EncryptedObjectStore(inner, { keys: null, mediaSecret: "m".repeat(48), active: false });
    await off.put("books", `${FAM}/plain`, noise(100, 1), { contentType: "x/y" });
    await store.put("books", `${FAM}/enc`, noise(100, 2), { contentType: "x/y" });
    await store.put("books", `${FAM}/other`, noise(100, 3), { contentType: "x/y", familyId: OTHER });
    expect(await store.compose("books", [`${FAM}/enc`, `${FAM}/plain`], `${FAM}/x1`, { contentType: "x/y" })).toBe(false);
    expect(await store.compose("books", [`${FAM}/enc`, `${FAM}/other`], `${FAM}/x2`, { contentType: "x/y" })).toBe(false);
    expect(await store.compose("books", [`${FAM}/enc`], `${FAM}/x3`, { contentType: "x/y" })).toBe(true);
    expect(await store.compose("books", [`${FAM}/x3`, `${FAM}/enc`], `${FAM}/x4`, { contentType: "x/y" })).toBe(false);
    for (const p of ["x1", "x2", "x4"]) expect(await inner.head("books", `${FAM}/${p}`)).toBeNull();
  });

  it("источники разных версий ключа (ротация DEK посреди сбора): каждый сегмент открывается своей версией; перезапись — одной версией", async () => {
    const inner = new MemoryObjectStore();
    const { store, keys } = wrap(inner);
    const a = noise(70 * KB, 1);
    const b = noise(20 * KB, 2);
    await store.put("books", `${FAM}/a`, a, { contentType: "x/y" });
    expect(await keys.rotate(FAM)).toEqual({ from: 1, to: 2 });
    await store.put("books", `${FAM}/b`, b, { contentType: "x/y" });
    const tail = noise(10, 3);
    await store.compose("books", [`${FAM}/a`, `${FAM}/b`], `${FAM}/ab`, { contentType: "x/y", tail });
    expect(await store.keyVersions("books", `${FAM}/ab`)).toEqual([1, 2]);
    expect(same((await getBytes(store, "books", `${FAM}/ab`))!.bytes, cat([a, b, tail]))).toBe(true);
    // ротация переписывает сборный файл обычным файлом действующей версии
    expect(await store.rewriteWithVersion("books", `${FAM}/ab`, FAM, 2, { contentType: "x/y" })).toEqual({ plainSize: a.length + b.length + tail.length });
    expect(await store.keyVersions("books", `${FAM}/ab`)).toEqual([2]);
    expect(same((await getBytes(store, "books", `${FAM}/ab`))!.bytes, cat([a, b, tail]))).toBe(true);
  });
});
