// Ц2 (docs/v3/CENTERS.md §6): /center без входа. Главное действие одно — почта и код, как у обычных аккаунтов. Про общий код АКНЦ
// здесь ни слова (А2): он на отдельном адресе app/center/aknc. Вошли, а центра у почты нет — говорим это прямо: ждать приглашения или
// подключить свой центр.
import Link from "next/link";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { GoogleButton } from "@/app/(auth)/_ui/GoogleButton";
import { EntryV3Provider } from "@/app/_ui/EntryV3";
import { accountsOn, authService, currentAccount, googleOn } from "@/lib/auth/server";
import { getT } from "@/lib/i18n/server";
import { CenterShell } from "../Shell";
import { CV3 } from "../v3";

export async function CenterLogin() {
  const { t } = await getT();
  const ready = accountsOn() && authService().ok;
  const me = ready ? await currentAccount() : null;
  if (me) {
    const email = await me.service.maskedEmail(me.accountId).catch(() => null);
    return (
      <CenterShell title={t("ce.login.title")} signedIn={false}>
        <section className={`${CV3.card} max-w-xl`} data-testid="center-none">
          <h2 className={CV3.h2}>{t("ce.none.title")}</h2>
          <p className="text-body-v3 text-ink-soft">{t("ce.none.text", { email: email ?? "—" })}</p>
          <Link href="/centers/start" className={`${CV3.btn} self-start`}>
            {t("cs.connect")}
          </Link>
          <p className="text-body-v3 text-ink-soft">{t("cs.hint")}</p>
          <Link href="/account" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
            {t("an.menu.books")}
          </Link>
        </section>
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
    </CenterShell>
  );
}
