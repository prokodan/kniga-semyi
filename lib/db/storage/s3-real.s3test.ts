// Контракт порта ObjectStore на НАСТОЯЩЕМ S3 (#956, #957, А3б). Отдельный тестовый проект (`vitest.s3.config.ts`, `npm run test:s3`):
// в CI — MinIO в docker на время job e2e; на staging — S3-протокол Supabase Storage (workflow storage-s3-check).
// Что проверяем: весь контракт ObjectStore (без шифрования и с шифрованием файлов семьи), putStream multipart с настоящими
// частями ≥ 5 МиБ, Range через границы частей и блоков, подписанные ссылки по настоящему HTTP (GET, GET с именем файла,
// PUT «из браузера»), серверную склейку compose (UploadPartCopy) на файлах больше порога части, публичную ссылку voice-public.
//
// Окружение (секреты не печатаем):
//   S3_TEST_ENDPOINT        — адрес S3 (обязательно; без него проект падает)
//   S3_TEST_ACCESS_KEY / S3_TEST_SECRET_KEY — ключи (по умолчанию minioadmin)
//   S3_TEST_REGION          — регион подписи (us-east-1; у Supabase — регион проекта)
//   S3_TEST_BUCKET          — бакет (kniga-contract; на staging — существующий, например audio)
//   S3_TEST_ENC_BUCKET      — бакет набора с шифрованием: обязан называться как бакет содержимого семьи (books), иначе обёртка
//                             файлы не шифрует (по умолчанию books; в MinIO создаётся, на staging — существующий)
//   S3_TEST_ROOT            — папка внутри бакета для всех файлов теста (пусто — корень; на staging — `_s3check/<прогон>`)
//   S3_TEST_CREATE_BUCKET   — 0: бакет не создавать (staging: бакеты заводит оператор)
//   S3_TEST_FORCE_PATH_STYLE — false для адресации «бакет.хост»
//   S3_TEST_PUBLIC_BASE     — база публичных ссылок бакета voice-public (нет — проверка публичной ссылки пропускается)
//   S3_TEST_PUBLIC_BUCKET   — бакет для проверки публичной ссылки (voice-public)
//   S3_TEST_FAMILY          — uuid «семьи» набора с шифрованием (по умолчанию случайный; workflow задаёт его сам, чтобы убрать
//                             папку после обрыва прогона)
//   S3_TEST_SKIP_ENC=1      — не гонять набор с шифрованием (он пишет в папку `<uuid>/`, как семья, и сам её убирает)
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "../keys";
import { noise, objectStoreContract } from "./contract";
import { HEADER_BYTES, isEncryptedHead } from "./crypto";
import { EncryptedObjectStore, FAMILY_BUCKETS } from "./encrypted";
import { S3ObjectStore, S3_MIN_PART_BYTES } from "./s3";
import { getBytes, listTree, type ObjectStore } from "./types";

const MIB = 1024 * 1024;
const env = process.env;
const endpoint = env.S3_TEST_ENDPOINT;
const bucket = env.S3_TEST_BUCKET || "kniga-contract";
const encBucket = env.S3_TEST_ENC_BUCKET || "books";
const root = (env.S3_TEST_ROOT ?? "").replace(/^\/+|\/+$/g, "");
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const under = (name: string) => (root ? `${root}/${name}` : name);

const cfg = {
  endpoint,
  region: env.S3_TEST_REGION || "us-east-1",
  accessKeyId: env.S3_TEST_ACCESS_KEY ?? "minioadmin",
  secretAccessKey: env.S3_TEST_SECRET_KEY ?? "minioadmin",
  bucketPrefix: "",
  forcePathStyle: (env.S3_TEST_FORCE_PATH_STYLE ?? "true").toLowerCase() !== "false",
  multipartBytes: S3_MIN_PART_BYTES, // настоящие части multipart (по умолчанию 8 МиБ — нужен и 5, чтобы поток в 12–20 МБ делился)
};

