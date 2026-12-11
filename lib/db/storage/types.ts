// Порт ObjectStore (ADR 0001 §2.2, А3а): все файлы — аудио, фото, PDF книг, иллюстрации, озвучка — только через него.
// Без `import "server-only"`: порт зовут и CLI-скрипты (seed-fixture, audio-transcode…), и тесты без Next; сам он серверный.
//
// Договорённости:
//  · бакет — логическое имя (`BUCKETS` из lib/db); у S3-адаптера реальное имя = S3_BUCKET_PREFIX + имя;
//  · путь — как в Supabase Storage: `<семья>/…`, без ведущего «/»;
//  · ошибки — исключение `ObjectStoreError` (текст — как у драйвера); «файла нет» — не ошибка: `get` / `head` дают null;
//  · порт не знает про шифрование (ADR 0002 §4): его делает обёртка EncryptedObjectStore (./encrypted.ts, А4-1, флаг
//    files_enc) над любым адаптером — `put` / `putStream` шифруют, `get` / `head` прозрачно расшифровывают, `signGet` /
//    `signPut` для файлов семьи отдают ссылки на ручки приложения /api/media/… вместо ссылок хранилища;
//  · `putStream` — запись потоком (#958): память не растёт с размером файла (S3 — multipart частями по 8 МБ);
//  · `compose` — серверная склейка файлов (#1049, А3б): S3 — multipart с UploadPartCopy (части копирует сам S3, через приложение
//    идут только границы ≤ 5 МиБ и хвост), memory — в памяти; Supabase Storage такой операции не имеет, обёртка шифрования
//    файлов семьи — тоже (шифртекст кусков не склеить в один зашифрованный файл): там `false` и вызывающий склеивает потоком.

export class ObjectStoreError extends Error {
  constructor(message: string, readonly op?: string) {
    super(message);
    this.name = "ObjectStoreError";
  }
}

/**
 * А4-4 (#1138): условная запись не прошла — файл изменился после чтения его `etag` (`PutOptions.ifMatch`). Ничего не записано:
 * вызывающий (перешифровка тем же путём) считает файл «занятым» и повторит позже.
 */
export class ObjectChangedError extends ObjectStoreError {
  constructor(op = "put") {
    super("файл изменился после чтения (If-Match не совпал)", op);
    this.name = "ObjectChangedError";
  }
}

export type StoreDriver = "supabase" | "s3" | "memory";

export interface PutOptions {
  contentType: string;
  /** Заменять существующий файл (по умолчанию — да, как везде в проекте). */
  upsert?: boolean;
  /** Секунды кэша (Cache-Control: max-age) — для файлов озвучки. */
  cacheControl?: string;
  /**
   * А4-1: чей ключ шифрует файл, когда путь не начинается с id семьи (кэш картинок ИИ и т. п.). Адаптеры хранилища поле
   * не читают — только обёртка шифрования. Нет поля и путь не `<uuid семьи>/…` — файл не шифруется (общие и демо-файлы).
   */
  familyId?: string;
  /**
   * А4-4 (#1138): записать, только если файл всё ещё той версии, чей `etag` вызывающий прочитал (`head`) до чтения тела; иначе
   * `ObjectChangedError` и ничего не записано. Нужен перезаписи тем же путём (перешифровка, ротация DEK), чтобы не затереть
   * свежую запись семьи старым содержимым. S3 — заголовок If-Match у PutObject / CompleteMultipartUpload (атомарно);
   * memory — атомарно; Supabase Storage условной записи не имеет — сверка `head` прямо перед записью (окно — время одного
   * запроса, а не минуты между чтением и записью).
   */
  ifMatch?: string;
}

export interface ComposeOptions extends PutOptions {
  /** Байты, которые дописываются после последнего источника (у ZIP — центральный каталог). Идут из памяти вызывающего. */
  tail?: Uint8Array;
}

export interface StoredObject {
  /** Тело одним потоком; байты целиком — `readBytes()`. */
  body: ReadableStream<Uint8Array>;
  /** Размер отданных байт (при `range` — длина куска). */
  size: number;
  /** Пустая строка — тип неизвестен (вызывающий берёт его по расширению файла). */
  contentType: string;
}

export interface ObjectInfo {
  size: number;
  contentType: string | null;
  etag: string | null;
}

/** Элемент листинга одной «папки» (не рекурсивно). */
export interface ObjectEntry {
  /** Имя внутри папки. */
  name: string;
  /** Полный путь в бакете. */
  path: string;
  isFolder: boolean;
  size: number;
  contentType: string | null;
  updatedAt: string | null;
}

