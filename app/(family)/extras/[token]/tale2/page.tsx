import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TaleBackLinks, TaleHeading } from "@/components/tale/TaleBase";
import { TaleBook } from "@/components/tale/TaleBook";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { uiHasKorean } from "@/lib/pipeline/langs";
import { getTaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { paymentsV2 } from "@/lib/payments/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи · сказка", robots: { index: false, follow: false } };

// /extras/<token>/tale2 — «Сказка» (бывшая «Сказка 2.0»; флаг tales_v2; #532, docs/v2/TALES.md §4). ОТДЕЛЬНАЯ ПОКУПКА (демо-оплата):
// до порога (12 историй из 4 разделов) — прогресс; после порога, пока книга не записана целиком, — совет подождать, но
// купить уже можно; сказка пишется только после покупки (до неё ни одного вызова ИИ). Одна перегенерация «Написать заново».
// Шрифты — Kurale + Gowun Batang (те же, что в PDF). Флаг выключен — на страницу допов.
export default async function Tale2Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/extras/${token}/tale2`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const ctx = { familyId: view.family.id, labs: view.family.labs, source: view.family.source };
  if (!flagFor("tales_v2", ctx)) redirect(`/extras/${token}`);
  // D1: покупка — только в допах («Оформить в допах →»), «назад» — к «Сказкам и историям»
  const tale = await getTaleView(view.family.id, "tale2");
  const ko = uiHasKorean(familyBookLangs(view.family));

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <TaleHeading
        set="tale2"
        kicker={tale.access?.open ? "Оформлено · детям от 4–5 лет" : "Отдельная покупка · детям от 4–5 лет"}
        title="Сказка"
        ko={ko ? "동화" : null}
        lead="Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления."
      />

      {/* Ф2 (флаг payments_v2): покупка — на экране «Тариф и покупки» */}
      <TaleBook key="tale2" token={token} initial={tale} {...(paymentsV2() ? { buyHref: `/checkout/${token}/plan#tale`, shop: true } : { buyHref: `/extras/${token}#tale` })} />

      <TaleBackLinks token={token} />
    </main>
  );
}
