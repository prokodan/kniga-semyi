// [И1] #1697 (флаг interview_kin): чьё имя прозвучало рядом со словом родства. «Отец мужа Иван» — свёкор, а не муж и не отец
// рассказчика; «сестра мамы Галя» — тётя, а не мама. Составное родство читает общий разбор (parseKinPhrase, lib/tree/kin-phrase.ts,
// тот же, что у флага kin_phrases) — второго здесь нет: модуль только находит в предложении кусок о родне и имя за ним.
// Не поняли, чьё имя, — ничьё: интервью спросит. Чистые функции, без ИИ. Выключен флаг — multi.ts зовёт прежний kinNames.
import { parseKinPhrase } from "@/lib/tree/kin-phrase";
import { textLang } from "./lang-words";

/** Кому досталось имя: пункт костяка (R3 мама, R4 папа, R5 бабушки и дедушки, L1 супруг, L2 дети, G1 внуки), чужой или не ясно. */
type Owner = string | "other" | "unsure";

export interface KinClaims {
  /** Имена родных самого рассказчика — по пунктам костяка */
  own: Record<string, string[]>;
  /** Имена, которые принадлежат другим людям: свёкру, тёте, подруге отца */
  others: string[];
}

/** Правила слов из multi.ts (одни на оба пути): слово родства → пункт, слово родства вообще, имя ли это слово. */
export interface KinWords {
  item(low: string, lang: string): string | null;
  kin(low: string, lang: string): boolean;
  name(word: string, before: string, lang: string): boolean;
  /** Имя без суффикса после апострофа (турецкий) */
  bare(word: string, lang: string): string;
}

