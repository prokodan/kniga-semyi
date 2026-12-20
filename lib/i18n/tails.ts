// Ф2 (#1450, Л9c хвосты): фразы экранов семьи на языке интерфейса — ожидание главы и перевода, подпись голоса главы, ответ
// словаря имён, счётчики «Решений». На русском — прежние функции lib (байт в байт, сторож ru-пути); на kk / ko / en / uk / tr —
// ключи tl.* словаря (lib/i18n/dict/<язык>/tails.ts). Без server-only: нужны и клиентским экранам.
import { BLOCKS } from "@/content/questions/blocks";
import { chapterVoiceCaption, type NarratorGender } from "@/lib/book/narrator";
import { retranslateNotice, targetLangs, translatingMessage, translatingStep, translationsUpdate } from "@/lib/pipeline/langs";
import type { BookLang, LifeBlock, StoryStatus } from "@/lib/types";
import type { Locale } from "./locales";
import { translate, translatePlural, type Key } from "./translate";

/** Языки перевода книги на языке интерфейса: «Korean and Kazakh»; перевода нет — null. */
export function targetsIn(locale: Locale, langs: readonly BookLang[]): string | null {
  const names = targetLangs(langs).map((l) => translate(locale, `pay.langName.${l}` as Key));
  if (!names.length) return null;
  const and = translate(locale, "tl.and");
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")}${and}${names.at(-1)}`;
}

/** Шаг перевода на экране ожидания главы («Переводим на корейский»); книга только на одном языке — null. */
export function translatingStepIn(locale: Locale, langs: readonly BookLang[]): string | null {
  if (locale === "ru") return translatingStep(langs);
  const list = targetsIn(locale, langs);
  return list ? translate(locale, "tl.st.step", { langs: list }) : null;
}

/** Сообщение статуса translating («Переводим главу на корейский…»). */
export function translatingMessageIn(locale: Locale, langs: readonly BookLang[]): string {
  if (locale === "ru") return translatingMessage(langs);
  const list = targetsIn(locale, langs);
  return list ? translate(locale, "tl.st.translating", { langs: list }) : translate(locale, "tl.st.finish");
}

/**
 * Сообщение статуса главы на экране ожидания (как statusMessage в lib/pipeline/engine.ts). Русский экран берёт сообщение
 * сервера, как раньше; здесь — то же на языке интерфейса.
 */
export function statusTextIn(locale: Locale, status: StoryStatus, langs?: readonly BookLang[] | null): string {
  if (status === "translating") return translatingMessageIn(locale, langs ?? ["ru", "ko"]);
  return translate(locale, `tl.st.${status}` as Key);
}

/** #411: «Корейский перевод соберётся заново — это займёт до минуты.» на языке интерфейса; перевода нет — null. */
export function retranslateNoticeIn(locale: Locale, langs: readonly BookLang[]): string | null {
  if (locale === "ru") return retranslateNotice(langs);
  const list = targetsIn(locale, langs);
  return list ? translate(locale, "tl.tr.notice", { langs: list }) : null;
}

/** Ответ словаря имён после правки (как changeResponse ручки entities) — на языке интерфейса. */
export function namesSavedIn(
  locale: Locale,
  r: { spelled?: boolean; chapters?: number; retranslate?: readonly unknown[] },
  langs: readonly BookLang[],
): string {
  if (r.spelled) return translate(locale, "tl.nm.spelled");
  const n = r.chapters ?? 0;
  if (n <= 0) return translate(locale, "tl.nm.saved");
  if (locale === "ru") {
    const phrase = r.retranslate?.length ? translationsUpdate(langs, "обновится за пару минут", "обновятся за пару минут") : null;
    return `${translatePlural(locale, "tl.nm.fixed", n)}${phrase ? ` — ${phrase}` : ""}${translate(locale, "tl.nm.rebuild")}`;
  }
  const list = r.retranslate?.length ? targetsIn(locale, langs) : null;
  return `${translatePlural(locale, "tl.nm.fixed", n)}${list ? translate(locale, "tl.nm.tail", { langs: list }) : ""}${translate(locale, "tl.nm.rebuild")}`;
}

/** #464: подпись одного QR главы — «Послушайте эту главу её голосом» на языке интерфейса. */
export function chapterVoiceIn(locale: Locale, g: NarratorGender): string {
  if (locale === "ru") return chapterVoiceCaption(g);
  return translate(locale, g === "f" ? "tl.voice.f" : g === "m" ? "tl.voice.m" : "tl.voice.n");
}

/** «3 вопроса ждут вас» на языке интерфейса (русские формы — как decisionsCountText). */
export const decisionsCountIn = (locale: Locale, n: number): string => translatePlural(locale, "tl.dec.count", n);

/** «2 слова» на языке интерфейса (русские формы — как wordsCountText). */
export const wordsCountIn = (locale: Locale, n: number): string => translatePlural(locale, "tl.dec.words", n);

/** Название раздела карты жизни на языке интерфейса (данные хранят русское: «Детство»); не раздел — как есть. */
export function blockIn(locale: Locale, block: LifeBlock | null | undefined, fallback?: string): string {
  const b = block ? BLOCKS.find((x) => x.id === block) : undefined;
  if (!b) return fallback ?? "";
  return (b as unknown as Record<string, string>)[locale] ?? b.ru;
}

/** Русское название раздела из данных («Детство») — на языке интерфейса; не название раздела — как есть. */
export function blockNameIn(locale: Locale, ru: string): string {
  if (locale === "ru") return ru;
  const b = BLOCKS.find((x) => x.ru === ru);
  return b ? blockIn(locale, b.id, ru) : ru;
}
