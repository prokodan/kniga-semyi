import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TaleBackLinks, TaleFontFaces, TaleHeading, TaleLead } from "@/components/tale/TaleBase";
import { TaleBook } from "@/components/tale/TaleBook";
import { canWriteHere } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { getT } from "@/lib/i18n/server";
import { flagFor } from "@/lib/source-flag";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { uiHasKorean } from "@/lib/pipeline/langs";
import { getTaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { paymentsV2 } from "@/lib/payments/server";
import { designV3For } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("tale.meta.tale2"), robots: { index: false, follow: false } };
}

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
  const tale = await getTaleView(view.family.id, "tale2", { token });
  const readOnly = !(await canWriteHere(token, view.family.id)); // #1965: читатель листает и скачивает PDF, писать и рисовать — семья
  const ko = uiHasKorean(familyShowLangs(view.family));
  const v3 = await designV3For(view.family);
  const { t } = await getT();
  const kicker = t(tale.access?.open ? "tale.kicker.tale2.open" : "tale.kicker.tale2.buy");
  const lead = t("tale.lead.tale2");
  // Ф2 (флаг payments_v2): покупка — на экране «Тариф и покупки»
  const book = (
    <TaleBook key="tale2" token={token} initial={tale} readOnly={readOnly} v3={v3} {...(paymentsV2() ? { buyHref: `/checkout/${token}/plan#tale`, shop: true } : { buyHref: `/extras/${token}#tale` })} />
  );

  // #1227 (флаг design_v3): шапка и кнопки v3; книжка и действия — те же. Без флага — разметка ниже, как была
  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} width="narrow" eyebrow={kicker} title={t("tale.tale2.title")} lead={<TaleLead set="tale2" ko={ko ? "동화" : null} lead={lead} />}>
        <TaleFontFaces set="tale2" />
        {book}
        <TaleBackLinks token={token} v3 />
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <TaleHeading
        set="tale2"
        kicker={kicker}
        title={t("tale.tale2.title")}
        ko={ko ? "동화" : null}
        lead={lead}
      />

      {book}

      <TaleBackLinks token={token} />
    </main>
  );
}
