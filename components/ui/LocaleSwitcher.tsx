"use client";
// I1 (#1166, флаг i18n_v1): переключатель языка интерфейса — в шапке сайта и в /account. Выбор → cookie ui_locale →
// страница перерисовывается на сервере (router.refresh), введённое в формах остаётся. Флаг выключен — ничего не рисуем.
// Л1d (флаг lang_live, вместе с design_v3): вместо выпадающего списка — кнопка «Язык сайта: <язык> ▾» и лист снизу
// (LangSheet) с теми же языками; выбор действует сразу на этом устройстве и не трогает книгу и голос вопросов.
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LangChoiceList } from "@/components/lang/LangChoiceList";
import { LangSheet } from "@/components/lang/LangSheet";
import { setLocaleAction } from "@/lib/i18n/actions";
import { useLocale, useT } from "@/lib/i18n/client";
import { DEFAULT_LOCALE, LOCALE_NAMES } from "@/lib/i18n/locales";

// Д1a (#1196): tone="dark" — для тёмной шапки v3 (SiteHeaderV3); по умолчанию — прежний вид, классы те же.
const TONE = {
  light: { label: "text-ink-soft", select: "min-h-12 rounded-button border border-line bg-paper px-3 text-base text-ink" },
  // Д2d: appearance-none — иначе iPhone Safari рисует свой светлый фон, и светлый текст на нём не читается; стрелка — своя
  dark: { label: "text-on-dark", select: "min-h-12 appearance-none rounded-button border border-ink-soft bg-walnut-deep pr-9 pl-4 text-base text-on-dark" },
} as const;

export function LocaleSwitcher({
  className = "",
  wide = false,
  tone = "light",
}: {
  className?: string;
  /** во всю ширину — в /account */
  wide?: boolean;
  /** Д1a: фон шапки v3 — тёмный */
  tone?: keyof typeof TONE;
}) {
  const { locale, enabled, choices, live } = useLocale();
  const { t } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!enabled) return null;
  if (live) {
    const shown = choices.includes(locale) ? locale : DEFAULT_LOCALE;
    return (
      <div className={`${wide ? "w-full" : ""} ${className}`} data-locale-live>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          data-testid="locale-switcher"
          data-live="true"
          className={`flex min-h-12 items-center gap-1 ${TONE[tone].label} ${wide ? "w-full justify-between text-ink" : ""}`}
        >
          <span lang={shown} data-testid="locale-switcher-value">
            {t("lang.site.button", { lang: LOCALE_NAMES[shown] })}
          </span>
          <span aria-hidden>▾</span>
        </button>
        <LangSheet
          open={open}
          onClose={() => setOpen(false)}
          title={t("lang.site.sheet.title")}
          lead={t("lang.site.sheet.lead")}
          doneLabel={t("start.v3.sheet.done")}
          closeLabel={t("start.v3.sheet.close")}
          testId="sheet-site-lang"
        >
          <LangChoiceList
            name="site-lang"
            label={t("lang.site.sheet.title")}
            // подписи — на самих языках (реестр), образцов голоса у языка сайта нет
            options={choices.map((l) => ({ id: l, label: LOCALE_NAMES[l], lang: l }))}
            value={shown}
            disabled={pending}
            onPick={(next) => {
              if (next === shown) return;
              setFailed(false);
              start(async () => {
                const r = await setLocaleAction(next).catch(() => ({ ok: false }));
                if (r.ok) router.refresh();
                else setFailed(true);
              });
            }}
            playLabel=""
            stopLabel=""
            testId="sheet-site-lang-list"
          />
          <p className="text-body-v3 text-danger" role="status" aria-live="polite" data-testid="sheet-site-lang-status">
            {failed ? t("lang.site.error") : ""}
          </p>
        </LangSheet>
      </div>
    );
  }
  return (
    <label className={`flex min-h-12 items-center gap-2 ${TONE[tone].label} ${wide ? "w-full justify-between" : ""} ${className}`}>
      <span className={wide ? "text-ink" : "sr-only"}>{t("locale.label")}</span>
      <select
        data-testid="locale-switcher"
        // Д4d: cookie или браузер мог выбрать язык, которого нет среди choices (слой ui = off), — на деле всё по-русски, это и показываем.
        // Л1b: ru · en · kk · ko · uk — у всех полный словарь; подписи — на самих языках (LOCALE_NAMES из реестра)
        value={choices.includes(locale) ? locale : DEFAULT_LOCALE}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          start(async () => {
            const r = await setLocaleAction(next).catch(() => ({ ok: false })); // #1929: без связи — слова рядом, а не экран ошибки
            setFailed(!r.ok);
            if (r.ok) router.refresh();
          });
        }}
        className={TONE[tone].select}
      >
        {choices.map((l) => (
          <option key={l} value={l} lang={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
      {failed && (
        <span role="alert" className={tone === "dark" ? "text-on-dark" : "text-danger"} data-testid="locale-switcher-fail">
          {t("lang.site.error")}
        </span>
      )}
      {tone === "dark" && (
        <span aria-hidden className="pointer-events-none -ml-8 w-4 text-on-dark">
          ▾
        </span>
      )}
    </label>
  );
}
