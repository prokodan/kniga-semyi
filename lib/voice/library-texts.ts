// #572 вариант Б — что входит в студийную библиотеку: все фразы, которые интервью говорит одинаково для всех семей.
// Вопросы банка (v1 и v2, все культурные пакеты, по-русски), фразы-мостики движка, переходы между разделами, бережные
// приписки костяка и стандартные переспросы. Фразы с вплетёнными именами и местами, уточнения модели — живой синтез (Г).
import { CULTURE_PACKS, resolveBank } from "@/content/packs";
import { BLOCKS } from "@/content/questions/blocks";
import { bankFor, SPINE } from "@/content/questions/spine";
import { GAP_PHRASES, YEAR_ASK } from "@/lib/interview/gaps";
import { blockResume, blockTransition } from "@/lib/interview/policy";
import { CONFIRM_TAIL } from "@/lib/interview/names";
import { GENDER_TEXTS, nameAskText, RECIPE_FOLLOWUP } from "@/lib/interview/spine";
import { LIFE_BLOCKS } from "@/lib/types";
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { ruRule } from "./pronounce";
import { normalizeText, splitSentences, textKey } from "./text";

export type LibraryKind = "question" | "bridge" | "reask" | "gentle" | "filler" | "ack" | "neutral";

export interface LibraryText {
  key: string;
  text: string;
  kind: LibraryKind;
  /** id вопроса банка / имя фразы — для админки */
  ref: string;
  /** Фраза по-казахски (рассказчик «По-казахски», флаг spoken_kk): синтез без замены казахских букв */
  lang?: "kk";
}

/** Разрешение не отвечать по-казахски — дословно из вычитанного носителем текста hardship-04. */
export const KK_SKIP = "Айтқыңыз келмесе — өткізіп жіберуге болады.";
/** В тексте вопроса разрешение уже есть — приписку не добавляем. */
const KK_PERMITS = /жауап бермеу|өткізіп жібер|Бөліскіңіз келген/u;
const GENTLE_IDS: ReadonlySet<string> = new Set(SPINE.filter((i) => i.gentle).flatMap((i) => i.questions));

/** Что звучит по-казахски на вопрос банка: текст kk; у бережного вопроса без разрешения в тексте — ещё KK_SKIP. */
export function kkSpeech(id: string, kk: string): string {
  return GENTLE_IDS.has(id) && !KK_PERMITS.test(kk) ? `${kk.trim()} ${KK_SKIP}` : kk.trim();
}

