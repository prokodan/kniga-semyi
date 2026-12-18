// В2a (#1487, флаг book_editions): глава «Внуки спрашивают» — названия и подписи на языках книги. Чистый модуль (книга,
// онлайн-книга, PDF). kk / ko / en / uk / tr — перевод Claude, на вычитку носителям (как остальные подписи книги, #1176).
import type { BookLang } from "@/lib/types";

export const KIN_TITLE: Readonly<Record<BookLang, string>> = {
  ru: "Внуки спрашивают",
  ko: "손주들이 묻습니다",
  kk: "Немерелер сұрайды",
  en: "The grandchildren ask",
  uk: "Онуки питають",
  tr: "Torunlar soruyor",
};

/** Подзаголовок раздела: вопросы — словами родных, ответы — словами рассказчика, без правок и перестановок. */
export const KIN_LEAD: Readonly<Record<BookLang, string>> = {
  ru: "Вопросы родных и ответы — словами рассказчика, как прозвучали.",
  ko: "가족들의 질문과, 들려주신 그대로의 대답입니다.",
  kk: "Туыстардың сұрақтары мен жауаптар — әңгімешінің өз сөзімен, қалай айтылса солай.",
  en: "Questions from the family and the answers, in the storyteller's own words, just as they were said.",
  uk: "Запитання рідних і відповіді — словами оповідача, як прозвучали.",
  tr: "Ailenin soruları ve cevaplar, anlatanın kendi sözleriyle, söylendiği gibi.",
};

/** Возраст по-русски: «9 лет», «21 год», «3 года». */
export function ageRu(n: number): string {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return `${n} год`;
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return `${n} года`;
  return `${n} лет`;
}

/** Кто спросил: «Аня, 9 лет» (возраст не указан — только имя). Язык книги — ru; остальные — имя и число. */
export function kinAsker(by: string, age: number | null | undefined, lang: BookLang = "ru"): string {
  if (!age) return by;
  if (lang === "ru") return `${by}, ${ageRu(age)}`;
  if (lang === "uk") return `${by}, ${age}`;
  if (lang === "ko") return `${by} (${age}세)`;
  if (lang === "tr") return `${by}, ${age} yaşında`; // ТР3: «Elif, 9 yaşında»
  return `${by}, ${age}`;
}

/** Вопрос родных, как его отдаёт хранилище (lib/db/kin): здесь — только поля для главы. */
export interface KinForBook {
  id: string;
  text: string;
  by: string;
  age: number | null;
  status: "active" | "removed";
  answerStoryId: string | null;
  createdAt: string;
}

/**
 * Пары «вопрос → ответ» главы: вопрос не убран владельцем, на него ответили, ответ — запись этого рассказчика (не
 * пропущенная), расшифровка есть. Ответ — расшифровка как есть (словами рассказчика); QR — только у ответа голосом.
 */
export function kinPages(
  qs: readonly KinForBook[],
  stories: readonly { id: string; storyteller_id: string; status?: string | null; transcript?: string | null; audio_url?: string | null }[],
  storytellerId: string,
  voiceUrl: (storyId: string) => string,
): { id: string; question: string; by: string; age: number | null; answer: string; voiceUrl?: string }[] {
  return [...qs]
    .filter((q) => q.status === "active" && q.answerStoryId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .flatMap((q) => {
      const st = stories.find((s) => s.id === q.answerStoryId);
      const answer = st?.transcript?.trim();
      if (!st || st.storyteller_id !== storytellerId || st.status === "skipped" || !answer) return [];
      return [{ id: q.id, question: q.text, by: q.by, age: q.age, answer, ...(st.audio_url ? { voiceUrl: voiceUrl(st.id) } : {}) }];
    });
}
