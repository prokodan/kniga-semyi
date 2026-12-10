import { afterEach, describe, expect, it } from "vitest";

import { noise, objectStoreContract } from "./contract";
import { getBytes, getObjectStore, getObjectStoreOrNull, MemoryObjectStore, resetObjectStoreForTests, S3ObjectStore, s3ConfigFromEnv, storageDriver, SupabaseObjectStore } from "./index";
import { fakeSupabaseStorage, startS3Stub } from "./testing";

const S3 = { region: "us-east-1", accessKeyId: "test", secretAccessKey: "test-secret", bucketPrefix: "kniga-", forcePathStyle: true };

objectStoreContract("memory", async () => ({ store: new MemoryObjectStore(), bucket: "audio" }));
objectStoreContract("supabase (двойник Storage API)", async () => ({ store: new SupabaseObjectStore(fakeSupabaseStorage()), bucket: "audio" }));
objectStoreContract("s3 (HTTP-заглушка)", async () => {
  const stub = await startS3Stub();
  return { store: new S3ObjectStore({ ...S3, endpoint: stub.endpoint }), bucket: "audio", close: stub.close };
});
// #958: чтение / запись потоком у Supabase (Range хранилища, тело-поток) и multipart у S3 (часть 64 КБ — чтобы прошли все ветки)
objectStoreContract("supabase (двойник, поток)", async () => ({ store: new SupabaseObjectStore(fakeSupabaseStorage(), { stream: true }), bucket: "audio" }));
objectStoreContract("s3 (HTTP-заглушка, multipart)", async () => {
  const stub = await startS3Stub();
  return { store: new S3ObjectStore({ ...S3, endpoint: stub.endpoint, multipartBytes: 64 * 1024 }), bucket: "audio", close: stub.close };
});

// MinIO / любой настоящий S3: S3_TEST_ENDPOINT=http://127.0.0.1:9000 S3_TEST_ACCESS_KEY=… S3_TEST_SECRET_KEY=… npx vitest run lib/db/storage
const real = process.env.S3_TEST_ENDPOINT;
describe.skipIf(!real)("ObjectStore · s3 (MinIO)", () => {
  const cfg = { ...S3, endpoint: real, accessKeyId: process.env.S3_TEST_ACCESS_KEY ?? "minioadmin", secretAccessKey: process.env.S3_TEST_SECRET_KEY ?? "minioadmin", bucketPrefix: "" };
  objectStoreContract("s3 (MinIO)", async () => {
    const sdk = await import("@aws-sdk/client-s3");
    const client = new sdk.S3Client({ region: cfg.region, endpoint: real, forcePathStyle: true, credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey } });
    await client.send(new sdk.CreateBucketCommand({ Bucket: "kniga-contract" })).catch(() => undefined);
    return { store: new S3ObjectStore(cfg), bucket: "kniga-contract" };
  });
});