/** Бакет есть (или создан). Без прав на создание бакеты заводит оператор — тогда S3_TEST_CREATE_BUCKET=0. */
async function ensureBucket(name: string) {
  const sdk = await import("@aws-sdk/client-s3");
  const client = new sdk.S3Client({ region: cfg.region, endpoint, forcePathStyle: cfg.forcePathStyle, credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey } });
  try {
    await client.send(new sdk.HeadBucketCommand({ Bucket: name }));
  } catch (e) {
    if (env.S3_TEST_CREATE_BUCKET === "0") throw new Error(`бакет «${name}» недоступен: ${e instanceof Error ? e.message : String(e)}`);
    await client.send(new sdk.CreateBucketCommand({ Bucket: name }));
  }
}

/** Файлы, которые были выложены этим прогоном, — убираем в конце (контракт чистит свои каталоги сам). */
const sweep: { store: ObjectStore; bucket: string; folder: string }[] = [];
afterAll(async () => {
  for (const s of sweep) {
    const left = await listTree(s.store, s.bucket, s.folder, 6).catch(() => []);
    if (left.length) await s.store.delete(s.bucket, left.map((e) => e.path)).catch(() => 0);
  }
});

const plain = (): S3ObjectStore => new S3ObjectStore({ ...cfg, endpoint });
// ключи семьи в памяти, KEK — разовый: настоящий только S3, шифрование — наше (обёртка), как в приложении
const encrypted = (inner: ObjectStore) =>
  new EncryptedObjectStore(inner, { keys: new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32)))), mediaSecret: "s".repeat(48), active: true, baseUrl: "https://app.test" });

describe("окружение настоящего S3", () => {
  it("S3_TEST_ENDPOINT задан, бакеты доступны", async () => {
    expect(endpoint, "S3_TEST_ENDPOINT не задан — проект test:s3 без настоящего S3 ничего не проверяет").toBeTruthy();
    await ensureBucket(bucket);
    if (env.S3_TEST_SKIP_ENC !== "1") {
      expect(FAMILY_BUCKETS.has(encBucket), `S3_TEST_ENC_BUCKET=${encBucket}: не бакет содержимого семьи — файлы в нём не шифруются`).toBe(true);
      await ensureBucket(encBucket);
    }
    if (env.S3_TEST_PUBLIC_BASE) await ensureBucket(env.S3_TEST_PUBLIC_BUCKET || "voice-public");
  });
});

const COMPOSE_SIZES = [S3_MIN_PART_BYTES + 17, 1000, 11 * MIB, 3, S3_MIN_PART_BYTES + 1, 10]; // крупные — копирует S3, мелкие — на границах

