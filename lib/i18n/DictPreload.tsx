"use client";
// П3 № 6: ссылка на словарь языка страницы — сразу в HTML (<link rel="preload">). Без неё браузер узнал бы о файле, только
// скачав и запустив общий код, — лишний круг по сети на слабой связи. Сам ничего не рисует.
import dynamic from "next/dynamic";
import type { Locale } from "./locales";

const PACKS = {
  ru: dynamic(() => import("./pack/ru")),
  en: dynamic(() => import("./pack/en")),
  kk: dynamic(() => import("./pack/kk")),
  ko: dynamic(() => import("./pack/ko")),
  uk: dynamic(() => import("./pack/uk")),
  tr: dynamic(() => import("./pack/tr")),
} satisfies Record<Locale, unknown>;

export function DictPreload({ locale }: { locale: Locale }) {
  const Pack = PACKS[locale];
  return <Pack />;
}
