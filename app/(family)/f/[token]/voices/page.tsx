// В2b (#1485, флаг book_editions): /f/<токен>/voices — «Голоса семьи» на странице книги: ссылка для родных «Расскажите о…»
// (выдать, скопировать, сделать новую), голоса родных с подписью «Имя, кто» и текстом, плеер, «Убрать из книги». В книге и PDF
// эти голоса — глава «Голоса семьи» с QR к каждому (lib/book). Выдать ссылку и убрать голос — право edit; смотреть — read.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/ui/AppHeader";
import { canWriteHere, familyForAction } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { kinOn } from "@/lib/db/kin";
import { getT } from "@/lib/i18n/server";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { kinWithVoices, voiceLimit } from "@/lib/voices/flag";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { KinManage } from "../kin/KinManage";
import { loadKin } from "../kin/load";
import { FamilyVoices } from "./FamilyVoices";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("fv.fam.meta"), robots: { index: false, follow: false } };
}

export default async function FamilyVoicesPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t } = await getT();
  await toFamilyRegion(token, `/f/${token}/voices`);
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  const { family } = fv;
  const max = await voiceLimit(family);
  if (!max) notFound();
  const canWrite = await canWriteHere(token, family.id);
  const tk = encodeURIComponent(token);
  // П1 (#2064, флаг kin_one_screen): «Внуки спрашивают» — на этом же экране, тому же, кому открыт отдельный (kin_manage)
  const asker = kinWithVoices(family) && (await kinOn(family)) ? await familyForAction(token, "kin_manage").catch(() => null) : null;
  const kin = asker ? await loadKin(asker) : null;
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8" data-testid="family-voices">
      <nav className="flex min-h-14 items-center border-b border-line">
        <BackLink href={`/f/${tk}`}>← {family.name}</BackLink>
      </nav>
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight font-semibold">{t(kin ? "fv.fam.both" : "fv.fam.title")}</h1>
        <p className="text-ink-soft">{t(kin ? "fv.fam.bothSub" : "fv.fam.lead")}</p>
      </header>
      {kin ? (
        <>
          <section className="flex flex-col gap-4" aria-labelledby="voices-title">
            <h2 id="voices-title" className="font-serif text-2xl font-semibold">
              {t("fv.fam.title")}
            </h2>
            <p className="text-ink-soft">{t("fv.fam.lead")}</p>
            <FamilyVoices token={token} max={max} canWrite={canWrite} />
          </section>
          <section id="kin" className="flex scroll-mt-4 flex-col gap-4 border-t border-line pt-6" aria-labelledby="kin-title" data-testid="family-kin">
            <h2 id="kin-title" className="font-serif text-2xl font-semibold">
              {t("kin.manage.title")}
            </h2>
            <p className="text-ink-soft">{t("kin.manage.lead")}</p>
            <KinManage token={token} link={kin.link} rows={kin.rows} />
          </section>
        </>
      ) : (
        <FamilyVoices token={token} max={max} canWrite={canWrite} />
      )}
    </main>
  );
}
