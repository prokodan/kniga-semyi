// Л6b (#1382): старшинство братьев и сестёр в ОРИГИНАЛЕ — по языку оригинала. Защита #468 (ko-guard.ts) знала только
// русский оригинал («младший брат Гешка»); у истории на языке рассказа (Л4e) оригинал бывает kk / uk / en / ko, а ошибка та
// же: в корейском (и казахском) старшинство обязательно, и модель его угадывает. Здесь — как понять по оригиналу, кто
// младший / старший и как его зовут; что делать с переводом — правила языка назначения (ko-guard.ts, kk-sibling.ts).
// Чистые функции. ru — ровно прежние выражения ko-guard.ts (вход, флажки и исправления ru → ko не меняются).
import type { BookLang } from "@/lib/types";
import { sameEntity } from "./entities";

export interface SiblingCues {
  /** Младший брат / сестра (флаг g) */
  younger: RegExp;
  /** Старший брат / сестра (флаг g) */
  older: RegExp;
  /** Слово — про сестру */
  sister: (word: string) => boolean;
  /** Имя сразу после слова старшинства («младший брат Гешка», «younger brother Tom») */
  nameAfter: RegExp;
  /** Имя сразу перед ним («Гешка, братишка мой», «Tom, my little brother») */
  nameBefore: RegExp;
  /** #2017: старшинство сказано без слова рядом с «брат»: «брат Виктор моложе на три года», «я старшая» */
  more?: (src: string) => KnownSiblings;
}

/** Кто младше и кто старше рассказчика — по именам. */
export interface KnownSiblings {
  younger: SiblingInSource[];
  older: SiblingInSource[];
}

/**
 * #2017: «брат Виктор моложе на три года», «сестра Лида была старше меня», «я старшая, брат Виктор…». Сравнение — только с
 * рассказчиком: «брат Виктор моложе жены» и «старшая внучка» старшинства не дают. Слово при «брат / сестра» главнее «я старшая».
 */
function ruMore(src: string): KnownSiblings {
  const out: KnownSiblings = { younger: [], older: [] };
  const add = (to: SiblingInSource[], name: string, word: string) => {
    if (![...out.younger, ...out.older].some((x) => sameEntity(x.name, name))) to.push({ name, sister: /^сестр/i.test(word) });
  };
  const compared = /(?<!\p{L})(брат|сестра)\s+(?:мо[йя]\s+)?(\p{Lu}\p{L}{1,30})[\s,—–-]+(?:(?:он|она|был|была|меня|нас|на\s+(?:[\p{L}\d]+\s+){1,2}?(?:год|года|лет))\s+){0,3}(моложе|младше|помладше|старше|постарше)(?=\s*(?:[.,;!?—–-]|$)|\s+(?:меня|нас|на\s|и\s|а\s|был|года?\s|всего))/giu;
  for (const m of src.matchAll(compared)) add(/стар/i.test(m[3]!) ? out.older : out.younger, m[2]!, m[1]!);
  const me = /(?<!\p{L})я\s+(?:(?:была?|сама|самая|самый)\s+){0,2}(старш|младш)(?:ая|ий|ей|им)(?=\s*(?:[.,;:!?—–-]|$)|\s+(?:в\s+семье|из\s+(?:детей|всех|них|нас)|среди\s+(?:детей|всех|них|нас)|была?|дочь|дочка|сын|реб[её]нок)(?!\p{L}))/iu.exec(src);
  if (me)
    for (const m of src.matchAll(/(?<!\p{L})(брат|сестра)\s+(?:мо[йя]\s+)?(\p{Lu}\p{L}{1,30})/gu)) {
      const lead = src.slice(Math.max(0, m.index - 30), m.index);
      // двоюродные — и «младшие», и «старшие»; чужой брат («её брат», «муж и брат…») — не наш
      if (/(двоюродн|троюродн|старш|младш|е[её]|его|их)\p{L}*\s+$/iu.test(lead)) continue;
      add(/^старш/i.test(me[1]!) ? out.younger : out.older, m[2]!, m[1]!);
    }
  return out;
}

