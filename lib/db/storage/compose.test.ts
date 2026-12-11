// #1049 (А3б): серверная склейка ObjectStore.compose — план частей (инварианты S3), UploadPartCopy на HTTP-заглушке с порогом
// части как у настоящего S3, откат при сбое, обёртка шифрования. Настоящий S3 (MinIO) — `npm run test:s3`.
import { describe, expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "../keys";
import { noise } from "./contract";
import { EncryptedObjectStore } from "./encrypted";
import { MemoryObjectStore } from "./memory";
import { planCompose, S3ObjectStore, type ComposePart } from "./s3";
import { SupabaseObjectStore } from "./supabase";
import { fakeSupabaseStorage, startS3Stub } from "./testing";
import { getBytes, ObjectStoreError } from "./types";

const FAM = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const KB = 1024;
const S3 = { region: "us-east-1", accessKeyId: "test", secretAccessKey: "test-secret", bucketPrefix: "kniga-", forcePathStyle: true };
const same = (a: Uint8Array, b: Uint8Array) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

const partLen = (p: ComposePart, sizes: number[], tail: number): number =>
  "copy" in p ? p.copy.to - p.copy.from + 1 : p.bytes.reduce((n, x) => n + ("tail" in x ? tail : x.to - x.from + 1), 0);

describe("planCompose: части multipart", () => {
  it("инварианты на разных наборах: порядок и полнота байт, каждая часть кроме последней ≥ порога, копии ≤ предела", () => {
    let seed = 11;
    const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff), seed % n);
    const MIN = 64 * KB;
    const COPY = 200 * KB;
    for (let round = 0; round < 300; round++) {
      const sizes = Array.from({ length: 1 + rnd(7) }, () => [0, 1, 5, 1000, MIN - 1, MIN, MIN + 1, 3 * MIN, 700 * KB][rnd(9)]! + rnd(3));
      const tail = rnd(3) === 0 ? 0 : 1 + rnd(2000);
      const plan = planCompose(sizes, tail, MIN, COPY);
      const total = sizes.reduce((a, b) => a + b, 0) + tail;
      expect(plan.reduce((n, p) => n + partLen(p, sizes, tail), 0), `${sizes}`).toBe(total);
      plan.slice(0, -1).forEach((p, i) => expect(partLen(p, sizes, tail), `часть ${i} из ${sizes}`).toBeGreaterThanOrEqual(MIN));
      // порядок: «покрыть» источники подряд без дыр
      const covered = sizes.map(() => 0);
      let tailSeen = 0;
      for (const p of plan) {
        const pieces = "copy" in p ? [p.copy] : p.bytes;
        for (const x of pieces) {
          if ("tail" in x) tailSeen += x.len;
          else {
            expect(x.from).toBe(covered[x.src]);
            covered[x.src] = x.to + 1;
            if ("copy" in p) expect(x.to - x.from + 1).toBeLessThanOrEqual(COPY);
          }
        }
      }
      expect(covered).toEqual(sizes);
      expect(tailSeen).toBe(tail);
    }
  });

  it("крупный файл копируется целыми кусками, на границах — не больше порога байтами", () => {
    const plan = planCompose([10_000, 500 * KB, 20_000], 0, 64 * KB, 200 * KB);
    const bytesParts = plan.filter((p) => "bytes" in p);
    const copied = plan.filter((p) => "copy" in p);
    expect(copied.length).toBeGreaterThanOrEqual(2);
    expect(bytesParts.length).toBeGreaterThanOrEqual(1);
    for (const p of bytesParts.slice(0, -1)) expect(partLen(p, [], 0)).toBe(64 * KB); // начало крупного файла дополняет мелкий
  });
});

