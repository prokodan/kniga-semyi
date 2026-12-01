import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TaleHeading } from "@/components/tale/TaleBase";
import { TaleBook } from "@/components/tale/TaleBook";
import { getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { uiHasKorean } from "@/lib/pipeline/langs";
import { getTaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи · история для самых маленьких", robots: { index: false, follow: false } };

// /extras/<token>/little-story — «История семьи для самых маленьких» (флаг little_story; #532, docs/v2/TALES.md §5).
// ПОДАРОК семье: открывается бесплатно, когда книга записана целиком (lib/book/complete.ts); до этого — сколько осталось,
// без давления. Настоящая история рассказчика простыми словами, 4 страницы; одна перегенерация «Написать заново».
// Шрифты — Pangolin + Gaegu (те же, что в PDF). Флаг выключен — сказка 1.0 на /extras/<token>/tale.
export default async function LittleStoryPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound />;
  if (!flag("little_story", { familyId: view.family.id, labs: view.family.labs })) redirect(`/extras/${token}/tale`);
  const tale = await getTaleView(view.family.id, "little");
  const ko = uiHasKorean(familyBookLangs(view.family));

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <TaleHeading
        set="little"
        kicker="Подарок · книга семьи"
        title="История для самых маленьких"
        ko={ko ? "가장 어린 손주를 위한 이야기" : null}
        lead="Наш подарок вашей семье за книгу, записанную целиком: настоящая история из книги простыми словами — 4 страницы с картинками, чтобы читать малышам вслух."
      />

      <TaleBook key="little" token={token} initial={tale} />

      <div className="flex flex-col gap-2">
        <Link href={`/f/${token}`} className="button flex min-h-12 items-center justify-center rounded-button border border-line px-6 py-3 text-ink">
          ← К книге семьи
        </Link>
        <Link href={`/extras/${token}`} className="button flex min-h-12 items-center justify-center rounded-button px-6 py-3 text-ink-soft">
          Допы к книге
        </Link>
      </div>
    </main>
  );
}
