import "server-only";
// Один тик очереди jobs по запросу (А2б, флаг jobs_v2) — общий для /api/cron/tick и, на превью, /api/cron/kick (#1577).
import { tickBudgetMs } from "@/lib/hosting";
import { regionsRouting } from "@/lib/db";
import { jobRoute } from "@/lib/regions/background";
import { afterResponse, jobStore, nudgeTick } from "./client";
import { markTick } from "./last-tick";
import { runTick } from "./queue";
import { jobRegistry } from "./registry";

/**
 * Разобрать очередь до бюджета тика; осталось готовое — подтолкнуть следующее звено (depth + 1, не глубже TICK_MAX_CHAIN).
 * schedule: false — только очередь, без минут расписания (подталкивание после события); список — только эти задания
 * расписания (тик превью из kick, PREVIEW_SCHEDULE).
 * Ответ — только числа, виды и коды.
 */
export async function tickOnce(o: { origin: string; depth: number; schedule: boolean | readonly string[]; source: string }) {
  const store = jobStore();
  if (o.depth > 0) console.log(`[tick] звено ${o.depth} цепочки пришло`);
  const report = await runTick({
    store,
    registry: jobRegistry(() => store),
    origin: o.origin,
    budgetMs: tickBudgetMs(),
    schedule: o.schedule,
    log: (line) => console.log(line),
    // А2ж (#1070, regions_v1): задание семьи другого региона — в очередь её региона или ждёт, не в базу выкладки
    ...(regionsRouting() ? { route: jobRoute } : {}),
  });
  if (o.schedule === true) markTick(); // #1719: подталкивания (без расписания) тиком не считаем
  if (report.ran || report.scheduled.length) {
    const kinds = Object.entries(report.kinds).map(([k, n]) => `${k}×${n}`).join(", ");
    console.log(`[tick${o.source === "tick" ? "" : ` ${o.source}`}] расписание: ${report.scheduled.join(", ") || "—"}; выполнено ${report.ok}/${report.ran}${kinds ? ` (${kinds})` : ""}; повтор ${report.retried}, dead ${report.dead}${report.forwarded || report.waiting ? `; другой регион: в очередь ${report.forwarded}, ждут ${report.waiting}` : ""}${report.more ? "; осталось — дальше" : ""}`);
  }
  if (report.more) afterResponse(async () => void (await nudgeTick(o.origin, o.depth + 1)));
  return report;
}

/**
 * П4 (#1608): что расписание ставит на превью (staging) из тика kick-stuck (раз в 5 мин; окно догона — 15 мин, так что и
 * минуты раз в 20 мин не теряются). Сторожа и уборка — чтобы на staging вживую работали сторож аудиокниг, сверка оплат, удаление
 * книг по сроку и т. п. Не ставим: сводки и тревоги бота (bot.*, quality.digest — дублировали бы прод), письма жизненного
 * цикла (mail.lifecycle) и ротацию ключей (keys.*, ведёт Данил). Новое задание расписания на staging — сюда, с тестом.
 */
export const PREVIEW_SCHEDULE: readonly string[] = [
  "stories.stuck",
  "tales.due",
  "payments.reconcile",
  "audiobook.sweep",
  "families.deletion_due",
  "ai_cache.purge",
  "auth.cleanup",
  "auth.support_email",
  "jobs.cleanup",
];
