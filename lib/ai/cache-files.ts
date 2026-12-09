// А1в: большие вложения ответа ИИ (картинки сказок, base64) — в хранилище, а не в ai_cache (там 51,5 из 79 МБ прода).
// В строке кэша вместо base64 лежит ссылка: {"_file": {"bucket", "path", "mimeType"}} + остальные поля ответа как есть.
// Чистые функции (без базы): их использует SupabaseStore (запись / чтение), бэкфилл и очистка.

/** Шаги, чей ответ несёт файл: имя поля с base64 и поле с типом файла. */
export const FILE_CACHE_STEPS = {
  illustrate: { field: "imageBase64", mimeField: "mimeType" },
} as const satisfies Record<string, { field: string; mimeField: string }>;

export type FileCacheStep = keyof typeof FILE_CACHE_STEPS;

/** Бакет файлов кэша: тот же, что у картинок сказок, — удаление семьи и так чистит папку «<familyId>/». */
export const CACHE_FILE_BUCKET = "illustrations";

/** Папка файлов кэша без семьи (общие ответы). Не uuid — под семью не попадает. */
export const SHARED_CACHE_DIR = "_shared";

export interface CacheFileRef {
  bucket: string;
  path: string;
  mimeType: string;
}

export function isFileCacheStep(step: string): step is FileCacheStep {
  return Object.prototype.hasOwnProperty.call(FILE_CACHE_STEPS, step);
}

const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/jpg": "jpg", "image/webp": "webp", "image/gif": "gif" };

export function fileExt(mimeType: string): string {
  return EXT[mimeType.toLowerCase().split(";")[0]!.trim()] ?? "bin";
}

/** Путь файла кэша: «<семья>/cache/<хэш>.<ext>» (без семьи — «_shared/cache/…»). Хэш — ключ ai_cache, sha256 hex. */
export function cacheFilePath(familyId: string | null | undefined, hash: string, mimeType: string): string {
  return `${familyId || SHARED_CACHE_DIR}/cache/${hash}.${fileExt(mimeType)}`;
}

/** Ссылка из output строки кэша (null — обычный ответ, без файла). */
export function readFileRef(output: unknown): CacheFileRef | null {
  if (!output || typeof output !== "object") return null;
  const f = (output as { _file?: unknown })._file;
  if (!f || typeof f !== "object") return null;
  const { bucket, path, mimeType } = f as Partial<CacheFileRef>;
  return typeof bucket === "string" && typeof path === "string" ? { bucket, path, mimeType: typeof mimeType === "string" ? mimeType : "application/octet-stream" } : null;
}

/**
 * Ответ → (файл, строка кэша). Нет base64 в поле (или шаг без файла) — null: кладём ответ как есть.
 * Остальные поля ответа остаются в строке; base64 заменено ссылкой.
 */
export function splitFile(
  step: string,
  output: unknown,
): { base64: string; mimeType: string; rest: Record<string, unknown> } | null {
  if (!isFileCacheStep(step) || !output || typeof output !== "object") return null;
  const { field, mimeField } = FILE_CACHE_STEPS[step];
  const o = output as Record<string, unknown>;
  const base64 = o[field];
  if (typeof base64 !== "string" || base64.length === 0) return null;
  const { [field]: _dropped, ...rest } = o;
  void _dropped;
  return { base64, mimeType: typeof o[mimeField] === "string" ? (o[mimeField] as string) : "application/octet-stream", rest };
}

/** Строка кэша со ссылкой + скачанные байты → ответ в исходной форме (с base64). */
export function joinFile(step: string, row: Record<string, unknown>, bytes: Uint8Array | Buffer): Record<string, unknown> {
  if (!isFileCacheStep(step)) return row;
  const { field } = FILE_CACHE_STEPS[step];
  const { _file: _ref, ...rest } = row;
  void _ref;
  return { ...rest, [field]: Buffer.from(bytes).toString("base64") };
}
