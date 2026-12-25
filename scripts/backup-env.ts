// Р-Ф2: общее для scripts/backup-copy.ts и scripts/backup-restore.ts — настройки из окружения и безопасный вывод ошибок.
import { S3ObjectStore } from "../lib/db/storage/s3";
import { ObjectStoreError } from "../lib/db/storage/types";
import { BackupError } from "../lib/backup/seal";

export function need(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) throw new BackupError(`не задано ${name}`);
  return v;
}

/** Хранилище S3 по переменным `<приставка>_ENDPOINT / _REGION / _ACCESS_KEY / _SECRET_KEY`. */
export function s3(prefix: string): S3ObjectStore {
  return new S3ObjectStore({
    endpoint: need(`${prefix}_ENDPOINT`),
    region: need(`${prefix}_REGION`),
    accessKeyId: need(`${prefix}_ACCESS_KEY`),
    secretAccessKey: need(`${prefix}_SECRET_KEY`),
    bucketPrefix: "",
    forcePathStyle: true,
  });
}

/** Что можно показать об ошибке: свои тексты — целиком, хранилища — только операцию (в тексте драйвера бывает путь), прочее — тип. */
export function safeError(e: unknown): string {
  if (e instanceof BackupError) return e.message;
  if (e instanceof ObjectStoreError) return `хранилище не ответило как надо (${e.op ?? "операция"})`;
  return `сбой (${e instanceof Error ? e.name : "неизвестный"})`;
}

export function main(title: string, work: () => Promise<number | void>): void {
  work().then(
    (code) => process.exit(code ?? 0),
    (e) => {
      console.error(`✗ ${title}: ${safeError(e)}`);
      process.exit(1);
    },
  );
}
