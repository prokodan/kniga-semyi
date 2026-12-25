import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { familyForAction } from "@/lib/authz/server";
import { kinOn } from "@/lib/db/kin";
import { getT } from "@/lib/i18n/server";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { kinWithVoices, voicesOn } from "@/lib/voices/flag";
import { KinManage } from "./KinManage";
import { loadKin } from "./load";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("kin.meta.manage"), robots: { index: false, follow: false } };
}

// /f/<токен>/kin — В2a (#1487, флаг book_editions): ссылка «Задайте вопрос» для родных и модерация их вопросов.
// Право — kin_manage (владелец книги; у книги без владельца — ссылка семьи). «Убрать» — одно касание, «Вернуть» — тоже.
export default async function KinManagePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t } = await getT();
  await toFamilyRegion(token, `/f/${token}/kin`);
  const view = await familyForAction(token, "kin_manage");
  if (!view) return <LinkNotFound token={token} />;
  const { family } = view;
  if (!(await kinOn(family))) notFound();
  // П1 (#2064, флаг kin_one_screen): обе ссылки для родных — на одном экране «Голосов семьи»
  if (kinWithVoices(family) && (await voicesOn(family))) redirect(`/f/${encodeURIComponent(token)}/voices#kin`);
  const { link, rows } = await loadKin(view);
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <nav>
        <Link href={`/f/${token}`} className="inline-flex min-h-12 items-center text-ink-soft underline-offset-4 hover:underline">
          ← {t("kin.manage.back")}
        </Link>
      </nav>
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
        <h1 className="font-serif text-3xl leading-tight">{t("kin.manage.title")}</h1>
        <p className="text-ink-soft">{t("kin.manage.lead")}</p>
      </header>
      <KinManage token={token} link={link} rows={rows} />
    </main>
  );
}
