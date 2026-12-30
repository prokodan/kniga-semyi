import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { LANG_LOCK_WARNING, langsLocked } from "@/lib/payments/langs";
import { familyBookLangs, familyLangFlags } from "@/lib/pipeline/book-langs";
import { BOOK_LANG_CHOICES, parseBookLangChoice } from "@/lib/pipeline/langs";
import { pairOwnNames } from "@/lib/book/lang-rows";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { consentText } from "../text";
import { LangConsentForm } from "./LangConsentForm";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { getT } from "@/lib/i18n/server";
import { phrase } from "@/lib/i18n/phrases";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("pay.consentLangs.meta"), robots: { index: false, follow: false } };
}

// #306 (флаги lang_kk + lang_change): смена языков книги до первой готовой главы — новый текст согласия по новым
// языкам и галочка «Согласен» (голос заново не записываем). Галочка, дата и текст — book_lang_consents (PATCH langs).
export default async function LangConsentPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ to?: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/consent/${token}/langs`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const { to } = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family, storyteller } = view;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  // #1932: с book_any_lang — и пара самой семьи («Қазақша | English»), иначе к ней было не вернуться; PATCH langs её уже принимает
  const usual = BOOK_LANG_CHOICES.find((c) => c.id === to);
  const any = !usual && to && flagFor("book_any_lang", ctx) ? parseBookLangChoice(to, familyLangFlags(family)) : null;
  const choice = usual ?? (any ? { id: any.join(","), langs: any, label: null } : null);
  if (!flagFor("lang_kk", ctx) || !flagFor("lang_change", ctx) || !choice) redirect(`/f/${token}`);
  const current = familyBookLangs(family); // Л8a (A-02): lang_kk здесь уже включён (проверка выше) + book_any_lang
  if (current.join(",") === choice.langs.join(",")) redirect(`/f/${token}`);
  const locked = langsLocked(view.stories);
  const { t, locale } = await getT();
  const name = storyteller?.name ?? t("pay.consentLangs.storyteller");
  const consent = consentText(storyteller?.name ?? "рассказчик", choice.langs); // i18n-ok: текст согласия — юридический, по-русски (#1177 п. 4)

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">{t("pay.consentLangs.eyebrow")}</p>
      <h1 className="font-serif text-3xl leading-tight">{choice.label ? phrase(locale, choice.label) : pairOwnNames(choice.langs)}</h1>
      {locked ? (
        <>
          <p className="rounded-card border border-line bg-paper-deep p-4 text-ink-soft">
            {t("pay.consentLangs.locked")}
          </p>
          <Link href={`/f/${token}`} className="button flex items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper">
            {t("pay.consentLangs.toBook")}
          </Link>
        </>
      ) : (
        <>
          <p className="text-ink-soft">
            {t("pay.consentLangs.lead", { name })}
          </p>
          <blockquote className="rounded-card border-l-4 border-seal bg-paper-deep p-5 text-elder text-ink">{consent}</blockquote>
          <p className="rounded-card border border-gold bg-paper p-3 text-ink-soft">
            <strong>{t("pay.important")}</strong> {phrase(locale, LANG_LOCK_WARNING)}
          </p>
          <LangConsentForm token={token} langs={choice.id} />
        </>
      )}
      <Link href={`/f/${token}`} className="text-center text-ink-soft underline underline-offset-4">
        {t("pay.consentLangs.keep")}
      </Link>
    </main>
  );
}
