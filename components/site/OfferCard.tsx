// S2е: одна карточка «что продаём и за сколько» — для /pricing и для витрины на главной. Цена приходит готовой.
import { cardCls } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { phrase } from "@/lib/i18n/phrases";
import { formatKzt } from "@/lib/payments/plans";

export interface OfferView {
  id: string;
  title: string;
  note: string;
  priceKzt: number;
  /** «/год», «/мес» */
  per?: string;
  /** «скоро» — видно цену, купить пока нельзя */
  soon?: boolean;
}

export async function OfferCard({ offer }: { offer: OfferView }) {
  const { locale, t } = await getT();
  return (
    <li className={cardCls("paper", "md", "site-rise flex flex-col gap-1")} data-offer={offer.id}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="font-serif text-xl">{phrase(locale, offer.title)}</h3>
        <p className="text-lg font-semibold">
          {offer.priceKzt > 0 ? `${formatKzt(offer.priceKzt)}${phrase(locale, offer.per) ?? ""}` : t("offer.gift")}
        </p>
      </div>
      <p className="text-ink-soft">{phrase(locale, offer.note)}</p>
      {offer.soon && (
        <p className="mt-1 w-fit rounded-button border border-line bg-paper-deep px-3 py-1 text-sm text-ink-soft">{t("offer.soonBadge")}</p>
      )}
    </li>
  );
}
