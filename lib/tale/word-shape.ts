// #674: сломанные слова русской сказки («Тогд», «Свью», «ухвапился», «Братчо»). Их пишет сама модель, наш код букв не теряет, и
// промпт это не лечит. Ловит код без ИИ: в слове есть четвёрка букв, которой нет ни в одном слове русского словаря
// (lib/tale/ru-grams.ts, 1,4 млн форм). Сверять со словарём целиком нельзя: сказка полна слов, которых в нём нет («барсучиха»,
// «коромыслик», «сурчонок», «топотун»), а четвёрки букв у них обычные.
// Чего так не поймать: слово вышло похожим на русское («борточек», «полошила») — это видит только человек или ИИ.
// Чистые функции без server-only — как didactic.ts.
import { gunzipSync } from "node:zlib";
import { RU_GRAMS } from "./ru-grams";

/** Буквы четвёрок: начало и конец слова, затем алфавит (ё = е) */
export const GRAM_LETTERS = "^$абвгдежзийклмнопрстуфхцчшщъыьэюя";

/** Номер четвёрки букв; есть чужая буква — -1 */
export function gramIndex(gram: string): number {
  let n = 0;
  for (const ch of gram) {
    const i = GRAM_LETTERS.indexOf(ch);
    if (i < 0) return -1;
    n = n * GRAM_LETTERS.length + i;
  }
  return n;
}

const fold = (w: string) => w.toLowerCase().replace(/ё/g, "е");

/** Четвёрки букв слова вместе с его началом и концом: «дом» → «^дом», «дом$» */
export function wordGrams(word: string): string[] {
  const s = `^${fold(word)}$`;
  return Array.from({ length: Math.max(0, s.length - 3) }, (_, i) => s.slice(i, i + 4));
}

let bits: Uint8Array | null = null;
const known4 = (gram: string) => {
  bits ??= gunzipSync(Buffer.from(RU_GRAMS, "base64"));
  const n = gramIndex(gram);
  return n >= 0 && Boolean(bits[n >> 3]! & (1 << (n & 7)));
};

/** Живые слова, которых словарь не знает: сказочные, быт и кухня семей, звуки. С начала слова, окончание любое. */
const FINE = new RegExp(
  `^(?:${[
    "дятлик|стрижих|белих|журавлих|воробьишк|лыжиц|шкворч|зажжуж|хмар|ейн|небыстр",
    "туйгун|батыр|кеклик|джейран|джульбарс|типчак|такыр|чий$|кумган|хурджин|тымак|жайлау|наурыз|той$|тоя$|тою$|тоем$|тое$|шашу$",
    "бауырс|баурс|бе[сш]барм|шелпек|кымыз|шаньг|шанежк|чимч|кимч|тток|гуксу|аппади",
    "моха$|стуж$|клецок$",
    "динь|вжик|вжух|чпок|уфф|шурх|муу|эхма",
  ].join("|")})`,
  "u",
);
/** Звук, а не слово: без гласных («бррр») или с тянущейся буквой («у-ууух», «жжжих») */
const isSound = (w: string) => !/[аеиоуыэюя]/u.test(w) || /(.)\1\1/u.test(w);

/** Слово, каким русское слово быть не может (строчные русские буквы, от трёх). */
const isOdd = (w: string) => !FINE.test(w) && !isSound(w) && wordGrams(w).some((g) => !known4(g));

/** Слова текста только из русских букв: не обрывок с многоточием или дефисом, не слово с буквами другого языка */
const WORDS = /(?<![\p{L}\p{N}’'-])[а-яё]{3,}(?![\p{L}\p{N}’'…-])/giu;

/** Непривычные слова семьи — из её историй и имён героев: начала слов, для oddWords. */
export function oddKnown(texts: readonly string[]): Set<string> {
  return new Set(texts.flatMap((t) => t.match(/[а-яё]{3,}/giu) ?? []).map(fold).filter(isOdd).map((w) => w.slice(0, 4)));
}

/** Сломанные слова текста, как написаны; known — из oddKnown. */
export function oddWords(text: string, known: ReadonlySet<string> = new Set()): string[] {
  return [...new Set((text.match(WORDS) ?? []).filter((raw) => isOdd(fold(raw)) && !known.has(fold(raw).slice(0, 4))))];
}
