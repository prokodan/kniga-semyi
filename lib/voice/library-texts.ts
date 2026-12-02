// #572 вариант Б — что входит в студийную библиотеку: все фразы, которые интервью говорит одинаково для всех семей.
// Вопросы банка (v1 и v2, все культурные пакеты, по-русски), фразы-мостики движка, переходы между разделами, бережные
// приписки костяка и стандартные переспросы. Фразы с вплетёнными именами и местами, уточнения модели — живой синтез (Г).
import { CULTURE_PACKS, resolveBank } from "@/content/packs";
import { bankFor, SPINE } from "@/content/questions/spine";
import { blockTransition } from "@/lib/interview/policy";
import { CONFIRM_TAIL } from "@/lib/interview/names";
import { RECIPE_FOLLOWUP } from "@/lib/interview/spine";
import { LIFE_BLOCKS } from "@/lib/types";
import { normalizeText, textKey } from "./text";

export type LibraryKind = "question" | "bridge" | "reask" | "gentle" | "filler" | "ack" | "neutral";

export interface LibraryText {
  key: string;
  text: string;
  kind: LibraryKind;
  /** id вопроса банка / имя фразы — для админки */
  ref: string;
}

/**
 * Неизменные фразы движка интервью (lib/interview/engine.ts → PHRASES). Копия, а не импорт: движок — зона интервью
 * (чат D), его константа не экспортируется. Тест `library-texts.test.ts` сверяет, что каждая фраза дословно есть в
 * engine.ts: поменяли фразу там — тест напомнит поменять здесь (иначе она просто уйдёт в живой синтез).
 */
export const ENGINE_PHRASES: Readonly<Record<string, string>> = {
  greeting: "Здравствуйте! Мы будем просто разговаривать — отвечайте, как вам удобно. Любой вопрос можно пропустить.",
  welcomeBack: "Здравствуйте! Рады снова вас слышать. Продолжим с того места, где остановились. Любой вопрос можно пропустить.",
  refused: "Хорошо, не будем об этом — это ваше право, и спасибо, что сказали. Давайте о другом.",
  skip: "Хорошо, давайте о другом.",
  later: "Хорошо, вернёмся к этому, когда захотите.",
  saved: "Спасибо, рассказ сохранён. Давайте дальше.",
  pause: "Спасибо, что поделились этим. Давайте немного передохнём — к этой теме можно вернуться позже, когда захотите.",
  finished: "Спасибо вам огромное! Все вопросы позади — теперь из ваших рассказов соберём книгу.",
};

/**
 * #593 фразы-ожидания: звучат, только если живой синтез (мостик модели, вопрос с именем, уточнение) не готов к моменту,
 * когда пора говорить, — вместо тишины. Короткие, нейтральные, без «спасибо» (его часто говорит мостик), голосом
 * интервьюера (женский род). Подряд одна и та же не звучит (speak.ts).
 */
export const FILLERS: readonly string[] = [
  "Так… сейчас спрошу дальше.",
  "Хорошо… минуточку.",
  "Секундочку, подберу следующий вопрос.",
  "Так, так… одну минуту.",
  "Хорошо. Сейчас продолжим.",
  "Минутку… я записываю.",
  "Угу… сейчас спрошу.",
  "Так… дайте мне секунду.",
  "Хорошо, хорошо… сейчас.",
  "Сейчас-сейчас… минуточку.",
];

/**
 * #593 (поправка Данила) отклики: звучат сразу, как рассказчик закончил ответ (нажал «Отправить»), — пока идут
 * расшифровка и next_question. Около секунды, без вопроса; подряд один и тот же не звучит (speak.ts → speakAck).
 */
export const ACKS: readonly string[] = [
  "Спасибо.",
  "Понимаю…",
  "Угу, спасибо.",
  "Спасибо вам.",
  "Хорошо, спасибо.",
  "Ясно… спасибо.",
  "Угу…",
  "Понятно.",
  "Спасибо, очень интересно.",
  "Да-да, понимаю.",
];

/**
 * #593 нейтральные мостики: живой мостик модели («Спасибо, что поделились рассказом о вашей маме, Күләш») не успел за
 * 8 с — вместо него звучит один из этих, затем вопрос. Не совпадают с мостиком заглушки ИИ (mock), чтобы e2e проверял живой.
 */
export const NEUTRAL_BRIDGES: readonly string[] = [
  "Спасибо, что рассказали.",
  "Спасибо вам за рассказ.",
  "Спасибо, что поделились.",
  "Спасибо, это важно для книги.",
];

/** Бережная приписка пункта костяка — как gentlePhrase в lib/interview/spine.ts (с точкой в конце). */
const gentlePhrase = (g: string) => (/[.!?…]$/.test(g.trim()) ? g.trim() : `${g.trim()}.`);

let cached: LibraryText[] | null = null;

/** Все фразы библиотеки, без повторов (по нормализованному тексту), в стабильном порядке: вопросы → мостики → прочее. */
export function libraryTexts(): LibraryText[] {
  if (cached) return cached;
  const out = new Map<string, LibraryText>();
  const add = (text: string, kind: LibraryKind, ref: string) => {
    const t = normalizeText(text);
    if (!t) return;
    const key = textKey(t);
    if (!out.has(key)) out.set(key, { key, text: t, kind, ref });
  };
  const layers = Object.keys(CULTURE_PACKS);
  const combos: string[][] = [["general"], ...layers.map((l) => ["general", l])];
  for (const packs of combos) {
    for (const v2 of [true, false]) {
      let bank: { id: string; ru: string }[] = [];
      try {
        bank = v2 ? bankFor(packs, "ru", { bookAssembler: true }) : resolveBank(packs, "ru");
      } catch {
        continue; // слой без русского текста — не наш случай (интервью v2 — только по-русски)
      }
      for (const q of bank) add(q.ru, "question", q.id);
    }
  }
  for (const [name, text] of Object.entries(ENGINE_PHRASES)) add(text, "bridge", name);
  for (const b of LIFE_BLOCKS) add(blockTransition(b), "bridge", `transition:${b}`);
  for (const item of SPINE) if (item.gentle) add(gentlePhrase(item.gentle), "gentle", item.id);
  add(CONFIRM_TAIL, "reask", "confirm_tail");
  FILLERS.forEach((f, i) => add(f, "filler", `filler:${i + 1}`));
  ACKS.forEach((f, i) => add(f, "ack", `ack:${i + 1}`));
  NEUTRAL_BRIDGES.forEach((f, i) => add(f, "neutral", `neutral:${i + 1}`));
  add(RECIPE_FOLLOWUP, "reask", "recipe");
  cached = [...out.values()];
  return cached;
}

/** Ключи библиотеки — для разбиения текста на куски (lib/voice/text.ts → segmentText). */
export function libraryKeySet(): Set<string> {
  return new Set(libraryTexts().map((t) => t.key));
}
