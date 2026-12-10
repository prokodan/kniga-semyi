import "server-only";
// А4-2: служебные проходы над ключами и файлами семей — их зовут ручки /api/ops/* (секрет CRON_SECRET) из workflows
// files-reencrypt и kek-rotate. Ключи есть только у приложения (KEK в GitHub не кладём, ADR 0002 §4): workflow лишь
// дёргает ручку порциями и собирает счётчики. В ответах и логах — только числа.
import { routedRegion } from "../index";
import { sqlFor } from "../sql";
import { reencryptFamilies, type ReencryptReport } from "../storage/reencrypt";
import { objectStoreFor } from "../storage/server";
import { rewrapKeys, type RewrapReport } from "./index";
import { keystoreFor } from "./server";

export type ReencryptScope = "labs" | "all";

export const NIL_UUID = "00000000-0000-0000-0000-000000000000";

/** Порция семей по id (курсор — id последней пройденной). labs — только семьи лаборатории (их — первыми, ADR §8). */
export async function familiesPage(after: string | null, limit: number, scope: ReencryptScope): Promise<{ id: string; region: string | null }[]> {
  const db = sqlFor("keys");
  if (!db) throw new Error("нет DATABASE_URL");
  let q = db.selectFrom("families").select(["id", "data_region"]).where("is_demo", "=", false);
  if (after) q = q.where("id", ">", after);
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