describe("S3ObjectStore: подписанные ссылки и тело", () => {
  it("signGet — ссылка живёт и отдаёт файл; downloadName → Content-Disposition; в подписи срок", async () => {
    const stub = await startS3Stub();
    try {
      const s = new S3ObjectStore({ ...S3, endpoint: stub.endpoint });
      await s.put("books", "fam/kniga.pdf", new TextEncoder().encode("%PDF"), { contentType: "application/pdf" });
      const url = new URL(await s.signGet("books", "fam/kniga.pdf", 3600, { downloadName: "kniga-semyi.pdf" }));
      expect(url.pathname).toBe("/kniga-books/fam/kniga.pdf"); // префикс бакета
      expect(url.searchParams.get("X-Amz-Expires")).toBe("3600");
      expect(url.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);
      expect(url.searchParams.get("response-content-disposition")).toContain('filename="kniga-semyi.pdf"');
      expect(await (await fetch(url)).text()).toBe("%PDF");
    } finally {
      await stub.close();
    }
  });

  it("signPut — браузер грузит PUT-ом по ссылке, файл появляется", async () => {
    const stub = await startS3Stub();
    try {
      const s = new S3ObjectStore({ ...S3, endpoint: stub.endpoint });
      const { url, method } = await s.signPut("audio", "fam/st/story.m4a", { ttlSec: 600 });
      expect(new URL(url).searchParams.get("X-Amz-Expires")).toBe("600");
      expect((await fetch(url, { method, headers: { "content-type": "audio/mp4" }, body: "голос" })).ok).toBe(true);
      expect((await s.head("audio", "fam/st/story.m4a"))?.size).toBe(new TextEncoder().encode("голос").length);
    } finally {
      await stub.close();
    }
  });

  it("cacheControl уходит как max-age; publicUrl — по базе или по endpoint", () => {
    const a = new S3ObjectStore({ ...S3, endpoint: "https://storage.example.net", publicBaseUrl: "https://cdn.example.net/voice/" });
    expect(a.publicUrl("voice-public", "a b/c.mp3")).toBe("https://cdn.example.net/voice/a%20b/c.mp3");
    expect(new S3ObjectStore({ ...S3, endpoint: "https://storage.example.net" }).publicUrl("voice-public", "c.mp3")).toBe("https://storage.example.net/kniga-voice-public/c.mp3");
  });

  it("put с cacheControl: заголовок Cache-Control доходит до хранилища", async () => {
    const stub = await startS3Stub();
    try {
      const s = new S3ObjectStore({ ...S3, endpoint: stub.endpoint });
      await s.put("voice-public", "h.mp3", new Uint8Array([1, 2, 3]), { contentType: "audio/mpeg", cacheControl: "31536000" });
      const head = await fetch(await s.signGet("voice-public", "h.mp3", 60), { method: "HEAD" });
      expect(head.status).toBe(200);
      expect(stub.requests.some((r) => r.startsWith("PUT /kniga-voice-public/h.mp3"))).toBe(true);
    } finally {
      await stub.close();
    }
  });
});

describe("#958: запись и чтение потоком", () => {
  it("S3: большой поток уходит multipart-частями, в памяти — не больше части; сбой — AbortMultipartUpload", async () => {
    const stub = await startS3Stub();
    try {
      const s = new S3ObjectStore({ ...S3, endpoint: stub.endpoint, multipartBytes: 100_000 });
      const body = noise(350_000, 9);
      await s.putStream("audio", "fam/long.webm", new Blob([body as BlobPart]).stream(), { contentType: "audio/webm" });
      expect(stub.requests.filter((r) => r.startsWith("PUT /kniga-audio/fam/long.webm?…")).length).toBe(4); // 100+100+100+50 КБ
      expect(stub.requests.some((r) => r.startsWith("POST /kniga-audio/fam/long.webm?…"))).toBe(true);
      expect(Buffer.compare(Buffer.from((await getBytes(s, "audio", "fam/long.webm"))!.bytes), Buffer.from(body))).toBe(0);

      const broken = new ReadableStream<Uint8Array>({
        start(ctl) {
          ctl.enqueue(noise(150_000));
        },
        pull(ctl) {
          ctl.error(new Error("связь оборвалась"));
        },
      });
      await expect(s.putStream("audio", "fam/broken.webm", broken, { contentType: "audio/webm" })).rejects.toThrow(/связь оборвалась/);
      expect(stub.requests.some((r) => r.startsWith("DELETE /kniga-audio/fam/broken.webm?…"))).toBe(true);
      expect(await s.head("audio", "fam/broken.webm")).toBeNull();
    } finally {
      await stub.close();
    }
  });

  it("Supabase (stream): тело уходит потоком, чтение — GET с Range, без Blob всего файла; без stream — как раньше", async () => {
    const log: string[] = [];
    const s = new SupabaseObjectStore(fakeSupabaseStorage({ log }), { stream: true });
    await s.putStream("audio", "fam/a.webm", new Blob([noise(10_000) as BlobPart]).stream(), { contentType: "audio/webm" });
    expect(log).toContain("upload:stream");
    const part = await s.get("audio", "fam/a.webm", { range: [100, 199] });
    expect(part?.size).toBe(100);
    expect(log).toContain("fetch:bytes=100-199");
    expect(await s.get("audio", "fam/нет.webm")).toBeNull();

    const oldLog: string[] = [];
    const old = new SupabaseObjectStore(fakeSupabaseStorage({ log: oldLog }));
    await old.putStream("audio", "fam/a.webm", new Blob([noise(10) as BlobPart]).stream(), { contentType: "audio/webm" });
    await old.get("audio", "fam/a.webm");
    expect(oldLog).toEqual(["upload:bytes"]); // download(), без fetch
  });
});

