import type { Metadata } from "next";
import Link from "next/link";
import { PolicyFooter } from "@/components/legal/PolicyLink";
import { crossBorderAsk, recordingAllowed } from "@/lib/consent";
import { CROSS_BORDER_VERSION, isDraftVersion } from "@/lib/consent/cross-border";
import { CROSS_BORDER_TEXT } from "@/lib/consent/cross-border-text";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { getT } from "@/lib/i18n/server";
import { phrase } from "@/lib/i18n/phrases";
import { LANG_LOCK_WARNING } from "@/lib/payments/langs";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { ConsentAgree, ConsentDone, CrossBorderGiven } from "./ConsentAgree";
import { toFamilyRegion } from "@/lib/regions/redirect";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("acc.consent.meta"), robots: { index: false, follow: false } };
}

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ next?: string }> };

// Согласие — обязательно до первой записи рассказчика. #577: здесь запасной экран с галочкой (семья без согласия: создана
// админкой / кабинетом АКНЦ / до 07.12). Сюда ведут /f/<токен> и /record/<токен> (?next=record), пока согласия нет.
// Чат 2C-1 (07.12): голосового согласия в пути нет, флаг consent_v2 снят.
export default async function ConsentPage({ params, searchParams }: Props) {
  const { token } = await params;
  await toFamilyRegion(token, `/consent/${token}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view || !view.storyteller) return <LinkNotFound token={token} />;
  const { t, locale } = await getT();
  const st = view.storyteller;
  const ctx = { familyId: view.family.id, labs: view.family.labs, source: view.family.source };
  const langLock = flagFor("lang_kk", ctx) && flagFor("lang_change", ctx);

  const next = (await searchParams).next === "record" ? "record" : "family";
  const done = await recordingAllowed(view, st);
  // #1715 (флаг consent_v3): второе согласие — передача данных за рубеж. Первое уже есть — экран только о втором
  const abroad = await crossBorderAsk(view.family);
  const askAbroad = abroad && abroad.state !== "given" ? { need: abroad.need, text: { ...CROSS_BORDER_TEXT, isDraft: isDraftVersion(CROSS_BORDER_VERSION) } } : null;
  const second = done && askAbroad !== null;
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8" data-consent="v2">
      <p className="text-sm tracking-widest text-muted uppercase">{t("acc.consent.eyebrow", { family: view.family.name })}</p>
      <h1 className="font-serif text-3xl leading-tight">{t(second ? "consent.abroad.screen" : "acc.consent.title")}</h1>
      {second ? (
        <>
          <p className="text-elder text-success">{t("acc.consent.done")}</p>
          {abroad?.state === "withdrawn" && (
            <p className="text-elder text-ink-soft">{t(abroad.need === "must" ? "consent.abroad.gone.must" : "consent.abroad.gone.ask")}</p>
          )}
        </>
      ) : (
        <p className="text-elder text-ink-soft">{t("acc.consent.text", { name: st.name })}</p>
      )}
      {/* #306 (флаг lang_change): предупреждение о языках — как было на голосовом согласии */}
      {!done && langLock && (
        <p className="rounded-card border border-gold bg-paper p-3 text-sm text-ink-soft">
          <strong>{t("acc.consent.important")}</strong> {phrase(locale, LANG_LOCK_WARNING)} {t("acc.consent.langs")}
        </p>
      )}
      {done && !second ? (
        <ConsentDone token={token} />
      ) : (
        <ConsentAgree token={token} storytellerId={st.id} next={next} gender={st.gender ?? null} recording={!done} abroad={askAbroad} />
      )}
      {second && (
        <Link href={`/f/${token}`} className="flex min-h-12 items-center justify-center text-ink-soft underline underline-offset-4">
          {t("acc.consent.toBook")}
        </Link>
      )}
      {done && abroad?.state === "given" && <CrossBorderGiven token={token} need={abroad.need} />}
      <PolicyFooter from={`/consent/${token}`} label={t("policy.link")} />
    </main>
  );

}
