// Ц3 (флаг centers_v1, docs/v3/CENTERS.md §12.4): профиль и оформление центра. Доступно и на проверке: это единственное, что центр может
// менять до подтверждения. ?setup=1 — пришли из мастера: «Дальше» сохраняет и возвращает к шагам.
import type { Metadata } from "next";
import { BrandEditor } from "@/components/center/brand/BrandEditor";
import { LogoForm } from "@/components/center/brand/LogoForm";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { CITY_MAX, GREETING_MAX, LOGO_MAX, logoUrl, NAME_MAX } from "@/lib/centers/brand-write";
import { centerPage } from "@/lib/centers/gate";
import { requireCenterStore } from "@/lib/db/centers";
import { NEW_BRAND } from "@/lib/db/centers/apply";
import { getT, localesOn } from "@/lib/i18n/server";
import { removeLogoAction } from "./actions";
import { isBrandNote, isGoodBrand } from "./notes";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ce.set.brand"), robots: { index: false, follow: false } };
}

export default async function BrandPage({ searchParams }: { searchParams: Promise<{ r?: string; setup?: string }> }) {
  const { org } = await centerPage("org_brand");
  const { r, setup: s } = await searchParams;
  const setup = s === "1";
  const { t, locale } = await getT();
  const row = await requireCenterStore().brand(org.id);
  const brand = row ?? NEW_BRAND;
  const logo = await logoUrl(row);
  return (
    <CenterShell title={t("ce.set.brand")} tab="settings" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("cs.brand.lead")}</p>
      {isBrandNote(r) && (
        <p role={isGoodBrand(r) ? "status" : "alert"} className={isGoodBrand(r) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error} data-testid="center-brand-note" data-note={r}>
          {t(`cs.brand.r.${r}`)}
        </p>
      )}
      <section className={CV3.card} aria-labelledby="brand-logo">
        <h2 id="brand-logo" className={CV3.h2}>
          {t("cs.brand.logo")}
        </h2>
        <p className="text-body-v3 text-ink-soft">{t(logo ? "cs.brand.logo.text" : "cs.brand.logo.none")}</p>
        {!logo && <p className="text-body-v3 text-ink-soft">{t("cs.brand.logo.text")}</p>}
        <LogoForm max={LOGO_MAX} setup={setup} />
        {row?.logo_path && (
          <details>
            <summary className="flex min-h-12 cursor-pointer items-center text-danger underline underline-offset-4">{t("cs.brand.logo.remove")}</summary>
            <ActionForm action={removeLogoAction} className="flex max-w-md flex-col gap-3 pt-2">
              {setup && <input type="hidden" name="setup" value="1" />}
              <p className="text-walnut">{t("cs.brand.logo.remove.text")}</p>
              <SubmitButton busy="delete" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
                {t("cs.brand.logo.remove.yes")}
              </SubmitButton>
            </ActionForm>
          </details>
        )}
      </section>
      <BrandEditor
        initial={{ name: org.name, city: org.city ?? "", color: brand.color, idle: brand.idle, langs: brand.langs.length ? brand.langs : [locale], packs: brand.packs, greeting: brand.greeting }}
        locales={localesOn()}
        logo={logo}
        setup={setup}
        limits={{ name: NAME_MAX, city: CITY_MAX, greeting: GREETING_MAX }}
      />
    </CenterShell>
  );
}
