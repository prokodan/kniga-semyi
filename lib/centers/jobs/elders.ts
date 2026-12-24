import "server-only";
// Ц5 (docs/v3/CENTERS.md §3.8, РД-01): ночная уборка чужих имён и телефонов — старейшины, которые не пришли, и получатели подарков.
// Повтор безопасен: второй раз удалять нечего. В заметке — только числа. Тяжёлые модули грузятся внутри run: реестр читает каждый тик.
import type { JobDef } from "@/lib/jobs/types";
import { centersOn } from "../on";

export function elderJobs(): JobDef[] {
  return [
    {
      name: "centers.elders",
      description: "Записи на приём: через 90 дней после даты строка удаляется, контакты получателей подарков — тоже",
      schedule: "11 21 * * *",
      catchUpMs: 20 * 3600_000,
      timeoutMs: 40_000,
      maxAttempts: 1,
      enabled: () => centersOn(),
      async run() {
        const { requireCenterBooksStore } = await import("@/lib/db/centers/books");
        const { orgDay } = await import("../elders");
        const { CENTER } = await import("../settings");
        const now = new Date();
        // день — по UTC: у центра восточнее он уже наступил, у центра западнее строка проживёт на ночь дольше
        const done = await requireCenterBooksStore().purge(orgDay("UTC", now), new Date(now.getTime() - CENTER.recipientDays * 86_400_000).toISOString());
        return { note: { ...done } };
      },
    },
  ];
}
