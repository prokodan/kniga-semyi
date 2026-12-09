import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TaleBook } from "@/components/tale/TaleBook";
import { getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { getTaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи · сказка для внуков", robots: { index: false, follow: false } };

// /extras/<token>/tale — сказка для внуков (I8): создать по готовым главам и листать как книжку.
// #532: два продукта — две страницы. С флагом little_story — «История для самых маленьких» (/extras/<token>/little-story),
// ?kind=tale2 с флагом tales_v2 — «Сказка 2.0» (/extras/<token>/tale2): старые ссылки ведут туда. Без флагов — сказка 1.0
// как была.
export default async function TalePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ kind?: string }> }) {
  const { token } = await params;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const ctx = { familyId: view.family.id, labs: view.family.labs, source: view.family.source };
  if ((await searchParams).kind === "tale2" && flagFor("tales_v2", ctx)) redirect(`/extras/${token}/tale2`);
  if (flag("little_story", ctx)) redirect(`/extras/${token}/little-story`);
  const tale = await getTaleView(view.family.id, "little");

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи · 우리 이야기</p>
        <h1 className="font-serif text-3xl leading-tight">Сказка для внуков</h1>
        <p className="text-muted" lang="ko">
          손주를 위한 동화
        </p>
      </div>

      <TaleBook token={token} initial={tale} />

      <Link href={`/extras/${token}`} className="button flex items-center justify-center rounded-button border border-line px-6 py-3 text-ink">
        ← К допам
      </Link>
    </main>
  );
}
