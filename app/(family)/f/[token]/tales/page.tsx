// D1 (флаг book_nav): «Сказки и истории» /f/<токен>/tales — две книжки по книге семьи с вложенностью (холст «Сказки и
// истории», артборды 1–2): «История для самых маленьких» (подарок за книгу целиком) и «Сказка» (покупка — только в допах).
// Карточка: возраст и цена, «закрыта» / «готова» / «оформлена», главное действие и «Что внутри». Без флага страницы нет
// (404) — плитка хаба ведёт на прежнюю страницу сказки в допах.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BLOCKS } from "@/content/questions/blocks";
import { getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { TALE2_EXTRA_KZT } from "@/lib/payments";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { uiHasKorean } from "@/lib/pipeline/langs";
import { getTaleView, type TaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { TalesCards, type LittleCard, type Tale2Card } from "./TalesCards";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Сказки и истории · Книга семьи", robots: { index: false, follow: false } };

const safe = (p: Promise<TaleView>) => p.catch((e: unknown) => (console.warn(`[tales] ${e instanceof Error ? e.message : e}`), null));

export default async function TalesRoute({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  const ctx = { familyId: fv.family.id, labs: fv.family.labs, source: fv.family.source };
  if (!flag("book_nav", ctx)) notFound();
  const littleOn = flag("little_story", ctx);
  const tale2On = flagFor("tales_v2", ctx);
  const [little, tale2] = await Promise.all([littleOn ? safe(getTaleView(fv.family.id, "little")) : null, tale2On ? safe(getTaleView(fv.family.id, "tale2")) : null]);
  const t = encodeURIComponent(token);

  const book = little?.access?.book ?? tale2?.access?.book ?? null;
  const littleCard: LittleCard = {
    // без флага little_story — прежняя сказка (1.0) на своей странице, без подарка и замка
    open: !littleOn || Boolean(little?.access?.open),
    ready: little?.status === "ready",
    href: littleOn ? `/extras/${t}/little-story` : `/extras/${t}/tale`,
    sectionsDone: book ? BLOCKS.length - book.sections.length : null,
    sectionsTotal: BLOCKS.length,
    recordHref: `/record/${t}`,
  };
  const tale2Card: Tale2Card | null = tale2On
    ? {
        open: Boolean(tale2?.access?.open),
        price: tale2?.access?.priceKzt ?? TALE2_EXTRA_KZT,
        threshold: tale2?.threshold ?? null,
        href: `/extras/${t}/tale2`,
        buyHref: `/extras/${t}#tale`,
      }
    : null;

  return (
    <TalesCards
      familyName={fv.family.name}
      hubHref={`/f/${t}`}
      ko={uiHasKorean(familyBookLangs(fv.family))}
      little={littleCard}
      tale2={tale2Card}
    />
  );
}
