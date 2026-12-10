// Уборка после workflow storage-s3-check (#957, А3б): если прогон оборвали (таймаут, отмена), тестовые файлы остались.
// Убирает ТОЛЬКО свою тестовую папку (S3_TEST_ROOT в бакетах S3_TEST_BUCKET и voice-public) и «семью» набора с шифрованием
// (S3_TEST_FAMILY в S3_TEST_ENC_BUCKET); корень пустой — ничего не трогает. Печатает только числа. Секреты — из окружения.
import { S3ObjectStore } from "../lib/db/storage/s3";
import { listTree, type ObjectStore } from "../lib/db/storage/types";

const env = process.env;
const root = (env.S3_TEST_ROOT ?? "").replace(/^\/+|\/+$/g, "");
const family = (env.S3_TEST_FAMILY ?? "").trim().toLowerCase();

async function sweep(store: ObjectStore, bucket: string, folder: string): Promise<number> {
  if (!folder) return 0;
  const files = await listTree(store, bucket, folder, 6);
  return files.length ? store.delete(bucket, files.map((f) => f.path)) : 0;
}

async function main() {
  if (!env.S3_TEST_ENDPOINT || !env.S3_TEST_ACCESS_KEY || !env.S3_TEST_SECRET_KEY) throw new Error("нет S3_TEST_ENDPOINT / S3_TEST_ACCESS_KEY / S3_TEST_SECRET_KEY");
  if (!root.startsWith("_s3check/")) throw new Error("S3_TEST_ROOT должен начинаться с _s3check/ — чужие папки не трогаем");
  if (family && !/^[0-9a-f-]{36}$/.test(family)) throw new Error("S3_TEST_FAMILY — не uuid");
  const store = new S3ObjectStore({
    endpoint: env.S3_TEST_ENDPOINT,
    region: env.S3_TEST_REGION || "us-east-1",
    accessKeyId: env.S3_TEST_ACCESS_KEY,
    secretAccessKey: env.S3_TEST_SECRET_KEY,
    bucketPrefix: "",
    forcePathStyle: (env.S3_TEST_FORCE_PATH_STYLE ?? "true").toLowerCase() !== "false",
  });
  const removed = {
    plain: await sweep(store, env.S3_TEST_BUCKET || "kniga-contract", root),
    public: env.S3_TEST_PUBLIC_BASE ? await sweep(store, env.S3_TEST_PUBLIC_BUCKET || "voice-public", root) : 0,
    enc: await sweep(store, env.S3_TEST_ENC_BUCKET || "books", family),
  };
  console.log(`уборка: убрано файлов — ${removed.plain} + ${removed.public} + ${removed.enc} (остатки обрыва; после чистого прогона — 0)`);
}

main().catch((e) => {
  console.error(`уборка не удалась: ${e instanceof Error ? e.message.slice(0, 200) : "ошибка"}`);
  process.exit(1);
});
