// А4-3 (#1045): ротация DEK семьи по инциденту KEK — фоновая перешифровка её файлов заданиями очереди (каждый запуск ≤ бюджета
// тика) и удаление старых версий ключа. Без server-only: обработчик чистый, хранилище и keystore передаются (тесты — на памяти).
//
//   ротация   ручка /api/ops/dek-rotate (workflow family-dek-rotate) → FamilyKeys.rotate: версия + 1, новые файлы пишутся ею;
//             старые читаются по версии из заголовка файла, пока она есть в keystore
//   bulk      задание keys.dek_rotate: проход rekeyFamily (файлы ниже действующей версии → переписать ею) до срока шага,
//             продолжение — `then` с курсором; проход закончен → final через DEK_GRACE_MS после ротации
//   final     тот же проход, начатый ПОСЛЕ окна: ссылка загрузки (signPut, 2 ч) несёт старую версию, соседние процессы
//             помнят её до 5 мин — всё, что они успели записать, проход видит. Чисто (старых 0, занятых и сбоев 0) → удалить
//             старые версии из keystore (FamilyKeys.dropBelow); иначе — повтор через DEK_RETRY_MS
//   страховка keys.dek_rotate_sweep раз в час: семьи с несколькими версиями ключа → задание (дубль по key не встанет)
//
// Идемпотентно: семья без старых версий — «готово» без прохода; повтор прохода ничего не переписывает. В note — только числа.
import type { FamilyKeys, KeyStore } from "@/lib/db/keys";
import { isUuid } from "@/lib/db/storage/crypto";
import type { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { rekeyFamily, rekeyRemaining, type RekeyCursor } from "@/lib/db/storage/rekey";
import type { EnqueueSpec, JobResult } from "./types";

export const DEK_ROTATE_KIND = "keys.dek_rotate";
export const DEK_SWEEP_KIND = "keys.dek_rotate_sweep";
/** Окно до удаления старой версии: ссылка загрузки живёт 2 ч (signPut) + кэш ключа 5 мин + запас. */
export const DEK_GRACE_MS = 2 * 3600_000 + 15 * 60_000;
/** Финальный проход не чистый (занятые файлы, сбои) — повтор через. */
export const DEK_RETRY_MS = 30 * 60_000;
/** Запас шага: отметка задания и ответ тика. */
const STEP_SAFETY_MS = 5_000;

export interface DekRotatePayload {
  family: string;
  /** Регион данных (физический, после routedRegion): keystore и хранилище региона. */
  region?: string;
  phase: "bulk" | "final";
  after?: RekeyCursor;
}

export function isDekRotatePayload(p: Record<string, unknown>): p is Record<string, unknown> & DekRotatePayload {
  const a = p.after as RekeyCursor | undefined;
  return (
    typeof p.family === "string" &&
    isUuid(p.family) &&
    (p.phase === "bulk" || p.phase === "final") &&
    (p.region === undefined || (typeof p.region === "string" && /^[a-z][a-z0-9]{1,15}$/.test(p.region))) &&
    (a === undefined || (Number.isInteger(a?.b) && typeof a?.p === "string"))
  );
}

/** Задание на семью: одно на семью (key), продолжения — с тем же key. */
export function dekRotateSpec(p: DekRotatePayload, runAt?: number): EnqueueSpec {
  const family = p.family.toLowerCase();
  return {
    kind: DEK_ROTATE_KIND,
    key: `${DEK_ROTATE_KIND}:${family}`,
    payload: { family, phase: p.phase, ...(p.region ? { region: p.region } : {}), ...(p.after ? { after: p.after } : {}) },
    ...(runAt ? { runAt } : {}),
    maxAttempts: 5,
  };
}

export interface DekRotateDeps {
  store: EncryptedObjectStore;
  keyStore: KeyStore;
  keys: Pick<FamilyKeys, "dropBelow">;
  /** Р5д, #1774: тексты в базе под ключом семьи (подсказки Рода, вопросы родных, адреса печати) — перешифровать этой версией до удаления старых. Сколько осталось под старой. */
  texts?: (family: string, version: number) => Promise<number>;
}

/** Один запуск задания keys.dek_rotate. */
export async function runDekRotate(d: DekRotateDeps, p: DekRotatePayload, ctx: { now(): number; deadline: number }): Promise<JobResult> {
  const versions = await d.keyStore.versions(p.family);
  if (!versions.length) return { note: { skipped: "no_key" } }; // семью удалили — ключа нет
  if (versions.length === 1) return { note: { done: 1, versions: 1 } }; // старых версий нет — ротация закончена
  const cur = versions[versions.length - 1]!;
  const graceEnd = (cur.createdAt ?? 0) + DEK_GRACE_MS;
  const r = await rekeyFamily(d.store, p.family, { target: cur.keyVersion, apply: true, after: p.after ?? null, deadline: ctx.deadline - STEP_SAFETY_MS, now: ctx.now });
  const note: Record<string, unknown> = { phase: p.phase, files: r.files, old: r.old, rewritten: r.rewritten, busy: r.busy, failed: r.failed, plain: r.plain };
  const base: DekRotatePayload = { family: p.family, phase: p.phase, ...(p.region ? { region: p.region } : {}) };
  if (!r.done) return { note, then: [dekRotateSpec({ ...base, after: r.next! })] };
  const now = ctx.now();
  // bulk закончен — или final пришёл раньше окна (ручной запуск): финальный проход — после окна, с начала
  if (p.phase === "bulk" || now < graceEnd) return { note, then: [dekRotateSpec({ ...base, phase: "final", after: undefined }, Math.max(now, graceEnd))] };
  if (rekeyRemaining(r) > 0 || r.busy > 0 || r.failed > 0) {
    return { note, then: [dekRotateSpec({ ...base, phase: "final", after: undefined }, now + DEK_RETRY_MS)] };
  }
  if (d.texts && (await d.texts(p.family, cur.keyVersion)) > 0) {
    return { note: { ...note, texts: 1 }, then: [dekRotateSpec({ ...base, phase: "final", after: undefined }, now + DEK_RETRY_MS)] };
  }
  const dropped = await d.keys.dropBelow(p.family, cur.keyVersion);
  return { note: { ...note, dropped, done: 1 } };
}

/** Страховка: семьи посреди ротации → задание (если цепочка оборвалась — задание dead, сбой тика). Сколько семей и поставлено. */
export async function sweepDekRotations(
  keyStore: KeyStore,
  region: string,
  o: { now: number; enqueue: (spec: EnqueueSpec) => Promise<"queued" | "duplicate"> },
): Promise<{ rotating: number; queued: number }> {
  let after: string | null = null;
  let rotating = 0;
  let queued = 0;
  for (;;) {
    const page = await keyStore.rotating(after, 200);
    for (const f of page) {
      rotating++;
      const final = o.now >= (f.currentAt ?? 0) + DEK_GRACE_MS;
      const spec = dekRotateSpec({ family: f.familyId, phase: final ? "final" : "bulk", ...(region !== "eu" ? { region } : {}) });
      if ((await o.enqueue(spec)) === "queued") queued++;
    }
    if (page.length < 200) return { rotating, queued };
    after = page[page.length - 1]!.familyId;
  }
}