/** #2017: старшинство из словаря семьи («младший брат рассказчицы»): в этом рассказе оно может и не звучать. */
export function siblingsOfDict(list: readonly { kind?: string; name_ru: string; description?: string | null }[]): KnownSiblings {
  const out: KnownSiblings = { younger: [], older: [] };
  for (const e of list) {
    if (e.kind && e.kind !== "person") continue;
    const m = /^(?:мо[йя]\s+|родн\p{L}+\s+)?(младш|старш)\p{L}+\s+(?:родн\p{L}+\s+)?(брат|сестра)(?=\s*(?:[,.;(]|$)|\s+рассказчи)/iu.exec((e.description ?? "").trim());
    if (m) out[/^младш/i.test(m[1]!) ? "younger" : "older"].push({ name: e.name_ru, sister: /^сестра/i.test(m[2]!) });
  }
  return out;
}

const RU: SiblingCues = {
  younger: /(младш\p{L}*\s+(брат|сестр)\p{L}*|братишк\p{L}*|братик\p{L}*|сестр[её]нк\p{L}*|сестричк\p{L}*)/giu,
  older: /старш\p{L}*\s+(брат|сестр)\p{L}*/giu,
  sister: (s) => /сестр/i.test(s),
  nameAfter: /^[\s,—–-]*(?:мо[йяею]\p{L}*\s+)?(\p{Lu}[\p{L}-]{1,30})/u,
  nameBefore: /(\p{Lu}[\p{L}-]{1,30})[\s,—–-]*(?:мо[йяею]\p{L}*\s+)?$/u,
  more: ruMore,
};

const UK: SiblingCues = {
  younger: /(молодш\p{L}*\s+(брат|сестр)\p{L}*|братик\p{L}*|братчик\p{L}*|братиш\p{L}*|сестричк\p{L}*|сестрич\p{L}*)/giu,
  older: /старш\p{L}*\s+(брат|сестр)\p{L}*/giu,
  sister: (s) => /сестр/i.test(s),
  nameAfter: /^[\s,—–-]*(?:(?:мо[йяєюї]\p{L}*|мі[йї])\s+)?(\p{Lu}[\p{L}'’-]{1,30})/u,
  nameBefore: /(\p{Lu}[\p{L}'’-]{1,30})[\s,—–-]*(?:(?:мо[йяєюї]\p{L}*|мі[йї])\s+)?$/u,
};

// Казахский: іні (младший брат), қарындас / сіңлі (младшая сестра); аға (старший брат), әпке (старшая сестра). «апа» сюда не
// входит: это и мама рассказчика (#343). Слово целиком, с притяжательным / падежным окончанием (інім, інісі, сіңлімнің).
const KK: SiblingCues = {
  younger: /(?<!\p{L})(іні\p{L}{0,6}|қарындас\p{L}{0,6}|сіңлі\p{L}{0,6})(?!\p{L})/giu,
  older: /(?<!\p{L})(аға(?:м|сы|мыз|ң|ңыз|й|мның|сының|ма|сына|мды|сын|ммен|сымен)?|әпке\p{L}{0,6})(?!\p{L})/giu,
  sister: (s) => /қарындас|сіңлі|әпке/i.test(s),
  nameAfter: /^[\s,—–-]*(\p{Lu}[\p{L}-]{1,30})/u,
  nameBefore: /(\p{Lu}[\p{L}-]{1,30})[\s,—–-]*$/u,
};

const EN: SiblingCues = {
  younger: /\b(?:younger|little|baby|kid)\s+(?:brother|sister)s?\b/giu,
  older: /\b(?:older|elder|big|eldest|oldest)\s+(?:brother|sister)s?\b/giu,
  sister: (s) => /sister/i.test(s),
  nameAfter: /^[\s,—–-]*(\p{Lu}[\p{L}'’-]{1,30})/u,
  nameBefore: /(\p{Lu}[\p{L}'’-]{1,30})[\s,—–-]*(?:my\s+|our\s+)?$/u,
};

// Корейский оригинал (корё мар): 남동생 / 여동생 / 동생 — младшие, 오빠 / 형 / 누나 / 언니 — старшие. Имя пишется до слова
// («게슈카 오빠») или после («남동생 게슈카»), частица — сразу после имени.
const KO: SiblingCues = {
  younger: /((?:남|여)?동생)/g,
  older: /(오빠|누나|언니|형님|(?<![가-힣])형(?=[은이가을과도의에께한]|\s|[,.!?]|$))/g,
  sister: (s) => /여동생|누나|언니/.test(s),
  nameAfter: /^\s*([가-힣]{2,6}?)(?:[은는이가을를과와의에도]|\s|[,.!?]|$)/u,
  nameBefore: /([가-힣]{2,6})\s*$/u,
};

// ТР3: турецкий оригинал. Младшие — «küçük kardeş», «küçük kız kardeş» (без «küçük» «kardeş» — брат или сестра без
// старшинства); старшие — «abi», «ağabey», «abla», «büyük kardeş». Имя — после («ağabeyim Ahmet») или до («Ayşe abla»).
const TR: SiblingCues = {
  younger: /(?<!\p{L})(küçük\s+(?:kız\s+|erkek\s+)?kardeş\p{L}{0,6})(?!\p{L})/giu,
  older: /(?<!\p{L})(abi(?:m|si|miz|ler|yi|ye|nin|min|me|mle|den|mden|mi)?|ağabey\p{L}{0,6}|abla\p{L}{0,6}|büyük\s+(?:kız\s+|erkek\s+)?kardeş\p{L}{0,6})(?!\p{L})/giu,
  sister: (s) => /abla|kız/iu.test(s),
  nameAfter: /^[\s,—–-]*(\p{Lu}[\p{L}-]{1,30})/u,
  nameBefore: /(\p{Lu}[\p{L}-]{1,30})[\s,—–-]*$/u,
};

const CUES: Partial<Record<BookLang, SiblingCues>> = { ru: RU, uk: UK, kk: KK, en: EN, ko: KO, tr: TR };

/** Подсказки старшинства языка оригинала; языка нет в списке — null (проверка старшинства не делается). */
export function siblingCues(from: BookLang = "ru"): SiblingCues | null {
  return CUES[from] ?? null;
}

export interface SiblingInSource {
  name: string;
  sister: boolean;
}

/** Имена рядом со словами старшинства оригинала: «младший брат Гешка», «інім Ербол», «my little brother Tom». */
export function siblingsIn(src: string, re: RegExp, cues: SiblingCues): SiblingInSource[] {
  const out: SiblingInSource[] = [];
  for (const m of src.matchAll(re)) {
    const after = cues.nameAfter.exec(src.slice(m.index + m[0].length, m.index + m[0].length + 40));
    const before = cues.nameBefore.exec(src.slice(Math.max(0, m.index - 40), m.index));
    const name = after?.[1] ?? before?.[1];
    if (name && !out.some((x) => sameEntity(x.name, name))) out.push({ name, sister: cues.sister(m[0]) });
  }
  const more = cues.more?.(src);
  if (more) {
    const other = re === cues.younger ? cues.older : cues.younger;
    const said = [...src.matchAll(other)].map((m) => src.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40));
    for (const s of re === cues.younger ? more.younger : more.older)
      if (!out.some((x) => sameEntity(x.name, s.name)) && !said.some((t) => t.includes(s.name))) out.push(s);
  }
  return out;
}

/** Есть ли в оригинале слово старшинства этого вида (без имени). */
export function mentions(src: string, re: RegExp): boolean {
  re.lastIndex = 0;
  const hit = re.test(src);
  re.lastIndex = 0;
  return hit;
}
