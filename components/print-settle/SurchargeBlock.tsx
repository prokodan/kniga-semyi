// П7 (docs/v3/PRINT.md §7): блок «Доплата» в карточке заказа типографии. Просить можно до печати, одна открытая просьба на заказ; решаем мы, цена
// для семьи не меняется. Смотрят и сотрудники, и руководитель; команда в режиме просмотра видит без формы.
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { getT } from "@/lib/i18n/server";
import { printSettle, type Surcharge } from "@/lib/print/settle";
import { canAsk, REASON_MAX } from "@/lib/print/settle/store";
import type { PrintOrderStatus } from "@/lib/print/types";
import { askSurchargeAction } from "./actions";
import { SurchargeList } from "./SurchargeList";
import { say } from "./words";

interface Props {
  order: { id: string; status: PrintOrderStatus; currency: string | null };
  partner: { id: string; currency: string };
  /** Право писать (print_chat) */
  may: boolean;
  /** ?s= после отправки */
  note?: string | undefined;
}

export async function SurchargeBlock({ order, partner, may, note }: Props) {
  const { locale } = await getT();
  const w = say(locale);
  const items = await load(order.id, partner.id);
  if (!items) return null;
  const waiting = items.some((s) => s.status === "asked");
  const form = may && !waiting && canAsk(order.status);
  if (!form && !items.length && !note) return null;
  return (
    <section id="surcharge" className={CV3.card} aria-labelledby="surcharge-title" data-testid="surcharge">
      <h2 id="surcharge-title" className={CV3.h2}>
        {w("ask")}
      </h2>
      {note === "asked" ? (
        <p role="status" className="rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" data-testid="surcharge-note" data-note="asked">
          {w("n_asked")}
        </p>
      ) : note === "no" ? (
        <p role="alert" className={CV3.error} data-testid="surcharge-note" data-note="no">
          {w("n_no")}
        </p>
      ) : null}
      {items.length ? <SurchargeList items={items} w={w} locale={locale} /> : null}
      {waiting && canAsk(order.status) ? <p className="text-body-v3 text-ink-soft">{w("wait")}</p> : null}
      {form ? (
        <>
          <p className="text-body-v3 text-ink-soft">{w("ask_lead")}</p>
          <ActionForm action={askSurchargeAction} keep className="flex flex-col gap-3 sm:max-w-md" data-testid="surcharge-form">
            <input type="hidden" name="id" value={order.id} />
            <label className="flex flex-col gap-1 text-walnut">
              {w("amount", { currency: order.currency ?? partner.currency })}
              <input name="amount" required inputMode="decimal" maxLength={14} autoComplete="off" className={CV3.input} />
            </label>
            <label className="flex flex-col gap-1 text-walnut">
              {w("reason")}
              <textarea name="reason" required maxLength={REASON_MAX} className={`${CV3.input} min-h-28 py-3`} />
            </label>
            <SubmitButton busy="send" className={`${CV3.ghost} self-start`} data-testid="surcharge-send">
              {w("send")}
            </SubmitButton>
          </ActionForm>
        </>
      ) : null}
    </section>
  );
}

async function load(printOrderId: string, partnerId: string): Promise<Surcharge[] | null> {
  try {
    return (await printSettle()?.surcharges({ printOrderId, partnerId })) ?? null;
  } catch (e) {
    console.error("[print] доплаты:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}
