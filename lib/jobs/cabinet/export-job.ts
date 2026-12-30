// А2д (флаг jobs_heavy, #1006): задание family.export — обёртки вокруг сборки архива: что делать при «слишком большая книга»
// и при окончательном сбое (кабинет показывает «не получилось», владельцу — тёплое письмо), отметка «готов». Без server-only.
// Принцип приватности №1: в журнал и лог — короткий id семьи, коды и числа.
import { exportMaxBytes } from "@/lib/hosting";
import type { ExportFailReason } from "@/lib/db/cabinet/sql";
import { cleanWork, ExportTooBig, runExportChunked } from "./export-chunked";
import { EXPORT_KEEP_MS, exportInput, runExport, type CabinetDeps } from "./service";

/** Задание, поставленное до включения флага (без runId): один общий прогон. */
export const LEGACY_RUN = "legacy";

const isRun = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const nowOf = (d: CabinetDeps) => d.now?.() ?? new Date();
const short = (id: string) => id.slice(0, 8);

export interface JobRun {
  now(): number;
  deadline: number;
  attempt: number;
  /** Сколько попыток у задания (registry.ts): на последней неудаче пишем «не получилось» */
  maxAttempts: number;
}

/** Окончательно не вышло: метка в базе (кабинет), рабочие файлы убрать, письмо владельцу. */
export async function failExport(d: CabinetDeps, familyId: string, reason: ExportFailReason): Promise<void> {
  await d.store.markExportFailed(familyId, nowOf(d), reason);
  await cleanWork(d.files, familyId);
  await d.mail?.exportFailed?.(familyId, { reason }).catch(() => undefined);
  d.log?.(`[cabinet] экспорт ${short(familyId)}: не получился (${reason})`);
}

export interface ExportJobResult {
  /** Только числа и коды */
  note: Record<string, unknown>;
  /** Поставить продолжение — то же задание, тот же прогон */
  next: { run: string } | null;
}

/** Прежний путь (флаг выключен): архив одним проходом. Отличие от прежнего — на последней неудаче кабинет получает «не получилось». */
export async function runExportLegacy(d: CabinetDeps, familyId: string, ctx: Pick<JobRun, "attempt" | "maxAttempts">): Promise<ExportJobResult> {
  try {
    const r = await runExport(d, familyId);
    return { note: r ? { files: r.files, kb: Math.round(r.bytes / 1024), missing: r.missing } : { skipped: "no_family" }, next: null };
  } catch (e) {
    if (ctx.attempt >= ctx.maxAttempts) await failExport(d, familyId, "failed").catch(() => undefined);
    throw e;
  }
}

/** Новый путь (jobs_heavy): архив частями по тикам. */
export async function runExportHeavy(d: CabinetDeps, familyId: string, payload: Record<string, unknown>, ctx: JobRun): Promise<ExportJobResult> {
  const run = isRun(payload.run) ? payload.run : LEGACY_RUN;
  const maxBytes = exportMaxBytes();
  try {
    const step = await runExportChunked({ files: d.files, loadData: () => exportInput(d, familyId) }, familyId, run, {
      now: ctx.now,
      deadline: ctx.deadline,
      attempt: ctx.attempt,
      maxBytes,
      at: nowOf(d),
      log: d.log,
    });
    if (step.kind === "noop") return { note: { skipped: "running" }, next: null };
    if (step.kind === "continue") {
      const p = step.progress;
      return { note: { stage: p.stage, pct: p.pct, done: p.done, total: p.total, mb: Math.round(p.bytesDone / 1048576) }, next: { run } };
    }
    if (step.bytes === 0 && step.files === 0) return { note: { skipped: "no_family" }, next: null }; // семью уже удалили
    const at = nowOf(d);
    await d.store.markExportReady(familyId, at);
    await d.mail?.exportReady(familyId, { until: new Date(at.getTime() + EXPORT_KEEP_MS) }).catch(() => undefined);
    d.log?.(`[cabinet] экспорт ${short(familyId)}: файлов ${step.files}, ${Math.round(step.bytes / 1024)} КБ${step.missing ? `, не нашлось ${step.missing}` : ""}`);
    return { note: { files: step.files, kb: Math.round(step.bytes / 1024), missing: step.missing }, next: null };
  } catch (e) {
    if (e instanceof ExportTooBig) {
      // не ошибка задания: повторять нечего — тёплое сообщение и письмо
      await failExport(d, familyId, "too_big");
      return { note: { failed: "too_big", mb: Math.ceil(e.bytes / 1048576), limit_mb: Math.floor(e.limit / 1048576) }, next: null };
    }
    if (ctx.attempt >= ctx.maxAttempts) await failExport(d, familyId, "failed").catch(() => undefined);
    throw e;
  }
}
