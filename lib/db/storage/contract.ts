// Контракт порта ObjectStore: один набор проверок для всех адаптеров (memory, supabase над двойником, s3 над
// HTTP-заглушкой и над MinIO, если задан S3_TEST_ENDPOINT). Любой новый адаптер обязан пройти его целиком.
import { describe, expect, it } from "vitest";
import { getBytes, listAll, listTree, ObjectStoreError, type ObjectStore } from "./types";

const enc = (s: string) => new TextEncoder().encode(s);
const dec = (b: Uint8Array) => new TextDecoder().decode(b);

export function objectStoreContract(name: string, make: () => Promise<{ store: ObjectStore; bucket: string; close?: () => Promise<void> | void }>) {
  describe(`ObjectStore · контракт · ${name}`, () => {
    const run = async (fn: (store: ObjectStore, bucket: string, p: string) => Promise<void>) => {
      const { store, bucket, close } = await make();
      const p = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; // свой «каталог» на тест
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
        expect(top[0]!.size).toBe(5);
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

    it("signPut: ссылка на PUT; publicUrl — ссылка с путём", () =>
      run(async (s, b, p) => {
        const put = await s.signPut(b, `${p}/up.webm`);
        expect(put.method).toBe("PUT");
        expect(put.url).toMatch(/^[a-z0-9+.-]+:\/\//i);
        expect(s.publicUrl(b, `${p}/clip.mp3`)).toContain(`${p}/clip.mp3`);
      }));
  });
}
