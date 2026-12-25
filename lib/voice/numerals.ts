// #1822: число во фразе сказано словами, а распознавание записало его цифрами («doksanlı yıllarda» → «90'lı yıllarda») — это то же слово, не
// потеря. Сверяем ЗНАЧЕНИЕ: другое число («80'li») остаётся расхождением. Слова — основы количественных числительных; окончание после
// основы — не длиннее ENDING букв (doksan+lı, ninet+ies, тоқсан+ыншы). Корейский не нужен: там сверка по слогам, чисел словами в библиотеке нет.
import type { PhraseLang } from "@/lib/interview/phrases/types";

const ENDING = 5;

const TABLE: Partial<Record<PhraseLang, Readonly<Record<string, number>>>> = {
  tr: { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90, yüz: 100, bin: 1000 },
  en: {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
    seventeen: 17, eighteen: 18, nineteen: 19, twent: 20, thirt: 30, fort: 40, fift: 50, sixt: 60, sevent: 70, ninet: 90, hundred: 100, thousand: 1000,
  },
  kk: { бір: 1, екі: 2, үш: 3, төрт: 4, бес: 5, алты: 6, жеті: 7, сегіз: 8, тоғыз: 9, он: 10, жиырма: 20, отыз: 30, қырық: 40, елу: 50, алпыс: 60, жетпіс: 70, сексен: 80, тоқсан: 90, жүз: 100, мың: 1000 },
  uk: {
    один: 1, два: 2, три: 3, чотири: 4, "п'ят": 5, шіст: 6, сім: 7, вісім: 8, "дев'ят": 9, десят: 10, двадцят: 20, тридцят: 30, сорок: 40, "п'ятдесят": 50, шістдесят: 60,
    сімдесят: 70, вісімдесят: 80, "дев'яност": 90, сто: 100, тисяч: 1000,
  },
};
// «eighties» и «eighty»: основа та же, что у «eight», — отличаем по продолжению
const EIGHTY = /^eight(?:y|ies|ieth)/u;

function valueOf(word: string, lang: PhraseLang): number | null {
  if (lang === "en" && EIGHTY.test(word)) return 80;
  const table = TABLE[lang];
  if (!table) return null;
  let best: string | null = null;
  for (const stem of Object.keys(table)) if (word.startsWith(stem) && stem.length > (best?.length ?? 0)) best = stem;
  if (!best) return null;
  // окончание — у десятков («doksanlı», «ninety», «тоқсаныншы») и в украинском («п'ять»); иначе «onlar» и «tent» стали бы числами
  const value = table[best]!;
  const rest = word.length - best.length;
  if (rest > ENDING || (rest > 0 && lang !== "uk" && (value < 20 || value > 90))) return null;
  return value;
}

/** «bin dokuz yüz doksan» → 1990: сотни и тысячи умножают то, что перед ними, остальное складывается. */
function total(values: readonly number[]): number {
  // год по-английски парами: «nineteen fifty» → 1950
  if (values.length >= 2 && values[0]! >= 11 && values[0]! <= 20 && values[1]! >= 20 && values[1]! < 100) return values[0]! * 100 + total(values.slice(1));
  let sum = 0;
  let part = 0;
  for (const v of values) {
    if (v === 1000) {
      sum += (part || 1) * 1000;
      part = 0;
    } else if (v === 100) part = (part || 1) * 100;
    else part += v;
  }
  return sum + part;
}

/** Слова фразы без тех чисел, которые в распознанном записаны цифрами с тем же значением. */
export function dropSpelled(want: readonly string[], heard: readonly string[], lang: PhraseLang): string[] {
  const digits = heard.flatMap((w) => /^\p{N}+/u.exec(w)?.[0] ?? []).map(Number);
  if (!digits.length || !TABLE[lang]) return [...want];
  const out: string[] = [];
  for (let i = 0; i < want.length; ) {
    let j = i;
    const values: number[] = [];
    for (let v = valueOf(want[j]!, lang); v !== null; v = j < want.length ? valueOf(want[j]!, lang) : null) {
      values.push(v);
      j++;
    }
    const at = values.length ? digits.indexOf(total(values)) : -1;
    if (at >= 0) digits.splice(at, 1);
    else out.push(...want.slice(i, Math.max(j, i + 1)));
    i = Math.max(j, i + 1);
  }
  return out;
}
