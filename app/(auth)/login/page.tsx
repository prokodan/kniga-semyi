import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { authEnv } from "@/lib/auth/config";
import { safeNext } from "@/lib/auth/core";
import { openConfirm } from "@/lib/auth/google";
import { accountsOn, authService, currentAccount, googleOn, readGoogleConfirm } from "@/lib/auth/server";
import { getT } from "@/lib/i18n/server";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { EmailCodeForm } from "../_ui/EmailCodeForm";
import { GoogleButton } from "../_ui/GoogleButton";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("login.meta.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** S1г: почему вход через Google не прошёл (/api/auth/google/* → /login?google=<вид>). Без подробностей и без почты. */
// Т14 (#1171): confirm — Google вошёл, почта не на Google: один раз код на почту (форма сразу на шаге кода)
const GOOGLE_NOTE = new Set(["cancelled", "expired", "unverified", "failed", "unavailable", "rate_limited", "no_family", "confirm"] as const);
type GoogleNote = typeof GOOGLE_NOTE extends Set<infer T> ? T : never;

// S1б (флаг accounts_v1): вход по коду на почту — одно поле «Почта» → шесть цифр. Вход = регистрация.
// S1г: «Войти через Google» — только если заданы GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET (googleOn).
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; google?: string }> }) {
  if (!accountsOn()) notFound();
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await currentAccount()) redirect(next);
  const ready = authService().ok;
  const google = ready && googleOn();
  const { t } = await getT();
  // Т14 (#1171): подтверждение почты после Google — из запечатанной cookie (почта в адрес не попадает); нет / устарела — «ещё раз»
  const env = authEnv();
  const confirm = ready && sp.google === "confirm" && env.ok ? openConfirm(env.keys.pepper, await readGoogleConfirm(), Date.now()) : null;
  const raw = sp.google === "confirm" && !confirm ? "expired" : sp.google;
  const note: GoogleNote | null = raw ? (GOOGLE_NOTE.has(raw as GoogleNote) ? (raw as GoogleNote) : "failed") : null;
  const googleNote = note ? t(`google.note.${note}`) : null;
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
      {googleNote && (
        <p role="status" className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="auth-google-note">
          {googleNote}
        </p>
      )}
      {ready ? (
        <>
          {confirm ? (
            <EmailCodeForm purpose="login" next={safeNext(confirm.next)} initialEmail={confirm.email} startAtCode initialDevCode={confirm.devCode} />
          ) : (
            <EmailCodeForm purpose="login" next={next} />
          )}
          {google && (
            <div className="flex flex-col gap-3" data-testid="auth-google-block">
              <p className="text-center text-sm text-muted">{t("google.or")}</p>
              <GoogleButton next={next} label={t("google.signIn")} />
            </div>
          )}
        </>
      ) : (
        <p className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="auth-unavailable">
          {t("login.unavailable")}
        </p>
      )}
      <p className="text-sm text-muted">{t("login.linkNote")}</p>
    </main>
  );
}