/** Казахские тексты вопросов банка: костяк и слой kz. */
export function kkBankQuestions(): { id: string; kk: string }[] {
  return [["general"], ["general", "kz"]].flatMap((packs) =>
    bankFor(packs, "ru", { bookAssembler: true }).flatMap((q) => (q.kk?.trim() ? [{ id: q.id, kk: q.kk.trim() }] : [])),
  );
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
 * U2 (флаг voice_sync) фразы-ожидания одной очереди звука: короткие (≤ 1,5 с — до трёх слов), тёплые, без «спасибо»
 * (его скажет мостик) и без обещания вопроса (экран может смениться и без мостика). За одно ожидание — не больше двух,
 * две одинаковые подряд и одна и та же в соседних ожиданиях не звучат (speak.ts → voice-sync.ts). Пул 15–18 фраз.
 * Синтез — маршрут tts, как у всей библиотеки (Actions → voice-library: новые фразы без дублей).
 */
export const SYNC_FILLERS: readonly string[] = [
  "Так… минутку.",
  "Угу… сейчас.",
  "Секундочку…",
  "Одну минутку.",
  "Хорошо… сейчас.",
  "Так-так…",
  "Минуточку…",
  "Да-да… сейчас.",
  "Ага… секундочку.",
  "Сейчас-сейчас.",
  "Угу… минутку.",
  "Мгм… сейчас.",
  "Так… одну секунду.",
  "Хорошо, минутку.",
  "Да… сейчас.",
  "Ага… сейчас.",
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
/** #776: новые короткие фразы-ожидания очереди звука (voice_sync) — в базе вид `filler`, отличаются только `ref = wait:N`. */
export const isSyncFiller = (t: { kind: string; ref: string }) => t.kind === "filler" && /^wait:\d+$/.test(t.ref);

/** #776: библиотека для /admin/voice — прежние фразы и отдельной группой новые фразы-ожидания (порядок внутри — как был). */
export function splitSyncFillers<T extends { kind: string; ref: string }>(items: readonly T[]): { main: T[]; sync: T[] } {
  return { main: items.filter((t) => !isSyncFiller(t)), sync: items.filter(isSyncFiller) };
}

export function libraryTexts(): LibraryText[] {
  if (cached) return cached;
  const out = new Map<string, LibraryText>();
  const add = (text: string, kind: LibraryKind, ref: string, lang?: "kk") => {
    const t = normalizeText(text);
    if (!t) return;
    const key = textKey(t);
    if (!out.has(key)) out.set(key, { key, text: t, kind, ref, ...(lang ? { lang } : {}) });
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
  SYNC_FILLERS.forEach((f, i) => add(f, "filler", `wait:${i + 1}`)); // U2 (флаг voice_sync)
  ACKS.forEach((f, i) => add(f, "ack", `ack:${i + 1}`));
  NEUTRAL_BRIDGES.forEach((f, i) => add(f, "neutral", `neutral:${i + 1}`));
  add(RECIPE_FOLLOWUP, "reask", "recipe");
  // #621: вопрос банка по полу рассказчика (м / ж / пол не указан) и переспрос имени близкого без домашнего слова.
  // Переспрос с домашним словом («Вы называли её апа, а как её звали по имени?») — живой синтез.
  for (const [id, v] of Object.entries(GENDER_TEXTS)) for (const g of ["m", "f", "n"] as const) add(v[g], "question", `${id}:${g}`);
  for (const item of ["R3", "R4", "L1"]) {
    for (const gender of ["m", "f", null] as const) {
      const ask = nameAskText(item, { gender });
      if (ask) add(ask, "reask", `name:${item}${gender ? `:${gender}` : ""}`);
    }
  }
  // #657: вопросы о годе, возврат к собранной главе (название главы — заголовок раздела, их восемь) и возврат в раздел
  for (const [item, y] of Object.entries(YEAR_ASK)) add(y.text, "reask", `year:${item}`);
  add(GAP_PHRASES.more, "bridge", "gap:more");
  for (const b of BLOCKS) {
    add(GAP_PHRASES.back(b.ru), "bridge", `gap:back:${b.id}`);
    add(GAP_PHRASES.detail(b.ru), "bridge", `gap:detail:${b.id}`);
  }
  for (const b of LIFE_BLOCKS) add(blockResume(b), "bridge", `resume:${b}`);
  // Д8b (флаг family_recipe_v2): блок «Рецепт семьи» — приглашение, вопросы, уточнения и мостики (одинаковы для всех семей)
  for (const [name, line] of Object.entries(RECIPE_PHRASES)) add(line.ru, "bridge", `recipe:${name}`);
  for (const q of Object.values(RECIPE_QUESTIONS)) add(q.text.ru, "question", `recipe-${q.item}`);
  for (const [name, line] of Object.entries(RECIPE_CLARIFY)) add(line.ru, "reask", `recipe:${name}`);
  // Д9: по-казахски — вопросы банка, приписка «можно пропустить» и блок «Рецепт семьи» (у прочих фраз kk-текстов нет)
  for (const q of kkBankQuestions()) add(q.kk, "question", `kk:${q.id}`, "kk");
  add(KK_SKIP, "gentle", "kk:skip", "kk");
  for (const q of Object.values(RECIPE_QUESTIONS)) add(q.text.kk, "question", `kk:recipe-${q.item}`, "kk");
  for (const [name, line] of Object.entries(RECIPE_PHRASES)) add(line.kk, "bridge", `kk:recipe:${name}`, "kk");
  for (const [name, line] of Object.entries(RECIPE_CLARIFY)) add(line.kk, "reask", `kk:recipe:${name}`, "kk");
  cached = [...out.values()];
  return cached;
}

/** Ключи библиотеки — для разбиения текста на куски (lib/voice/text.ts → segmentText). */
export function libraryKeySet(): Set<string> {
  return new Set(libraryTexts().map((t) => t.key));
}

let kkCached: Set<string> | null = null;

/** Текст библиотеки по-казахски (или предложение из него)? */
export function isKkLibraryText(text: string): boolean {
  kkCached ??= new Set(libraryTexts().flatMap((t) => (t.lang === "kk" ? [t.key, ...splitSentences(t.text).map(textKey)] : [])));
  return kkCached.has(textKey(text));
}

/** Что отдать модели голоса: казахский — как есть, русский — с заменой казахских букв (ruRule). */
export function librarySynthText(text: string): string {
  return isKkLibraryText(text) ? text : ruRule(text);
}
