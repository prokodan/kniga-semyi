// Контракт порта ObjectStore: один набор проверок для всех адаптеров (memory, supabase над двойником, s3 над
// HTTP-заглушкой и над MinIO, если задан S3_TEST_ENDPOINT). Любой новый адаптер обязан пройти его целиком.
import { describe, expect, it } from "vitest";
import { getBytes, listAll, listTree, ObjectChangedError, ObjectStoreError, type ObjectStore } from "./types";

const enc = (s: string) => new TextEncoder().encode(s);
const dec = (b: Uint8Array) => new TextDecoder().decode(b);

export interface ContractOptions {
  /** Папка над каталогом теста (А4-1: `<uuid семьи>` — файлы шифруются обёрткой). */
  root?: string;
  /** Размеры в листинге равны размерам файлов (у зашифрованных — размер шифртекста, проверку пропускаем). */
  listSizes?: boolean;
  /** Размеры источников для проверки compose (настоящий S3: части меньше 5 МиБ склеиваются на границах — нужны размеры больше). */
  composeSizes?: number[];
}

/** Поток из кусков случайной длины — как тело запроса из сети. */
function chunked(bytes: Uint8Array, seed = 7): ReadableStream<Uint8Array> {
  let pos = 0;
  let x = seed;
  return new ReadableStream<Uint8Array>({
    pull(ctl) {
      if (pos >= bytes.length) return ctl.close();
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      const n = 1 + (x % 50_000);
      ctl.enqueue(bytes.slice(pos, pos + n));
      pos += n;
    },
  });
}

/** Детерминированные «случайные» байты. */
export function noise(n: number, seed = 1): Uint8Array {
  const out = new Uint8Array(n);
  let x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 1664525 + 1013904223) >>> 0;
    out[i] = x >>> 24;
  }
  return out;
}

