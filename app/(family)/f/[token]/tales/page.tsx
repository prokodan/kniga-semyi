// D1: «Сказки и истории» /f/<токен>/tales — две книжки по книге семьи с вложенностью (холст «Сказки и
// истории», артборды 1–2): «История для самых маленьких» (подарок за книгу целиком) и «Сказка» (покупка — только в допах).
// Карточка: возраст и цена, «закрыта» / «готова» / «оформлена», главное действие и «Что внутри».
import type { Metadata } from "next";
import { BLOCKS } from "@/content/questions/blocks";
import { canWriteHere } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { getT } from "@/lib/i18n/server";
import { TALE2_EXTRA_KZT } from "@/lib/payments";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { uiHasKorean } from "@/lib/pipeline/langs";
import { getTaleView, type TaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { TalesCards, type LittleCard, type Tale2Card } from "./TalesCards";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { paymentsV2 } from "@/lib/payments/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("tale.meta.tales"), robots: { index: false, follow: false } };
}

const safe = (p: Promise<TaleView>) => p.catch((e: unknown) => (console.warn(`[tales] ${e instanceof Error ? e.message : e}`), null));

export default async function TalesRoute({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/f/${token}/tales`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  const ctx = { familyId: fv.family.id, labs: fv.family.labs, source: fv.family.source };
  const tale2On = flagFor("tales_v2", ctx);
  const [little, tale2] = await Promise.all([safe(getTaleView(fv.family.id, "little")), tale2On ? safe(getTaleView(fv.family.id, "tale2")) : null]);
  const readOnly = !(await canWriteHere(token, fv.family.id)); // #1965: читателю — без «Продолжить рассказ» и «Оформить»
  const t = encodeURIComponent(token);

  const book = little?.access?.book ?? tale2?.access?.book ?? null;
  const littleCard: LittleCard = {
    open: Boolean(little?.access?.open),
    ready: little?.status === "ready",
    href: `/extras/${t}/little-story`,
    sectionsDone: book ? BLOCKS.length - book.sections.length : null,
    sectionsTotal: BLOCKS.length,
    recordHref: `/record/${t}`,
  };
  const tale2Card: Tale2Card | null = tale2On
    ? {
        open: Boolean(tale2?.access?.open),
        price: tale2?.access?.priceKzt ?? TALE2_EXTRA_KZT,
        threshold: tale2?.threshold ?? null,
        ...(tale2?.access?.paid ? { paid: true } : {}),
        href: `/extras/${t}/tale2`,
        // Ф2 (флаг payments_v2): покупка — на экране «Тариф и покупки», «Дополнения» — только купленное
        ...(paymentsV2() ? { buyHref: `/checkout/${t}/plan#tale`, shop: true } : { buyHref: `/extras/${t}#tale` }),
      }
    : null;

  return (
    <TalesCards
      familyName={fv.family.name}
      hubHref={`/f/${t}`}
      ko={uiHasKorean(familyShowLangs(fv.family))}
      little={littleCard}
      tale2={tale2Card}
      readOnly={readOnly}
    />
  );
}
