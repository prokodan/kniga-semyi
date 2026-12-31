// П7: доплаты одного заказа в карточке админки. Видит только команда с print_money; нет просьб — нет и блока.
import { Section } from "@/components/admin/ui";
import { decideSurchargeAction } from "@/app/admin/print/surcharges/actions";
import { printSettle } from "@/lib/print/settle";
import { quiet } from "@/lib/print/settle/gate";
import { NeedCode, SurchargeCard } from "./admin";

export async function AdminOrderSurcharges({ orderId, fresh }: { orderId: string; fresh: boolean }) {
  const settle = printSettle();
  const got = settle ? await quiet("доплаты заказа", async () => ({ items: await settle.surcharges({ printOrderId: orderId }), names: await settle.names() })) : null;
  if (!got?.items.length) return null;
  const back = `/admin/print/orders/${orderId}`;
  return (
    <Section id="surcharge" title="Доплаты" hint="Партнёр просит до начала печати. Решаем мы, цена для семьи не меняется.">
      {got.items.some((s) => s.status === "asked") ? <NeedCode next={back} fresh={fresh} what="Чтобы ответить" /> : null}
      <ul className="flex flex-col" data-testid="order-surcharges">
        {got.items.map((s) => (
          <SurchargeCard key={s.id} s={s} partner={got.names.get(s.partnerId ?? "") ?? "Типография"} fresh={fresh} action={decideSurchargeAction} back={back} />
        ))}
      </ul>
    </Section>
  );
}
