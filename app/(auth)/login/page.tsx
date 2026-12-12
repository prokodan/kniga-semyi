import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/core";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { getT } from "@/lib/i18n/server";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { EmailCodeForm } from "../_ui/EmailCodeForm";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("login.meta.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// S1б (флаг accounts_v1): вход по коду на почту — одно поле «Почта» → шесть цифр. Вход = регистрация.
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (!accountsOn()) notFound();
  const next = safeNext((await searchParams).next);
  if (await currentAccount()) redirect(next);
  const ready = authService().ok;
  const { t } = await getT();
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
          <LocaleSwitcher />
        </div>
        <h1 className="font-serif text-3xl leading-tight">{t("login.title")}</h1>
        <p className="text-ink-soft">{t("login.lead")}</p>
      </header>
      {ready ? (
        <EmailCodeForm purpose="login" next={next} />
      ) : (
        <p className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="auth-unavailable">
          {t("login.unavailable")}
        </p>
      )}
      <p className="text-sm text-muted">{t("login.linkNote")}</p>
    </main>
  );
}
