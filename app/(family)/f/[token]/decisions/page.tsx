// U1 (#770): страница «Решения» /f/<токен>/decisions — «Факты» (анкета, главы, древо: было → стало) и
// «Как показывать главы» (превью обоих вариантов и переключатель). Только страница семьи; в PDF не идёт.
import type { Metadata } from "next";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { DecisionsPage } from "@/components/book/DecisionsPage";
import { requestOrigin } from "@/lib/book/chapter";
import { canWriteHere } from "@/lib/authz/server";
import { pageCapabilities } from "@/lib/book/view/capabilities";
import { loadBookView } from "@/lib/book/view/load";
import { getFamilyByToken } from "@/lib/db/access";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { decidePageAction } from "./actions";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { getT, getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("dec.meta"), robots: { index: false, follow: false } };
}

export default async function DecisionsRoute({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ decided?: string; undecided?: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/f/${token}/decisions`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const { decided, undecided } = await searchParams;
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  const canWrite = await canWriteHere(token, fv.family.id); // А5-2 (#1108, флаг accounts_v1): читатель — только просмотр
  const view = await loadBookView(fv.family.id, { audience: "family", family: fv, locale: await getLocale() }); // Ф2 (#1450): «Решения» — на языке интерфейса
  if (!view) notFound();
  if (view.pendingRecipes) {
    const origin = await requestOrigin();
    after(() => fetch(`${origin}/f/${encodeURIComponent(token)}/recipe`, { method: "POST", signal: AbortSignal.timeout(2_500) }).catch(() => undefined));
  }
  const { t, tp } = await getT();
  const message = decided ? { text: decided.slice(0, 300), ok: true } : undecided ? { text: undecided.slice(0, 300), ok: false } : null;
  return <DecisionsPage view={view} caps={pageCapabilities(canWrite)} action={decidePageAction} hidden={{ token }} message={message} tx={{ t, tp }} />;
}
