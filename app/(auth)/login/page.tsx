import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/core";
import { accountsOn, authService, currentAccount, googleConfirmation, googleOn } from "@/lib/auth/server";
import { getT } from "@/lib/i18n/server";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { EmailCodeForm } from "../_ui/EmailCodeForm";
import { GoogleButton } from "../_ui/GoogleButton";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { centersOn } from "@/lib/centers/on";
import { flag } from "@/lib/flags";
import { designV3 } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("login.meta.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

/** S1г: почему вход через Google не прошёл (/api/auth/google/* → /login?google=<вид>). Без подробностей и без почты. */
// Т14 (#1171): confirm — Google вошёл, почта не на Google: один раз код на почту (форма сразу на шаге кода)
const GOOGLE_NOTE = new Set(["cancelled", "expired", "unverified", "failed", "unavailable", "rate_limited", "no_family", "confirm"] as const);
type GoogleNote = typeof GOOGLE_NOTE extends Set<infer T> ? T : never;

// Д2d (флаг design_v3): классы — прежние или v3 (app/_ui/entry-v3.ts); почта → код, Google, тексты и data-testid те же
const LEGACY = {
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  or: "text-center text-sm text-muted",
  hint: "text-sm text-muted",
};
const V3: typeof LEGACY = { note: ENTRY_V3.note, or: `text-center ${ENTRY_V3.hint}`, hint: ENTRY_V3.hint };

// S1б (флаг accounts_v1): вход по коду на почту — одно поле «Почта» → шесть цифр. Вход = регистрация.
// S1г: «Войти через Google» — только если заданы GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET (googleOn).
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; google?: string }> }) {
  if (!accountsOn()) notFound();
  const sp = await searchParams;
  // Ц2 (флаг centers_v1): адрес не задан — /account/enter решит, «Мои книги» или кабинет центра
  const next = safeNext(sp.next, centersOn() ? "/account/enter" : undefined);
  if (await currentAccount()) redirect(next);
  const ready = authService().ok;
  const google = ready && googleOn();
  const { t } = await getT();
  // Т14 (#1171): подтверждение почты после Google — из запечатанной cookie (почта в адрес не попадает); нет / устарела — «ещё раз»
  const confirm = ready && sp.google === "confirm" ? await googleConfirmation() : null;
  const raw = sp.google === "confirm" && !confirm ? "expired" : sp.google;
  const note: GoogleNote | null = raw ? (GOOGLE_NOTE.has(raw as GoogleNote) ? (raw as GoogleNote) : "failed") : null;
  const googleNote = note ? t(`google.note.${note}`) : null;
  const v3 = await designV3();
  const c = v3 ? V3 : LEGACY;
  const codeForm = confirm ? (
    <EmailCodeForm purpose="login" next={safeNext(confirm.next)} initialEmail={confirm.email} startAtCode initialDevCode={confirm.devCode} autoVerify={flag("steps_forward")} />
  ) : (
    <EmailCodeForm purpose="login" next={next} />
  );
  const body = (
    <>
      {googleNote && (
        <p role="status" className={c.note} data-testid="auth-google-note">
          {googleNote}
        </p>
      )}
      {ready ? (
        <>
          {v3 ? <div className={ENTRY_V3.block}>{codeForm}</div> : codeForm}
          {google && (
            <div className="flex flex-col gap-3" data-testid="auth-google-block">
              <p className={c.or}>{t("google.or")}</p>
              <GoogleButton next={next} label={t("google.signIn")} />
            </div>
          )}
        </>
      ) : (
        <p className={c.note} data-testid="auth-unavailable">
          {t("login.unavailable")}
        </p>
      )}
      <p className={c.hint}>{t("login.linkNote")}</p>
    </>
  );
  if (v3) {
    return (
      <EntryShellV3 eyebrow={t("brand")} title={t("login.title")} lead={t("login.lead")}>
        {body}
      </EntryShellV3>
    );
  }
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
      {body}
    </main>
  );
}
