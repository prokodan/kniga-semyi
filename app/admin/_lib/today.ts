import "server-only";
// 3А: «Сегодня» — что ждёт ответа, со счётчиками и по правам. Каждый источник читается сам по себе: один не прочитался — его строка говорит
// об этом, остальные на месте. Имён, сумм и текстов здесь нет, только сколько и куда идти.
import { communityOn, listFeedback } from "@/lib/community/server";
import { cabinetStore } from "@/lib/db/cabinet";
import { requireCareStore } from "@/lib/db/centers/care";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { printQueueWithDeliveries } from "@/lib/payments/delivery-server";
import { printStatusOf } from "@/lib/payments/print";
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { flag } from "@/lib/flags";
import { overview } from "../languages/_lib/data";
import { loadProposals } from "../quality/changes/_lib/store";
import { loadRequests } from "../rod-requests/_lib/load";
import type { NavRights } from "./nav";

export interface TodayRow {
  key: "refunds" | "deletions" | "print" | "rod" | "orgs" | "tickets" | "feedback" | "languages" | "changes";
  label: string;
  href: string;
}

export interface TodayCount extends TodayRow {
  /** null — не прочиталось */
  count: number | null;
}

const FEEDBACK_DAYS = 7;
const LIMIT_MS = 10_000;

type Source = TodayRow & { on: boolean; read: () => Promise<number> };

function sources(r: NavRights, now: Date): Source[] {
  const cabinet = flag("accounts_v1") ? cabinetStore() : null;
  const since = now.getTime() - FEEDBACK_DAYS * 24 * 3600_000;
  return [
    { key: "refunds", label: "Просят вернуть деньги", href: "/admin/families?view=money#requests", on: r.manage && Boolean(cabinet), read: async () => (await cabinet!.refundRequests()).length },
    {
      key: "print",
      label: "Печать: книги, которые ещё не отправлены",
      href: "/admin/centers/print",
      on: r.manage && (paymentsV2() || r.centers),
      read: async () => {
        const [families, fresh, printing] = await Promise.all([
          paymentsV2() ? printQueueWithDeliveries(serverPayments().store, 50) : null,
          r.centers ? requireCareStore().teamPrints("new", 200) : [],
          r.centers ? requireCareStore().teamPrints("printing", 200) : [],
        ]);
        return (families?.orders.filter((o) => printStatusOf(o) !== "shipped").length ?? 0) + fresh.length + printing.length;
      },
    },
    {
      key: "rod",
      label: "Просьбы родни «уберите меня»",
      href: "/admin/rod-requests",
      on: r.manage && r.rod,
      read: async () => {
        const { rows, broken } = await loadRequests();
        if (broken.length) throw new Error("регион не прочитан");
        return rows.filter((x) => x.state !== "closed" && x.state !== "open").length;
      },
    },
    { key: "orgs", label: "Новые заявки центров", href: "/admin/centers/requests", on: r.manage && r.centers, read: async () => (await requireDeskStore().allOrgs()).filter((o) => o.status === "review").length },
    { key: "tickets", label: "Обращения центров без ответа", href: "/admin/centers/help", on: r.manage && r.centers, read: async () => (await requireCareStore().teamTickets("new", 200)).length },
    {
      key: "feedback",
      label: `Сообщения о проблемах за ${FEEDBACK_DAYS} дней`,
      href: "/admin/feedback",
      on: r.manage && communityOn(),
      read: async () => {
        const rows = await listFeedback(200);
        if (!rows) throw new Error("таблица не прочитана");
        return rows.filter((x) => Date.parse(x.created_at) >= since).length;
      },
    },
    { key: "deletions", label: "Книги, которые скоро удалим по просьбе семьи", href: "/admin/families#requests", on: r.manage && Boolean(cabinet), read: async () => (await cabinet!.scheduledDeletions()).length },
    { key: "languages", label: "Решения по языкам", href: "/admin/languages/decisions", on: r.platform && r.lab && r.review, read: async () => (await overview()).waiting },
    {
      key: "changes",
      label: "Правки текстов готовы к выпуску",
      href: "/admin/quality/changes",
      on: r.platform && r.lab && r.quality,
      read: async () => (await loadProposals({ statuses: ["ready"] })).proposals.length,
    },
  ];
}

const inTime = <T,>(p: Promise<T>): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => (timer = setTimeout(() => no(new Error("слишком долго")), LIMIT_MS)));
  return Promise.race([p, late]).finally(() => clearTimeout(timer));
};

/** Сначала то, что ждёт (порядок — по важности), потом пустое. */
export async function loadToday(rights: NavRights, now: Date = new Date()): Promise<TodayCount[]> {
  const rows = await Promise.all(
    sources(rights, now)
      .filter((s) => s.on)
      .map(async ({ key, label, href, read }): Promise<TodayCount> => {
        try {
          return { key, label, href, count: await inTime(read()) };
        } catch (e) {
          console.error(`[admin] сегодня, ${key}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
          return { key, label, href, count: null };
        }
      }),
  );
  return [...rows.filter((r) => r.count !== 0), ...rows.filter((r) => r.count === 0)];
}
