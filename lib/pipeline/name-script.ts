// [Л9a] #1391 (хвост Л6b): словарь семьи хранит имена по-русски (name_ru), а история на языке рассказа может быть
// по-английски: «Tom» в оригинале и «Том» в словаре — одно имя, но правила языка назначения (pair-rules.ts: #529 имена по
// словарю, #163 латиница в корейском, finishKk) сверяли слово целиком и его не видели. Здесь — сверка через письменность:
// латиница (с диакритикой: Zoë, José, Säule) и кириллица ru / kk / uk приводятся к общей записи, имя сравнивается по
// согласному скелету. Чистые функции. Русский, казахский и украинский оригиналы сюда не ходят: у них свои правила (mentionsIn).
import { fitParticle } from "./cyrillic";
import type { NamePair } from "./names";

const CYR_LAT: Readonly<Record<string, string>> = {
  а: "a", ә: "a", б: "b", в: "v", г: "g", ғ: "g", ґ: "g", д: "d", е: "e", ё: "e", є: "e", ж: "j", з: "z", и: "i", і: "i", ї: "i", й: "i",
  к: "k", қ: "k", л: "l", м: "m", н: "n", ң: "n", о: "o", ө: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "u", ф: "f", х: "h",
  һ: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "iu", я: "ia",
};

/** Буквы имени без диакритики и регистра, кириллица — латиницей («Zoë» → zoe, «Сәуле» → saule, «Йосип» → iosip). */
function latinOf(word: string): string {
  const w = word.toLowerCase().replace(/[’'ʼ]s$/u, "");
  // й / ё / ї раскладываются NFD в букву с надстрочным знаком — сначала кириллица по таблице, потом диакритика латиницы
  const lat = [...w].map((c) => CYR_LAT[c] ?? c).join("");
  return lat.normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z]/g, "");
}

/** Общая запись: звуки, которые латиница и кириллица пишут по-разному, — одной буквой. */
function sound(word: string): string {
  return latinOf(word)
    .replace(/dzh|dj|zh|dg(?=[eiy])/g, "j")
    .replace(/th/g, "t")
    .replace(/ph/g, "f")
    .replace(/kh|gh/g, "h")
    .replace(/sh|ch|ts|tz/g, "s")
    .replace(/ck|q|c(?=[aouklrt]|$)/g, "k")
    .replace(/c/g, "s")
    .replace(/(?<=[aeiou])h(?![aeiou])/g, "")
    .replace(/^h/, "g")
    .replace(/h/g, "g")
    .replace(/x/g, "ks")
    .replace(/w/g, "v")
    .replace(/y/g, "i")
    .replace(/z/g, "s")
    .replace(/(.)\1+/g, "$1");
}

const VOWEL = /[aeiou]/;

/**
 * Ключ имени через письменность: первая буква (гласная — «*») и все согласные. У короткого имени (меньше трёх согласных:
 * Том, Tim, Анна) — ещё и гласные, иначе Tom и Tim совпали бы. «Harold» = «Гарольд», «Smith» = «Смит», «John» = «Джон».
 */
export function scriptKey(word: string): string | null {
  const s = sound(word);
  if (s.length < 2) return null;
  const first = VOWEL.test(s[0]!) ? "*" : s[0]!;
  const cons = [...s.slice(1)].filter((c) => !VOWEL.test(c));
  if (cons.length + (first === "*" ? 0 : 1) >= 3) return first + cons.join("");
  return `=${s}`;
}

/** Одно и то же имя, записанное латиницей и кириллицей (или с диакритикой и без): по словам, слов столько же. */
export function sameAcrossScripts(a: string, b: string): boolean {
  const pa = a.trim().split(/[\s-]+/).filter(Boolean);
  const pb = b.trim().split(/[\s-]+/).filter(Boolean);
  if (!pa.length || pa.length !== pb.length) return false;
  return pa.every((w, i) => {
    const ka = scriptKey(w);
    return ka !== null && ka === scriptKey(pb[i]!);
  });
}

