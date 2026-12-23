import "server-only";
// Ц2: заготовка. Тело run пишет Ц7 (docs/v3/CENTERS.md §14.3); имя, расписание и строка в docs/JOBS.md — уже здесь, реестр не трогаем.
// Тяжёлые модули грузить внутри run: реестр читает каждый тик.
import type { JobDef } from "@/lib/jobs/types";
import { centersOn } from "../on";

export function balanceCheckJobs(): JobDef[] {
  return [
    {
      name: "centers.balance_check",
      description: "Сверка: сумма журнала баланса равна остатку; не сошлось — сигнал команде в бот, без имён",
      schedule: "23 22 * * *",
      catchUpMs: 20 * 3600_000,
      timeoutMs: 40_000,
      maxAttempts: 1,
      enabled: () => centersOn(),
      async run() {
        return { note: { skipped: "soon" } };
      },
    },
  ];
}
