// #1719: свежесть копий базы региона на обычном Postgres (kz1). Копию кладёт служба deploy/kz1/ops/backup.sh в бакет backups:
// `db/ГГГГ/ММ/<время>.dump.cms`. Смотрим на сам файл в хранилище, а не на отметку службы: отметка есть и тогда, когда файл пропал.
import type { ObjectStore } from "./types";

export const BACKUPS_BUCKET = "backups";
const HOUR = 3_600_000;

/** ok — копия есть (возраст в часах); none — за этот и прошлый месяц ни одной; error — хранилище не ответило. */
export type BackupAge = { state: "ok"; hours: number } | { state: "none" | "error"; hours: null };

const folder = (d: Date) => `db/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;

export async function backupAge(store: ObjectStore, now = Date.now(), timeoutMs = 5_000): Promise<BackupAge> {
  const d = new Date(now);
  const months = [d, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0))];
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const late = new Promise<never>((_, no) => (timer = setTimeout(() => no(new Error("timeout")), timeoutMs)));
    const lists = await Promise.race([Promise.all(months.map((m) => store.list(BACKUPS_BUCKET, folder(m)))), late]);
    const times = lists
      .flat()
      .filter((f) => !f.isFolder && f.name.endsWith(".dump.cms") && f.size > 0 && f.updatedAt)
      .map((f) => Date.parse(f.updatedAt!))
      .filter(Number.isFinite);
    if (!times.length) return { state: "none", hours: null };
    return { state: "ok", hours: Math.max(0, Math.round(((now - Math.max(...times)) / HOUR) * 10) / 10) };
  } catch {
    return { state: "error", hours: null };
  } finally {
    clearTimeout(timer);
  }
}

const TTL_MS = 10 * 60_000;
const MIN_MS = 60_000;
const g = globalThis as { __backupAge?: { at: number; value: BackupAge } };

/** Для /api/health: раз в 10 минут на процесс, чтобы открытая ручка не гоняла запросы в хранилище. Ошибка и ?deep=1 — раз в минуту. */
export async function backupAgeCached(store: ObjectStore, o: { fresh?: boolean; now?: number } = {}): Promise<BackupAge> {
  const now = o.now ?? Date.now();
  const hit = g.__backupAge;
  const age = hit ? now - hit.at : Infinity;
  if (hit && age < (hit.value.state === "error" || o.fresh ? MIN_MS : TTL_MS)) {
    // возраст считается от времени файла: пока держим ответ, копия «стареет»
    return hit.value.state === "ok" ? { state: "ok", hours: Math.round((hit.value.hours + age / HOUR) * 10) / 10 } : hit.value;
  }
  const value = await backupAge(store, now);
  g.__backupAge = { at: now, value };
  return value;
}
