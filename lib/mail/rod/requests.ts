// Р5е (docs/v3/ROD.md §10.5, флаг rod_v1): письма владельцу о просьбе «уберите меня» — сразу и на пятый день; неделя прошла — просьбу берёт
// оператор. Чистый модуль, проводка — ./server.ts. Письмо занимаем до отправки; временный отказ почты — вернём в очередь.
// Отписка от напоминаний здесь не действует: это не новость, а просьба человека о его данных, и напоминание одно.
// Приватность №1: в письме и в логе — ни кто просит, ни о ком.
import type { RequestStore } from "@/lib/db/rod/requests";
import { PERSON_REQUEST } from "@/lib/rod/limits";
import type { PersonRequestService } from "@/lib/rod/requests";
import { isQuietHour } from "../lifecycle/rules";
import { MailError } from "../port";
import type { RodNoticeDeps } from "./run";

/** Первое письмо задержалось — напоминание не придёт следом за ним */
const DAY = 86_400_000;

export interface PersonRequestMailDeps extends Pick<RodNoticeDeps, "recipient" | "send" | "url" | "now" | "log"> {
  store: RequestStore;
  service: Pick<PersonRequestService, "overdue">;
}
export interface PersonRequestSummary {
  requests: number;
  /** Перешло к оператору */
  overdue: number;
  sent: number;
  skipped: number;
  retryLater: number;
  failed: number;
  cutOff: boolean;
}

export async function runPersonRequests(d: PersonRequestMailDeps, o: { maxSend: number; readLimit: number; deadline: number }): Promise<PersonRequestSummary> {
  const sum: PersonRequestSummary = { requests: 0, overdue: await d.service.overdue(o.readLimit), sent: 0, skipped: 0, retryLater: 0, failed: 0, cutOff: false };
  // ждут ответа владельца; после overdue() среди них нет ни просроченных, ни просьб о тех, кого в книге уже нет
  const open = (await d.store.unfinished(o.readLimit)).filter((r) => r.state === "open");
  sum.requests = open.length;
  for (const r of open) {
    const now = d.now().getTime();
    const what = !r.notified_at ? "notified_at" : !r.reminded_at && now >= Math.max(Date.parse(r.created_at) + PERSON_REQUEST.remindMs, Date.parse(r.notified_at) + DAY) ? "reminded_at" : null;
    if (!what || (what === "reminded_at" && isQuietHour(now))) continue;
    if (sum.sent >= o.maxSend || Date.now() >= o.deadline) return { ...sum, cutOff: true };
    const to = await d.recipient(r.family_id).catch(() => null);
    if (!to) {
      sum.skipped++; // некому писать: через неделю просьба всё равно у оператора
      continue;
    }
    if (!(await d.store.claim(r.id, what, d.now()))) continue;
    const kind = what === "notified_at" ? "person_request" : "person_request_reminder";
    try {
      await d.send("rod_notice", to, { kind, url: d.url() });
      sum.sent++;
    } catch (e) {
      const permanent = e instanceof MailError && e.kind !== "temporary";
      if (permanent) sum.failed++;
      else {
        sum.retryLater++;
        await d.store.release(r.id, what).catch(() => undefined);
      }
      d.log(`[mail] Род ${kind} книга ${r.family_id.slice(0, 8)}: ${e instanceof MailError ? e.kind : "ошибка"}${permanent ? "" : " — повтор позже"}`);
    }
  }
  return sum;
}
