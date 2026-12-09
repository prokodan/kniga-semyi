// Код приложения поверх порта: с STORAGE_DRIVER=s3 (HTTP-заглушка) те же функции работают без клиента Supabase.
// Проверяем места, где раньше был `.storage`: ссылки на голос и копии для iPhone (А1/#325), PDF книги, кэш ИИ (А1в),
// удаление папки семьи (delete-families).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { downloadCacheFile, removeCacheFiles, uploadCacheFile } from "../ai-cache";
import { getObjectStore, listTree, MemoryObjectStore, resetObjectStoreForTests, S3ObjectStore, SupabaseObjectStore } from "./index";
import { fakeSupabaseStorage, startS3Stub } from "./testing";

vi.mock("server-only", () => ({}));

const bytes = (s: string) => new TextEncoder().encode(s);

describe("приложение над S3-драйвером (STORAGE_DRIVER=s3)", () => {
  let stub: Awaited<ReturnType<typeof startS3Stub>>;
  beforeEach(async () => {
    stub = await startS3Stub();
    Object.assign(process.env, {
      STORAGE_DRIVER: "s3",
      S3_ENDPOINT: stub.endpoint,
      S3_ACCESS_KEY_ID: "test",
      S3_SECRET_ACCESS_KEY: "test-secret",
      S3_BUCKET_PREFIX: "ks-",
    });
    resetObjectStoreForTests();
  });
  afterEach(async () => {
    for (const k of ["STORAGE_DRIVER", "S3_ENDPOINT", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY", "S3_BUCKET_PREFIX"]) delete process.env[k];
    resetObjectStoreForTests();
    await stub.close();
  });

  it("ссылки на голос: копия для iPhone есть — берём её, нет — оригинал (HEAD перед подписью)", async () => {
    const { playableSignedUrls } = await import("@/lib/book/chapter");
    const store = getObjectStore();
    expect(store).toBeInstanceOf(S3ObjectStore);
    await store.put("audio", "fam/st/a.webm", bytes("orig-a"), { contentType: "audio/webm" });
    await store.put("audio", "fam/st/a.aac.m4a", bytes("copy-a"), { contentType: "audio/mp4" });
    await store.put("audio", "fam/st/b.webm", bytes("orig-b"), { contentType: "audio/webm" });
    const [a, b, none, https] = await playableSignedUrls(["fam/st/a.webm", "fam/st/b.webm", null, "https://cdn.example/x.mp3"]);
    expect(new URL(a!).pathname).toBe("/ks-audio/fam/st/a.aac.m4a");
    expect(new URL(b!).pathname).toBe("/ks-audio/fam/st/b.webm");
    expect(none).toBeNull();
    expect(https).toBe("https://cdn.example/x.mp3");
    expect(await (await fetch(b!)).text()).toBe("orig-b");
  });

  it("кэш ИИ (А1в): файл — запись, чтение, удаление по ссылке; нет файла — null; клиент Supabase не нужен", async () => {
    const noDb = null as never;
    expect(await uploadCacheFile(noDb, "illustrations", "fam/cache/h.png", Buffer.from("png"), "image/png")).toBeNull();
    expect(Buffer.from((await downloadCacheFile(noDb, "illustrations", "fam/cache/h.png"))!).toString()).toBe("png");
    expect(await downloadCacheFile(noDb, "illustrations", "fam/cache/нет.png")).toBeNull();
    expect((await removeCacheFiles(noDb, "illustrations", ["fam/cache/h.png"])).removed).toBe(1);
    expect(await downloadCacheFile(noDb, "illustrations", "fam/cache/h.png")).toBeNull();
  });

  it("недоступное хранилище: кэш не падает исключением (ошибка — текстом / кодом, как раньше)", async () => {
    await stub.close();
    const noDb = null as never;
    expect(await uploadCacheFile(noDb, "illustrations", "fam/cache/h.png", Buffer.from("x"), "image/png")).toEqual(expect.any(String));
    expect(await downloadCacheFile(noDb, "illustrations", "fam/cache/h.png")).toBeNull();
    expect(await removeCacheFiles(noDb, "illustrations", ["a"])).toEqual({ removed: 0, error: "storage.remove: illustrations" });
    stub = await startS3Stub(); // для afterEach
  });
});

describe("удаление семьи через порт (delete-families): папка со вложенными, пачками по 100", () => {
  const adapters: [string, () => Promise<{ store: import("./index").ObjectStore; close?: () => Promise<void> }>][] = [
    ["memory", async () => ({ store: new MemoryObjectStore() })],
    ["supabase", async () => ({ store: new SupabaseObjectStore(fakeSupabaseStorage()) })],
    [
      "s3",
      async () => {
        const stub = await startS3Stub();
        return { store: new S3ObjectStore({ endpoint: stub.endpoint, region: "us-east-1", accessKeyId: "t", secretAccessKey: "t-secret", bucketPrefix: "", forcePathStyle: true }), close: stub.close };
      },
    ],
  ];
  for (const [name, make] of adapters) {
    it(`${name}: рекурсивный список → удаление → пусто; соседняя семья не тронута`, async () => {
      const { store, close } = await make();
      try {
        const own = ["audio", "photos", "illustrations"].flatMap((b) => [`${b}|famA/x.m4a`, `${b}|famA/st/y.jpg`, `${b}|famA/cache/h.png`]);
        for (const e of own) {
          const [b, p] = e.split("|") as [string, string];
          await store.put(b, p, bytes(p), { contentType: "application/octet-stream" });
        }
        await store.put("audio", "famB/keep.m4a", bytes("keep"), { contentType: "audio/mp4" });
        for (const b of ["audio", "photos", "illustrations"]) {
          const paths = (await listTree(store, b, "famA/", 10)).map((e) => e.path);
          expect(paths.length, b).toBe(3);
          for (let i = 0; i < paths.length; i += 100) await store.delete(b, paths.slice(i, i + 100));
          expect(await listTree(store, b, "famA/", 10), b).toEqual([]);
        }
        expect((await store.head("audio", "famB/keep.m4a"))?.size).toBe(4);
      } finally {
        await close?.();
      }
    });
  }
});
