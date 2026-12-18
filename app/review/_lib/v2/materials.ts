// Л1e (#1273, флаг review_v2): каталог карточек проверки носителями v2 — ТОЛЬКО каталог и вымышленные тексты:
//   • «Фраза» — то, что интервью говорит одинаково всем семьям: студийная библиотека (lib/voice/library-texts.ts: вопросы банка,
//     мостики, переходы, переспросы, приписки) и тексты вопросов банка (content/packs) на языках, которых нет в библиотеке;
//   • «Интерфейс» — строки словарей lib/i18n/dict по разделам-экранам, со скриншотом русского экрана (docs/design/v3/screens);
//   • «Книга» — банк качества / наборы eval и демо (app/admin/quality/checks/_lib → loadMaterials, store.ts).
// Главы и расшифровки живых семей сюда не попадают никогда: модуль не читает таблицы рассказов семей (тест v2.test.ts).
import { CULTURE_PACKS, applyPacks } from "@/content/packs";
import { GENERAL_QUESTIONS } from "@/content/packs/general/questions";
import type { PackLang } from "@/content/packs";
import { en } from "@/lib/i18n/dict/en";
import { kk } from "@/lib/i18n/dict/kk";
import { ko } from "@/lib/i18n/dict/ko";
import { tr } from "@/lib/i18n/dict/tr";
import { uk } from "@/lib/i18n/dict/uk";
import { ru as ruDict, type Key } from "@/lib/i18n/dict/ru";
import { account } from "@/lib/i18n/dict/ru/account";
import { auth } from "@/lib/i18n/dict/ru/auth";
import { book } from "@/lib/i18n/dict/ru/book";
import { common } from "@/lib/i18n/dict/ru/common";
import { homeV3 } from "@/lib/i18n/dict/ru/home-v3";
import { plan } from "@/lib/i18n/dict/ru/plan";
import { record } from "@/lib/i18n/dict/ru/record";
import { site } from "@/lib/i18n/dict/ru/site";
import { start } from "@/lib/i18n/dict/ru/start";
import { v3 } from "@/lib/i18n/dict/ru/v3";
import type { ReviewTaskLang } from "@/lib/types";
import { CATALOG as PHRASE_CATALOG } from "@/lib/interview/phrases";
import { libraryTexts } from "@/lib/voice/library-texts";
import type { CatalogCard } from "./core";

// ---------------- «Фраза»: источники фраз ----------------

export interface Phrase {
  /** Адрес правки: phrase:<источник>:<id> */
  ref: string;
  /** Вид фразы: question, bridge, reask, gentle, filler, ack, neutral */
  group: string;
  /** Русский исходник (у ru-фразы — она же) */
  ru: string;
  /** Фраза на целевом языке */
  text: string;
  /** Есть ли голос в студийной библиотеке (▶) */
  audio: boolean;
}

/**
 * Источник фраз. Каталог фраз движка lib/interview/phrases (Л1a: ru, kk, ko, en, uk; ТР2 — tr — источник правды по фразам движка),
 * студийная библиотека (lib/voice/library-texts.ts: вопросы банка и прочее, что звучит одинаково) и банк вопросов (ko).
 * Одинаковый текст из двух источников — одна карточка (первым — каталог движка: правка идёт в его файл).
 */
export interface PhraseSource {
  id: string;
  phrases(lang: ReviewTaskLang): Phrase[];
}

/**
 * Каталог фраз движка (Л1a): фраза на языке задания с русским исходником. Плейсхолдеры ({name}, {block}) показываем как
 * есть — носитель проверяет грамматику вокруг подстановки. reviewed — уже вычитанные носителем идут после невычитанных.
 */
export const catalogPhraseSource: PhraseSource = {
  id: "catalog",
  phrases(lang) {
    const list = PHRASE_CATALOG.filter((p) => p.text[lang]?.trim());
    const reviewed = (p: (typeof list)[number]) => (lang !== "ru" && p.reviewed[lang] ? 1 : 0);
    return [...list]
      .sort((a, b) => reviewed(a) - reviewed(b))
      .map((p) => ({ ref: `phrase:catalog:${p.id}`, group: p.kind, ru: p.text.ru, text: p.text[lang], audio: false }));
  },
};

/**
 * Студийная библиотека: ru — все фразы; другой язык — его фразы (ref «<язык>:<id>») с русской парой по id. Л4c (#1352):
 * не только kk — у ko / en / uk в библиотеке с Л3c вопросы банка, отклики, ожидания, мостики (карточки с ▶); tr — с ТР4
 * (озвучен ли язык — решает библиотека: нет клипов tr — карточек библиотеки нет, фразы идут из каталога без ▶).
 */
export const libraryPhraseSource: PhraseSource = {
  id: "library",
  phrases(lang) {
    const all = libraryTexts();
    if (lang === "ru")
      return all
        .filter((t) => !t.lang)
        .map((t) => ({
          ref: `phrase:library:${t.ref}`,
          group: t.kind,
          ru: t.text,
          text: t.text,
          audio: true,
        }));
    const ruByRef = new Map(all.filter((t) => !t.lang).map((t) => [t.ref, t.text]));
    const prefix = `${lang}:`;
    return all
      .filter((t) => t.lang === lang)
      .map((t) => ({
        ref: `phrase:library:${t.ref}`,
        group: t.kind,
        ru: ruByRef.get(t.ref.startsWith(prefix) ? t.ref.slice(prefix.length) : t.ref) ?? "",
        text: t.text,
        audio: true,
      }));
  },
};

