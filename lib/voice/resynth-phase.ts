// #762 / баг 04.12: плашка «Пересинтез на сервере» в /admin/voice — в каком она состоянии. Чистая функция: её зовёт
// клиентский компонент (app/admin/voice/_ui/ResynthRunner.tsx) по ответу опроса статуса запуска, и тесты.
import type { JobView } from "./library-job";

export type ResynthPhase =
  /** Пересинтеза не было (или запуск — всей библиотеки) */
  | { kind: "none" }
  /** Идёт: готово N из M, ошибок K */
  | { kind: "running"; ready: number; total: number; failed: number }
  /** Все фразы готовы без ошибок — итог на несколько секунд, потом плашка исчезает */
  | { kind: "done"; ready: number; total: number }
  /** Закончился с ошибками или остановился (лимит, кнопка, цепочка прервалась) — плашка остаётся с кнопкой повтора */
  | { kind: "problem"; ready: number; total: number; failed: number; left: number; reason: string | null };

export function resynthPhase(job: Pick<JobView, "status" | "alive" | "focus" | "message" | "last_error"> | null): ResynthPhase {
  const f = job?.focus;
  if (!job || !f || f.total === 0) return { kind: "none" };
  // фразы пересинтеза готовы — итог, даже если запуск ещё досинтезирует что-то другое в библиотеке
  if (f.remaining === 0 && f.failed === 0) return { kind: "done", ready: f.ready, total: f.total };
  if (f.remaining > 0 && job.status === "running" && job.alive) return { kind: "running", ready: f.ready, total: f.total, failed: f.failed };
  const reason =
    f.remaining > 0 && job.status === "running"
      ? "Цепочка на сервере прервалась (запуск не обновлялся больше двух минут)."
      : (job.message ?? (f.failed ? (job.last_error ? `Последняя ошибка: ${job.last_error}` : null) : null));
  return { kind: "problem", ready: f.ready, total: f.total, failed: f.failed, left: f.remaining, reason };
}

/** 1 фраза, 2 фразы, 5 фраз */
export function phrases(n: number): string {
  const d = n % 10;
  const dd = n % 100;
  const w = d === 1 && dd !== 11 ? "фраза" : d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? "фразы" : "фраз";
  return `${n} ${w}`;
}