if (endpoint) {
  // 1. весь контракт без шифрования
  objectStoreContract("s3 (настоящий) · без шифрования", async () => ({ store: plain(), bucket }), { ...(root ? { root } : {}), composeSizes: COMPOSE_SIZES });

  // 2. весь контракт с шифрованием файлов семьи: те же операции, в хранилище — шифртекст в папке семьи (uuid)
  const FAM = (env.S3_TEST_FAMILY || randomUUID()).toLowerCase();
  if (env.S3_TEST_SKIP_ENC !== "1") {
    sweep.push({ store: plain(), bucket: encBucket, folder: FAM });
    objectStoreContract("s3 (настоящий) · с шифрованием файлов семьи", async () => ({ store: encrypted(plain()), bucket: encBucket }), { root: FAM, listSizes: false, composeSizes: COMPOSE_SIZES });
  }

  describe("s3 (настоящий): multipart, Range, подписанные ссылки, compose", () => {
    const dir = `${under("real")}-${randomUUID().slice(0, 8)}`;
    sweep.push({ store: plain(), bucket, folder: dir });

    it("putStream 17 МиБ: настоящий multipart (части 5 МиБ), байты совпали, Range через границы частей, head", async () => {
      const s = plain();
      const body = noise(17 * MIB + 123, 5);
      await s.putStream(bucket, `${dir}/mp.bin`, new Blob([body as BlobPart]).stream(), { contentType: "audio/webm" });
      const got = await getBytes(s, bucket, `${dir}/mp.bin`);
      expect(got?.bytes.length).toBe(body.length);
      expect(sha(got!.bytes)).toBe(sha(body));
      expect(got?.contentType).toMatch(/^audio\/webm/);
      expect((await s.head(bucket, `${dir}/mp.bin`))?.size).toBe(body.length);
      for (const [a, b] of [[S3_MIN_PART_BYTES - 10, S3_MIN_PART_BYTES + 10], [2 * S3_MIN_PART_BYTES - 1, 3 * S3_MIN_PART_BYTES], [body.length - 5, body.length - 1], [0, 0]] as [number, number][]) {
        const part = await s.get(bucket, `${dir}/mp.bin`, { range: [a, b] });
        expect(part?.size, `${a}-${b}`).toBe(b - a + 1);
        expect(sha(new Uint8Array(await new Response(part!.body).arrayBuffer())), `${a}-${b}`).toBe(sha(body.subarray(a, b + 1)));
      }
    });

    it("putStream с upsert: false не затирает существующий файл", async () => {
      const s = plain();
      await s.put(bucket, `${dir}/once.bin`, noise(10, 1), { contentType: "x/y" });
      await expect(s.putStream(bucket, `${dir}/once.bin`, new Blob([noise(6 * MIB, 2) as BlobPart]).stream(), { contentType: "x/y", upsert: false })).rejects.toThrow();
      expect((await s.head(bucket, `${dir}/once.bin`))?.size).toBe(10);
    });

    it("подписанные ссылки по настоящему HTTP: GET отдаёт файл, downloadName → Content-Disposition, PUT «из браузера» кладёт файл", async () => {
      const s = plain();
      const bytes = noise(300_000, 8);
      await s.put(bucket, `${dir}/link.pdf`, bytes, { contentType: "application/pdf" });
      const url = await s.signGet(bucket, `${dir}/link.pdf`, 300);
      const res = await fetch(url);
      expect(res.status).toBe(200);
      expect(sha(new Uint8Array(await res.arrayBuffer()))).toBe(sha(bytes));
      const named = await fetch(await s.signGet(bucket, `${dir}/link.pdf`, 300, { downloadName: "kniga-semyi.pdf" }));
      expect(named.status).toBe(200);
      expect(named.headers.get("content-disposition") ?? "").toContain("kniga-semyi.pdf");
      await named.arrayBuffer();
      const ranged = await fetch(url, { headers: { range: "bytes=10-19" } });
      expect(ranged.status).toBe(206);
      expect((await ranged.arrayBuffer()).byteLength).toBe(10);

      const up = await s.signPut(bucket, `${dir}/browser.webm`, { ttlSec: 300 });
      expect(up.method).toBe("PUT");
      const put = await fetch(up.url, { method: "PUT", headers: { "content-type": "audio/webm" }, body: noise(70_000, 9) as BodyInit });
      expect(put.status, "PUT по подписанной ссылке").toBeLessThan(300);
      expect((await s.head(bucket, `${dir}/browser.webm`))?.size).toBe(70_000);
      // ссылка на отсутствующий файл в пачке не выдаётся
      expect([...(await s.signGetMany(bucket, [`${dir}/link.pdf`, `${dir}/нет.pdf`], 300)).keys()]).toEqual([`${dir}/link.pdf`]);
    });

    it("compose: файлы больше порога части копирует S3 (UploadPartCopy), итог совпадает с конкатенацией, Range через швы, источники целы", async () => {
      const s = plain();
      const srcs = COMPOSE_SIZES.map((n, i) => noise(n, 60 + i));
      const names = srcs.map((_, i) => `${dir}/c${i}.bin`);
      for (const [i, b] of srcs.entries()) await s.put(bucket, names[i]!, b, { contentType: "application/octet-stream" });
      const tail = noise(70_000, 77);
      expect(await s.compose(bucket, names, `${dir}/c-all.zip`, { contentType: "application/zip", tail })).toBe(true);
      const want = Buffer.concat([...srcs.map((b) => Buffer.from(b)), Buffer.from(tail)]);
      const got = await getBytes(s, bucket, `${dir}/c-all.zip`);
      expect(got?.bytes.length).toBe(want.length);
      expect(sha(got!.bytes)).toBe(sha(want));
      expect(got?.contentType).toMatch(/^application\/zip/);
      // шов между крупным и мелким источником и между последним источником и хвостом
      const seam = COMPOSE_SIZES[0]! - 5;
      const r = await s.get(bucket, `${dir}/c-all.zip`, { range: [seam, seam + 20] });
      expect(sha(new Uint8Array(await new Response(r!.body).arrayBuffer()))).toBe(sha(want.subarray(seam, seam + 21)));
      for (const [i, n] of names.entries()) expect((await s.head(bucket, n))?.size).toBe(COMPOSE_SIZES[i]);
    });

    if (env.S3_TEST_SKIP_ENC !== "1") {
      it("шифрование поверх настоящего S3: putStream 12 МиБ → в хранилище шифртекст, чтение и Range — открытые байты, compose — сборный файл без расшифровки (#1060)", async () => {
        const raw = plain();
        const s = encrypted(raw);
        const path = `${FAM}/enc/big.bin`;
        const body = noise(12 * MIB + 77, 21);
        await s.putStream(encBucket, path, new Blob([body as BlobPart]).stream(), { contentType: "audio/webm" });
        const stored = await raw.get(encBucket, path, { range: [0, HEADER_BYTES + 1000] });
        const head = new Uint8Array(await new Response(stored!.body).arrayBuffer());
        expect(isEncryptedHead(head)).toBe(true);
        expect(Buffer.from(head).includes(Buffer.from(body.subarray(100, 164)))).toBe(false);
        const got = await getBytes(s, encBucket, path);
        expect(sha(got!.bytes)).toBe(sha(body));
        expect((await s.head(encBucket, path))?.size).toBe(body.length);
        for (const [a, b] of [[65_530, 140_000], [5 * MIB - 20, 5 * MIB + 20], [body.length - 3, body.length - 1]] as [number, number][]) {
          const part = await s.get(encBucket, path, { range: [a, b] });
          expect(sha(new Uint8Array(await new Response(part!.body).arrayBuffer())), `${a}-${b}`).toBe(sha(body.subarray(a, b + 1)));
        }
        // А4-3 (#1060): два шифртекста + хвост → сборный файл (UploadPartCopy), читается как конкатенация открытых
        const tail = noise(3000, 22);
        expect(await s.compose(encBucket, [path, path], `${FAM}/enc/out.bin`, { contentType: "application/zip", tail })).toBe(true);
        const all = new Uint8Array(Buffer.concat([Buffer.from(body), Buffer.from(body), Buffer.from(tail)]));
        expect(sha((await getBytes(s, encBucket, `${FAM}/enc/out.bin`))!.bytes)).toBe(sha(all));
        const seam = await s.get(encBucket, `${FAM}/enc/out.bin`, { range: [body.length - 10, body.length + 10] });
        expect(sha(new Uint8Array(await new Response(seam!.body).arrayBuffer()))).toBe(sha(all.subarray(body.length - 10, body.length + 11)));
        await raw.delete(encBucket, [`${FAM}/enc/out.bin`]);
      });
    }

    const publicBase = env.S3_TEST_PUBLIC_BASE;
    it.skipIf(!publicBase)("публичная ссылка бакета voice-public открывается без подписи (S3_TEST_PUBLIC_BASE)", async () => {
      const pubBucket = env.S3_TEST_PUBLIC_BUCKET || "voice-public";
      const s = new S3ObjectStore({ ...cfg, endpoint, publicBaseUrl: publicBase });
      const path = `${under("public-check")}-${randomUUID().slice(0, 8)}/clip.txt`;
      sweep.push({ store: s, bucket: pubBucket, folder: path.split("/").slice(0, -1).join("/") });
      await s.put(pubBucket, path, new TextEncoder().encode("s3-check"), { contentType: "text/plain", cacheControl: "60" });
      const res = await fetch(s.publicUrl(pubBucket, path));
      expect(res.status, "публичный GET без подписи").toBe(200);
      expect(await res.text()).toBe("s3-check");
    });
  });
}
