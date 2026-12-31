// S3d (#1015, #1005; флаг payments_v2): печать на странице «Печать» — оплаченные заказы печати и отметки оператора
// «Передано в типографию» → «Отправлено семье». После первой отметки семья не может вернуть печать и удалить книгу.
// 2А (#1910): кому и куда отправить — кнопкой «Показать адрес» (запись в журнал доступа); «Вручена» стирает адрес.
// П6 (флаг print_partners_v1): у заказа есть заказ печати в общей очереди (led) — отметки там, здесь адрес и ссылка.
// Без имён: № заказа, короткий id семьи, позиции каталога, даты.
import Link from "next/link";
import { formatKzt } from "@/lib/payments/plans";
import { NEXT_PRINT_STAGE, PRINT_STATUS_RU, printStatusOf } from "@/lib/payments/print";
import type { OrderRow } from "@/lib/payments/store";
import type { PrintOrderRow } from "@/lib/print/orders";
import { Confirm } from "@/components/admin/Confirm";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { familyHref } from "./CabinetQueue";
import { PrintAddress } from "./PrintAddress";

type Action = (fd: FormData) => void | Promise<void>;

const date = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)) : "—";
const btn = "flex min-h-12 items-center rounded-button border px-4 text-sm";

type Props = { orders: OrderRow[]; withAddress: readonly string[]; led?: ReadonlyMap<string, PrintOrderRow>; returnTo: string; stageAction: Action; deliveredAction: Action };

export function PrintQueue({ orders, withAddress, led, returnTo, stageAction, deliveredAction }: Props) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Печать" data-testid="admin-print-queue">
      <h2 className="font-serif text-lg">Заказы семей ({orders.length})</h2>
      <p className="text-muted">
        Отметьте, когда книга ушла в типографию: после этого семья не сможет вернуть деньги за печать (кроме брака) и удалить книгу, пока она
        печатается. Когда отправите — «Отправлено семье», когда книга дойдёт — «Вручена»: адрес доставки сотрётся. Не отметили — сотрётся сам через
        30 дней после отправки. Вернули часть денег и не отправили книгу — через 60 дней.
      </p>
      {orders.length === 0 ? (
        <p className="text-muted">Оплаченной печати, которую нужно отметить, нет.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {orders.map((o) => {
            const st = printStatusOf(o);
            const own = led?.get(o.id);
            const next = st && !own ? NEXT_PRINT_STAGE[st] : undefined;
            const address = withAddress.includes(o.id);
            return (
              <li key={o.id} className="flex flex-col gap-2 rounded-card bg-paper-deep p-3" data-print-order={o.number} data-print-status={st ?? ""}>
                <p>
                  Заказ <b>№ {o.number}</b> · семья{" "}
                  <a className="font-mono underline" href={familyHref(o.family_id)}>
                    {o.family_id.slice(0, 8)}
                  </a>{" "}
                  · {o.items.filter((l) => l.sku.startsWith("book.print.")).map((l) => l.title).join(", ")} · {formatKzt(o.amount_kzt)}
                  {o.mode === "demo" ? <span className="text-muted"> (демо)</span> : null} · оплачен {date(o.paid_at)}
                </p>
                <p>
                  Статус: <b>{st ? PRINT_STATUS_RU[st] : "—"}</b>
                  {o.print_stage_at ? <span className="text-muted"> · отмечено {date(o.print_stage_at)}</span> : null}
                </p>
                {address ? <PrintAddress order={o.id} /> : <p className="text-danger" data-testid="print-no-address">Адреса нет. Семья может указать его в кабинете книги.</p>}
                {own ? (
                  <Link href={`/admin/print/orders/${own.id}`} className={`${btn} self-start border-line`} data-testid="print-led" data-order={own.number}>
                    Открыть заказ печати № {own.number}
                  </Link>
                ) : null}
                {own?.status === "delivered" && address ? (
                  <Confirm action={deliveredAction} fields={{ return: returnTo, order: o.id }} label="Стереть адрес" question={<p>Книга у семьи, адрес больше не нужен. Вернуть его нельзя: если книгу придётся перепечатать, семья укажет адрес снова.</p>} yes="Да, стереть" busy="save" />
                ) : null}
                {st === "shipped" && !own ? (
                  <Confirm action={deliveredAction} fields={{ return: returnTo, order: o.id }} label="Вручена" question={<p>Адрес доставки сотрётся, вернуть его нельзя. Книга точно у семьи?</p>} yes="Да, вручена" busy="save" />
                ) : null}
                {next?.to === "sent_to_print" ? (
                  <Confirm
                    action={stageAction}
                    fields={{ return: returnTo, order: o.id, stage: next.to }}
                    label={next.label}
                    question={<p>После этого семья не сможет вернуть деньги за печать (кроме брака) и удалить книгу, пока она печатается. Отменить отметку нельзя.</p>}
                    yes="Да, книга в типографии"
                    busy="save"
                  />
                ) : next ? (
                  <ActionForm action={stageAction}>
                    <input type="hidden" name="return" value={returnTo} />
                    <input type="hidden" name="order" value={o.id} />
                    <input type="hidden" name="stage" value={next.to} />
                    <SubmitButton busy="save" className={`${btn} border-ink bg-ink text-paper`}>
                      {next.label}
                    </SubmitButton>
                  </ActionForm>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
