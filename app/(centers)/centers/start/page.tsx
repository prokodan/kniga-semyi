// Ц3 (флаг centers_v1, docs/v3/CENTERS.md §12.1, §12.5): «Подключить центр» — почта и код → страна → о центре. Шаги идут адресом, без JS.
// Россия закрыта: на шаге страны нет ни полей, ни кнопки дальше, а сервер откажет и без экрана (lib/centers/apply.ts).
// Страна подключения только подставляет вариант и один раз переспрашивает — в адрес, базу и лог не идёт.
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { GoogleButton } from "@/app/(auth)/_ui/GoogleButton";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ApplyForm } from "@/components/site/centers/ApplyForm";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { accountsOn, authService, currentAccount, googleOn } from "@/lib/auth/server";
import { openApplication } from "@/lib/centers/apply";
import { centersForMe } from "@/lib/centers/shown";
import { regionFromCountry, regionOptions } from "@/lib/family-region";
import { geoCountry } from "@/lib/hosting";
import { phrase } from "@/lib/i18n/phrases";
import { getT } from "@/lib/i18n/server";
import { connectionCountry, countryStep, SURE_PARAM } from "@/lib/regions/country-gate";
import { openMineAction } from "./actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("cs.start.title"), robots: { index: false, follow: false }, referrer: "same-origin" };
}

const PAGE = "/centers/start";
const TOTAL = 3;

export default async function CenterStartPage({ searchParams }: { searchParams: Promise<{ country?: string; sure?: string }> }) {
  if (!(await centersForMe()) || !accountsOn()) notFound();
  const { t, locale } = await getT();
  const auth = authService();
  const account = await currentAccount();
  const shell = (step: number | null, title: string, body: ReactNode) => (
    <EntryShellV3
      title={title}
      eyebrow={t("cs.start.title")}
      lead={step ? t("cs.start.step", { n: step, total: TOTAL }) : undefined}
      back={{ href: "/centers", label: `← ${t("cs.start.back")}` }}
      testId="center-start"
    >
      {body}
    </EntryShellV3>
  );

  if (!account) {
    return shell(
      1,
      t("cs.start.login.title"),
      <>
        <p className="text-lg text-walnut">{t("cs.start.login.text")}</p>
        {auth.ok ? (
          <>
            <div className={ENTRY_V3.block}>
              <EmailCodeForm purpose="login" next={PAGE} />
            </div>
            {googleOn() && <GoogleButton next={PAGE} label={t("google.signIn")} />}
          </>
        ) : (
          <p className={ENTRY_V3.note}>{t("login.unavailable")}</p>
        )}
      </>,
    );
  }

  const mine = await openApplication(account.accountId);
  if (mine) {
    return shell(
      null,
      t("cs.start.have.title"),
      <ActionForm action={openMineAction} className={ENTRY_V3.block} data-testid="center-start-have">
        <p className="text-lg text-walnut">{t("cs.start.have.text", { center: mine.name })}</p>
        <SubmitButton busy="open" className={ENTRY_V3.primary}>
          {t("cs.start.have.open")}
        </SubmitButton>
      </ActionForm>,
    );
  }

  const near = geoCountry(await headers());
  const sp = await searchParams;
  const step = countryStep({ answer: [sp.country].flat()[0], sure: [sp.sure].flat()[0] === "1", near: connectionCountry(near) });
  const email = auth.ok ? await auth.service.maskedEmail(account.accountId).catch(() => null) : null;
  const as = email && <p className={ENTRY_V3.hint}>{t("cs.start.as", { email })}</p>;
  const nameOf = (id: string) => phrase(locale, regionOptions(true).find((o) => o.id === id)?.label ?? id);

  if (step.kind === "closed") {
    return shell(
      2,
      t("cs.start.country.title"),
      <section className={ENTRY_V3.block} data-testid="center-start-closed">
        <p role="alert" className="text-lg font-semibold text-walnut">
          {t("cs.start.closed")}
        </p>
        <p className={ENTRY_V3.soft}>{t("cs.start.closed.text")}</p>
        <Link href={PAGE} className={ENTRY_V3.secondary}>
          {t("start.country.other")}
        </Link>
        <Link href="/" className={ENTRY_V3.link}>
          {t("start.closed.home")}
        </Link>
      </section>,
    );
  }
  if (step.kind === "confirm") {
    return shell(
      2,
      t("cs.start.sure.title", { country: nameOf(step.country) }),
      <form method="get" action={PAGE} className={ENTRY_V3.block} data-testid="center-start-sure">
        <input type="hidden" name="country" value={step.country} />
        <input type="hidden" name={SURE_PARAM} value="1" />
        <p className="text-lg text-walnut">{t("cs.start.sure.text")}</p>
        <button type="submit" className={ENTRY_V3.primary}>
          {t("start.country.sure.yes")}
        </button>
        <Link href={PAGE} className={ENTRY_V3.link}>
          {t("start.country.other")}
        </Link>
      </form>,
    );
  }
  if (step.kind === "form") {
    return shell(
      3,
      t("cs.start.form.title"),
      <>
        <p className="flex flex-wrap items-center gap-x-3 text-lg text-walnut">
          {t("cs.start.country.is", { country: nameOf(step.country) })}
          <Link href={PAGE} className={ENTRY_V3.link}>
            {t("start.country.change")}
          </Link>
        </p>
        <ApplyForm country={step.country} />
        {as}
      </>,
    );
  }
  return shell(
    2,
    t("cs.start.country.title"),
    <>
      <form method="get" action={PAGE} className={ENTRY_V3.block} data-testid="center-start-country">
        <label className={ENTRY_V3.label}>
          {t("cs.start.country.title")}
          <select name="country" defaultValue={regionFromCountry(near, true)} className={ENTRY_V3.field}>
            {regionOptions(true).map((o) => (
              <option key={o.id} value={o.id}>
                {phrase(locale, o.label)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={ENTRY_V3.primary}>
          {t("start.country.next")}
        </button>
        <p className={ENTRY_V3.hint}>{t("cs.start.country.hint")}</p>
      </form>
      {as}
    </>,
  );
}