export function objectStoreContract(
  name: string,
  make: () => Promise<{ store: ObjectStore; bucket: string; close?: () => Promise<void> | void }>,
  opts: ContractOptions = {},
) {
  describe(`ObjectStore · контракт · ${name}`, () => {
    const run = async (fn: (store: ObjectStore, bucket: string, p: string) => Promise<void>) => {
      const { store, bucket, close } = await make();
      const dir = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; // свой «каталог» на тест
      const p = opts.root ? `${opts.root}/${dir}` : dir;
      try {
        await fn(store, bucket, p);
      } finally {
        await store.delete(bucket, (await listTree(store, bucket, p)).map((e) => e.path)).catch(() => 0);
        await close?.();
      }
    };

    it("put → get: байты и тип; нет файла — null", () =>
      run(async (s, b, p) => {
        await s.put(b, `${p}/a.txt`, enc("привет"), { contentType: "text/plain" });
        const got = await getBytes(s, b, `${p}/a.txt`);
        expect(got && dec(got.bytes)).toBe("привет");
        expect(got?.contentType).toMatch(/^text\/plain/);
        expect(await s.get(b, `${p}/нет.txt`)).toBeNull();
        expect(await getBytes(s, b, `${p}/нет.txt`)).toBeNull();
      }));

    it("get с range отдаёт кусок [от, до] включительно", () =>
      run(async (s, b, p) => {
        await s.put(b, `${p}/r.bin`, enc("0123456789"), { contentType: "application/octet-stream" });
        const part = await s.get(b, `${p}/r.bin`, { range: [2, 5] });
        expect(part?.size).toBe(4);
        expect(part && dec(new Uint8Array(await new Response(part.body).arrayBuffer()))).toBe("2345");
      }));

    it("head: размер; нет файла — null", () =>
      run(async (s, b, p) => {
        await s.put(b, `${p}/h.bin`, enc("12345"), { contentType: "audio/mp4" });
        expect((await s.head(b, `${p}/h.bin`))?.size).toBe(5);
        expect(await s.head(b, `${p}/нет.bin`)).toBeNull();
      }));

    it("put заменяет файл; upsert:false — не затирает", () =>
      run(async (s, b, p) => {
        await s.put(b, `${p}/u.txt`, enc("one"), { contentType: "text/plain" });
        await s.put(b, `${p}/u.txt`, enc("two!"), { contentType: "text/plain", upsert: true });
        expect(dec((await getBytes(s, b, `${p}/u.txt`))!.bytes)).toBe("two!");
        await expect(s.put(b, `${p}/u.txt`, enc("x"), { contentType: "text/plain", upsert: false })).rejects.toBeInstanceOf(ObjectStoreError);
        expect(dec((await getBytes(s, b, `${p}/u.txt`))!.bytes)).toBe("two!");
      }));

    it("list: папка не рекурсивно, по имени, папки отмечены; offset / limit", () =>
      run(async (s, b, p) => {
        for (const f of ["b.txt", "a.txt", "sub/c.txt", "sub/deep/d.txt"]) await s.put(b, `${p}/${f}`, enc(f), { contentType: "text/plain" });
        const top = await s.list(b, p);
        expect(top.map((e) => [e.name, e.isFolder, e.path])).toEqual([
          ["a.txt", false, `${p}/a.txt`],
          ["b.txt", false, `${p}/b.txt`],
          ["sub", true, `${p}/sub`],
        ]);
        if (opts.listSizes ?? true) expect(top[0]!.size).toBe(5);
        expect((await s.list(b, `${p}/`)).length).toBe(3); // «/» на конце не мешает
        expect((await s.list(b, p, { limit: 1, offset: 1 })).map((e) => e.name)).toEqual(["b.txt"]);
        expect((await listAll(s, b, p)).length).toBe(3);
        expect((await listTree(s, b, p)).map((e) => e.path).sort()).toEqual([`${p}/a.txt`, `${p}/b.txt`, `${p}/sub/c.txt`, `${p}/sub/deep/d.txt`]);
        expect(await s.list(b, `${p}/пусто`)).toEqual([]);
      }));

    it("delete: убирает файлы; пустой список — 0", () =>
      run(async (s, b, p) => {
        await s.put(b, `${p}/1.txt`, enc("1"), { contentType: "text/plain" });
        await s.put(b, `${p}/2.txt`, enc("2"), { contentType: "text/plain" });
        expect(await s.delete(b, [])).toBe(0);
        expect(await s.delete(b, [`${p}/1.txt`, `${p}/2.txt`])).toBeGreaterThanOrEqual(2);
        expect(await s.head(b, `${p}/1.txt`)).toBeNull();
        expect(await s.list(b, p)).toEqual([]);
      }));

    it("copy: копия рядом; цель уже есть — ошибка", () =>
      run(async (s, b, p) => {
        await s.put(b, `${p}/gold.png`, enc("PNG"), { contentType: "image/png" });
        await s.copy(b, `${p}/gold.png`, `${p}/copy.png`);
        expect(dec((await getBytes(s, b, `${p}/copy.png`))!.bytes)).toBe("PNG");
        await expect(s.copy(b, `${p}/gold.png`, `${p}/copy.png`)).rejects.toBeInstanceOf(ObjectStoreError);
      }));

    it("signGet / signGetMany: ссылка есть; для отсутствующего файла пачка её не отдаёт", () =>
      run(async (s, b, p) => {
        await s.put(b, `${p}/s.m4a`, enc("voice"), { contentType: "audio/mp4" });
        expect(await s.signGet(b, `${p}/s.m4a`, 600)).toMatch(/^[a-z0-9+.-]+:\/\//i);
        expect(await s.signGet(b, `${p}/s.m4a`, 600, { downloadName: "kniga-semyi.pdf" })).toMatch(/^[a-z0-9+.-]+:\/\//i);
        const many = await s.signGetMany(b, [`${p}/s.m4a`, `${p}/нет.aac.m4a`], 600);
        expect([...many.keys()]).toEqual([`${p}/s.m4a`]);
        expect((await s.signGetMany(b, [], 60)).size).toBe(0);
      }));

    it("#1138 ifMatch: перезапись только поверх версии, чей etag прочитан; файл изменился — ObjectChangedError, файл цел (put и putStream)", () =>
      run(async (s, b, p) => {
        const path = `${p}/m.bin`;
        await s.put(b, path, enc("один"), { contentType: "application/octet-stream" });
        const e1 = (await s.head(b, path))?.etag;
        expect(e1).toBeTruthy();
        await s.put(b, path, enc("два"), { contentType: "application/octet-stream", ifMatch: e1! }); // не менялся — пишется
        const e2 = (await s.head(b, path))?.etag;
        expect(e2).toBeTruthy();
        expect(e2).not.toBe(e1);
        // «семья переписала файл между нашим чтением и записью»: etag до чтения устарел — ничего не пишем
        await expect(s.put(b, path, enc("старое"), { contentType: "application/octet-stream", ifMatch: e1! })).rejects.toBeInstanceOf(ObjectChangedError);
        await expect(s.putStream(b, path, chunked(noise(200_000, 9)), { contentType: "application/octet-stream", ifMatch: e1! })).rejects.toBeInstanceOf(ObjectChangedError);
        expect(dec((await getBytes(s, b, path))!.bytes)).toBe("два");
        const big = noise(200_000, 8);
        await s.putStream(b, path, chunked(big), { contentType: "application/octet-stream", ifMatch: e2! });
        expect(Buffer.compare(Buffer.from((await getBytes(s, b, path))!.bytes), Buffer.from(big))).toBe(0);
        // файла нет — условие не выполнено
        await expect(s.put(b, `${p}/нет.bin`, enc("x"), { contentType: "application/octet-stream", ifMatch: e2! })).rejects.toBeInstanceOf(ObjectChangedError);
      }));

    it("putStream: поток кусками → те же байты и тип; range по середине; пустой поток — пустой файл", () =>
      run(async (s, b, p) => {
        const big = noise(300_000, 3);
        await s.putStream(b, `${p}/big.bin`, chunked(big), { contentType: "audio/webm" });
        const got = await getBytes(s, b, `${p}/big.bin`);
        expect(got?.bytes.length).toBe(big.length);
        expect(Buffer.compare(Buffer.from(got!.bytes), Buffer.from(big))).toBe(0);
        expect(got?.contentType).toMatch(/^audio\/webm/);
        expect((await s.head(b, `${p}/big.bin`))?.size).toBe(big.length);
        const mid = await s.get(b, `${p}/big.bin`, { range: [65_530, 140_000] });
        expect(mid?.size).toBe(140_000 - 65_530 + 1);
        expect(Buffer.compare(Buffer.from(new Uint8Array(await new Response(mid!.body).arrayBuffer())), Buffer.from(big.subarray(65_530, 140_001)))).toBe(0);
        await s.putStream(b, `${p}/empty.bin`, chunked(new Uint8Array(0)), { contentType: "application/octet-stream" });
        expect((await getBytes(s, b, `${p}/empty.bin`))?.bytes.length).toBe(0);
        await expect(s.putStream(b, `${p}/big.bin`, chunked(enc("x")), { contentType: "audio/webm", upsert: false })).rejects.toBeInstanceOf(ObjectStoreError);
      }));

    it("compose (#1049): источники по порядку + хвост — те же байты, что при склейке потоком; нет такой операции — false и ничего не записано", () =>
      run(async (s, b, p) => {
        const sizes = opts.composeSizes ?? [70_000, 5, 130_000];
        const srcs = sizes.map((n, i) => noise(n, 20 + i));
        const tail = enc("хвост-каталог");
        for (const [i, bytes] of srcs.entries()) await s.put(b, `${p}/part-${i}.bin`, bytes, { contentType: "application/octet-stream" });
        const names = srcs.map((_, i) => `${p}/part-${i}.bin`);
        const done = await s.compose(b, names, `${p}/all.zip`, { contentType: "application/zip", tail });
        if (!done) {
          expect(await s.head(b, `${p}/all.zip`)).toBeNull(); // не умеет — не писал: вызывающий склеит потоком
          return;
        }
        const want = Buffer.concat([...srcs.map((x) => Buffer.from(x)), Buffer.from(tail)]);
        const got = await getBytes(s, b, `${p}/all.zip`);
        expect(got?.bytes.length).toBe(want.length);
        expect(Buffer.compare(Buffer.from(got!.bytes), want)).toBe(0);
        expect(got?.contentType).toMatch(/^application\/zip/);
        expect((await s.head(b, `${p}/all.zip`))?.size).toBe(want.length);
        for (const n of names) expect((await s.head(b, n))?.size).toBeGreaterThan(0); // источники на месте
        // без хвоста и с одним источником; пустой хвост — как его отсутствие
        expect(await s.compose(b, [names[0]!], `${p}/one.bin`, { contentType: "application/octet-stream" })).toBe(true);
        expect(Buffer.compare(Buffer.from((await getBytes(s, b, `${p}/one.bin`))!.bytes), Buffer.from(srcs[0]!))).toBe(0);
        // нет источника — ошибка, цель не создана; цель есть и upsert: false — не затирается
        await expect(s.compose(b, [names[0]!, `${p}/нет.bin`], `${p}/bad.bin`, { contentType: "application/zip" })).rejects.toBeInstanceOf(ObjectStoreError);
        expect(await s.head(b, `${p}/bad.bin`)).toBeNull();
        await expect(s.compose(b, names, `${p}/all.zip`, { contentType: "application/zip", upsert: false })).rejects.toBeInstanceOf(ObjectStoreError);
        expect((await s.head(b, `${p}/all.zip`))?.size).toBe(want.length);
      }));

    it("signPut: ссылка на PUT; publicUrl — ссылка с путём", () =>
      run(async (s, b, p) => {
        const put = await s.signPut(b, `${p}/up.webm`);
        expect(put.method).toBe("PUT");
        expect(put.url).toMatch(/^[a-z0-9+.-]+:\/\//i);
        expect(s.publicUrl(b, `${p}/clip.mp3`)).toContain(`${p}/clip.mp3`);
      }));
  });
}
