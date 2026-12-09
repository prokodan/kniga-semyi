// U1 (#770, флаг book_nav): страница «Решения» /f/<токен>/decisions — «Факты» (анкета, главы, древо: было → стало) и
// «Как показывать главы» (превью обоих вариантов и переключатель). Только страница семьи; в PDF не идёт. Без флага
// страницы нет (404) — у прежней страницы семьи «Решения» блоком внизу.
import type { Metadata } from "next";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { DecisionsPage } from "@/components/book/DecisionsPage";
import { requestOrigin } from "@/lib/book/chapter";
import { capabilitiesFor } from "@/lib/book/view/capabilities";
import { loadBookView } from "@/lib/book/view/load";
import { getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { decidePageAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Решения · Книга семьи", robots: { index: false, follow: false } };

export default async function DecisionsRoute({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ decided?: string; undecided?: string }> }) {
  const { token } = await params;
  const { decided, undecided } = await searchParams;
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  if (!flag("book_nav", { familyId: fv.family.id, labs: fv.family.labs })) notFound();
  const view = await loadBookView(fv.family.id, { audience: "family", family: fv });
  if (!view) notFound();
  if (view.pendingRecipes) {
    const origin = await requestOrigin();
    after(() => fetch(`${origin}/f/${encodeURIComponent(token)}/recipe`, { method: "POST", signal: AbortSignal.timeout(2_500) }).catch(() => undefined));
  }
  const message = decided ? { text: decided.slice(0, 300), ok: true } : undecided ? { text: undecided.slice(0, 300), ok: false } : null;
  return <DecisionsPage view={view} caps={capabilitiesFor("family")} action={decidePageAction} hidden={{ token }} message={message} />;
}