/** Вопросы банка (content/packs: костяк + каждый слой) с текстом на языке — для языков, которых нет в библиотеке (ko). */
export const bankPhraseSource: PhraseSource = {
  id: "bank",
  phrases(lang) {
    if (lang !== "ko") return []; // ru, kk, en, uk, tr — в библиотеке с голосом (ko — здесь, ради прежних адресов заданий)
    const packLang: PackLang = lang;
    const out = new Map<string, Phrase>();
    const combos = [[], ...Object.values(CULTURE_PACKS).map((p) => [p])];
    for (const layers of combos) {
      for (const q of applyPacks(GENERAL_QUESTIONS, layers)) {
        const text = q.text[packLang]?.trim();
        if (!text || out.has(q.id)) continue;
        out.set(q.id, {
          ref: `phrase:bank:${q.id}`,
          group: "question",
          ru: q.text.ru,
          text,
          audio: false,
        });
      }
    }
    return [...out.values()];
  },
};

/**
 * Порядок: каталог движка (правка — в его файл), банк (ko: прежние адреса phrase:bank:<id> заданий сохраняются), затем
 * библиотека — всё, что звучит, но не попало в первые два. Одинаковый текст — одна карточка; ▶ — если текст есть в
 * библиотеке хоть в одном источнике (Л4c: у фраз каталога ko / en / uk теперь есть голос).
 */
export const PHRASE_SOURCES: readonly PhraseSource[] = [catalogPhraseSource, bankPhraseSource, libraryPhraseSource];

export function phraseCards(lang: ReviewTaskLang, sources: readonly PhraseSource[] = PHRASE_SOURCES): CatalogCard[] {
  const seen = new Set<string>();
  const norm = (t: string) => t.replace(/\s+/g, " ").trim().toLowerCase();
  const out: CatalogCard[] = [];
  const byText = new Map<string, CatalogCard>();
  for (const s of sources)
    for (const p of s.phrases(lang)) {
      if (!p.text.trim() || seen.has(p.ref)) continue;
      const dup = byText.get(norm(p.text));
      if (dup) {
        if (p.audio) dup.audio = true; // Л4c: та же фраза есть в библиотеке — у карточки каталога / банка ▶
        continue;
      }
      seen.add(p.ref);
      const card: CatalogCard = {
        ref: p.ref,
        kind: "phrase",
        group: p.group,
        source: p.ru,
        text: p.text,
        audio: p.audio,
      };
      byText.set(norm(p.text), card);
      out.push(card);
    }
  return out;
}

// ---------------- «Интерфейс»: строки словаря по экранам ----------------

/** Разделы словаря = экраны. Скриншот — русский экран из docs/design/v3/screens (390 px), если он есть. */
export const UI_SECTIONS: readonly {
  id: string;
  keys: readonly string[];
  screen: string | null;
}[] = [
  {
    id: "home-v3",
    keys: Object.keys(homeV3),
    screen: "docs/design/v3/screens/home-390.jpg",
  },
  {
    id: "site",
    keys: Object.keys(site),
    screen: "docs/design/v3/screens/live/home-390.jpg",
  },
  {
    id: "start",
    keys: Object.keys(start),
    screen: "docs/design/v3/screens/live/start-390.jpg",
  },
  {
    id: "record",
    keys: Object.keys(record),
    screen: "docs/design/v3/screens/live/record-390.jpg",
  },
  {
    id: "book",
    keys: Object.keys(book),
    screen: "docs/design/v3/screens/live/glava-390.jpg",
  },
  {
    id: "plan",
    keys: Object.keys(plan),
    screen: "docs/design/v3/screens/pricing-390.jpg",
  },
  { id: "auth", keys: Object.keys(auth), screen: null },
  { id: "account", keys: Object.keys(account), screen: null },
  { id: "v3", keys: Object.keys(v3), screen: null },
  { id: "common", keys: Object.keys(common), screen: null },
];

/** Словарь интерфейса языка: ru — источник ключей; en, kk, ko, uk (Л1b), tr (ТР1) — переводы; где нет строки — карточки нет. */
const UI_DICTS: Readonly<Record<ReviewTaskLang, Partial<Record<Key, string>>>> = { ru: ruDict, en, kk, ko, uk, tr };
export function uiDict(lang: ReviewTaskLang): Partial<Record<Key, string>> {
  return UI_DICTS[lang];
}

export function uiCards(lang: ReviewTaskLang): CatalogCard[] {
  const dict = uiDict(lang);
  const ru = ruDict as Record<string, string>;
  const out: CatalogCard[] = [];
  const seen = new Set<string>();
  for (const s of UI_SECTIONS)
    for (const key of s.keys) {
      const text = (dict as Record<string, string | undefined>)[key]?.trim();
      if (!text || seen.has(key)) continue;
      seen.add(key);
      out.push({
        ref: `ui:${key}`,
        kind: "ui_string",
        group: `ui:${s.id}`,
        source: (ru[key] ?? "").trim(),
        text,
        screen: s.screen,
      });
    }
  return out;
}

/** Скриншот — из публичного репозитория (docs/ в сборку не входят). */
export const screenUrl = (path: string) => `https://raw.githubusercontent.com/prokodan/kniga-semyi/main/${path}`;
