"use client";
// Ц5 (docs/v3/CENTERS.md §12.3): «Кого записываем?» — первый экран планшета после кода волонтёра. Одно главное действие — «Новый человек»;
// рядом те, кого ждут сегодня (имена без телефонов), и книги, которые сегодня уже начали.
import Link from "next/link";
import type { QueueItem } from "@/app/api/kiosk/_lib/store";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { KioskTabs } from "@/components/kiosk/KioskTabs";
import { LogoutButton } from "@/components/kiosk/LogoutButton";
import { QueueAutoRefresh } from "@/components/kiosk/QueueAutoRefresh";
import type { TodayElder } from "@/lib/centers/elders";
import { useT } from "@/lib/i18n/client";
import { kGhost, kPrimary } from "../ui";
import { KV3 } from "../v3";

interface Props {
  center: string;
  /** Сейчас, по часам сервера: день пишем на языке экрана */
  now: string;
  /** Часы центра */
  tz: string;
  volunteer: string | null;
  elders: Pick<TodayElder, "id" | "name">[];
  items: QueueItem[];
  v3?: boolean;
}

export function TodayPeople({ center, now, tz, volunteer, elders, items, v3 = false }: Props) {
  const { t, locale } = useT();
  const today = new Date(now).toLocaleDateString(locale, { day: "numeric", month: "long", weekday: "long", timeZone: tz });
  const h2 = v3 ? KV3.h2 : "font-serif text-3xl";
  const name = v3 ? "min-w-0 flex-1 text-elder font-semibold break-words text-paper" : "min-w-0 flex-1 text-elder font-semibold break-words text-ink";
  const soft = v3 ? "text-elder text-on-dark-muted" : "text-elder text-muted";
  const row = v3 ? `${KV3.card} sm:flex-row sm:items-center` : "flex flex-col gap-4 rounded-card border border-line bg-paper p-4 sm:flex-row sm:items-center";
  const go = `${v3 ? KV3.secondary : kGhost} w-full sm:w-auto`;
  return (
    <main className={v3 ? KV3.main : "mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8"} data-testid="kiosk-today">
      <QueueAutoRefresh />
      {v3 ? <KioskBrandV3 sub={`${t("meta.title")} · ${center}`} /> : null}
      <header className={v3 ? KV3.header : "flex min-h-18 flex-wrap items-center gap-4 border-b border-line pb-4"}>
        <div className={v3 ? KV3.titleBox : "min-w-0 flex-1 basis-full"}>
          <h1 className={v3 ? KV3.h1 : "font-serif text-4xl"}>{t("cb.today.title")}</h1>
          <p className={soft} suppressHydrationWarning>
            {today}
            {volunteer ? ` · ${t("cb.today.volunteer", { name: volunteer })}` : ""}
          </p>
        </div>
        <KioskTabs current="/kiosk/queue" v3={v3} />
        <LogoutButton v3={v3} />
      </header>

      <Link href="/kiosk/new" className={`${v3 ? KV3.primary : kPrimary} w-full py-6`} data-testid="kiosk-new-person">
        {t("cb.today.new")}
      </Link>

      {elders.length > 0 ? (
        <section className="flex flex-col gap-4" aria-labelledby="today-expected" data-testid="kiosk-expected">
          <h2 id="today-expected" className={h2}>
            {t("cb.today.expected")}
          </h2>
          <ul className="flex flex-col gap-3">
            {elders.map((e) => (
              <li key={e.id} className={row}>
                <p className={name}>{e.name}</p>
                <Link href={`/kiosk/new?elder=${e.id}`} className={go}>
                  {t("cb.today.start")}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {items.length > 0 ? (
        <section className="flex flex-col gap-4" aria-labelledby="today-continue" data-testid="kiosk-continue">
          <h2 id="today-continue" className={h2}>
            {t("cb.today.continue")}
          </h2>
          <ul className="flex flex-col gap-3">
            {items.map((it) => (
              <li key={it.familyId} className={row}>
                <p className={name}>
                  {it.name}
                  <span className={`block font-normal ${soft}`}>
                    {it.stories.total > 0 ? t("cb.today.stories", { n: it.stories.total }) : t("cb.today.stories.none")}
                  </span>
                </p>
                <Link href={`/kiosk/session/${it.familyId}`} className={go}>
                  {t("cb.today.go")}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {elders.length + items.length === 0 ? <p className={v3 ? KV3.empty : "rounded-card bg-paper-deep p-8 text-center text-ink-soft"}>{t("cb.today.none")}</p> : null}
    </main>
  );
}
