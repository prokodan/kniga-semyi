"use client";
// Ц4 (docs/v3/CENTERS.md §12.3 «Главный»): три большие кнопки. Главная — «Записать рассказ»; рядом с каждой строкой — что будет дальше.
// «Показ» и «Чтение» — обычные ссылки целой страницей: дальше экран решает сервер, а кнопка «Назад» к спискам не вернёт.
import { useKiosk } from "@/components/kiosk/KioskContext";
import { LogoutButton } from "@/components/kiosk/LogoutButton";
import { KV3 } from "@/components/kiosk/v3";
import { useT } from "@/lib/i18n/client";
import { CenterMark, EndDay, LangSwitch, MadeWith } from "./parts";

const TILE = "press flex flex-col justify-center gap-3 rounded-card-v3 border-v3 p-6 text-left sm:p-8";

export function KioskHome({ record, day }: { record: string; day: { volunteer: string | null } | null }) {
  const { t } = useT();
  const { kind, greeting } = useKiosk();
  return (
    <main className={`${KV3.main} min-h-dvh justify-between`} data-testid="kiosk-home">
      <header className="flex flex-wrap items-center justify-between gap-6">
        <CenterMark />
        <LangSwitch />
      </header>
      <h1 className={KV3.h1Sm}>{greeting ?? t("ki.home.hello")}</h1>
      <div className="grid gap-5 lg:grid-cols-2">
        <a href={record} data-testid="kiosk-home-record" className={`${TILE} min-h-44 border-on-dark-muted bg-org lg:col-span-2`}>
          <span className="font-display text-5xl leading-tight font-bold text-paper">{t("ki.home.record")}</span>
          <span className="text-elder text-paper">{t("ki.home.record.text")}</span>
        </a>
        <a href="/kiosk/show" data-testid="kiosk-home-show" className={`${TILE} min-h-36 border-line-dark bg-walnut-soft`}>
          <span className="font-display text-4xl leading-tight font-bold text-paper">{t("ki.home.show")}</span>
          <span className="text-elder text-on-dark">{t("ki.home.show.text")}</span>
        </a>
        <a href="/kiosk/read" data-testid="kiosk-home-read" className={`${TILE} min-h-36 border-line-dark bg-walnut-soft`}>
          <span className="font-display text-4xl leading-tight font-bold text-paper">{t("ki.home.read")}</span>
          <span className="text-elder text-on-dark">{t("ki.home.read.text")}</span>
        </a>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-4">
        {day ? (
          <p className="flex flex-wrap items-center gap-4 text-elder text-on-dark">
            {day.volunteer && <span data-testid="kiosk-volunteer">{t("ki.home.volunteer", { name: day.volunteer })}</span>}
            <EndDay quiet />
          </p>
        ) : kind === "pin" ? (
          <LogoutButton v3 />
        ) : (
          <span />
        )}
        <MadeWith />
      </footer>
    </main>
  );
}
