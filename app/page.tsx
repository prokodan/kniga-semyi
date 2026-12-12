import type { Metadata } from "next";
import Link from "next/link";
import { demoListenPath } from "@/components/site/demo-voice";
import { loginOn, siteOn } from "@/components/site/gate";
import { Landing } from "@/components/site/Landing";
import { fromPrice, siteOffers } from "@/components/site/offers";
import { pageMeta } from "@/components/site/seo";
import { SiteShell } from "@/components/site/SiteShell";
import { AKNC_START_LINK } from "@/lib/interview/start-choices";
import { OG_LOCALE } from "@/lib/i18n/meta";
import { getT } from "@/lib/i18n/server";

// Главная: вход в «Старт семьи» (I1). Решение Данила 01.12: бренд нейтральный — «우리 이야기» и корейский только
// при входе от АКНЦ (`/?pack=koryo` → дальше `/start?pack=koryo`); общая ссылка — без корейской привязки.
// Тексты — без флага (это тексты); поведение /start не меняется.
// S2е (флаг landing_v3): на общей ссылке — новая главная сайта (три шага, голос по QR, цены, вопросы); вход от АКНЦ
// (`?pack=koryo`) и выключенный флаг (Production) — прежний первый экран ниже, без изменений.
type Q = Promise<Record<string, string | string[] | undefined>>;
const isAknc = (q: Awaited<Q>) => [q.pack].flat().includes("koryo");

export async function generateMetadata({ searchParams }: { searchParams: Q }): Promise<Metadata> {
  if (isAknc(await searchParams) || !siteOn()) return {};
  const { locale, t } = await getT();
  return pageMeta({
    title: t("home.meta.title"),
    description: t("home.meta.description"),
    path: "/",
    brand: t("brand"),
    ogLocale: OG_LOCALE[locale],
  });
}

export default async function Home({ searchParams }: { searchParams: Q }) {
  const q = await searchParams;
  const aknc = isAknc(q);
  const { t } = await getT();
  if (!aknc && siteOn()) {
    return (
      <SiteShell showLogin={loginOn()}>
        <Landing demoListen={demoListenPath()} fromKzt={fromPrice(await siteOffers())} />
      </SiteShell>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-6 py-16">
      <h1 className="font-serif text-4xl leading-tight">
        {t("brand")}
        {aknc && (
          <span className="block text-2xl text-ink-soft" lang="ko">
            우리 이야기
          </span>
        )}
      </h1>
      <p className="text-elder text-ink-soft">
        {aknc ? t("aknc.lead") : t("aknc.leadNeutral")}
      </p>
      <Link
        href={aknc ? AKNC_START_LINK : "/start"}
        className="button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark"
      >
        {t("home.cta")}
      </Link>
      <p className="text-sm text-muted">{t("home.noSignup")}</p>
    </main>
  );
}
