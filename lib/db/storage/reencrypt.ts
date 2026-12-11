// А4-2 (#1019): перешифровка старых открытых файлов семей — шифрует файлы, записанные до флага files_enc (без заголовка KSEF),
// тем же путём, что новые: EncryptedObjectStore.put (AES-256-GCM блоками ключом файлов семьи, ADR 0002 §3).
//
//   обход   бакеты FAMILY_BUCKETS (audio, photos, books, illustrations, voice) → папка `<семья>/` рекурсивно
//   файл    заголовок KSEF есть — «уже»; нет — dry run: только счёт; apply: прочитать → записать шифртекстом по тому же
//           пути (upsert) → проверить (заголовок есть, размер открытого файла совпал)
//   пропуск временные части загрузки (`*.parts/…`, их убирает задание files.parts_cleanup) и файлы > 64 МБ; А4-4 (#1138): файл,
//           который семья переписала между нашим чтением и записью (условная запись If-Match не прошла) — её запись цела, повтор позже
//
// Идемпотентно: повтор видит заголовок и ничего не пишет. Порциями по семьям: `next` — с какой семьи продолжить.
// В отчёте — только числа (ни id семей, ни путей, ни содержимого). Чистый модуль: хранилище и список семей передаёт вызывающий
// (ручка /api/ops/files-reencrypt, ключи — только у приложения: KEK в GitHub не кладём, ADR 0002 §4).
import { FAMILY_BUCKETS, isEncryptedStore, typeByExt, type EncryptedObjectStore } from "./encrypted";
import { listTree, ObjectChangedError, readBytes, type ObjectStore } from "./types";

/** Файл больше — не трогаем (запись ≤ 50 МБ; перешифровка читает файл в память целиком). */
export const REENCRYPT_MAX_BYTES = 64 * 1024 * 1024;

export interface ReencryptCounts {
  /** Семей пройдено целиком. */
  families: number;
  /** Файлов в папках семей (без временных частей загрузки). */
  files: number;
  /** Уже зашифрованы. */
  already: number;
  /** Открытых найдено (dry run — сколько зашифровал бы). */
  plain: number;
  /** Зашифровано этим проходом. */
  encrypted: number;
  /** Пропущено: части загрузки, слишком большие, изменённые во время прохода (повтор доделает). */
  skipped: number;
  /** Не вышло (чтение, запись, проверка) — файл остался как был. */
  failed: number;
  /** Байт зашифровано (открытый размер). */
  bytes: number;
}

export interface ReencryptReport extends ReencryptCounts {
  apply: boolean;
  /** Последняя пройденная целиком семья (курсор для продолжения; наружу ручка отдаёт его только как курсор). */
  last: string | null;
  /** Остановились по времени, не пройдя порцию. */
  stopped: boolean;
  /** Шифрование файлов не включено (флаг files_enc или ключи) — ничего не делали. */
  off?: boolean;
}

export const emptyCounts = (): ReencryptCounts => ({ families: 0, files: 0, already: 0, plain: 0, encrypted: 0, skipped: 0, failed: 0, bytes: 0 });

const isPartPath = (path: string) => /\.parts\//.test(path);

/** Перешифровать файлы одной семьи. Счётчики прибавляются к `c`. */
export async function reencryptFamily(store: EncryptedObjectStore, familyId: string, o: { apply: boolean }, c: ReencryptCounts = emptyCounts()): Promise<ReencryptCounts> {
  const id = familyId.toLowerCase();
  for (const bucket of FAMILY_BUCKETS) {
    const entries = await listTree(store.inner, bucket, `${id}/`, 10);
    for (const e of entries) {
      if (isPartPath(e.path)) {
        c.skipped++;
        continue;
      }
      c.files++;
      try {
        const enc = await store.isEncrypted(bucket, e.path);
        if (enc === null) continue; // файл исчез между листингом и проверкой
        if (enc) {
          c.already++;
          continue;
        }
        if (e.size > REENCRYPT_MAX_BYTES) {
          c.skipped++;
          continue;
        }
        c.plain++;
        if (!o.apply) continue;
        const before = await store.inner.head(bucket, e.path); // версия файла до чтения — условие записи (#1138)
        if (!before) continue;
        const obj = await store.inner.get(bucket, e.path);
        if (!obj) continue;
        const bytes = await readBytes(obj);
        if (bytes.length > REENCRYPT_MAX_BYTES) {
          c.skipped++;
          continue;
        }
        try {
          await store.put(bucket, e.path, bytes, {
            contentType: obj.contentType || e.contentType || typeByExt(e.path),
            upsert: true,
            ...(before.etag ? { ifMatch: before.etag } : {}),
          });
        } catch (err) {
          if (!(err instanceof ObjectChangedError)) throw err;
          c.skipped++; // семья переписала файл во время прохода — её запись цела; повтор зашифрует (или увидит, что уже)
          continue;
        }
        const info = await store.head(bucket, e.path);
        if ((await store.isEncrypted(bucket, e.path)) && info?.size === bytes.length) {
          c.encrypted++;
          c.bytes += bytes.length;
        } else c.failed++;
      } catch {
        c.failed++; // без пути и текста ошибки: в нём бывает путь
      }
    }
  }
  c.families++;
  return c;
}

/**
 * Проход по порции семей. `storeFor(регион)` — хранилище региона данных семьи (ключ — из keystore её региона).
 * Хранилище без шифрования или с выключенным флагом — `off`, ничего не трогаем (иначе ссылки на шифртекст сломались бы).
 */
export async function reencryptFamilies(
  families: readonly { id: string; region: string | null }[],
  storeFor: (region: string | null) => ObjectStore,
  o: { apply: boolean; deadline?: number; now?: () => number },
): Promise<ReencryptReport> {
  const c = emptyCounts();
  const now = o.now ?? Date.now;
  let last: string | null = null;
  for (const f of families) {
    const store = storeFor(f.region);
    if (!isEncryptedStore(store) || !store.active) return { ...c, apply: o.apply, last, stopped: false, off: true };
    if (o.deadline && now() > o.deadline) return { ...c, apply: o.apply, last, stopped: true };
    await reencryptFamily(store, f.id, o, c);
    last = f.id;
  }
  return { ...c, apply: o.apply, last, stopped: false };
}