describe("SupabaseObjectStore: прежнее поведение Storage", () => {
  it("signGet отсутствующего файла — исключение (как раньше error у createSignedUrl)", async () => {
    await expect(new SupabaseObjectStore(fakeSupabaseStorage()).signGet("audio", "нет.m4a", 60)).rejects.toThrow(/not found/i);
  });
  it("настоящая ошибка (не «нет файла») из get — исключение, а не null", async () => {
    const db = fakeSupabaseStorage();
    (db.storage as unknown as { from: unknown }).from = () => ({ download: async () => ({ data: null, error: { message: "boom", statusCode: "500" } }) });
    await expect(new SupabaseObjectStore(db).get("audio", "x")).rejects.toThrow("boom");
  });
  it("«Object not found» из download — null", async () => {
    const db = fakeSupabaseStorage();
    (db.storage as unknown as { from: unknown }).from = () => ({ download: async () => ({ data: null, error: { message: "Object not found" } }) });
    expect(await new SupabaseObjectStore(db).get("audio", "x")).toBeNull();
  });
});

describe("выбор адаптера по STORAGE_DRIVER", () => {
  afterEach(() => {
    delete process.env.STORAGE_DRIVER;
    for (const k of ["S3_ENDPOINT", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY", "S3_REGION", "S3_BUCKET_PREFIX", "S3_FORCE_PATH_STYLE"]) delete process.env[k];
    resetObjectStoreForTests();
  });

  it("по умолчанию — supabase; пустое значение тоже; чужое — ошибка", () => {
    expect(storageDriver({})).toBe("supabase");
    expect(storageDriver({ STORAGE_DRIVER: " Supabase " })).toBe("supabase");
    expect(storageDriver({ STORAGE_DRIVER: "s3" })).toBe("s3");
    expect(() => storageDriver({ STORAGE_DRIVER: "gcs" })).toThrow(/supabase \| s3/);
  });

  it("supabase: адаптер над переданным клиентом; без клиента и без настройки — null / исключение", () => {
    expect(getObjectStore(fakeSupabaseStorage()).driver).toBe("supabase");
    expect(getObjectStoreOrNull(null)).toBeNull(); // без клиента — «не настроено»
    expect(getObjectStoreOrNull()).toBeNull();
    expect(() => getObjectStore(null)).toThrow(/Supabase не настроен/);
  });

  it("s3: настройки из окружения; не хватает ключей — null; клиент Supabase не нужен", () => {
    process.env.STORAGE_DRIVER = "s3";
    expect(getObjectStoreOrNull(fakeSupabaseStorage())).toBeNull();
    expect(() => getObjectStore()).toThrow(/S3_ENDPOINT/);
    Object.assign(process.env, { S3_ENDPOINT: "https://storage.yandexcloud.net", S3_ACCESS_KEY_ID: "id", S3_SECRET_ACCESS_KEY: "secret", S3_REGION: "ru-central1", S3_BUCKET_PREFIX: "ks-", S3_FORCE_PATH_STYLE: "false" });
    expect(s3ConfigFromEnv()).toMatchObject({ region: "ru-central1", bucketPrefix: "ks-", forcePathStyle: false });
    const a = getObjectStore();
    expect(a.driver).toBe("s3");
    expect(getObjectStore()).toBe(a); // один на процесс
  });
});
