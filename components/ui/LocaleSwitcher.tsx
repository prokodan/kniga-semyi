"use client";
// I1 (#1166, флаг i18n_v1): переключатель языка интерфейса — в шапке сайта и в /account. Выбор → cookie ui_locale →
// страница перерисовывается на сервере (router.refresh), введённое в формах остаётся. Флаг выключен — ничего не рисуем.
import { useRouter } from "next/navigation";
import { useTransition } from "react";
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
  const { locale, enabled, choices } = useLocale();
  const { t } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  if (!enabled) return null;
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
            await setLocaleAction(next);
            router.refresh();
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
      {tone === "dark" && (
        <span aria-hidden className="pointer-events-none -ml-8 w-4 text-on-dark">
          ▾
        </span>
      )}
    </label>
  );
}