describe("S3ObjectStore.compose на HTTP-заглушке (UploadPartCopy, порог части как у S3)", () => {
  const cfg = (endpoint: string) => ({ ...S3, endpoint, composeMinPartBytes: 64 * KB, composeCopyBytes: 100 * KB });

  it("склеивает крупные и мелкие файлы + хвост; куски крупных копирует S3, а не приложение", async () => {
    const stub = await startS3Stub({ minPartBytes: 64 * KB });
    try {
      const s = new S3ObjectStore(cfg(stub.endpoint));
      const sizes = [300 * KB, 10, 70 * KB, 250 * KB, 5, 40 * KB];
      const srcs = sizes.map((n, i) => noise(n, 40 + i));
      for (const [i, b] of srcs.entries()) await s.put("books", `fam/export/work/part-${i}.bin`, b, { contentType: "application/octet-stream" });
      const tail = noise(3000, 99);
      stub.requests.length = 0;
      const ok = await s.compose("books", srcs.map((_, i) => `fam/export/work/part-${i}.bin`), "fam/export/archive.zip", { contentType: "application/zip", tail });
      expect(ok).toBe(true);
      const got = await getBytes(s, "books", "fam/export/archive.zip");
      expect(same(got!.bytes, new Uint8Array(Buffer.concat([...srcs.map((x) => Buffer.from(x)), Buffer.from(tail)])))).toBe(true);
      expect(stub.requests.filter((r) => r.startsWith("UPLOADPARTCOPY")).length).toBeGreaterThanOrEqual(5); // 300 + 250 КБ по 100 КБ
      // через приложение — только границы: GET-ов источников немного и каждый ≤ порога части (стаб не пишет Range, считаем штуки)
      expect(stub.requests.filter((r) => r.startsWith("GET /kniga-books/fam/export/work/")).length).toBeLessThanOrEqual(6);
      // итог читается с Range
      const mid = await s.get("books", "fam/export/archive.zip", { range: [299 * KB, 301 * KB] });
      expect(same(new Uint8Array(await new Response(mid!.body).arrayBuffer()), new Uint8Array(Buffer.concat(srcs.map((x) => Buffer.from(x))).subarray(299 * KB, 301 * KB + 1)))).toBe(true);
    } finally {
      await stub.close();
    }
  });

  it("итог меньше одной части — обычная запись из прочитанных байт (UploadPartCopy не нужен)", async () => {
    const stub = await startS3Stub({ minPartBytes: 64 * KB });
    try {
      const s = new S3ObjectStore(cfg(stub.endpoint));
      await s.put("books", "a", noise(1000, 1), { contentType: "x/y" });
      await s.put("books", "b", noise(2000, 2), { contentType: "x/y" });
      expect(await s.compose("books", ["a", "b"], "ab", { contentType: "x/y", tail: noise(7, 3) })).toBe(true);
      expect((await s.head("books", "ab"))?.size).toBe(3007);
      expect(stub.requests.some((r) => r.startsWith("UPLOADPARTCOPY"))).toBe(false);
      expect(await s.compose("books", [], "empty", { contentType: "x/y" })).toBe(true);
      expect((await s.head("books", "empty"))?.size).toBe(0);
    } finally {
      await stub.close();
    }
  });

  it("сбой склейки: multipart отменяется, цель не появляется, ошибка — ObjectStoreError; нет источника — до начала multipart", async () => {
    const stub = await startS3Stub({ minPartBytes: 64 * KB });
    try {
      // порог в настройках меньше, чем у «хранилища»: часть вышла маленькой — EntityTooSmall при сборке
      const s = new S3ObjectStore({ ...S3, endpoint: stub.endpoint, composeMinPartBytes: 1000, composeCopyBytes: 100 * KB });
      await s.put("books", "p0", noise(5000, 1), { contentType: "x/y" });
      await s.put("books", "p1", noise(5000, 2), { contentType: "x/y" });
      await expect(s.compose("books", ["p0", "p1"], "out", { contentType: "x/y" })).rejects.toBeInstanceOf(ObjectStoreError);
      expect(stub.requests.some((r) => r.startsWith("DELETE /kniga-books/out?"))).toBe(true); // AbortMultipartUpload
      expect(await s.head("books", "out")).toBeNull();

      stub.requests.length = 0;
      await expect(s.compose("books", ["p0", "нет"], "out2", { contentType: "x/y" })).rejects.toThrow(/Object not found/);
      expect(stub.requests.some((r) => r.startsWith("POST") || r.startsWith("PUT /kniga-books/out2"))).toBe(false);
    } finally {
      await stub.close();
    }
  });
});

