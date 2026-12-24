// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §12.2, РД-12): «Статистика» — записано, готово, передано, подарки, остаток; по месяцам и за год.
// Главное действие одно — «Скачать таблицу». Имён, номеров книг и рассказов здесь нет: их нет уже в выборке.
import type { Metadata } from "next";
import Link from "next/link";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { centerPage } from "@/lib/centers/gate";
import { loadReport } from "@/lib/centers/stats";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("ce.nav.stats"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";
const BIG = "font-display text-4xl leading-tight font-bold text-walnut";
const SHOWN = ["recorded", "ready", "handed", "gifts"] as const;

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ y?: string }> }) {
  const { org } = await centerPage("org_stats");
  const [{ y }, { t, locale }] = await Promise.all([searchParams, getT()]);
  const s = await loadReport(org, y);
  const empty = s.all.recorded + s.all.gifts === 0;
  const monthName = (month: string) => new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(new Date(`${month}-15T00:00:00Z`));
  const book = s.left?.find((l) => l.unit === "book");
  const others = s.left?.filter((l) => l.unit !== "book" && l.available + l.held > 0) ?? [];

  return (
    <CenterShell title={t("ce.nav.stats")} tab="stats" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("cd.s.lead")}</p>

      {empty ? (
        <p className={CV3.empty} data-testid="stats-empty">
          {t("cd.s.empty")}
        </p>
      ) : (
        <>
          <section className="flex flex-col gap-3" aria-labelledby="stats-all">
            <h2 id="stats-all" className={CV3.h2}>
              {t("cd.s.all")}
            </h2>
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="stats-all">
              {SHOWN.map((k) => (
                <div key={k} className={CV3.tile} data-stat={k} data-n={s.all[k]}>
                  <dt className="font-semibold text-walnut">{t(`cd.s.${k}`)}</dt>
                  <dd className={BIG}>{s.all[k]}</dd>
                  <dd className={SMALL}>{t(`cd.s.${k}.hint`, { n: s.all.giftsStarted })}</dd>
                </div>
              ))}
              {book ? (
                <div className={CV3.tile} data-stat="left" data-n={book.available}>
                  <dt className="font-semibold text-walnut">{t("cd.s.left")}</dt>
                  <dd className={BIG}>{book.available}</dd>
                  <dd className={SMALL}>{t("cd.s.left.hint", { n: book.held })}</dd>
                  {others.map((l) => (
                    <dd key={l.unit} className={SMALL}>
                      {t(`cm.unit.${l.unit}`)}: {l.available}
                    </dd>
                  ))}
                </div>
              ) : null}
            </dl>
            {s.gone > 0 ? <p className={SMALL}>{t("cd.s.gone", { n: s.gone })}</p> : null}
            {s.community > 0 ? <p className={SMALL}>{t("cd.s.community", { n: s.community })}</p> : null}
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="stats-months">
            <h2 id="stats-months" className={CV3.h2}>
              {t("cd.s.months")}
            </h2>
            {s.years.length > 1 ? (
              <nav aria-labelledby="stats-months" className={CV3.tabs}>
                {s.years.map((year) => (
                  <Link key={year} href={`/center/stats?y=${year}`} aria-current={year === s.year ? "page" : undefined} className={`${CV3.tab} ${year === s.year ? CV3.tabOn : CV3.tabOff}`}>
                    {t("cd.s.year", { y: year })}
                  </Link>
                ))}
              </nav>
            ) : null}
            <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-card-v3 border border-line bg-paper" data-testid="stats-months">
              {[{ ...s.total, month: "" }, ...s.months.toReversed()].map((m) => (
                <li key={m.month || "total"} className={`flex flex-col gap-1 px-4 py-3 ${m.month ? "" : "bg-linen"}`} data-month={m.month || "total"}>
                  <h3 className="text-lg font-semibold text-walnut first-letter:uppercase">{m.month ? monthName(m.month) : t("cd.s.total", { y: s.year })}</h3>
                  {SHOWN.some((k) => m[k] > 0) ? (
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
                      {SHOWN.map((k) => (
                        <div key={k} className="flex items-baseline justify-between gap-2 sm:flex-col sm:justify-start sm:gap-0">
                          <dt className={SMALL}>{t(`cd.s.${k}`)}</dt>
                          <dd className="text-xl font-semibold text-walnut">{m[k]}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className={SMALL}>{t("cd.s.quiet")}</p>
                  )}
                </li>
              ))}
            </ul>
            <a href={`/api/center/stats?y=${s.year}`} download className={`${CV3.btn} mt-2 self-start`} data-testid="stats-download">
              {t("cd.s.download")}
            </a>
            <p className={SMALL}>{t("cd.s.download.hint", { y: s.year })}</p>
          </section>
        </>
      )}
    </CenterShell>
  );
}
