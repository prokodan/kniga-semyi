import "server-only";
// S4 (#1167): «Книга создана» — сразу. Книга стала книгой аккаунта (привязка владельца) → в очередь одно задание на эту книгу;
// остальные письма «по пути семьи» собирает почасовой запуск. Без флага, без jobs_v2 или без базы очереди — ничего (час подождёт).
// Идемпотентность двойная: key задания и отметка (аккаунт, книга, тип) в mail_lifecycle.
import { flag } from "@/lib/flags";
import { enqueueJob, jobsOn } from "@/lib/jobs/client";

export const LIFECYCLE_JOB = "mail.lifecycle";

export function kickLifecycle(familyId: string): void {
  if (!flag("mail_lifecycle") || !jobsOn()) return;
  void enqueueJob({ kind: LIFECYCLE_JOB, key: `${LIFECYCLE_JOB}:now:${familyId}`, payload: { family: familyId }, maxAttempts: 1 }).catch(() => undefined);
}
