// /admin/rod-requests — Р5е (флаг rod_v1, docs/v3/ROD.md §10.5): просьбы «уберите меня» из древа родни. Человек скрыт от Рода уже в
// момент просьбы; здесь — что осталось сделать нам. Имён и контактов нет: номер просьбы, короткий id книги, сроки. Вход — /admin.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, btnCls, Card, fmtTime, Notice } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { rodBuilt } from "@/lib/rod/shown";
import { allowed, requireActor } from "@/lib/authz/server";
import { isAdminConfigured } from "../ai/_lib/session";
import { loadRequests } from "./_lib/load";
import { daysLeft, requestView, sortRequests } from "./_lib/view";
import { personRequestAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Просьбы «уберите меня» · админка · Книга семьи", robots: { index: false, follow: false } };

export default async function RodRequestsPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  if (!rodBuilt()) notFound();
  if (!isAdminConfigured() || !(await requireActor("staff", { action: "service_view" }).then(() => true, () => false))) redirect("/admin");
  const sp = await searchParams;
  const { rows, broken } = await loadRequests();
  const now = new Date();
  const canOpen = await allowed("staff", { action: "open_grant" });
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">Просьбы «уберите меня»</h1>
        </div>
      </header>
      {sp.ok ? <Notice tone="ok">{sp.ok}</Notice> : null}
      {sp.err ? <Notice tone="err">{sp.err}</Notice> : null}
      <Notice tone="info">
        Человек скрыт от родни сразу, в момент просьбы. Кто просил, мы не храним: если он написал нам сам, его контакт — в том письме. Пока просьба не закрыта, владелец не может
        снова показать человека родне.
      </Notice>
      {broken.length ? <Notice tone="err">Не прочитан регион: {broken.join(", ")}. Список неполный.</Notice> : null}
      {rows.length === 0 && !broken.length ? <p className="rounded-card bg-paper-deep p-5 text-center text-ink-soft">Просьб пока нет.</p> : null}
      {rows.length > 0 ? (
        <ul className="flex flex-col gap-3" data-testid="rod-requests">
          {sortRequests(rows).map((r) => {
            const v = requestView(r, now, { canOpen });
            return (
              <li key={r.id} data-testid="rod-request">
                <Card>
                  <p className="text-sm text-muted">
                    № <span className="font-mono">{r.id.slice(0, 8)}</span> · книга{" "}
                    <Link className="font-mono underline" href={`/admin/families?family=${r.family_id.slice(0, 8)}#family-${r.family_id}`}>
                      {r.family_id.slice(0, 8)}
                    </Link>{" "}
                    · {r.region} · {fmtTime(r.created_at)}
                  </p>
                  <p className="font-semibold">{v.title}</p>
                  <p className="text-ink-soft">{v.hint}</p>
                  {v.access ? (
                    <Link href={v.access} className="flex min-h-12 items-center underline">
                      Открыть данные семьи
                    </Link>
                  ) : null}
                  <p className="text-sm">
                    {r.answered_at ? (
                      <Badge tone="ok">Просившему ответили {fmtTime(r.answered_at)}</Badge>
                    ) : (
                      <Badge tone={v.late ? "over" : "info"}>{v.late ? "Срок ответа просившему прошёл" : `Ответить просившему: осталось дней — ${daysLeft(v.answerBy, now)}`}</Badge>
                    )}
                  </p>
                  {v.canAnswer || v.canClose ? (
                    <div className="flex flex-wrap items-start gap-2">
                      {v.canAnswer ? (
                        <ActionForm action={personRequestAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <input type="hidden" name="family" value={r.family_id} />
                          <input type="hidden" name="region" value={r.region} />
                          <input type="hidden" name="act" value="answered" />
                          <SubmitButton busy="save" className={btnCls}>
                            Ответили просившему
                          </SubmitButton>
                        </ActionForm>
                      ) : null}
                      {v.canClose ? (
                        <Confirm
                          action={personRequestAction}
                          label="Закрыть просьбу"
                          question="Просьба уйдёт из очереди, открыть её снова нельзя. Закрывайте, когда всё сделано или просьба ошибочная."
                          yes="Да, закрыть"
                          busy="save"
                          fields={{ id: r.id, family: r.family_id, region: r.region, act: "closed" }}
                        />
                      ) : null}
                    </div>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      ) : null}
    </main>
  );
}
