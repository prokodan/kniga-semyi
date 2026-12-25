// S2d (флаг accounts_v1): очереди кабинета. RefundQueue — «Деньги» (/admin/families?view=money, 3А): заявки семей на возврат (вернуть — тем же действием, что
// «Вернуть заказ» в карточке, причина «просьба семьи»). DeletionQueue — «Семьи»: запланированные удаления (отменить по обращению). Без имён:
// короткий id семьи, № заказа, сумма, код причины, даты.
import { formatKzt } from "@/lib/payments/plans";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { Confirm } from "@/components/admin/Confirm";
import type { RefundQueueRow } from "../_lib/refund-queue";
import { FAMILY_DELETED } from "@/lib/payments/store";
import { deleteOnFor } from "@/lib/jobs/cabinet/service";
import { REFUND_REQUEST_RU } from "@/app/account/_lib/labels";

type Action = (fd: FormData) => void | Promise<void>;

const date = (iso: string | Date) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
/** 3А: очереди живут и вне «Всех семей» — карточка семьи может быть за «Показать ещё», ?family= её закрепляет. */
export const familyHref = (id: string) => `/admin/families?family=${id.slice(0, 8)}#family-${id}`;
const btn = "flex min-h-12 items-center rounded-button border px-4 text-sm";

export function RefundQueue({ refunds, returnTo, refundAction }: { refunds: RefundQueueRow[]; returnTo: string; refundAction: Action }) {
  return (
    <section id="requests" className="flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Возвраты" data-testid="admin-refund-queue">
      <h2 className="font-serif text-lg">Возвраты ({refunds.length})</h2>
      {refunds.length === 0 ? (
        <p className="text-muted">Заявок на возврат нет.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {refunds.map((r) => (
            <li key={r.order_id} className="flex flex-col gap-2 rounded-card bg-paper-deep p-3" data-refund-request={r.number}>
              <p>
                Заказ <b>№ {r.number}</b> ·{" "}
                {r.family_id ? (
                  <>
                    семья <a className="font-mono underline" href={familyHref(r.family_id)}>{r.family_id.slice(0, 8)}</a>
                  </>
                ) : (
                  <span className="text-muted" data-testid="refund-family-deleted">
                    книга удалена — вернуть по № заказа
                  </span>
                )}{" "}
                ·{" "}
                {formatKzt(r.amount_kzt)} {r.mode === "demo" ? <span className="text-muted">(демо)</span> : null} · заявка {date(r.requested_at)}
                {r.reason ? ` · ${REFUND_REQUEST_RU[r.reason as keyof typeof REFUND_REQUEST_RU] ?? (r.reason === FAMILY_DELETED ? "оплата пришла, когда семья уже удалена" : r.reason)}` : ""}
              </p>
              {r.refundedKzt > 0 ? (
                <p>
                  Уже вернули {formatKzt(r.refundedKzt)}, осталось <b>{formatKzt(r.leftKzt)}</b>.
                </p>
              ) : null}
              <p className="text-muted">Правило (черновик, юрист): 14 дней полностью, если книга не собрана; печать — до передачи в типографию.</p>
              {r.broken ? (
                <p className="text-danger">Сумма возврата не посчиталась. Обновите страницу.</p>
              ) : (
                <Confirm
                  action={refundAction}
                  fields={{ return: returnTo, order: r.order_id, reason: r.reason === "duplicate" ? "duplicate" : "family_request", left: String(r.leftKzt) }}
                  label={r.refundedKzt > 0 ? `Вернуть остаток ${formatKzt(r.net?.returnKzt ?? r.leftKzt)}` : `Вернуть ${formatKzt(r.net?.returnKzt ?? r.leftKzt)}`}
                  question={
                    <p>
                      {r.net
                        ? `Вернём ${formatKzt(r.net.returnKzt)}, удержим ${formatKzt(r.net.withheldKzt)}: на столько дешевле куплена вторая книга${r.net.second ? ` (заказ № ${r.net.second})` : ""}. `
                        : `Вернём семье ${formatKzt(r.leftKzt)}. `}
                      {r.family_id ? `То, что куплено в заказе № ${r.number}, у семьи закроется. ` : ""}Отменить возврат нельзя.
                    </p>
                  }
                  yes="Да, вернуть деньги"
                  busy="send"
                >
                  {r.net ? (
                    <label className="flex min-h-12 items-center gap-2">
                      <input type="checkbox" name="net" value="yes" required className="size-6 shrink-0" />
                      Вычет проверил
                    </label>
                  ) : null}
                </Confirm>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DeletionQueue({ deletions, returnTo, cancelAction }: { deletions: { family_id: string; at: string; by: string | null }[]; returnTo: string; cancelAction: Action }) {
  return (
    <section id="requests" className="flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Удаления" data-testid="admin-deletion-queue">
      <h2 className="font-serif text-lg">Удаления по просьбе семьи ({deletions.length})</h2>
      {deletions.length === 0 ? (
        <p className="text-muted">Запланированных удалений нет.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {deletions.map((x) => (
            <li key={x.family_id} className="flex flex-wrap items-center gap-2 rounded-card bg-paper-deep p-3" data-deletion={x.family_id.slice(0, 8)}>
              <span>
                семья <a className="font-mono underline" href={`#family-${x.family_id}`}>{x.family_id.slice(0, 8)}</a> · запрошено {date(x.at)} (
                {x.by === "operator" ? "оператор" : "владелец"}) · удалим {date(deleteOnFor(x.at))}
              </span>
              <ActionForm action={cancelAction} className="ml-auto">
                <input type="hidden" name="return" value={returnTo} />
                <input type="hidden" name="family" value={x.family_id} />
                <SubmitButton busy="wait" className={`${btn} border-line bg-paper`}>
                  Отменить удаление
                </SubmitButton>
              </ActionForm>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
