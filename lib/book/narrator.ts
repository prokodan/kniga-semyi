// #415 (решения 01.12): пол рассказчика для подписей книги и страницы главы — «её / его голосом», «рассказала / рассказал».
// Порядок: storytellers.gender (поле на /start) → пол человека древа (family_entities.gender) → формы глаголов в русских
// ответах («родилась / родился», «я работала / я работал») → явное отчество или «бабушка / дедушка» в имени → не знаем
// (подписи нейтральные: «голосом рассказчика»). Без сервера — тестируется напрямую.
import type { TreeGender } from "@/lib/types";

export type NarratorGender = TreeGender | null;

const VOWEL = "аеёиоуыэюя";
/** «родилась / родился» — самый надёжный признак, считаем как несколько обычных */
const BORN_F = /(^|[^\p{L}])родилась([^\p{L}]|$)/giu;
const BORN_M = /(^|[^\p{L}])родился([^\p{L}]|$)/giu;
/** Глагол прошедшего времени: женский -ла / -лась, мужской -л / -лся (после гласной: «работал», «пришёл») */
const PAST_F = new RegExp(`^\\p{L}{1,}[${VOWEL}]ла(сь)?$`, "u");
const PAST_M = new RegExp(`^\\p{L}{1,}[${VOWEL}]л(ся)?$`, "u");
/** Не глаголы, похожие на прошедшее время */
const NOT_VERB = new Set(["сила", "мила", "мала", "игла", "пила", "дела", "села", "тела", "школа", "пчела", "скала", "метла", "стрела", "стол", "зал", "вокзал", "футбол", "орел", "котел", "посол"]);

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/ё/g, "е")
    .split(/[^\p{L}-]+/u)
    .filter(Boolean);
}

/**
 * Пол по русским ответам рассказчика (тексты глав — от первого лица). Берём глаголы рядом с «я» (до трёх слов после
 * и одно слово до: «родилась я»), плюс любые «родилась / родился». Решаем, только если перевес явный: ≥ 2 признаков и
 * вдвое больше, чем у другого пола. Иначе — null.
 */
export function genderFromAnswers(texts: readonly (string | null | undefined)[]): NarratorGender {
  let f = 0;
  let m = 0;
  for (const raw of texts) {
    if (!raw) continue;
    const text = raw.replace(/ё/g, "е");
    f += 2 * (text.match(BORN_F)?.length ?? 0);
    m += 2 * (text.match(BORN_M)?.length ?? 0);
    const w = words(text);
    for (let i = 0; i < w.length; i++) {
      if (w[i] !== "я") continue;
      const near = [w[i - 1], w[i + 1], w[i + 2], w[i + 3]].filter((x): x is string => !!x && x !== "родилась" && x !== "родился");
      for (const x of near) {
        if (x.length < 3) continue;
        if (NOT_VERB.has(x)) continue;
        if (PAST_F.test(x)) f++;
        else if (PAST_M.test(x)) m++;
      }
    }
  }
  if (f >= 2 && f >= 2 * m) return "f";
  if (m >= 2 && m >= 2 * f) return "m";
  return null;
}

/** По имени — только явное: отчество, «бабушка / дедушка», «апа / ата». Корейские и казахские имена без отчества — null. */
export function genderFromName(name: string | null | undefined): NarratorGender {
  const w = words(name ?? "");
  if (w.some((x) => /(овна|евна|ична|инична|кызы|қызы)$/.test(x)) || w.some((x) => ["бабушка", "баба", "омани", "хальмони", "әже", "аже", "апа"].includes(x))) return "f";
  if (w.some((x) => /(ович|евич|ьич|улы|ұлы)$/.test(x)) || w.some((x) => ["дедушка", "дед", "аппади", "харабоджи", "ата"].includes(x))) return "m";
  return null;
}

export interface NarratorGenderInput {
  /** storytellers.gender */
  storyteller?: NarratorGender | undefined;
  /** family_entities.gender человека древа, который рассказчик */
  entity?: NarratorGender | undefined;
  /** Русские тексты ответов / глав рассказчика */
  answers?: readonly (string | null | undefined)[];
  /** Имя рассказчика */
  name?: string | null;
}

/** Пол рассказчика по порядку решений 01.12; не ясно — null (нейтральные подписи). */
export function narratorGender(input: NarratorGenderInput): NarratorGender {
  return input.storyteller || input.entity || genderFromAnswers(input.answers ?? []) || genderFromName(input.name) || null;
}

/** «Послушайте этот рассказ её голосом» / «его голосом» / «голосом рассказчика» */
export function voiceCaption(g: NarratorGender): string {
  return g === "f" ? "Послушайте этот рассказ её голосом" : g === "m" ? "Послушайте этот рассказ его голосом" : "Послушайте этот рассказ голосом рассказчика";
}

/** #464: подпись одного QR главы-раздела — «Послушайте эту главу её голосом» / «его голосом» / «голосом рассказчика» */
export function chapterVoiceCaption(g: NarratorGender): string {
  return g === "f" ? "Послушайте эту главу её голосом" : g === "m" ? "Послушайте эту главу его голосом" : "Послушайте эту главу голосом рассказчика";
}