const LATIN_NAME = /\p{Lu}[\p{Ll}\p{M}]+(?:[’'ʼ]s)?/gu;
const isLatin = (w: string) => /^\p{Script=Latin}/u.test(w);

/**
 * Написания словаря для оригинала латиницей: каждой паре «имя по-русски → написание на языке перевода», чьё имя есть в
 * оригинале латиницей, — такая же пара с именем, как оно стоит в оригинале («Tom» → 톰 рядом с «Том» → 톰). Тогда
 * правила языка назначения (слово целиком) видят имя. Неоднозначное (слово оригинала похоже на два имени словаря или
 * имя словаря — на два слова оригинала) не берём.
 */
export function latinAliases(source: string, pairs: readonly NamePair[]): NamePair[] {
  const words = [...new Set([...source.matchAll(LATIN_NAME)].map((m) => m[0].replace(/[’'ʼ]s$/u, "")).filter(isLatin))];
  if (!words.length) return [];
  const tokens = source.split(/[^\p{L}\p{M}’'ʼ-]+/u).map((t) => t.replace(/[’'ʼ]s$/u, "")).filter(Boolean);
  const out: NamePair[] = [];
  const cyr = pairs.filter((p) => !isLatin(p.ru.trim()));
  for (const p of cyr) {
    const parts = p.ru.trim().split(/\s+/).filter(Boolean);
    const hits = new Set<string>();
    for (let i = 0; i + parts.length <= tokens.length; i++) {
      const seq = tokens.slice(i, i + parts.length);
      if (seq.every((t) => /^\p{Lu}/u.test(t) && isLatin(t)) && sameAcrossScripts(seq.join(" "), p.ru)) hits.add(seq.join(" "));
    }
    if (hits.size !== 1) continue;
    const alias = [...hits][0]!;
    // то же слово оригинала похоже и на другое имя словаря — не угадываем
    if (cyr.some((q) => q !== p && q.ru !== p.ru && sameAcrossScripts(alias, q.ru))) continue;
    if (!out.some((o) => o.ru === alias)) out.push({ ru: alias, ko: p.ko });
  }
  return out;
}

/** Словарь пары для оригинала по-английски: написания словаря + те же написания под именами оригинала латиницей. Другие языки — как есть. */
export function withLatinAliases<D extends { names: NamePair[]; required: NamePair[] }>(from: string, source: string, dict: D): D {
  if (from !== "en" || (!dict.names.length && !dict.required.length)) return dict;
  const names = latinAliases(source, dict.names);
  const required = latinAliases(source, dict.required);
  if (!names.length && !required.length) return dict;
  // подсказка переводчику — именами оригинала первыми (вход names обрезается до 80); обязательные — после правок семьи
  return { ...dict, names: [...names, ...dict.names], required: [...dict.required, ...required] };
}

/**
 * Имена, которые сообщил переводчик (`ru` — как в оригинале: «Tom»), — под именами словаря («Том»), чтобы перевод с
 * оригинала по-английски запомнил написание (learnSpellings ищет по name_ru). Однозначное совпадение — заменяем, иначе
 * оставляем как есть.
 */
export function namesToDict(names: readonly NamePair[] | undefined, dictRu: readonly string[]): NamePair[] {
  return (names ?? []).map((n) => {
    if (!isLatin(n.ru.trim())) return n;
    const hits = dictRu.filter((r) => !isLatin(r.trim()) && sameAcrossScripts(n.ru, r));
    return hits.length === 1 ? { ru: hits[0]!, ko: n.ko } : n;
  });
}

const LATIN_IN_KO = /(\p{Script=Latin}+(?:[ -]\p{Script=Latin}+)*)(으로|로|을|를|은|는|가|이|과|와)?/gu;

/**
 * Корейский перевод с оригинала по-английски: имя латиницей («Tom은»), которое есть в словаре (под именем оригинала —
 * latinAliases), — словарным написанием с согласованной частицей («톰은»), как кириллица у ru → ko (#163). Латиница не из
 * словаря остаётся как есть: английские слова по правилам не транслитерируем.
 */
export function fixLatinNames<T extends { text_ko: string; title_ko: string; quote_ko: string }>(out: T, dict: readonly NamePair[]): { out: T; fixed: { from: string; to: string }[] } {
  const fixed: { from: string; to: string }[] = [];
  const latin = dict.filter((p) => isLatin(p.ru.trim()) && /[가-힣]/u.test(p.ko));
  if (!latin.length) return { out, fixed };
  const one = (text: string) =>
    !text
      ? text
      : text.replace(LATIN_IN_KO, (all: string, word: string, particle?: string) => {
          const hit = latin.find((p) => p.ru.trim().toLowerCase() === word.toLowerCase());
          if (!hit) return all;
          if (!fixed.some((f) => f.from === word)) fixed.push({ from: word, to: hit.ko });
          return hit.ko + fitParticle(hit.ko, particle);
        });
  return { out: { ...out, text_ko: one(out.text_ko), title_ko: one(out.title_ko), quote_ko: one(out.quote_ko) }, fixed };
}
