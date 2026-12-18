// А1 (#1519): заставки глав аудиокниги — «Глава N.» и название главы версии книги — клипами студийной библиотеки
// (lib/voice/library-texts.ts, workflow voice-library). Два клипа, а не один «Глава N. Название»: номер главы зависит от того,
// какие главы есть у семьи, а пары «номер × название» дали бы сотни клипов. Тексты — одинаковы для всех семей (без имён).
import { EDITION_PROFILES, profileOf, type Edition, type EditionChapter } from "@/content/editions";

/** «Глава N.» на языке дорожки. Языка нет — заставки номера нет (глава звучит без неё). ТР4 добавит tr, если нужно иначе. */
const CHAPTER_WORD: Readonly<Record<string, (n: number) => string>> = {
  ru: (n) => `Глава ${n}.`,
  kk: (n) => `${n}-тарау.`,
  ko: (n) => `제${n}장.`,
  en: (n) => `Chapter ${n}.`,
  uk: (n) => `Розділ ${n}.`,
  tr: (n) => `Bölüm ${n}.`,
};

/** Больше глав у версии нет (Полная — 8 + 2); запас на будущее. */
export const MAX_CHAPTERS = 12;

export function chapterNumberText(lang: string, n: number): string | null {
  return CHAPTER_WORD[lang]?.(n) ?? null;
}

/** Название главы с точкой на конце (как предложение библиотеки); языка нет у главы — null. */
export function chapterTitleText(ch: Pick<EditionChapter, "title">, lang: string): string | null {
  const t = (ch.title as Record<string, string | undefined>)[lang]?.trim();
  if (!t) return null;
  return /[.!?…]$/.test(t) ? t : `${t}.`;
}

/** Главы аудиокниги по версии книги; семья без версии — 8 глав разделов (как Стандарт). */
export function audiobookChapters(edition: Edition | null | undefined): readonly EditionChapter[] {
  return profileOf(edition)?.chapters ?? EDITION_PROFILES.standard.chapters;
}

/** Заголовок главы для метки .m4b и тега MP3: «Глава N. Название» (язык без слова — просто название). */
export function chapterLabel(ch: Pick<EditionChapter, "title" | "id">, lang: string, n: number): string {
  const num = chapterNumberText(lang, n);
  const title = chapterTitleText(ch, lang) ?? chapterTitleText(ch, "ru") ?? ch.id;
  return [num, title].filter(Boolean).join(" ").replace(/\.$/, "");
}

/** Тексты заставок для библиотеки на языке: номера 1…MAX_CHAPTERS и названия глав всех версий (без повторов). */
export function introTexts(lang: string): { ref: string; text: string }[] {
  const out = new Map<string, { ref: string; text: string }>();
  for (let n = 1; n <= MAX_CHAPTERS; n++) {
    const t = chapterNumberText(lang, n);
    if (t) out.set(t, { ref: `audiobook:ch:${n}`, text: t });
  }
  for (const e of Object.values(EDITION_PROFILES)) {
    for (const ch of e.chapters) {
      const t = chapterTitleText(ch, lang);
      if (t && !out.has(t)) out.set(t, { ref: `audiobook:title:${ch.id}`, text: t });
    }
  }
  return [...out.values()];
}
