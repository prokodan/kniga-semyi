// Р-Ф2: пара ключей копии (docs/BACKUP.md). Запускает Данил на своём компьютере, один раз. Закрытый ключ на экран не печатается.
//   npx tsx scripts/backup-keygen.ts <новая папка>
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { sealId } from "../lib/db/keys/sealed";
import { BackupError } from "../lib/backup/seal";
import { main } from "./backup-env";

main("ключи не созданы", async () => {
  const dir = process.argv[2];
  if (!dir) throw new BackupError("укажите новую папку для ключей");
  try {
    mkdirSync(dir, { mode: 0o700 }); // папка уже есть — ошибка: старый ключ не затираем
  } catch {
    throw new BackupError("папка уже есть или её не создать — укажите новую");
  }
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 4096 });
  writeFileSync(path.join(dir, "backup-private.pem"), privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
  writeFileSync(path.join(dir, "backup-public.txt"), publicKey.export({ type: "spki", format: "der" }).toString("base64") + "\n");
  writeFileSync(path.join(dir, "backup-name-key.txt"), randomBytes(32).toString("base64") + "\n", { mode: 0o600 });
  console.log(`✓ пара ${sealId(publicKey)}
  backup-private.pem   закрытый ключ: в менеджер паролей и вторую копию вне сети; в GitHub, Supabase и хранилище копии — никогда
  backup-public.txt    BACKUP_PUBLIC_KEY
  backup-name-key.txt  BACKUP_NAME_KEY`);
});
