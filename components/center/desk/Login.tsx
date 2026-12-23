// Ц2 (docs/v3/CENTERS.md §6): /center без входа. Главное действие одно — почта и код, как у обычных аккаунтов. Общий код АКНЦ — ниже,
// свёрнутый, и только пока команда его не выключила. Вошли, а центра у почты нет — говорим это прямо и показываем, куда идти.
import Link from "next/link";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { GoogleButton } from "@/app/(auth)/_ui/GoogleButton";
import { EntryV3Provider } from "@/app/_ui/EntryV3";
import { isCenterConfigured } from "@/app/api/center/_lib/session";
import { accountsOn, authService, currentAccount, googleOn } from "@/lib/auth/server";
import { pinLoginOpen } from "@/lib/authz/center-actor";
import { AKNC } from "@/lib/centers/ids";
import { orgTitle } from "@/lib/centers/title";
import { getT } from "@/lib/i18n/server";
import { PinForm } from "../PinForm";
import { CenterShell } from "../Shell";
import { CV3 } from "../v3";

export async function CenterLogin() {
  const { t } = await getT();
  const ready = accountsOn() && authService().ok;
  const me = ready ? await currentAccount() : null;
  const pin = isCenterConfigured() && (await pinLoginOpen());
  const byPin = pin && (
    <details className="max-w-md" open={!ready} data-testid="center-pin-login">
      <summary className="flex min-h-12 cursor-pointer items-center text-body-v3 text-ink-soft underline underline-offset-4" data-testid="center-pin-open">
        {t("ce.login.pin", { center: (await orgTitle(AKNC)).name })}
      </summary>
      <div className="pt-2">
        <PinForm v3 />
      </div>
    </details>
  );
  if (me) {
    const email = await me.service.maskedEmail(me.accountId).catch(() => null);
    return (
      <CenterShell title={t("ce.login.title")} signedIn={false}>
        <section className={`${CV3.card} max-w-xl`} data-testid="center-none">
          <h2 className={CV3.h2}>{t("ce.none.title")}</h2>
          <p className="text-body-v3 text-ink-soft">{t("ce.none.text", { email: email ?? "—" })}</p>
          <Link href="/account" className={`${CV3.btn} self-start`}>
            {t("an.menu.books")}
          </Link>
        </section>
        {byPin}
      </CenterShell>
    );
  }
  return (
    <CenterShell title={t("ce.login.title")} signedIn={false}>
      {ready ? (
        <>
          <p className="text-lg text-ink-soft">{t("ce.login.lead")}</p>
          <div className={`${CV3.card} max-w-md`} data-testid="center-email-login">
            <EntryV3Provider>
              <EmailCodeForm purpose="login" next="/center" />
              {googleOn() && <GoogleButton next="/center" label={t("google.signIn")} />}
            </EntryV3Provider>
          </div>
        </>
      ) : (
        <p className={CV3.empty}>{t("ce.login.unavailable")}</p>
      )}
      {byPin}
    </CenterShell>
  );
}
