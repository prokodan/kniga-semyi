// А4-3 (#1045): проход перешифровки файлов семьи при ротации DEK — файлы, зашифрованные версией ключа ниже `target`,
// переписываются версией `target` тем же путём (EncryptedObjectStore.rewriteWithVersion). Чистый модуль: хранилище передаёт
// вызывающий (задание keys.dek_rotate, lib/jobs/keys.ts); ключи — только у приложения.
//
//   обход   бакеты FAMILY_BUCKETS по порядку → папка `<семья>/` рекурсивно, пути по алфавиту; курсор — (бакет, последний путь)
//   файл    версии ключа из заголовка (у сборного — и сегментов) все ≥ target — «уже»; ниже — dry run: счёт; apply: переписать →
//           проверить (версии = target, открытый размер тот же)
//   пропуск части загрузки (`*.parts/…` — без заголовка, живут сутки), временный заголовок склейки (`*.ksef-head`), открытые
//           файлы (их шифрует files-reencrypt)
//   «занят»  файл менялся последние REKEY_QUIET_MS — не трогаем сейчас (семья могла писать его прямо сейчас), повтор позже;
//           А4-4 (#1138): и запись условная — etag до чтения → If-Match при записи; семья переписала файл между нашим чтением
//           и записью — ничего не пишем, «занят», повтор позже (её свежую запись старым содержимым не затираем)
//
// Идемпотентно: повтор видит версию target и ничего не пишет. В отчёте — только числа (ни путей, ни содержимого).
import { FAMILY_BUCKETS, typeByExt, type EncryptedObjectStore } from "./encrypted";
import { listTree, ObjectChangedError } from "./types";

/** Файл менялся недавно — ждём (запись семьи могла идти в эту минуту: перезапись старым содержимым затёрла бы новое). */
export const REKEY_QUIET_MS = 10 * 60_000;

export interface RekeyCursor {
  /** Номер бакета в FAMILY_BUCKETS. */
  b: number;
  /** Последний пройденный путь в этом бакете. */
  p: string;
}

export interface RekeyCounts {
  /** Файлов просмотрено (без частей загрузки). */
  files: number;
  /** Уже версией target (или новее). */
  current: number;
  /** Найдено под старой версией (dry run — сколько переписал бы). */
  old: number;
  /** Переписано этим проходом. */
  rewritten: number;
  /** Открытые (без заголовка) — не наша работа, files-reencrypt. */
  plain: number;
  /** Менялись недавно — отложены. */
  busy: number;
  /** Пропущено: части загрузки. */
  skipped: number;
  /** Не вышло (чтение, запись, проверка) — файл остался как был. */
  failed: number;
  /** Байт переписано (открытый размер). */
  bytes: number;
}

export interface RekeyResult extends RekeyCounts {
  /** Пройдено всё. */
  done: boolean;
  /** Остановились по времени — продолжить отсюда. */
  next: RekeyCursor | null;
}

export const emptyRekeyCounts = (): RekeyCounts => ({ files: 0, current: 0, old: 0, rewritten: 0, plain: 0, busy: 0, skipped: 0, failed: 0, bytes: 0 });

/** Части загрузки и временный заголовок склейки (`*.ksef-head`, живёт секунды; брошен — при сбое процесса посреди compose). */
const isPartPath = (path: string) => /\.parts\//.test(path) || path.endsWith(".ksef-head");

/** Сколько старых файлов осталось после прохода (найдено − переписано). */
export const rekeyRemaining = (r: RekeyCounts) => r.old - r.rewritten;

/**
 * Проход по файлам одной семьи до `deadline`. `target` — действующая версия ключа (из keystore, не из кэша процесса: соседний
 * процесс мог ещё помнить прежнюю).
 */
export async function rekeyFamily(
  store: EncryptedObjectStore,
  familyId: string,
  o: { target: number; apply: boolean; after?: RekeyCursor | null; deadline?: number; now?: () => number; quietMs?: number },
): Promise<RekeyResult> {
  const id = familyId.toLowerCase();
  const now = o.now ?? Date.now;
  const quiet = o.quietMs ?? REKEY_QUIET_MS;
  const c = emptyRekeyCounts();
  const buckets = [...FAMILY_BUCKETS];
  let seen = 0; // хотя бы один файл за вызов — иначе тесный срок крутил бы цепочку без продвижения
  for (let b = o.after?.b ?? 0; b < buckets.length; b++) {
    const bucket = buckets[b]!;
    const entries = (await listTree(store.inner, bucket, `${id}/`, 10)).sort((x, y) => (x.path < y.path ? -1 : x.path > y.path ? 1 : 0));
    for (const e of entries) {
      if (o.after && b === o.after.b && e.path <= o.after.p) continue;
      if (seen > 0 && o.deadline && now() > o.deadline) {
        return { ...c, done: false, next: { b, p: prevPath(entries, e.path) ?? (o.after && b === o.after.b ? o.after.p : "") } };
      }
      seen++;
      if (isPartPath(e.path)) {
        c.skipped++;
        continue;
      }
      c.files++;
      try {
        const versions = await store.keyVersions(bucket, e.path);
        if (versions === undefined) continue; // исчез между листингом и проверкой
        if (versions === null) {
          c.plain++;
          continue;
        }
        if (versions.every((v) => v >= o.target)) {
          c.current++;
          continue;
        }
        c.old++;
        if (!o.apply) continue;
        const at = e.updatedAt ? Date.parse(e.updatedAt) : NaN;
        if (Number.isFinite(at) && now() - at < quiet) {
          c.busy++;
          continue;
        }
        const before = await store.inner.head(bucket, e.path); // версия файла до чтения — условие записи (#1138)
        if (!before) continue;
        let r: { plainSize: number } | null;
        try {
          r = await store.rewriteWithVersion(bucket, e.path, id, o.target, {
            contentType: e.contentType || typeByExt(e.path),
            ...(before.etag ? { ifMatch: before.etag } : {}),
          });
        } catch (err) {
          if (!(err instanceof ObjectChangedError)) throw err;
          c.busy++; // семья переписала файл, пока мы его читали, — её запись цела, повтор позже
          continue;
        }
        if (!r) continue;
        const after = await store.keyVersions(bucket, e.path);
        const info = await store.head(bucket, e.path);
        if (after && after.length === 1 && after[0] === o.target && info?.size === r.plainSize) {
          c.rewritten++;
          c.bytes += r.plainSize;
        } else c.failed++;
      } catch {
        c.failed++; // без пути и текста ошибки: в нём бывает путь
      }
    }
  }
  return { ...c, done: true, next: null };
}

/** Путь перед `path` в отсортированном списке (курсор «пройдено до»). */
function prevPath(entries: { path: string }[], path: string): string | null {
  let prev: string | null = null;
  for (const e of entries) {
    if (e.path >= path) break;
    prev = e.path;
  }
  return prev;
}
