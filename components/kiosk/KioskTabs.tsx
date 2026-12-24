"use client";
import Link from "next/link";
import { useT } from "@/lib/i18n/client";
import { useKiosk } from "./KioskContext";
import { KV3 } from "./v3";

// #200: вкладки киоска — «Очередь дня» (запись) и «Архив» (публичный экран центра).
const TABS = [
  { href: "/kiosk/queue", label: "Очередь дня" },
  { href: "/kiosk/archive", label: "Архив" },
] as const;

export function KioskTabs({ current, v3 = false }: { current: (typeof TABS)[number]["href"]; v3?: boolean }) {
  const { kind } = useKiosk();
  const { t } = useT();
  // Ц4 (флаг centers_v1): есть главный экран — «Показ» и «Чтение» там. У планшета центра вкладок «Очередь дня» / «Архив» нет: права на архив
  // у него тоже нет; общий PIN видит прежние вкладки и дорогу на главный экран.
  const home =
    kind === "off" ? null : (
      <a href="/kiosk" data-testid="kiosk-home-link" className={v3 ? (kind === "tablet" ? KV3.secondary : `${KV3.tab} ${KV3.tabOff}`) : "inline-flex min-h-16 items-center px-4 text-elder text-ink-soft"}>
        {t("ki.home")}
      </a>
    );
  if (kind === "tablet") return home;
  // Д4a (флаг design_v3): те же вкладки и порядок; вид — как переключатель в макете киоска (активная светлая, ≥ 64 px)
  if (v3) {
    return (
      <nav aria-label="Разделы киоска" className={home ? `${KV3.tabs} flex-wrap` : KV3.tabs}>
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined} className={`${KV3.tab} ${t.href === current ? KV3.tabOn : KV3.tabOff}`}>
            {t.label}
          </Link>
        ))}
        {home}
      </nav>
    );
  }
  return (
    <nav aria-label="Разделы киоска" className="flex w-full gap-2 rounded-button bg-paper-deep p-1 sm:w-auto">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === current ? "page" : undefined}
          className={`inline-flex min-h-16 flex-1 items-center justify-center rounded-button px-4 text-elder whitespace-nowrap sm:flex-none ${
            t.href === current ? "bg-ink text-paper" : "text-ink-soft active:bg-paper"
          }`}
        >
          {t.label}
        </Link>
      ))}
      {home}
    </nav>
  );
}
