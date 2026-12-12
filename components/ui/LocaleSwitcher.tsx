"use client";
// I1 (#1166, флаг i18n_v1): переключатель языка интерфейса — в шапке сайта и в /account. Выбор → cookie ui_locale →
// страница перерисовывается на сервере (router.refresh), введённое в формах остаётся. Флаг выключен — ничего не рисуем.
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocaleAction } from "@/lib/i18n/actions";
import { useLocale, useT } from "@/lib/i18n/client";
import { LOCALE_NAMES, LOCALES } from "@/lib/i18n/locales";

export function LocaleSwitcher({ className = "", wide = false }: { className?: string; /** во всю ширину — в /account */ wide?: boolean }) {
  const { locale, enabled } = useLocale();
  const { t } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  if (!enabled) return null;
  return (
    <label className={`flex min-h-12 items-center gap-2 text-ink-soft ${wide ? "w-full justify-between" : ""} ${className}`}>
      <span className={wide ? "text-ink" : "sr-only"}>{t("locale.label")}</span>
      <select
        data-testid="locale-switcher"
        value={locale}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          start(async () => {
            await setLocaleAction(next);
            router.refresh();
          });
        }}
        className="min-h-12 rounded-button border border-line bg-paper px-3 text-base text-ink"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
