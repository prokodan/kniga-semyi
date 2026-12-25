// Р-Ф2: пара ключей копии (docs/BACKUP.md). Запускает Данил на своём компьютере, один раз. Закрытый ключ на экран не печатается.
//   npx tsx scripts/backup-keygen.ts <новая папка>
import { mkdirSync } from "node:fs";
import { BackupError } from "../lib/backup/seal";
import { createKeys, main } from "./backup-env";

main("ключи не созданы", async () => {
  const dir = process.argv[2];
  if (!dir) throw new BackupError("укажите новую папку для ключей");
  try {
    mkdirSync(dir, { mode: 0o700 }); // папка уже есть — ошибка: старый ключ не затираем
  } catch {
    throw new BackupError("папка уже есть или её не создать — укажите новую");
  }
  console.log(`✓ пара ${createKeys(dir)}
  backup-private.pem   закрытый ключ: в менеджер паролей и вторую копию вне сети; в GitHub, Supabase и хранилище копии — никогда
  backup-public.txt    BACKUP_PUBLIC_KEY
  backup-name-key.txt  BACKUP_NAME_KEY`);
});
