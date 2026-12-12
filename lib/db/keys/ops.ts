import "server-only";
// А4-2: служебные проходы над ключами и файлами семей — их зовут ручки /api/ops/* (секрет CRON_SECRET) из workflows
// files-reencrypt и kek-rotate. Ключи есть только у приложения (KEK в GitHub не кладём, ADR 0002 §4): workflow лишь
// дёргает ручку порциями и собирает счётчики. В ответах и логах — только числа.
import { routedRegion } from "../index";
import { sqlFor } from "../sql";
import { reencryptFamilies, type ReencryptReport } from "../storage/reencrypt";
import { objectStoreFor } from "../storage/server";
import { rewrapKeys, type RewrapReport } from "./index";
import { dekRotateSpec } from "@/lib/jobs/keys";
import type { EnqueueSpec } from "@/lib/jobs/types";
import { keystoreFor } from "./server";

/**
 * Охват семей: labs — только семьи лаборатории (первыми, ADR §8); all — все живые семьи (без демо); demo (Л1) — только демо-семьи
 * (`is_demo`, питч и показ на сайте): при запуске на домене их старые открытые файлы тоже шифруются — отдельным прогоном.
 */
export type ReencryptScope = "labs" | "all" | "demo";

export const NIL_UUID = "00000000-0000-0000-0000-000000000000";

/** Порция семей по id (курсор — id последней пройденной). labs — только семьи лаборатории (их — первыми, ADR §8). */
export async function familiesPage(after: string | null, limit: number, scope: ReencryptScope, o: { inclusive?: boolean } = {}): Promise<{ id: string; region: string | null }[]> {
  const db = sqlFor("keys");
  if (!db) throw new Error("нет DATABASE_URL");
  let q = db.selectFrom("families").select(["id", "data_region"]).where("is_demo", "=", scope === "demo");
  if (after) q = q.where("id", o.inclusive ? ">=" : ">", after); // inclusive — продолжить посреди семьи `after` (А4-4, audio-compat)
  if (scope === "labs") q = q.where((eb) => eb(eb.fn("cardinality", [eb.ref("labs")]), ">", 0));
  const rows = await q.orderBy("id").limit(limit).execute();
  return rows.map((r) => ({ id: r.id, region: r.data_region ?? null }));
}

export interface ReencryptStep extends ReencryptReport {
  /** Курсор следующего вызова; null — пройдено всё. */
  next: string | null;
}

/** Один вызов ручки: порция семей до дедлайна. */
export async function reencryptStep(o: { apply: boolean; after: string | null; scope: ReencryptScope; limit?: number; deadline: number }): Promise<ReencryptStep> {
  const limit = Math.max(1, Math.min(o.limit ?? 20, 200));
  const page = await familiesPage(o.after, limit, o.scope);
  const r = await reencryptFamilies(page, (region) => objectStoreFor(routedRegion(region)), { apply: o.apply, deadline: o.deadline });
  const more = r.stopped || page.length === limit;
  // курсор: последняя пройденная семья; не успели ни одной — тот же, что пришёл (с начала — нулевой uuid: id > него у всех)
  return { ...r, next: r.off || !more ? null : (r.last ?? o.after ?? NIL_UUID) };
}

export interface RotateStep extends RewrapReport {
  /** KEK не настроен в этом регионе — ничего не делали. */
  off?: boolean;
  /** Есть обёртки под KEK, которого нет в окружении (ни FAMILY_KEK, ни FAMILY_KEK_PREV) — их не перевыпустить. */
  unknownKek: number;
  /** id действующего KEK (не секрет) — чтобы видеть в отчёте, под что перевыпускаем. */
  kekId: string | null;
}

/** Ротация KEK региона: перевыпуск обёрток DEK под действующий KEK. Курсор — (семья, версия). */
export async function rotateStep(o: {
  apply: boolean;
  region: string;
  after: { familyId: string; keyVersion: number } | null;
  deadline: number;
}): Promise<RotateStep> {
  const ks = keystoreFor(o.region);
  if (!ks) return { total: 0, current: 0, pending: 0, rewrapped: 0, failed: 0, next: null, off: true, unknownKek: 0, kekId: null };
  const r = await rewrapKeys(ks.store, ks.kms, { apply: o.apply, after: o.after, deadline: o.deadline });
  const known = new Set(ks.kms.knownIds?.() ?? [ks.kms.kekId]);
  const counts = await ks.store.kekCounts();
  const unknownKek = Object.entries(counts)
    .filter(([id]) => !known.has(id))
    .reduce((a, [, n]) => a + n, 0);
  return { ...r, unknownKek, kekId: ks.kms.kekId };
}

// ── А4-3 (#1045): ротация DEK семей по инциденту KEK ──

