import type { Metadata } from "next";
import Link from "next/link";
import { TaleBook } from "@/components/tale/TaleBook";
import { getFamilyByToken } from "@/lib/db/access";
import { getTaleView, TaleError, type TaleKind, type TaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи · сказка для внуков", robots: { index: false, follow: false } };

const PRODUCT: Record<TaleKind, { name: string; about: string }> = {
  little: { name: "Для самых маленьких", about: "История семьи простыми словами · 4 страницы" },
  tale2: { name: "Сказка 2.0", about: "Сказка-аллегория с моралью · 10 страниц" },
};

// /extras/<token>/tale — сказка для внуков (I8): создать по готовым главам и листать как книжку.
// ?kind=tale2 — «Сказка 2.0» (флаг tales_v2; без флага — та же первая сказка). Переключатель двух сказок — только с флагом.
export default async function TalePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ kind?: string }> }) {
  const { token } = await params;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound />;
  const want: TaleKind = (await searchParams).kind === "tale2" ? "tale2" : "little";
  let tale: TaleView;
  try {
    tale = await getTaleView(view.family.id, want);
  } catch (e) {
    if (!(e instanceof TaleError) || e.code !== "off") throw e;
    tale = await getTaleView(view.family.id, "little"); // «Сказка 2.0» семье не включена — показываем первую сказку
  }
  const kind = tale.kind ?? "little";

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи · 우리 이야기</p>
        <h1 className="font-serif text-3xl leading-tight">Сказка для внуков</h1>
        <p className="text-muted" lang="ko">
          손주를 위한 동화
        </p>
      </div>

      {tale.products ? (
        <nav className="flex gap-2" aria-label="Какая сказка">
          {tale.products.map((k) => (
            <Link
              key={k}
              href={k === "tale2" ? `/extras/${token}/tale?kind=tale2` : `/extras/${token}/tale`}
              aria-current={k === kind ? "page" : undefined}
              className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-card border px-3 py-3 text-center ${k === kind ? "border-seal bg-paper text-seal shadow-card" : "border-line text-ink"}`}
            >
              <span className="font-semibold">{PRODUCT[k].name}</span>
              <span className="text-sm text-muted">{PRODUCT[k].about}</span>
            </Link>
          ))}
        </nav>
      ) : null}

      <TaleBook key={kind} token={token} initial={tale} />

      <Link href={`/extras/${token}`} className="button flex items-center justify-center rounded-button border border-line px-6 py-3 text-ink">
        ← К допам
      </Link>
    </main>
  );
}
