// Ф7: настройки копии на компьютер — текстовый файл, который Данил заполняет сам (scripts/backup-local.ts). Разбор без зависимостей.
import { BackupError } from "./seal";

export const SETTINGS_TEMPLATE = `# Доступ к боевой базе и файлам «Книги семьи». Файл — секрет: никому не отправляйте и удалите после копии.
# Впишите значения после знака «=». Строки с «#» — подсказки, их не трогайте.

# Supabase → проект kniga-semyi → кнопка Connect → Session pooler → строка целиком. [YOUR-PASSWORD] в ней не меняйте.
BACKUP_SOURCE_DB_URL=
# Пароль базы — из вашего менеджера паролей. Кнопку Reset database password не нажимайте: сайт потеряет базу.
BACKUP_SOURCE_DB_PASSWORD=

# Supabase → Storage → S3: Endpoint, Region и новый ключ (New access key)
BACKUP_SOURCE_S3_ENDPOINT=
BACKUP_SOURCE_S3_REGION=
BACKUP_SOURCE_S3_ACCESS_KEY=
BACKUP_SOURCE_S3_SECRET_KEY=
`;
const NAMES = [...SETTINGS_TEMPLATE.matchAll(/^([A-Z0-9_]+)=/gm)].map((m) => m[1]!);

/** «ИМЯ=значение» по строкам: значение — всё до конца строки («#» и «=» в пароле не мешают), кавычки вокруг не нужны, но не вредят. */
export function parseSettings(file: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of file.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=(.*)$/.exec(raw);
    if (!m || !NAMES.includes(m[1]!)) continue;
    const v = m[2]!.trim();
    const quoted = /^(["'])(.*)\1$/.exec(v);
    out[m[1]!] = quoted ? quoted[2]! : v;
  }
  const empty = NAMES.filter((n) => !out[n]);
  if (empty.length) throw new BackupError(`в файле настроек пусто: ${empty.join(", ")}`);
  return out;
}

/** Адрес базы с паролем из отдельной строки: в самом адресе его пришлось бы кодировать руками. */
export function databaseUrl(address: string, password: string): string {
  let u: URL;
  try {
    u = new URL(address);
  } catch {
    throw new BackupError("BACKUP_SOURCE_DB_URL — не адрес базы: скопируйте строку Session pooler целиком");
  }
  if (!/^postgres(ql)?:$/.test(u.protocol) || !u.hostname) throw new BackupError("BACKUP_SOURCE_DB_URL — не адрес базы: он начинается с postgresql://");
  if (u.port === "6543") throw new BackupError("это адрес Transaction pooler (порт 6543), нужен Session pooler (порт 5432)");
  u.password = encodeURIComponent(password);
  return u.toString();
}

/** Номер проекта Supabase в адресах базы и файлов: если проекты разные, копия вышла бы вперемешку. */
export function projectOf(dbUrl: string, s3Endpoint: string): string | null {
  const db = new URL(dbUrl);
  const a = /^[a-z]+\.([a-z0-9]{20})$/.exec(decodeURIComponent(db.username))?.[1] ?? /^db\.([a-z0-9]{20})\.supabase\.co$/.exec(db.hostname)?.[1];
  let b: string | undefined;
  try {
    b = /^([a-z0-9]{20})\.(?:storage\.)?supabase\.co$/.exec(new URL(s3Endpoint).hostname)?.[1];
  } catch {
    throw new BackupError("BACKUP_SOURCE_S3_ENDPOINT — не адрес: скопируйте Endpoint целиком");
  }
  if (a && b && a !== b) throw new BackupError("база и файлы — из разных проектов Supabase: возьмите обе настройки в одном");
  return a ?? b ?? null;
}
