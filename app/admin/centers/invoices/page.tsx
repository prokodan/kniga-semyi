// Ц7 (флаг centers_v1, docs/v3/CENTERS.md §8.3, §12.5): счета центров и «Оплачено». Смотреть может команда, отметить — суперадмин со свежим
// кодом. Перед нажатием видно, что и на чьём балансе появится. Отмена счёта — у руководителя центра.
import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { btnCls, btnGhostCls, inputCls, Notice, Section } from "@/components/admin/ui";
import { ActionForm, RepeatKey, SubmitButton } from "@/components/ui/form";
import { StatusChip } from "@/components/center/StatusChip";
import { STATUS } from "@/lib/centers/status";
import { unitsOf } from "@/lib/centers/units";
import { unitsRu } from "@/lib/centers/units-ru";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { requireMoneyStore, type TeamInvoice } from "@/lib/db/centers/money";
import { makeT } from "@/lib/i18n/translate";
import { formatKzt } from "@/lib/payments/plans";
import { one, SuperShell, type Search } from "../../_ui/SuperShell";
import { centersPage } from "../_lib/gate";
import { adjustAction, paidAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Счета центров · центры · Книга семьи", robots: { index: false, follow: false } };

const day = (at: string) => new Intl.DateTimeFormat("ru", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Almaty" }).format(new Date(at));
const t = makeT("ru");

function Invoice({ i, canPay }: { i: TeamInvoice; canPay: boolean }) {
  return (
    <li className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4" data-invoice={i.status}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">
          Счёт № {i.number} · {i.orgName}
        </h3>
        <span className="text-lg font-semibold">{formatKzt(i.total_kzt)}</span>
      </div>
      <StatusChip status={STATUS.invoice[i.status]} t={t} />
      <p className="text-ink-soft">
        {unitsRu(unitsOf(i.lines))} · от {day(i.created_at)}
        {i.demo ? " · демо-счёт" : ""}
      </p>
      {i.status === "issued" && canPay ? (
        <details data-testid="invoice-pay">
          <summary className="flex min-h-12 cursor-pointer items-center underline underline-offset-4">Отметить оплату</summary>
          <ActionForm action={paidAction} className="flex flex-col gap-3 pt-2">
            <input type="hidden" name="id" value={i.id} />
            <p>
              {unitsRu(unitsOf(i.lines))} появятся на балансе центра «{i.orgName}». Руководителю уйдёт письмо. Кнопкой это не отменить: только исправлением баланса ниже.
            </p>
            <SubmitButton busy="save" className={btnCls}>
              Оплачено
            </SubmitButton>
          </ActionForm>
        </details>
      ) : null}
    </li>
  );
}

export default async function Page({ searchParams }: { searchParams: Search }) {
  const staff = await centersPage("orgs_view");
  const sp = await searchParams;
  const store = requireMoneyStore();
  const [waiting, all, orgs] = await Promise.all([store.teamInvoices("issued", 100), store.teamInvoices(null, 50), requireDeskStore().allOrgs()]);
  const rest = all.filter((i) => i.status !== "issued");
  const canPay = staff.kind === "superadmin";
  const payers = orgs.filter((o) => o.billing === "balance" && (o.status === "active" || o.status === "leaving"));
  return (
    <SuperShell title="Счета центров" ok={one(sp.ok)} err={one(sp.err)}>
      <Section title="Ждут оплаты" hint="Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом.">
        {waiting.length ? (
          <ul className="flex flex-col gap-3" data-testid="invoices-waiting">
            {waiting.map((i) => (
              <Invoice key={i.id} i={i} canPay={canPay} />
            ))}
          </ul>
        ) : (
          <Notice tone="info">Счетов в ожидании нет. Счёт получает руководитель центра в кабинете: «Баланс» → «Купить книги».</Notice>
        )}
        {!canPay && waiting.length > 0 ? <p className="text-sm text-ink-soft">Отметить оплату может только суперадмин.</p> : null}
      </Section>

      {rest.length > 0 && (
        <Section title="Оплаченные и отменённые">
          <ul className="flex flex-col gap-3" data-testid="invoices-done">
            {rest.map((i) => (
              <Invoice key={i.id} i={i} canPay={false} />
            ))}
          </ul>
        </Section>
      )}

      {canPay && payers.length > 0 && (
        <Section title="Изменить баланс" hint="Подарить книги или исправить ошибку. Центр увидит это в истории баланса.">
          <details>
            <summary className="flex min-h-12 cursor-pointer items-center underline underline-offset-4">Открыть форму</summary>
            <ActionForm action={adjustAction} className="flex flex-col gap-3 pt-2" data-testid="balance-adjust">
              <RepeatKey value={randomUUID()} />
              <label className="flex flex-col gap-1">
                Центр
                <select name="org" required defaultValue="" className={inputCls}>
                  <option value="" disabled>
                    Выберите центр
                  </option>
                  {payers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                Что
                <select name="unit" defaultValue="book" className={inputCls}>
                  <option value="book">Книги</option>
                  <option value="print">Печатные книги</option>
                  <option value="audio">Аудиокниги</option>
                  <option value="tale">Сказки</option>
                  <option value="lang">Языки книги</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                Почему меняем
                <select name="kind" defaultValue="grant" className={inputCls}>
                  <option value="grant">Подарок центру</option>
                  <option value="correct">Исправление ошибки</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                Сколько (убавить — со знаком минус)
                <input name="n" required inputMode="text" pattern="[+\-−]?\d{1,3}" autoComplete="off" className={inputCls} />
              </label>
              <label className="flex flex-col gap-1">
                Причина, без имён и телефонов
                <input name="reason" required maxLength={200} autoComplete="off" className={inputCls} />
              </label>
              <p className="text-ink-soft">Баланс изменится сразу. Ниже нуля он не опустится.</p>
              <SubmitButton busy="save" className={btnGhostCls}>
                Изменить баланс
              </SubmitButton>
            </ActionForm>
          </details>
        </Section>
      )}
    </SuperShell>
  );
}
