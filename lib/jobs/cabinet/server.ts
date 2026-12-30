import "server-only";
// S2d (флаг accounts_v1): сборка правил кабинета из окружения — хранилище кабинета (Kysely, DATABASE_URL), ObjectStore,
// письма владельцу (порт Mailer: в Production — адаптер log) — и постановка задания экспорта.
import { cabinetStore, familyDeleteRows } from "@/lib/db/cabinet";
import { objectStore } from "@/lib/db/storage/server";
import { flag } from "@/lib/flags";
import { afterResponse, enqueueJob, heavyOn, jobsOn } from "@/lib/jobs/client";
import { exportRunning } from "./export-chunked";
import { cabinetLoginUrl, mailOwner } from "@/lib/mail/recipient";
import { DELETION_GRACE_DAYS } from "@/lib/db/cabinet/sql";
import { runExport, type CabinetDeps } from "./service";

export const cabinetOn = (): boolean => flag("accounts_v1");

const day = (d: Date) => new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "numeric", month: "long", year: "numeric" }).format(d);

/** Зависимости правил кабинета или null (нет DATABASE_URL — кабинета книги нет). */
export function cabinetDeps(origin?: string | null): CabinetDeps | null {
  const store = cabinetStore();
  if (!store) return null;
  return {
    store,
    files: objectStore(),
    rows: familyDeleteRows() ?? undefined,
    log: (l) => console.info(l),
    // П1 (#1606): строка номера ссылки родных на аудиокнигу (регион по умолчанию, без FK) уходит вместе с книгой
    onDeleted: async (familyId) => (await import("@/lib/db/audiobook")).audiobookShares()?.remove(familyId),
    photos: async (familyId) => (await (await import("@/lib/db/book-photos")).bookPhotoStore()?.list(familyId)) ?? [], // Ф1 (#2166)
    beforeDelete: async (familyId) => (await import("@/lib/rod/service")).rodService()?.bookGone(familyId),
    mail: {
      deletionScheduled: (familyId, p) =>
        mailOwner(familyId, "deletion_scheduled", { deleteOn: day(p.deleteOn), days: DELETION_GRACE_DAYS, byOperator: p.byOperator, url: cabinetLoginUrl(familyId, origin) }),
      exportReady: (familyId, p) => mailOwner(familyId, "export_ready", { until: day(p.until), url: cabinetLoginUrl(familyId, origin) }),
      exportFailed: (familyId, p) => mailOwner(familyId, "export_failed", { reason: p.reason, url: cabinetLoginUrl(familyId, origin) }),
      linkReissued: (familyId) => mailOwner(familyId, "link_reissued", { url: cabinetLoginUrl(familyId, origin) }),
    },
  };
}

/**
 * Собрать архив фоном: задание family.export в очереди (флаг jobs_v2) и толчок тика; без jobs_v2 — после ответа в этой же
 * функции (как прочие «фоновые» шаги до А2б). Повтор с тем же key, пока первое в очереди, не ставит второе.
 */
export async function queueExport(familyId: string, origin: string): Promise<"queued" | "duplicate" | "inline"> {
  if (jobsOn()) {
    // А2д (jobs_heavy): прогон по частям уже идёт (манифест жив) — повторный клик его не перезапускает
    let run: string | undefined;
    if (heavyOn()) {
      const files = objectStore();
      if (await exportRunning(files, familyId).catch(() => false)) return "duplicate";
      run = crypto.randomUUID();
    }
    const r = await enqueueJob({ kind: "family.export", key: `family.export:${familyId}`, payload: { family: familyId, ...(run ? { run } : {}) }, maxAttempts: 3 }, { origin }).catch(
      (e: unknown) => {
        console.error("[cabinet] очередь экспорта:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
        return false as const;
      },
    );
    if (r) return r;
  }
  afterResponse(async () => {
    const d = cabinetDeps(origin);
    if (d) await runExport(d, familyId).catch((e: unknown) => console.error("[cabinet] экспорт:", e instanceof Error ? e.message.slice(0, 160) : "ошибка"));
  });
  return "inline";
}