const KIN_REACH = 4;
export const low = (w: string) => w.normalize("NFC").toLowerCase().replace(/i\u0307/gu, "i").replace(/ё/g, "е").replace(/[’ʼ`]/g, "'");
const words = (s: string) => new Set(s.split(" "));

// ---------------- слова вокруг родства ----------------

/** Человек, который не родня: «друг отца Иван», «my father's friend Ivan», «әкемнің досы». */
const PERSON =
  /^(?:друг|друга|другу|другом|друзья|друзей|подруг\p{L}{0,3}|подруж\p{L}*|товарищ\p{L}{0,3}|сосед\p{L}{0,4}|приятел\p{L}*|знаком(?:ый|ого|ая|ой|ую|ые|ых)|коллег\p{L}{0,3}|начальни[кц]\p{L}{0,3}|напарни[кц]\p{L}{0,3}|однополчан\p{L}*|сослужив\p{L}*|одноклассни[кц]\p{L}*|однокурсни[кц]\p{L}*|тезк\p{L}{0,2}|командир\p{L}{0,3}|кум[аеуы]?|кумом|крестн(?:ый|ого|ая|ой|ую)|сусід\p{L}{0,4}|товариш\p{L}{0,3}|friends?|neighbou?rs?|boss|colleagues?|comrades?|teachers?|godfather|godmother|girlfriend|boyfriend|дос(?:ы|ым|ымыз|тары|ының)|көрші\p{L}{0,5}|құрдас\p{L}{0,4}|arkadaş\p{L}{0,6}|komşu\p{L}{0,6}|친구[가-힣]{0,2}|이웃[가-힣]{0,2}|동료[가-힣]{0,2}|선생님?[가-힣]{0,2})$/u;
/** Его / её / их: «его отец Иван» — отец кого-то другого. */
const THIRD = words("его ее их ихний ихняя його її їх їхній їхня his her their оның олардың onun onların 그의 그녀의 그");
const MINE = words(
  "мой моя мое мои моего моей моих моему моим мою наш наша наше наши нашего нашей наших нашу нашим свой своя своего своей свою своих " +
    "мій моє мої мого моєї моїх моєму нашого нашої my our own менің біздің өз өзімнің benim bizim kendi",
);
const ADJ = /^\p{L}{2,}(?:ый|ий|ой|ая|яя|ое|ее|ого|его|ей|ую|юю|ые|ие|ых|их|ым|им|ої|ій|ьої)$/u;
const FILL_OTHER = words("the late dear old elder older younger eldest youngest first second beloved марқұм үлкен кіші rahmetli büyük küçük");
const BE = words("был была было были есть жив жива был-то була був були was is");
/** «Звали», «имя», «name was», «аты», «adı» — имя сейчас назовут. */
const NAMING =
  /^(?:зва(?:ли|ть)|звал(?:ся|ась)|зовут|назвали|называли|величали|кликали|прозвали|имя|имени|именем|звуть|ім'я|names?|named|called|surname|аты|аттары|есімі|есімдері|adı|adını|ismi|isimleri)$/u;
const GLUE_OTHER = words("was is were be аты есімі еді болды болған деген деп adı ismi idi olan");
const PREP = words("с со за к ко от у для о об обо про до без при после перед и да или та й з із зі від і або with to by for about after before and or және мен ve ile");
const VERB = /\p{L}{2,}(?:л|ла|ло|ли|лся|лась|лось|лись|в|ет|ит|ют|ят|ешь)$/u;

/** «мамин», «папина», «отцов», «сестрин» — чей-то: сам по себе это ещё не мама. */
const POSSESSIVE = /^(?:(?:мам|пап|бабушк|бабул|бабк|дедушк|тет|дяд|сестр|матер|матушк|батюшк)ин(?:а|о|ы|у|ой|ого|ому|ым|ых)?|(?:мужн|женин|братн)\p{L}{0,4}|(?:отц|дед|батьк|брат)ов(?:а|о|ы|у|ой|ого|ому|ым|ых)?)$/u;
/** Другая родня в любом падеже: общий разбор знает именительный и родительный. */
const OTHER_STEM =
  /^(?:брат(?:а|у|ом|е|ья|ьев|ьям|ьями|ишк\p{L}{1,3}|ик\p{L}{0,2})?|сест(?:ер|р(?:а|ы|е|у|ой|ам|ами|енк\p{L}{1,2}|ичк\p{L}{1,2})?)|тет(?:я|и|е|ю|ей|к\p{L}{1,2}|ушк\p{L}{1,2})|дяд(?:я|и|е|ю|ей|ьк\p{L}{1,2}|юшк\p{L}{1,2})|плем(?:янни[кц]\p{L}{0,3}|інни[кц]\p{L}{0,3})|свекр\p{L}{1,4}|свекор|тещ\p{L}{1,2}|тест(?:ь|я|ю|ем|е)|невестк\p{L}{1,2}|снох\p{L}{1,2}|зят\p{L}{1,2}|золовк\p{L}{1,2}|шурин\p{L}{0,2}|дев[еэ]р\p{L}{1,2}|мачех\p{L}{1,2}|отчим\p{L}{0,2}|сват\p{L}{0,3}|падчериц\p{L}{1,2}|пасын\p{L}{1,3}|тітк\p{L}{1,2}|дядьк\p{L}{1,3})$/u;
const CHILD_STEM = /^(?:(?:ұл|қыз)(?:дар|дер)?ым(?:ыз)?(?:ның|дың|ға|ды|мен|бен)?|сын(?:а|у|ом|е|овья|овей|ок|очек|ишк\p{L}{1,2})?|доч(?:ь|ери|ерью|ерей|ка|ки|ке|ку|кой|еньк\p{L}{1,2})|дет(?:и|ей|ям|ьми|ях)|син(?:а|у|ом|ок|и)?|доньк\p{L}{1,2}|діт(?:и|ей|ям)|son|sons|daughters?|children)$/u;
const GRANDCHILD_STEM = /^(?:немере(?:лер)?(?:м|міз|іміз)(?:нің|дің|ге|ді|мен|бен)?|внук(?:а|у|ом|и|ов|ам)?|внуч\p{L}{1,5}|онук\p{L}{0,3}|онучк\p{L}{1,2}|grand(?:son|sons|daughter|daughters|children|child))$/u;
/** «Апа» — и мама, и старшая сестра; «родители» — двое; «ата», «аға» — и дед, и старший: чьё имя, не ясно. */
const AMBIGUOUS = /^(?:апа\p{L}{0,3}|ата|ага|аға\p{L}{0,3}|тате|абай|родител\p{L}*|батьки|parents|ебе|бала\p{L}*)$/u;

/** Родители супруга и отчим с мачехой одним словом: «свёкор», «시아버지», «kayınpederim» — не папа и не мама, кем бы их ни звали дома. */
const IN_LAW =
  /^(?:свекр\p{L}{1,4}|свекор|тещ\p{L}{1,2}|тест(?:ь|я|ю|ем|е)|тесть|свекрух\p{L}{1,2}|кайын\p{L}*|қайын\p{L}*|kayınpeder\p{L}*|kayınvalide\p{L}*|kaynana\p{L}*|kaynata\p{L}*|시(?:아버|어머)[가-힣]{0,6}|장(?:인|모)(?:어른|님|은|이|께서는)?)$/u;

/** «Бала» — ребёнок: в «детей нет» это не другой человек. */
const CHILD_WORD = /^бала/u;

/** Именительный падеж для общего разбора: «отца мамы», «маму папы», «бабушку со стороны отца». */
const LEMMA: readonly [RegExp, string][] = [
  [/^мам[уеы]$|^мамой$/u, "мама"], [/^матер\p{L}+$/u, "мать"], [/^пап[уеы]$|^папой$/u, "папа"], [/^отц(?:а|у|ом|е)$/u, "отец"],
  [/^бабушк\p{L}+$|^баб[уеы]$|^бабой$/u, "бабушка"], [/^дедушк\p{L}+$/u, "дедушка"], [/^дед(?:а|у|ом|е)$/u, "дед"],
  [/^муж(?:а|у|ем|е)$/u, "муж"], [/^жен(?:ы|е|у|ой)$/u, "жена"], [/^сестр(?:ы|е|у|ой)$/u, "сестра"], [/^брат(?:а|у|ом|е)$/u, "брат"],
  [/^матір(?:'ю)?$|^матері$/u, "мати"], [/^батьк(?:а|у|ом)$|^батькові$/u, "батько"], [/^бабус(?:і|ю|ею)$/u, "бабуся"], [/^дідус(?:я|ю|ем)$|^діда$/u, "дідусь"],
];
const lemma = (w: string) => LEMMA.find(([re]) => re.test(w))?.[1] ?? w;

/** Последнее слово — в родительном перед «имя»: «kocamın babasının adı», «my mother's mother's name», «анамның анасының аты». */
const dropGenitive = (w: string) => w.replace(/'s?$/u, "").replace(/(с[ыі])н[ыі]ң$/u, "$1").replace(/(s[ıiuü])n[ıiuü]n$/u, "$1");
const genitive = (w: string, lang: string) =>
  lang === "en" ? /'s?$/u.test(w) : lang === "kk" ? /[ндт][ыі]ң$/u.test(w) : lang === "tr" ? /[ıiuü]n$/u.test(w) && !/^(?:kadın|gelin)$/u.test(w) : false;
/** «Әкесі», «babası» — отец кого-то другого («его отец»): о своём говорят «әкем», «babam». */
const theirs = (w: string, lang: string) =>
  lang === "kk" ? /(?:с[ыі]|күйеуі|әйелі|зайыбы|жұбайы|ұлы|қызы)(?:н|на|не|н[ыі]ң|мен)?$/u.test(w) : lang === "tr" ? /(?:s[ıi]|^eşi|oğlu|kızı)(?:n[ıiae]?|n[ıi]n|yl[ae])?$/u.test(w) : false;

const ITEM_OF: Record<string, string> = { grandparent: "R5", spouse: "L1", child: "L2", grandchild: "G1" };

/** Кем приходится рассказчику по общему разбору: пункт костяка, чужой или не ясно. */
function ownerOf(phrase: string): Owner | null {
  const got = parseKinPhrase(phrase);
  if (got === null || got === "unclear") return got;
  if (got.of) return "other";
  const { role, gender } = got.kin;
  if (role === "parent") return gender === "f" ? "R3" : gender === "m" ? "R4" : "unsure";
  return ITEM_OF[role] ?? "other";
}

/**
 * О ком слово — для «детей нет»: "other" (сестра, мама, тётя, друг, соседка, учительница), "spouse" (муж, жена) или null. Дети — не чужие.
 */
export function personOf(word: string, lang: string): "other" | "spouse" | null {
  const w = lang === "ko" ? low(word).replace(/(?:네|댁)(?:는|은|가|이|도|에는|에)?$/u, "") : low(word); // «오빠네는» — семья брата
  if (CHILD_WORD.test(w)) return null;
  if (PERSON.test(w) || OTHER_STEM.test(w) || POSSESSIVE.test(w) || AMBIGUOUS.test(w)) return "other";
  if (CHILD_STEM.test(w) || GRANDCHILD_STEM.test(w)) return null;
  const bare = lang === "ko" ? w.replace(/[^가-힣]/gu, "") : lang === "kk" || lang === "tr" ? w : lemma(w).replace(/'s?$/u, "");
  const got = ownerOf(bare);
  if (got === "L1") return "spouse";
  return got === null || got === "L2" || got === "G1" ? null : "other";
}

// ---------------- разбор предложения ----------------

interface Tok {
  w: string;
  low: string;
  at: number;
  end: number;
  /** Знаки и пробелы перед словом */
  gap: string;
}
const tokens = (s: string): Tok[] => {
  let end = 0;
  return [...s.matchAll(/[\p{L}\p{M}ʼ’'][\p{L}\p{M}ʼ’'-]*/gu)].map((m) => {
    const at = m.index;
    const t = { w: m[0], low: low(m[0]), at, end: at + m[0].length, gap: s.slice(end, at) };
    end = t.end;
    return t;
  });
};
const spaced = (t: Tok | undefined) => Boolean(t && /^\s+$/u.test(t.gap));

interface Group {
  from: number;
  to: number;
  kin: number;
  owner: Owner;
  /** Кем слова группы были бы поодиночке: «отец мужа» — папа и муж, а вместе — чужой */
  words: readonly (Owner | null)[];
}

/** Слово родства (или друг, соседка): само по себе. */
function wordOwner(t: Tok, lang: string, rules: KinWords): Owner | null {
  if (PERSON.test(t.low)) return "other";
  if (POSSESSIVE.test(t.low)) return "other";
  const item = rules.item(t.low, lang);
  if (item) return theirs(t.low, lang) ? "other" : item;
  if (CHILD_STEM.test(t.low)) return lang === "tr" ? null : "L2"; // «son» по-турецки — «последний»
  if (GRANDCHILD_STEM.test(t.low)) return "G1";
  if (OTHER_STEM.test(t.low)) return "other";
  if (AMBIGUOUS.test(t.low)) return "unsure";
  const known = rules.kin(t.low, lang);
  // имена с большой буквы общему разбору не отдаём («Роза», «Асель»): слово родства пишут с маленькой
  if (!known && /^\p{Lu}/u.test(t.w) && t.at > 0) return null;
  const got = lang === "tr" && /^son$/u.test(t.low) ? null : ownerOf(t.low.replace(/'s?$/u, ""));
  if (got === "unclear") return "other";
  return got ? (theirs(t.low, lang) ? "other" : got) : known ? "other" : null;
}

/** Слова между двумя словами родства, которые их не разрывают: «отец моего мужа», «со стороны мамы», «of my». */
const AT = words("у в");
function links(between: Tok[], next: Tok | undefined, atOwner: boolean, lang: string): boolean {
  const list = between.map((t) => t.low);
  let i = 0;
  // «отец у мужа», «батько в чоловіка» — тот же «отец мужа»
  if (AT.has(list[0] ?? "") && (list[0] === "у" || lang === "uk")) return list.slice(1).every((w) => MINE.has(w));
  if (["по", "of", "on"].includes(list[0] ?? "")) i = 1;
  if (/^(?:со|з|по)$/u.test(list[0] ?? "") && /^(?:стороны|линии|боку|лінії)$/u.test(list[1] ?? "")) i = 2;
  else if (/^(?:с|со|з)$/u.test(list[0] ?? "")) {
    if (!/^(?:стороны|стороне|линии|боку|лінії)$/u.test(next?.low ?? "")) return false; // «отец с матерью» — двое
    i = 1;
  }
  return list.slice(i).every((w) => MINE.has(w) || THIRD.has(w) || FILL_OTHER.has(w) || (ADJ.test(w) && !NAMING.test(w)) || (atOwner && BE.has(w)));
}

function groupsOf(toks: Tok[], lang: string, rules: KinWords): Group[] {
  const own = toks.map((t) => wordOwner(t, lang, rules));
  const out: Group[] = [];
  for (let i = 0; i < toks.length; i++) {
    if (!own[i] || (lang === "en" && /^an?$/u.test(toks[i - 1]?.low ?? "") && PERSON.test(toks[i]!.low))) continue; // «my mother, a teacher, was called Anne»
    const atOwner = /^(?:у|в)$/u.test(toks[i - 1]?.low ?? "") || (MINE.has(toks[i - 1]?.low ?? "") && toks[i - 2]?.low === "у");
    let to = i;
    const kin = [i];
    for (let grown = true; grown; ) {
      grown = false;
      for (let j = to + 1; j <= Math.min(to + 4, toks.length - 1) && spaced(toks[j]); j++) {
        if (!own[j]) continue;
        if (links(toks.slice(to + 1, j), toks[j + 1], atOwner, lang)) {
          to = j;
          kin.push(j);
          grown = true;
        }
        break;
      }
    }
    // «mother in law» — одно слово; «по маминой линии», «on my mother's side»
    let tail = to;
    if (spaced(toks[to + 1]) && /^(?:side|линии|стороны|стороне|лінії)$/u.test(toks[to + 1]!.low)) tail = to + 1;
    const inLaw = toks[to + 1]?.low === "in" && /^laws?(?:'s)?$/u.test(toks[to + 2]?.low ?? "");
    if (inLaw) tail = to + 2;

    let owner: Owner;
    const line = toks[i - 1]?.low === "по";
    if (kin.some((k) => PERSON.test(toks[k]!.low)) || inLaw) owner = "other";
    else if (kin.length === 1 && tail === to) {
      owner = own[i]!;
      if (line) {
        i = tail; // «по папе», «по маме» — уточнение, а не папа: чьё имя, решает слово до него
        continue;
      }
    } else {
      const part = toks.slice(line ? i - 1 : i, tail + 1).map((t) => t.low).filter((w) => !AT.has(w));
      if (toks[to]!.low === part.at(-1)) part[part.length - 1] = dropGenitive(part.at(-1)!);
      const head = line ? 1 : 0;
      const tries = [part, part.map((w, k) => (k === head ? lemma(w) : w)), part.map((w, k) => (k === part.length - 1 ? lemma(w) : w))];
      owner = tries.map((p) => ownerOf(p.join(" "))).find((o) => o && o !== "unclear") ?? "other";
    }
    // чей: «его отец», «отец её», «у Гали муж», «Galya's husband»
    const before = toks[i - 1];
    let k = i - 1;
    while (k >= 0 && spaced(toks[k + 1]) && (MINE.has(toks[k]!.low) || BE.has(toks[k]!.low) || FILL_OTHER.has(toks[k]!.low))) k--;
    const near = k >= 0 && spaced(toks[k + 1]) ? toks[k]! : undefined;
    if (near && THIRD.has(near.low)) owner = "other";
    else if (near && k >= 1 && /^(?:у|в)$/u.test(toks[k - 1]!.low) && !/^(?:меня|нас|мене)$/u.test(near.low) && !own[k]) owner = "other";
    else if (before && spaced(toks[i]) && (lang === "en" || lang === "tr") && /\p{L}'s$/u.test(before.low) && !own[i - 1]) owner = "other";
    else if (before && spaced(toks[i]) && lang === "kk" && /[ндт][ыі]ң$/u.test(before.low) && !MINE.has(before.low) && !own[i - 1]) owner = "other";
    else if (before && spaced(toks[i]) && lang === "tr" && /'n?[ıiuü]n$/u.test(before.low)) owner = "other";
    const after = toks[tail + 1];
    if (after && spaced(after) && THIRD.has(after.low) && !["other", "unsure"].includes(owner)) {
      // «отец её Иван» — чужой; «мама её звали Галя» — в речи без знаков может быть и своя: не ясно
      owner = NAMING.test(toks[tail + 2]?.low ?? "") && !/^(?:her|his|their)$/u.test(after.low) ? "unsure" : /^(?:his|her|their|그)$/u.test(after.low) ? owner : "other";
    }
    // «my father's shop», «әкемнің ауылы» — дальше не имя отца, а чья-то вещь или человек
    if (genitive(toks[to]!.low, lang) && tail === to && after && spaced(after) && !NAMING.test(after.low) && !ADJ.test(after.low) && !/^(?:full|real|first|шын|азан|gerçek|asıl|тегі)$/u.test(after.low) && !rules.name(after.w, "", lang)) owner = "unsure";
    out.push({ from: i, to: tail, kin: kin.length, owner, words: kin.map((k) => (rules.item(toks[k]!.low, lang) as Owner | null) ?? own[k]!) });
    i = tail;
  }
  return out;
}

/** «Звали», «называли», «кликали» — дальше то, как звали; «имя» и «аты» сюда не входят. */
const CALLED = /^(?:зва(?:ли|ть)|зовут|звал(?:а|и)?|назвали|называли|величали|кликали|прозвали)$/u;
/** Слово родства внутри имени — в именительном: «звали баба Нюра», а «звала папу Ваней» — не то. */
const TITLE = words("баба бабушка бабуля дед дедушка деда мама папа тетя тетка дядя бабуся дідусь дід тьотя тітка дядько тато");
const AND = words("и да та й і and ve және мен с со з");
const TOO = words("тоже также теж також все всі всегда also too all everyone de da да де");
const GAVE = /^(?:назва(?:л|ла|ли)|нарек(?:ла|ли)?|нарёк|named)$/u;

/** Имена в предложении не по-корейски: каждое — тому, о ком сказано перед ним. */
function claimSentence(sentence: string, lang: string, rules: KinWords, out: KinClaims): void {
  const toks = tokens(sentence);
  const groups = groupsOf(toks, lang, rules);
  let owner: Owner | null = null;
  let since = 0;
  let filler = true;
  let naming = false;
  let given = 0;
  let pair = false;
  let last: { owner: Owner; name: string; end: number } | null = null;
  const give = (to: Owner, name: string) => {
    if (to === "unsure") return;
    if (to === "other") out.others.push(name);
    else (out.own[to] ??= []).push(name);
  };
  const isName = (x: Tok) => /^\p{Lu}/u.test(x.w) && rules.name(x.w, sentence.slice(0, x.at), lang);
  /** У этой родни в предложении своё имя: «маму мужа звали Нюра», «күйеуімнің анасының аты Зейнеп» — это не приложение. */
  const ownName = (g: Group) => {
    for (let j = g.to + 1; j < toks.length && spaced(toks[j]); j++) {
      const t = toks[j]!;
      if (NAMING.test(t.low) || isName(t)) return true;
      if (!MINE.has(t.low) && !THIRD.has(t.low) && !BE.has(t.low) && !TOO.has(t.low)) return false;
    }
    return false;
  };
  /** «Баба Нюра, свекровь моя, …», «Баба Нюра, соседка наша» — одно слово, но явно о ней; «мама Вера, сестра и брат» — нет. */
  const soloAside = (g: Group, start: number) =>
    last?.owner === "R5" && (IN_LAW.test(toks[g.to]!.low) || PERSON.test(toks[g.to]!.low)) && (start < g.from || MINE.has(toks[g.to + 1]?.low ?? "") || /^\s*[,—–-]/u.test(toks[g.to + 1]?.gap ?? ""));
  for (let i = 0; i < toks.length; i++) {
    const g = groups.find((x) => x.from === i);
    if (g) {
      // «Маму все звали тётя Поля», «свекровь звали баба Нюра» — слово родства внутри имени: оно о том, кого так звали
      const called = toks[i - 1];
      const after = toks[g.to + 1];
      if (g.kin === 1 && owner && spaced(toks[i]) && called && CALLED.test(called.low) && TITLE.has(toks[i]!.low) && after && spaced(after) && isName(after)) {
        naming = true;
        i = g.to;
        continue;
      }
      // «Баба Аня, мама мужа», «Grandpa Joe, my wife's father» — приложение к уже названному имени: Аня — свекровь
      let start = i;
      while (start > 0 && spaced(toks[start]) && MINE.has(toks[start - 1]!.low)) start--;
      if (last && g.owner === "other" && last.end === start && /^\s*[,—–-]\s*$/u.test(toks[start]!.gap) && (g.kin > 1 || soloAside(g, start))) {
        if (!ownName(g) && !AND.has(toks[g.to + 1]?.low ?? "") && last.owner !== "other" && last.owner !== "unsure") {
          out.own[last.owner] = (out.own[last.owner] ?? []).filter((n) => n !== last!.name);
          out.others.push(last.name);
        }
      }
      // «Мама с папой, Вера и Иван» — двое сразу: чьё имя первым, не ясно
      pair = i >= 2 && AND.has(toks[i - 1]!.low) && spaced(toks[i]) && groups.some((x) => x.to === i - 2 && x.owner !== g.owner);
      owner = g.owner;
      since = 0;
      filler = true;
      naming = false;
      given = 0;
      last = null;
      i = g.to;
      continue;
    }
    const t = toks[i]!;
    if (!isName(t) || !owner || since > KIN_REACH) {
      // «Сына свекровь назвала — Эрик»: имя дала свекровь, а чьё оно — не ясно
      if (GAVE.test(t.low) && !/^(?:was|were|is|be|been)$/u.test(toks[i - 1]?.low ?? "") && owner && !["L2", "G1"].includes(owner)) owner = "unsure";
      if (NAMING.test(t.low)) naming = true;
      else if (!MINE.has(t.low) && !THIRD.has(t.low) && !BE.has(t.low) && !ADJ.test(t.low) && !/^(?:у|меня|нас|мене)$/u.test(t.low)) filler = false;
      since++;
      continue;
    }
    const run = [t];
    while (toks[i + 1] && spaced(toks[i + 1]) && !groups.some((x) => x.from === i + 1) && isName(toks[i + 1]!)) run.push(toks[++i]!);
    const name = run.map((x) => rules.bare(x.w, lang)).join(" ");
    const prev = toks[i - run.length];
    const direct = spaced(t);
    let to: Owner = pair && !direct ? "unsure" : owner;
    if (to !== "unsure" && prev && direct && since > 0) {
      const list = ["R5", "L2", "G1", "other"].includes(owner) && given > 0; // «дедушка и бабушка — Иван и Анна»
      if (PREP.has(prev.low) ? !list : lang === "ru" || lang === "uk" ? VERB.test(prev.low) && !NAMING.test(prev.low) && !BE.has(prev.low) : !(GLUE_OTHER.has(prev.low) || NAMING.test(prev.low) || MINE.has(prev.low) || FILL_OTHER.has(prev.low) || THIRD.has(prev.low))) to = "unsure";
      else if (!list && !naming && !filler) to = "unsure"; // «когда тато первый раз Еріка на руки взял»
    } else if (to !== "unsure" && since > 0 && !naming && !filler && !/[—–:-]/u.test(t.gap)) to = "unsure"; // «Мама рано умерла, Ольга нас растила»
    give(to, name);
    given++;
    since++;
    last = { owner: to, name, end: i + 1 };
  }
}

// ---------------- корейский ----------------

const KO_MARK = /^(?:이름|성함|존함)(?:은|는|이|도)?$/u;
const KO_FILL = new Set("우리 저희 제 내 나의 저의 우리의 저희의 그리고 돌아가신".split(" "));
/** Перед словом родства — не чей-то: «아버지는 …고 어머니 이름은» (частица, связка, конец фразы). */
const KO_BREAK = /(?:은|는|이|가|도|을|를|에|에서|고|며|서|요|다|만|면|까지|부터)$/u;

function claimKorean(sentence: string, item: (w: string) => string | null, name: (w: string) => string | null, out: KinClaims): void {
  const toks = [...sentence.matchAll(/([^\s,]+)([\s,]*)/gu)].map((m) => ({ w: m[1]!.replace(/[^가-힣]/gu, ""), comma: m[2]!.includes(",") }));
  for (let i = 0; i < toks.length; i++) {
    if (!KO_MARK.test(toks[i]!.w) || !toks[i + 1]) continue;
    const found = name(toks[i + 1]!.w);
    if (!found) continue;
    // слова перед «이름은» до запятой или частицы — чьё имя
    const phrase: string[] = [];
    for (let j = i - 1; j >= 0 && !toks[j]!.comma && phrase.length < 5; j--) {
      const w = toks[j]!.w;
      if (phrase.length && KO_BREAK.test(w) && !item(w) && !/의$/u.test(w)) break;
      phrase.unshift(w);
    }
    const core = phrase.filter((w) => !KO_FILL.has(w));
    if (!core.length) continue;
    let owner: Owner = "other";
    if (core.length === 1) {
      const w = core[0]!.replace(/의$/u, "");
      const one = item(w) ?? ownerOf(w);
      if (one === null) continue;
      owner = one === "unclear" ? "other" : one;
    } else if (!core.some((w) => PERSON.test(w))) {
      const text = [...core.slice(0, -1), core.at(-1)!.replace(/의$/u, "")].join(" ");
      const got = ownerOf(text);
      owner = got && got !== "unclear" ? got : "other";
    }
    if (owner === "other") out.others.push(found);
    else if (owner !== "unsure") (out.own[owner] ??= []).push(found);
  }
}

/**
 * Имена в словах рассказчика: свои родные — по пунктам, чужие — отдельно. Прямую речь не читаем, как и kinNames.
 * `ko` — правила хангыля (заглавных букв нет — имя берём только при «이름은 / 성함은»).
 */
export function claimsOf(text: string, rules: KinWords, ko: { item(w: string): string | null; name(w: string): string | null }): KinClaims {
  const out: KinClaims = { own: {}, others: [] };
  const plain = text.replace(/«[^»]*»|"[^"]*"|„[^“]*“|“[^”]*”/gu, " . ").replace(/\s+/g, " ");
  for (const sentence of plain.split(/(?<=[.!?…])\s+/u)) {
    const lang = textLang(sentence);
    if (lang === "ko") claimKorean(sentence, ko.item, ko.name, out);
    else claimSentence(sentence, lang, rules, out);
  }
  for (const k of Object.keys(out.own)) {
    out.own[k] = [...new Set(out.own[k])];
    if (!out.own[k]!.length) delete out.own[k];
  }
  out.others = [...new Set(out.others)];
  return out;
}

/**
 * Кусок «о папе» на деле о чужом человеке: «отец мужа был сапожник», «сестра мамы», «дети сестры» — слово пункта звучит только
 * внутри чужого родства. Своё слово рядом или сомнение — не чужой. Для разметки «об этом уже рассказано».
 */
const PARENTS = words("R3 R4");
export function foreignPiece(item: string, text: string, rules: KinWords, koItem: (w: string) => string | null): boolean {
  let foreign = false;
  for (const sentence of text.replace(/\s+/g, " ").split(/(?<=[.!?…])\s+/u)) {
    const lang = textLang(sentence);
    if (lang === "ko") {
      const words = [...sentence.matchAll(/[가-힣]+/gu)].map((m) => m[0].replace(/(?:께서는|께서|에게|한테|은|는|이|가|을|를|도|와|과)$/u, "").replace(/의$/u, "")).filter((w) => !KO_FILL.has(w));
      for (let i = 0; i < words.length; i++) {
        const mine = [words[i]!, words[i + 1] ?? ""].some((w) => koItem(w) === item);
        const pair = words[i + 1] ? ownerOf(`${words[i]!} ${words[i + 1]!}`) : null;
        if (pair && pair !== item && mine && (koItem(words[i + 1]!) || ownerOf(words[i + 1]!))) {
          foreign = true;
          i++;
        } else if (koItem(words[i]!) === item) return false;
        else if (PARENTS.has(item) && IN_LAW.test(words[i]!)) foreign = true; // «시아버지는 농부였어요» — не папа
      }
      continue;
    }
    const toks = tokens(sentence);
    for (const g of groupsOf(toks, lang, rules)) {
      if (g.owner === item || (g.owner === "unsure" && g.words.includes(item))) return false;
      // «отец мужа» и «отец отца» — оба не папа
      if (g.owner !== "unsure" && (g.words.includes(item) || (PARENTS.has(item) && IN_LAW.test(toks[g.from]!.low)))) foreign = true;
    }
  }
  return foreign;
}

// ---------------- сравнение имён ----------------

/** Имя без падежа: «Ивану Петровичу» = «Иван Петрович», «Галей» = «Галя». */
const stem = (w: string) => {
  const s = low(w).replace(/[^\p{L}]/gu, "");
  return s.length > 3 ? s.replace(/(?:ого|его|ому|ему|ою|ею|ой|ей|ом|ем|ым|им|[аяыиіьйуюеоє])$/u, "") : s;
};
const parts = (name: string) => name.split(/[\s-]+/u).map(stem).filter((w) => w.length > 1);

/** Это имя досталось другому человеку («Отец мужа Иван Петрович» — и «Иван», и «Иван Петрович»). */
export function claimedByOther(name: string, item: string, claims: KinClaims): boolean {
  const own = parts(name);
  if (!own.length) return false;
  const hits = (list: readonly string[]) => list.some((n) => own.every((w) => parts(n).includes(w)) || parts(n).every((w) => own.includes(w)));
  if (hits(claims.own[item] ?? [])) return false;
  return hits(claims.others) || Object.entries(claims.own).some(([k, list]) => k !== item && hits(list));
}

/** Имя звучит в тексте и само по себе — не там, где его носит чужой родственник. */
export function saidElsewhere(name: string, text: string, claims: KinClaims): boolean {
  const first = parts(name)[0];
  if (!first) return false;
  const all = tokens(text).filter((t) => stem(t.w) === first).length;
  const taken = [...claims.others, ...Object.values(claims.own).flat()].filter((n) => parts(n).includes(first)).length;
  return all > taken;
}
