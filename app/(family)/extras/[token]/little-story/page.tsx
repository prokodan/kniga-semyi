import type { Metadata } from "next";
import { TaleBackLinks, TaleFontFaces, TaleHeading, TaleLead } from "@/components/tale/TaleBase";
import { TaleBook } from "@/components/tale/TaleBook";
import { canWriteHere } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { getT } from "@/lib/i18n/server";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { uiHasKorean } from "@/lib/pipeline/langs";
import { getTaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { designV3For } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("tale.meta.little"), robots: { index: false, follow: false } };
}

// /extras/<token>/little-story — «История семьи для самых маленьких» (#532, docs/v2/TALES.md §5).
// ПОДАРОК семье: открывается бесплатно, когда книга записана целиком (lib/book/complete.ts); до этого — сколько осталось,
// без давления. Настоящая история рассказчика простыми словами, 4 страницы; одна перегенерация «Написать заново».
// Шрифты — Pangolin + Gaegu (те же, что в PDF).
export default async function LittleStoryPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/extras/${token}/little-story`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const tale = await getTaleView(view.family.id, "little", { token });
  const readOnly = !(await canWriteHere(token, view.family.id)); // #1965: читатель листает и скачивает PDF, писать и рисовать — семья
  const ko = uiHasKorean(familyShowLangs(view.family));
  const { t } = await getT();
  const kicker = t("tale.kicker.little");
  const lead = t("tale.lead.little");

  // #1227 (флаг design_v3): шапка и кнопки v3; книжка и действия — те же. Без флага — разметка ниже, как была
  if (await designV3For(view.family)) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />}
        width="narrow"
        eyebrow={kicker}
        title={t("tale.little.title")}
        lead={<TaleLead set="little" ko={ko ? "가장 어린 손주를 위한 이야기" : null} lead={lead} />}
      >
        <TaleFontFaces set="little" />
        <TaleBook key="little" token={token} initial={tale} readOnly={readOnly} v3 />
        <TaleBackLinks token={token} v3 />
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <TaleHeading
        set="little"
        kicker={kicker}
        title={t("tale.little.title")}
        ko={ko ? "가장 어린 손주를 위한 이야기" : null}
        lead={lead}
      />

      <TaleBook key="little" token={token} initial={tale} readOnly={readOnly} />

      {/* D1: «назад» — к «Сказкам и историям» */}
      <TaleBackLinks token={token} />
    </main>
  );
}
