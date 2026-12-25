// Ц6 (флаг centers_v1, docs/v3/CENTERS.md §7.5, §12.5, §15): закрытие центра глазами команды. Работает — что произойдёт и «Начать закрытие»;
// закрывается — сколько осталось и «Отменить»; закрыт — передать семье книгу из закрытого хранения. Имён рассказчиков здесь нет: книга —
// номером. Имя и почту под точками видно только у того, кто сам просит книгу: иначе его не сверить с обращением.
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { authService, requestOrigin } from "@/lib/auth/server";
import { claimantOf, isLive, takePath } from "@/lib/centers/handover";
import { isOrgId } from "@/lib/centers/ids";
import { leavePlan } from "@/lib/centers/leave";
import { CENTER } from "@/lib/centers/settings";
import { requireCenterStore } from "@/lib/db/centers";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { REASON_CODES, REASON_RU } from "@/lib/privacy/config";
import { one, SuperShell, type Search } from "../../../_ui/SuperShell";
import { centersPage } from "../../_lib/gate";
import { closedAnswerAction, closedLinkAction, startLeaveAction, undoLeaveAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Закрытие центра · Книга семьи", robots: { index: false, follow: false } };

const day = (at: string, tz: string) => new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: tz }).format(new Date(at));

/** Зачем и по какому обращению — в каждой форме; для книги закрытого центра обращение обязательно. */
function Why({ id, ticket = false }: { id: string; ticket?: boolean }) {
  return (
    <>
      <input type="hidden" name="id" value={id} />
      <label className="flex flex-col gap-1">
        Зачем
        <select name="reason" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            Выберите причину
          </option>
          {REASON_CODES.map((c) => (
            <option key={c} value={c}>
              {REASON_RU[c]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        {ticket ? "Номер обращения семьи" : "Номер обращения, если есть"}
        <input name="ticket" required={ticket} maxLength={40} autoComplete="off" pattern="[A-Za-z0-9#\/._\-]{1,40}" className={inputCls} />
      </label>
    </>
  );
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Search }) {
  await centersPage("orgs_manage");
  const { id } = await params;
  const org = isOrgId(id) ? await requireCenterStore().org(id) : null;
  if (!org) notFound();
  const sp = await searchParams;
  const { left } = await requireHandoverStore().leaving(id);
  const plan = org.leaving_at ? leavePlan(org.leaving_at) : null;
  return (
    <SuperShell title={`Закрытие: ${org.name}`} ok={one(sp.ok)} err={one(sp.err)}>
      {org.status === "active" ? (
        <Section title="Что произойдёт">
          <ul className="flex list-disc flex-col gap-1 pl-5" data-testid="admin-leave-what">
            <li>Новые книги начать будет нельзя. Неиспользованные подарки и неоплаченные счета перестанут действовать сразу.</li>
            <li>
              {CENTER.leavingDays} дней центр передаёт книги семьям. Сейчас не передано: {left}.
            </li>
            <li>Потом непереданные книги закроются, показ и планшеты выключатся. Книги семей не изменятся.</li>
            <li>Отменить можно {CENTER.leavingUndoDays} дней.</li>
          </ul>
          <ActionForm action={startLeaveAction} className="flex flex-col gap-3" data-testid="admin-leave-form">
            <Why id={id} />
            <label className="flex flex-col gap-1">
              Название центра: {org.name}
              <input name="name" required maxLength={200} autoComplete="off" className={inputCls} />
            </label>
            <SubmitButton className={btnCls}>
              Начать закрытие
            </SubmitButton>
          </ActionForm>
        </Section>
      ) : org.status === "leaving" && plan ? (
        <Section title={`Центр закрывается ${day(plan.endsAt, org.tz)}`} hint={`Осталось передать книг: ${left}.`}>
          {plan.undoUntil ? (
            <ActionForm action={undoLeaveAction} className="flex flex-col gap-3" data-testid="admin-leave-undo">
              <p>Отменить можно до {day(plan.undoUntil, org.tz)}. Прежние подарочные ссылки и счета не вернутся.</p>
              <Why id={id} />
              <SubmitButton className={btnGhostCls}>
                Отменить закрытие
              </SubmitButton>
            </ActionForm>
          ) : (
            <p>Прошло больше {CENTER.leavingUndoDays} дней: отменить нельзя.</p>
          )}
        </Section>
      ) : org.status === "closed" ? (
        <Closed id={id} n={one(sp.book)} />
      ) : (
        <Notice tone="info">Центр ещё не работает: закрывать нечего. Заявку отклоняют в разделе «Заявки».</Notice>
      )}
    </SuperShell>
  );
}

async function Closed({ id, n }: { id: string; n?: string }) {
  const number = n && /^\d{1,6}$/.test(n) ? Number(n) : null;
  const book = number ? await requireCenterStore().closedBook(id, number) : null;
  const view = book?.family_id ? await requireHandoverStore().latest(id, book.family_id) : null;
  const live = view && isLive(view.row) ? view.row : null;
  const auth = authService();
  const who = live?.status === "waiting" ? await claimantOf(live, auth.ok ? auth.service : null) : null;
  const path = live?.status === "open" ? takePath(live.id) : null;
  return (
    <Section title="Передать книгу семье" hint="Центр закрыт. Семья пришла за книгой позже — ссылку делает и подтверждает команда. Номер книги и доказательства — в обращении.">
      <form className="flex flex-col gap-3" data-testid="admin-closed-find">
        <label className="flex flex-col gap-1">
          Номер книги
          <input name="book" required inputMode="numeric" pattern="\d{1,6}" defaultValue={number ?? ""} className={inputCls} />
        </label>
        <button type="submit" className={btnGhostCls}>
          Найти книгу
        </button>
      </form>
      {!number ? null : !book?.family_id ? (
        <Notice tone="info">Книги № {number} в закрытом хранении нет.</Notice>
      ) : who && live ? (
        <ActionForm action={closedAnswerAction} className="flex flex-col gap-3" data-testid="admin-closed-answer">
          <input type="hidden" name="book" value={number} />
          <input type="hidden" name="handover" value={live.id} />
          <p>
            Книгу № {number} хочет забрать: {who.name ?? "имя не указано"}, {who.email ?? "почта не читается"}. «Да» — книга сразу перейдёт этому человеку, вернуть её нельзя.
          </p>
          <Why id={id} ticket />
          <label className="flex min-h-12 items-center gap-3">
            <input type="checkbox" name="confirm" value="yes" className="size-6 shrink-0" />
            Я сверил имя и почту с обращением, это семья. Отметка нужна только для «Да»
          </label>
          <div className="flex flex-wrap gap-3">
            <SubmitButton name="yes" value="yes" className={btnCls}>
              Да, это семья
            </SubmitButton>
            <SubmitButton name="yes" value="no" className={btnGhostCls}>
              Нет, это не семья
            </SubmitButton>
          </div>
        </ActionForm>
      ) : (
        <>
          {path ? (
            <label className="flex flex-col gap-1">
              Ссылка для семьи, действует до {day(live!.expires_at, "Asia/Almaty")}
              <input readOnly value={`${requestOrigin(await headers()) ?? ""}${path}`} className={inputCls} data-testid="admin-closed-url" />
            </label>
          ) : null}
          <ActionForm action={closedLinkAction} className="flex flex-col gap-3" data-testid="admin-closed-link">
            <input type="hidden" name="book" value={number} />
            <p>Ссылка на 14 дней. Когда семья её откроет, вы один раз подтвердите, что это она.{path ? " Новая ссылка отменит прежнюю." : ""}</p>
            <Why id={id} ticket />
            <SubmitButton busy="create" className={btnCls}>
              Сделать ссылку для книги № {number}
            </SubmitButton>
          </ActionForm>
        </>
      )}
    </Section>
  );
}
