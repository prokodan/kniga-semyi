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
export const metadata: Metadata = { title: "Книга семьи · Сказка 2.0", robots: { index: false, follow: false } };

// /extras/<token>/tale2 — «Сказка 2.0» (флаг tales_v2; #532, docs/v2/TALES.md §4). ОТДЕЛЬНАЯ ПОКУПКА (демо-оплата):
// до порога (12 историй из 4 разделов) — прогресс; после порога, пока книга не записана целиком, — совет подождать, но
// купить уже можно; сказка пишется только после покупки (до неё ни одного вызова ИИ). Одна перегенерация «Написать заново».
// Шрифты — Kurale + Gowun Batang (те же, что в PDF). Флаг выключен — на страницу допов.
export default async function Tale2Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound />;
  if (!flag("tales_v2", { familyId: view.family.id, labs: view.family.labs })) redirect(`/extras/${token}`);
  const tale = await getTaleView(view.family.id, "tale2");
  const ko = uiHasKorean(familyBookLangs(view.family));

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <TaleHeading
        set="tale2"
        kicker="Отдельная покупка · книга семьи"
        title="Сказка 2.0"
        ko={ko ? "동화 2.0" : null}
        lead="Настоящая сказка для детей 5–10 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления."
      />

      <TaleBook key="tale2" token={token} initial={tale} />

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
