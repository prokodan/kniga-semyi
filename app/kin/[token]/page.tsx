import type { Metadata } from "next";
import { requireKinLink } from "@/lib/authz/server";
import { kinOn, kinTarget } from "@/lib/db/kin";
import { getT } from "@/lib/i18n/server";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { KinAskForm } from "./KinAskForm";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("kin.meta.ask"), robots: { index: false, follow: false } };
}

// /kin/<токен> — В2a (#1487, флаг book_editions): родные задают вопрос рассказчику по своей ссылке.
// Ссылка не открывает ни книгу, ни рассказы: здесь только имена рассказчиков (первое слово) и форма вопроса.
export default async function KinAskPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t, locale } = await getT();
  await toFamilyRegion(token, `/kin/${token}`); // А2г-2: ссылка родных тоже в индексе регионов — семья другого региона → 307 на его хост
  const familyId = await requireKinLink(token)
    .then((r) => r.familyId)
    .catch(() => null);
  const target = familyId ? await kinTarget(familyId) : null;
  if (!target || !(await kinOn(target.family))) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6 py-12">
        <h1 className="font-serif text-3xl">{t("kin.ask.titleAny")}</h1>
        <p className="text-ink-soft">{target ? t("kin.off") : t("kin.ask.gone")}</p>
      </main>
    );
  }
  const one = target.storytellers.length === 1 ? target.storytellers[0] : null;
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
        <h1 className="font-serif text-3xl leading-tight">{one ? t("kin.ask.title", { name: one.name }) : t("kin.ask.titleAny")}</h1>
        <p className="text-ink-soft">{t("kin.ask.lead")}</p>
        <p className="text-sm text-muted">{t("kin.ask.only")}</p>
      </header>
      <KinAskForm token={token} lang={locale} storytellers={target.storytellers} />
    </main>
  );
}
