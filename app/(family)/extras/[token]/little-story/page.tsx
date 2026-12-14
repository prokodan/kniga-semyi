import type { Metadata } from "next";
import { TaleBackLinks, TaleFontFaces, TaleHeading, TaleLead } from "@/components/tale/TaleBase";
import { TaleBook } from "@/components/tale/TaleBook";
import { getFamilyByToken } from "@/lib/db/access";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { uiHasKorean } from "@/lib/pipeline/langs";
import { getTaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { designV3For } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи · история для самых маленьких", robots: { index: false, follow: false } };

// /extras/<token>/little-story — «История семьи для самых маленьких» (#532, docs/v2/TALES.md §5).
// ПОДАРОК семье: открывается бесплатно, когда книга записана целиком (lib/book/complete.ts); до этого — сколько осталось,
// без давления. Настоящая история рассказчика простыми словами, 4 страницы; одна перегенерация «Написать заново».
// Шрифты — Pangolin + Gaegu (те же, что в PDF).
export default async function LittleStoryPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/extras/${token}/little-story`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const tale = await getTaleView(view.family.id, "little");
  const ko = uiHasKorean(familyBookLangs(view.family));
  const kicker = "Подарок · малышам от 2–3 лет";
  const lead =
    "Наш подарок вашей семье за книгу, записанную целиком: настоящая история из книги простыми словами — 4 страницы с картинками, чтобы читать вслух малышам от 2–3 лет.";

  // #1227 (флаг design_v3): шапка и кнопки v3; книжка и действия — те же. Без флага — разметка ниже, как была
  if (await designV3For(view.family)) {
    return (
      <FamilyScreen
        width="narrow"
        eyebrow={kicker}
        title="История для самых маленьких"
        lead={<TaleLead set="little" ko={ko ? "가장 어린 손주를 위한 이야기" : null} lead={lead} />}
      >
        <TaleFontFaces set="little" />
        <TaleBook key="little" token={token} initial={tale} v3 />
        <TaleBackLinks token={token} v3 />
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <TaleHeading
        set="little"
        kicker={kicker}
        title="История для самых маленьких"
        ko={ko ? "가장 어린 손주를 위한 이야기" : null}
        lead={lead}
      />

      <TaleBook key="little" token={token} initial={tale} />

      {/* D1: «назад» — к «Сказкам и историям» */}
      <TaleBackLinks token={token} />
    </main>
  );
}
