// S2d (флаг accounts_v1): очередь кабинета в /admin/families — заявки семей на возврат (вернуть — тем же действием, что
// «Вернуть заказ» в карточке, причина «просьба семьи») и запланированные удаления (отменить по обращению). Без имён:
// короткий id семьи, № заказа, сумма, код причины, даты.
import { formatKzt } from "@/lib/payments/plans";
import { Confirm } from "@/components/admin/Confirm";
import type { RefundQueueRow } from "../_lib/refund-queue";
import { FAMILY_DELETED } from "@/lib/payments/store";
import { deleteOnFor } from "@/lib/jobs/cabinet/service";
import { REFUND_REQUEST_RU } from "@/app/account/_lib/labels";

type Action = (fd: FormData) => void | Promise<void>;

const date = (iso: string | Date) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const btn = "flex min-h-12 items-center rounded-button border px-4 text-sm";

export function CabinetQueue({
  refunds,
  deletions,
  returnTo,
  refundAction,
  cancelAction,
}: {
  refunds: RefundQueueRow[];
  deletions: { family_id: string; at: string; by: string | null }[];
  returnTo: string;
  refundAction: Action;
  cancelAction: Action;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Заявки из кабинета" data-testid="admin-cabinet-queue">
      <h2 className="font-serif text-lg">Заявки из кабинета</h2>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Возвраты ({refunds.length})</h3>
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
                      семья <a className="font-mono underline" href={`#family-${r.family_id}`}>{r.family_id.slice(0, 8)}</a>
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
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Удаления ({deletions.length})</h3>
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
                <form action={cancelAction} className="ml-auto">
                  <input type="hidden" name="return" value={returnTo} />
                  <input type="hidden" name="family" value={x.family_id} />
                  <button type="submit" className={`${btn} border-line bg-paper`}>
                    Отменить удаление
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