describe("compose: остальные адаптеры и обёртка шифрования", () => {
  it("Supabase — false и ничего не пишет (прежний путь: потоком); память — склеивает", async () => {
    const sb = new SupabaseObjectStore(fakeSupabaseStorage(), { stream: true });
    await sb.put("books", "a", noise(10, 1), { contentType: "x/y" });
    expect(await sb.compose()).toBe(false);
    const mem = new MemoryObjectStore();
    await mem.put("books", "a", noise(10, 1), { contentType: "x/y" });
    expect(await mem.compose("books", ["a", "a"], "aa", { contentType: "x/y" })).toBe(true);
    expect((await mem.head("books", "aa"))?.size).toBe(20);
  });

  function wrap(inner: MemoryObjectStore, active: boolean) {
    const keys = new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))));
    return new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active });
  }

  it("А4-3 (#1060): файлы семьи при включённом шифровании — сборный файл без расшифровки (подробно — composed.test.ts); Supabase — false", async () => {
    const inner = new MemoryObjectStore();
    const s = wrap(inner, true);
    await s.put("books", `${FAM}/export/work/part-000.bin`, noise(500, 1), { contentType: "x/y" });
    expect(await s.compose("books", [`${FAM}/export/work/part-000.bin`], `${FAM}/export/archive.zip`, { contentType: "application/zip" })).toBe(true);
    expect((await s.head("books", `${FAM}/export/archive.zip`))?.size).toBe(500);
    const sb = new EncryptedObjectStore(new SupabaseObjectStore(fakeSupabaseStorage(), { stream: true }), {
      keys: new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32)))),
      mediaSecret: "m".repeat(48),
      active: true,
    });
    await sb.put("books", `${FAM}/w/p0`, noise(500, 1), { contentType: "x/y" });
    expect(await sb.compose("books", [`${FAM}/w/p0`], `${FAM}/w/all`, { contentType: "x/y" })).toBe(false);
    expect(await sb.head("books", `${FAM}/w/all`)).toBeNull();
  });

  it("шифрование выключено и файлы открытые — склейка идёт; источник уже шифртекст (флаг включали посреди сбора) — false", async () => {
    const inner = new MemoryObjectStore();
    const on = wrap(inner, true);
    const off = wrap(inner, false);
    await off.put("books", `${FAM}/w/p0`, noise(300, 1), { contentType: "x/y" });
    await off.put("books", `${FAM}/w/p1`, noise(300, 2), { contentType: "x/y" });
    expect(await off.compose("books", [`${FAM}/w/p0`, `${FAM}/w/p1`], `${FAM}/all`, { contentType: "x/y", tail: noise(5, 3) })).toBe(true);
    expect((await off.head("books", `${FAM}/all`))?.size).toBe(605);
    await on.put("books", `${FAM}/w/p2`, noise(300, 4), { contentType: "x/y" }); // шифртекст
    expect(await off.compose("books", [`${FAM}/w/p0`, `${FAM}/w/p2`], `${FAM}/mix`, { contentType: "x/y" })).toBe(false);
    expect(await off.head("books", `${FAM}/mix`)).toBeNull();
    await expect(off.compose("books", [`${FAM}/w/нет`], `${FAM}/z`, { contentType: "x/y" })).rejects.toBeInstanceOf(ObjectStoreError);
  });
});
