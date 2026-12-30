"use client";
// Ц4: общие куски экранов планшета центра — знак центра, «Сделано с memoroots», языки, «Завершить день».
import Image from "next/image";
import { useState } from "react";
import { useKiosk } from "@/components/kiosk/KioskContext";
import { KV3 } from "@/components/kiosk/v3";
import { useBroken } from "@/components/ui/useBroken";
import { chooseKioskLang } from "@/lib/centers/kiosk/lang";
import { useLocale, useT } from "@/lib/i18n/client";
import { LOCALE_NAMES } from "@/lib/i18n/locales";
import { useLeave } from "./leave";

/** Логотип центра крупно; логотипа нет или не прочитался — название. */
export function CenterMark({ size = "lg" }: { size?: "lg" | "xl" }) {
  const { logo, name } = useKiosk();
  const { broken, img } = useBroken();
  if (logo && !broken)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- адрес нашей ручки, картинка центра любого размера
      <img src="/api/kiosk/show/logo" alt={name} {...img} data-center-logo className={`max-w-[70vw] object-contain ${size === "xl" ? "h-[34vh]" : "h-32 sm:h-40"}`} />
    );
  return <p className={`font-display font-bold break-words text-paper ${size === "xl" ? "text-6xl sm:text-7xl" : "text-5xl"}`}>{name}</p>;
}

export function MadeWith() {
  const { t } = useT();
  const [before, after] = t("ki.made", { name: "|" }).split("|");
  const [bad, setBad] = useState(false); // #1940: без сети знак не загрузился — остаётся слово
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-3 text-elder text-on-dark-muted" data-made-with>
      {before?.trim()}
      {bad ? (
        <span>memoroots</span>
      ) : (
        <Image src="/brand/memoroots-wordmark-light.svg" alt="memoroots" width={4809} height={924} unoptimized onError={() => setBad(true)} className="h-auto w-36" />
      )}
      {after?.trim()}
    </p>
  );
}

/** Язык меняет сам старейшина: названия языков — на них самих. Страница перечитывается целиком, выбор живёт до конца записи. */
export function LangSwitch() {
  const { langs } = useKiosk();
  const { locale } = useLocale();
  const { t } = useT();
  if (langs.length < 2) return null;
  return (
    <nav aria-label={t("ki.lang")} className="flex flex-wrap gap-2" data-testid="kiosk-langs">
      {langs.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          onClick={() => {
            chooseKioskLang(l);
            window.location.reload();
          }}
          className={`${KV3.tab} ${l === locale ? KV3.tabOn : KV3.tabOff}`}
        >
          {LOCALE_NAMES[l]}
        </button>
      ))}
    </nav>
  );
}

/** «Завершить день»: сначала — что будет, потом кнопка. Планшет остаётся подключённым. */
export function EndDay({ quiet = false }: { quiet?: boolean }) {
  const { t } = useT();
  const leave = useLeave();
  const [ask, setAsk] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");

  async function end() {
    setState("busy");
    const res = await fetch("/api/kiosk/day", { method: "DELETE" }).catch(() => null);
    if (res?.ok || res?.status === 401) return leave("/kiosk");
    setState("error");
  }

  return (
    <>
      <button type="button" data-testid="kiosk-end-day" onClick={() => setAsk(true)} className={quiet ? KV3.quiet : KV3.secondary}>
        {t("ki.day.end")}
      </button>
      {ask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-walnut-deep/90 p-5">
          <div role="dialog" aria-modal="true" aria-labelledby="end-day" className={`${KV3.card} w-full max-w-2xl gap-6 text-left`}>
            <h2 id="end-day" className={KV3.h1Sm}>
              {t("ki.day.end.ask")}
            </h2>
            <p className={KV3.lead}>{t("ki.day.end.text")}</p>
            {state === "error" && (
              <p role="alert" className={KV3.error}>
                {t("ki.err.net")}
              </p>
            )}
            <div className="flex flex-col gap-4 sm:flex-row">
              <button type="button" data-testid="kiosk-end-day-yes" onClick={() => void end()} disabled={state === "busy"} className={KV3.primary}>
                {t("ki.day.end.yes")}
              </button>
              <button type="button" onClick={() => setAsk(false)} className={KV3.secondary}>
                {t("ki.day.end.no")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
