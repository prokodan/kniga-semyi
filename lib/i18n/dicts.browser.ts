// П3 № 6: словари в БРАУЗЕРЕ — только язык страницы, отдельным файлом (≈ 80 КБ gzip вместо ≈ 440 за шесть).
// Подменяет dicts.ts в браузерной сборке (next.config.ts, turbopack.resolveAlias → browser).
//
// Как это работает. Сервер рисует страницу сразу на нужном языке — HTML прежний. В браузере I18nProvider зовёт needDict(язык):
// словаря нет — React ждёт его загрузки, оживляя страницу (HTML сервера на экране), и продолжает с того же места. Ссылка на
// файл уже в HTML (DictPreload), поэтому лишнего круга по сети нет. Смена языка: router.refresh идёт переходом — прежний
// экран стоит, пока не придёт новый словарь, дерево не пересоздаётся (запись не обрывается).
import { use } from "react";
import type { Dict, Phrases } from "./dicts";
import type { Locale } from "./locales";

interface Pack {
  dict: Dict;
  phrases: Phrases;
}

const LOAD: Record<Locale, () => Promise<Pack>> = {
  ru: () => import("./pack/ru"),
  en: () => import("./pack/en"),
  kk: () => import("./pack/kk"),
  ko: () => import("./pack/ko"),
  uk: () => import("./pack/uk"),
  tr: () => import("./pack/tr"),
};

const RETRY_MS = [300, 1_000, 3_000];

const packs = new Map<Locale, Pack>();
const pending = new Map<Locale, Promise<void>>();

async function fetchPack(locale: Locale): Promise<void> {
  for (let i = 0; ; i++) {
    try {
      packs.set(locale, await LOAD[locale]());
      return;
    } catch (e) {
      const wait = RETRY_MS[i];
      if (wait !== undefined) {
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      // Сеть пропала при смене языка: экран остаётся на прежнем языке, а не падает.
      if (packs.size > 0) return;
      // Первый вход и ни одного словаря — обычный экран «нет сети»; «Попробовать ещё раз» начнёт загрузку заново.
      pending.delete(locale);
      throw new Error(`Failed to fetch dictionary ${locale}`, { cause: e }); // слова «Failed to fetch» — для isNetError
    }
  }
}

/** Загрузить словарь; повторный вызов — та же загрузка. */
export function loadDict(locale: Locale): Promise<void> {
  let p = pending.get(locale);
  if (!p) {
    p = fetchPack(locale);
    pending.set(locale, p);
  }
  return p;
}

const warned = new Set<Locale>();

/** Словарь языка. Не загружен — любой загруженный (лучше другой язык, чем пустой экран) и след в консоли: это ошибка кода. */
export function dictOf(locale: Locale): Dict | null {
  const own = packs.get(locale);
  if (own) return own.dict;
  if (!warned.has(locale)) {
    warned.add(locale);
    console.error(`[i18n] словарь «${locale}» не загружен: возьмите t из useT() или вызовите needDict(язык) при отрисовке`);
  }
  return packs.values().next().value?.dict ?? null;
}

export function phrasesOf(locale: Locale): Phrases {
  return packs.get(locale)?.phrases ?? {};
}

/** Вызывать только при отрисовке компонента: словаря нет — компонент ждёт загрузки (Suspense). */
export function needDict(locale: Locale): void {
  // use(), в отличие от хуков, разрешён в условии и во вспомогательной функции — лишь бы шла отрисовка
  // eslint-disable-next-line react-hooks/rules-of-hooks
  if (!packs.has(locale)) use(loadDict(locale));
}
