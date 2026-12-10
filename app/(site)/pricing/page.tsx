import type { Metadata } from "next";
import { OfferCard, type OfferView } from "@/components/site/OfferCard";
import { siteOffers } from "@/components/site/offers";
import { pageMeta } from "@/components/site/seo";
import { buttonCls, MAIN } from "@/components/ui";
import Link from "next/link";

// S2е (флаг landing_v3): цены — из каталога и прайса (lib/payments), один компонент OfferCard. Это витрина: оплата — на /start и в книге.
export const metadata: Metadata = pageMeta({
  title: "Цены",
  description: "Сколько стоит «Книга семьи»: цифровая книга, печатное издание, дополнения. Цены в тенге.",
  path: "/pricing",
});

function Group({ title, note, items }: { title: string; note?: string; items: OfferView[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h2 className="font-serif text-3xl">{title}</h2>
      {note && <p className="text-ink-soft">{note}</p>}
      <ul className="flex flex-col gap-3">
        {items.map((o) => (
          <OfferCard key={o.id} offer={o} />
        ))}
      </ul>
    </section>
  );
}

export default async function PricingPage() {
  const offers = await siteOffers();
  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="font-serif text-4xl leading-tight">Цены</h1>
        <p className="text-elder text-ink-soft">Платите только за ту книгу, которую хотите сохранить. Цены указаны в тенге.</p>
      </header>
      <Group title="Цифровая книга" note="Книга в PDF и QR-коды с живым голосом к главам." items={offers.digital} />
      <Group title="Печатная книга" note="Настоящая книга в руки — с цифровой версией." items={offers.print} />
      <Group title="Дополнения" items={offers.extras} />
      <Group title="Скоро" note="Эти возможности ещё готовятся: цену видно заранее, купить пока нельзя." items={offers.soon} />
      {offers.secondBookPct !== null && (
        <p className="text-ink-soft">Вторая книга для семьи — со скидкой {offers.secondBookPct}%.</p>
      )}
      <section className="flex flex-col gap-3 pb-4">
        <Link href="/start" className={buttonCls("primary", "lg", `${MAIN} w-full sm:w-fit`)}>
          Создать книгу семьи
        </Link>
        <p className="text-sm text-muted">Начать книгу можно без регистрации.</p>
      </section>
    </>
  );
}
