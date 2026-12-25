import type { Metadata } from "next";
import Link from "next/link";
import { flag } from "@/lib/flags";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("an.unsub.meta")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// S4 (#1167): страница после отписки от напоминаний (/api/mail/unsubscribe). Без входа и без данных человека.
// #1933: на языке человека; с новым меню (account_nav) напоминания живут в «Настройках» — туда и ведём
export default async function UnsubscribedPage({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const err = (await searchParams).err;
  const expired = err === "expired";
  const { t } = await getT();
  const settings = flag("account_nav");
  const where = settings ? `${t("an.set.title")} → ${t("account.reminders.title")}` : t("account.reminders.title");
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-10" data-testid="mail-unsubscribed">
      <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
      <h1 className="font-serif text-3xl leading-tight">{t(!err ? "an.unsub.title" : expired ? "an.unsub.expired" : "an.unsub.failed")}</h1>
      <p className="text-ink-soft">
        {t(!err ? "an.unsub.text" : expired ? "an.unsub.expired.text" : "an.unsub.failed.text")} {t(err ? "an.unsub.byHand" : "an.unsub.back", { where })}
      </p>
      <Link href={settings ? "/account/settings" : "/account"} className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink">
        {t(settings ? "an.unsub.settings" : "an.unsub.account")}
      </Link>
    </main>
  );
}
