import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalBack } from "@/components/legal/LegalBack";
import { LegalText } from "@/components/legal/LegalText";
import { isLegalSlug, legalDoc } from "@/lib/consent/docs";

// #577: /legal/privacy и /legal/consent — документы content/legal/*.md, markdown разбирается на сервере. Без флага:
// это тексты (ссылки на них есть только с флагом consent_v2). До вычитки юристом — без индексации.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ doc: string }>; searchParams: Promise<{ from?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { doc } = await params;
  if (!isLegalSlug(doc)) return {};
  return { title: `${legalDoc(doc).meta.title} · Книга семьи`, robots: { index: false, follow: false } };
}

/** ?from= — только свой путь (/…), не //чужой-сайт. */
function backPath(from: string | string[] | undefined): string {
  const v = Array.isArray(from) ? from[0] : from;
  return v && /^\/(?!\/)[\w\-/?=&%.]*$/.test(v) && v.length < 300 ? v : "/";
}

export default async function LegalPage({ params, searchParams }: Props) {
  const { doc } = await params;
  if (!isLegalSlug(doc)) notFound();
  const { meta, blocks } = legalDoc(doc);
  const fallback = backPath((await searchParams).from);
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8" data-legal={doc}>
      <div>
        <LegalBack fallback={fallback} />
      </div>
      <LegalText blocks={blocks} />
      <p className="border-t border-line pt-4 text-ink-soft" data-testid="legal-version">
        Версия {meta.version} от {meta.date}
      </p>
      <div>
        <LegalBack fallback={fallback} />
      </div>
    </main>
  );
}