export interface SignedPut {
  url: string;
  method: "PUT";
}

export interface ObjectStore {
  readonly driver: StoreDriver;
  /** Положить файл (по умолчанию с заменой). */
  put(bucket: string, path: string, body: Uint8Array, o: PutOptions): Promise<void>;
  /** Положить файл потоком (#958): размер заранее не нужен, файл целиком в память не попадает. */
  putStream(bucket: string, path: string, body: ReadableStream<Uint8Array>, o: PutOptions): Promise<void>;
  /** Файл потоком; нет файла — null. `range` — байты [от, до] включительно. */
  get(bucket: string, path: string, o?: { range?: [number, number] }): Promise<StoredObject | null>;
  /** Размер и тип без тела; нет файла — null. */
  head(bucket: string, path: string): Promise<ObjectInfo | null>;
  /** Убрать файлы; сколько убрано (S3 считает и несуществующие ключи — число приблизительное). */
  delete(bucket: string, paths: string[]): Promise<number>;
  /** Одна страница листинга папки (не рекурсивно, по имени). Рекурсия и постраничность — `listTree` / `listAll`. */
  list(bucket: string, folder: string, o?: { limit?: number; offset?: number }): Promise<ObjectEntry[]>;
  /** Копия внутри бакета (цели нет — как у Supabase: если есть, ошибка). */
  copy(bucket: string, from: string, to: string): Promise<void>;
  /**
   * Склейка файлов бакета в один (#1049): `sources` по порядку + `o.tail`, результат — `to`. `true` — склеено на стороне
   * хранилища, источники целиком через приложение не читались. `false` — адаптер так не умеет (или не умеет для этих файлов:
   * шифрование): ничего не записано, вызывающий склеивает потоком (`get` + `putStream`). Нет источника — ошибка. Сбой
   * серверной склейки (хранилище не поддерживает UploadPartCopy и т. п.) — тоже исключение: вызывающий вправе откатиться на поток.
   */
  compose(bucket: string, sources: string[], to: string, o: ComposeOptions): Promise<boolean>;
  /** Подписанная ссылка на чтение; `downloadName` — отдать файлом, не открывать. */
  signGet(bucket: string, path: string, ttlSec: number, o?: { downloadName?: string }): Promise<string>;
  /** Ссылки пачкой: путь → ссылка; файла нет — пути нет в ответе. */
  signGetMany(bucket: string, paths: string[], ttlSec: number): Promise<Map<string, string>>;
  /**
   * Подписанная ссылка на загрузку: браузер делает PUT тела на `url`. `contentType` — тип файла (обёртке шифрования:
   * ссылка ведёт в приложение, тип фиксируется в токене; адаптеры хранилища его не читают).
   */
  signPut(bucket: string, path: string, o?: { ttlSec?: number; contentType?: string }): Promise<SignedPut>;
  /** Постоянная ссылка на файл публичного бакета (voice-public); сеть не нужна. */
  publicUrl(bucket: string, path: string): string;
}

/** Все байты тела. */
export async function readBytes(obj: StoredObject): Promise<Uint8Array> {
  return new Uint8Array(await new Response(obj.body).arrayBuffer());
}

/** Файл целиком: байты и тип; нет файла — null. */
export async function getBytes(
  store: ObjectStore,
  bucket: string,
  path: string,
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  const obj = await store.get(bucket, path);
  return obj ? { bytes: await readBytes(obj), contentType: obj.contentType } : null;
}

const trimSlashes = (s: string) => s.replace(/^\/+|\/+$/g, "");
export const joinPath = (folder: string, name: string) => (trimSlashes(folder) ? `${trimSlashes(folder)}/${name}` : name);
export { trimSlashes };

/** Весь листинг папки (постранично по 1000). */
export async function listAll(store: ObjectStore, bucket: string, folder: string): Promise<ObjectEntry[]> {
  const out: ObjectEntry[] = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await store.list(bucket, folder, { limit: 1000, offset });
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

/** Все файлы под папкой, рекурсивно (папки — только обход; глубже `maxDepth` не идём). */
export async function listTree(store: ObjectStore, bucket: string, folder: string, maxDepth = 3, depth = 0): Promise<ObjectEntry[]> {
  if (depth > maxDepth) return [];
  const out: ObjectEntry[] = [];
  for (const e of await listAll(store, bucket, folder)) {
    if (e.isFolder) out.push(...(await listTree(store, bucket, e.path, maxDepth, depth + 1)));
    else out.push(e);
  }
  return out;
}
