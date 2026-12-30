// Р-Ф2: общее для scripts/backup-*.ts — настройки из окружения, ключи, место копии и безопасный вывод ошибок.
import { generateKeyPairSync, randomBytes, type KeyObject } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { EnvUnsealer, parseSealPrivateKey, parseSealPublicKey, sealId } from "../lib/db/keys/sealed";
import { S3ObjectStore } from "../lib/db/storage/s3";
import { FolderStore } from "../lib/backup/folder";
import type { CopyStore } from "../lib/backup/copy";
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

/** Где лежит копия: папка на компьютере (`BACKUP_DIR`) или бакет (`BACKUP_S3_*`). */
export function copyPlace(): { store: CopyStore; bucket: string } {
  const dir = process.env.BACKUP_DIR?.trim();
  return dir ? folder(dir) : { store: s3("BACKUP_S3"), bucket: need("BACKUP_S3_BUCKET") };
}
export function folder(dir: string): { store: CopyStore; bucket: string } {
  const at = path.resolve(dir);
  return { store: new FolderStore(path.dirname(at)), bucket: path.basename(at) };
}

/** Пара ключей копии и секрет имён — тремя файлами в папку `dir`. Есть хоть один из них — отказ: старый ключ не затираем. */
export const KEY_FILES = { secret: "backup-private.pem", open: "backup-public.txt", names: "backup-name-key.txt" } as const;
export function createKeys(dir: string): string {
  if (Object.values(KEY_FILES).some((f) => existsSync(path.join(dir, f)))) throw new BackupError("в папке уже есть ключ копии");
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 4096 });
  writeFileSync(path.join(dir, KEY_FILES.secret), privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600, flag: "wx" });
  writeFileSync(path.join(dir, KEY_FILES.open), publicKey.export({ type: "spki", format: "der" }).toString("base64") + "\n", { flag: "wx" });
  writeFileSync(path.join(dir, KEY_FILES.names), randomBytes(32).toString("base64") + "\n", { mode: 0o600, flag: "wx" });
  return sealId(publicKey);
}
export function publicKey(): KeyObject {
  const pub = parseSealPublicKey(need("BACKUP_PUBLIC_KEY"));
  if (!pub) throw new BackupError("BACKUP_PUBLIC_KEY — не открытый ключ RSA 3072–4096");
  return pub;
}
export function nameKey(): Buffer {
  const k = Buffer.from(need("BACKUP_NAME_KEY"), "base64");
  if (k.length < 32) throw new BackupError("BACKUP_NAME_KEY короче 32 байт");
  return k;
}
export function unsealer(file: string): EnvUnsealer {
  let pem: string;
  try {
    pem = readFileSync(file, "utf8");
  } catch {
    throw new BackupError("файл закрытого ключа не читается");
  }
  const key = parseSealPrivateKey(pem);
  if (!key) throw new BackupError("в файле не закрытый ключ RSA 3072–4096");
  return new EnvUnsealer(key);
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