export interface DekRotateCounts {
  /** Семей в порции. */
  families: number;
  /** Ключей региона нет (шифрование не настроено) / у семьи нет ключа (не писала файлов). */
  noKeys: number;
  noKey: number;
  /** Действующий ключ создан до отсечки — ротировать (dry run — сколько ротировал бы). */
  toRotate: number;
  /** Ротировано этим вызовом. */
  rotated: number;
  /** Уже ротированы после отсечки, старых версий нет — пропуск (повтор безопасен). */
  fresh: number;
  /** Посреди ротации: старые версии ещё ждут перешифровки файлов и удаления. */
  rotating: number;
  /** Старых версий ключа в keystore у семей порции (после ротации — до удаления заданием). */
  oldVersions: number;
  /** Заданий перешифровки поставлено (дубль не считается). */
  queued: number;
  /** Не вышло (keystore, очередь) — семья осталась как была. */
  failed: number;
}

export interface DekRotateStep extends DekRotateCounts {
  apply: boolean;
  /** Очередь заданий недоступна — ротация без перешифровки не делается (apply ничего не ротирует). */
  queueOff?: boolean;
  /** Курсор следующего вызова; null — пройдено всё. */
  next: string | null;
}

export const emptyDekCounts = (): DekRotateCounts => ({ families: 0, noKeys: 0, noKey: 0, toRotate: 0, rotated: 0, fresh: 0, rotating: 0, oldVersions: 0, queued: 0, failed: 0 });

/**
 * Порция семей: ротировать DEK тем, чей действующий ключ создан раньше отсечки `before` (время запуска workflow — повтор и
 * продолжение того же прогона не ротируют семью дважды), и поставить задание перешифровки keys.dek_rotate; семьям посреди
 * ротации — поставить задание снова (дубль не встанет). Без очереди (`enqueue` → false) — ничего не ротируем: без прохода
 * старая версия никогда не удалится. Только числа.
 */
export async function dekRotateStep(o: {
  apply: boolean;
  after: string | null;
  scope: ReencryptScope;
  before: number;
  family?: string | null;
  limit?: number;
  deadline: number;
  now?: () => number;
  page?: (after: string | null, limit: number, scope: ReencryptScope) => Promise<{ id: string; region: string | null }[]>;
  keystore?: (region: string) => ReturnType<typeof keystoreFor>;
  enqueue: (spec: EnqueueSpec) => Promise<"queued" | "duplicate" | false>;
  /** Очередь работает здесь (jobs_v2 и база): без неё apply ничего не ротирует. */
  queueOk: boolean;
}): Promise<DekRotateStep> {
  const now = o.now ?? Date.now;
  const limit = Math.max(1, Math.min(o.limit ?? 50, 200));
  const page = o.family ? (o.after ? [] : [{ id: o.family.toLowerCase(), region: null as string | null }]) : await (o.page ?? familiesPage)(o.after, limit, o.scope);
  const c = emptyDekCounts();
  let last: string | null = o.after;
  let queueOff = o.apply && !o.queueOk;
  for (const f of page) {
    if (c.families > 0 && now() > o.deadline) return { ...c, apply: o.apply, next: last ?? NIL_UUID };
    c.families++;
    last = f.id;
    const region = routedRegion(f.region);
    try {
      const ks = (o.keystore ?? keystoreFor)(region);
      if (!ks) {
        c.noKeys++;
        continue;
      }
      const versions = await ks.store.versions(f.id);
      if (!versions.length) {
        c.noKey++;
        continue;
      }
      const cur = versions[versions.length - 1]!;
      c.oldVersions += versions.length - 1;
      const spec = (phase: "bulk" | "final") => dekRotateSpec({ family: f.id, phase, ...(region !== "eu" ? { region } : {}) });
      if (versions.length > 1) {
        c.rotating++;
        if (o.apply && !queueOff) {
          const q = await o.enqueue(spec("bulk"));
          if (q === false) queueOff = true;
          else if (q === "queued") c.queued++;
        }
        continue;
      }
      if ((cur.createdAt ?? 0) >= o.before) {
        c.fresh++;
        continue;
      }
      c.toRotate++;
      if (!o.apply || queueOff) continue;
      const r = await ks.keys.rotate(f.id);
      if (!r) {
        c.noKey++;
        continue;
      }
      c.rotated++;
      c.oldVersions++;
      const q = await o.enqueue(spec("bulk"));
      if (q === false) queueOff = true;
      else if (q === "queued") c.queued++;
    } catch {
      c.failed++;
    }
  }
  const more = !o.family && page.length === limit;
  return { ...c, apply: o.apply, ...(queueOff ? { queueOff: true } : {}), next: more ? (last ?? NIL_UUID) : null };
}
