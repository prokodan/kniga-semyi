// [И1] #1697 (флаг interview_kin): «детей нет» — только если сказано о самом рассказчике. «У сестры детей не было», «в деревне
// детей не было», «долго не было детей» — не о нём или не навсегда: не решаем ничего, вопрос о детях прозвучит. Свои дети
// в рассказе («у нас двое детей», «мой сын», «our daughter», «қызым») главнее: «детей нет» с ними не бывает.
// Кто родня, решает тот же разбор, что и у имён (own-kin.ts → parseKinPhrase). Чистые функции, без ИИ.
import { textLang } from "./lang-words";
import { foldKk, kkRegex as kkRe } from "./policy";
import { low } from "./own-kin";

export interface OwnChildren {
  /** «Детей нет» сказано о рассказчике, и своих детей в этом же ответе нет */
  none: boolean;
  /** Один ребёнок — свой */
  one: boolean;
  /** Рассказчик говорит о своих детях или внуках */
  has: boolean;
}

/** Есть ли в куске «детей нет» / «один сын» — шаблоны spine.ts и lang-children.ts; `who` — о ком слово (родня, друг, супруг). */
export interface ChildrenRules {
  none(clause: string): boolean;
  one(clause: string): boolean;
  who(word: string, lang: string): "other" | "spouse" | null;
}

const L = "(?<![\\p{L}])";
const R = "(?![\\p{L}])";
const re = (s: string) => new RegExp(s, "iu");

// ---------------- о ком кусок ----------------

/** «У нас», «у меня», «we», «біз», «우리», «çocuğumuz» — о себе. */
const OWN: readonly RegExp[] = [
  re(`${L}(?:у|в)\\s+(?:нас|меня|мене)${R}`), re(`${L}(?:мы|я|ми)${R}`), re(`${L}(?:мне|нам|мені)${R}`),
  re(`${L}(?:наших|моих|моїх)\\s+(?:деток|детей|дітей)`), re(`${L}(?:we|i|us)${R}|${L}of\\s+(?:our|my)\\s+own${R}`),
  /우리|저희|저는|제가|나는|내가|저한테|나한테|저에게/u,
  re(`${L}(?:biz|ben|bizim|benim)${R}|çocuğ(?:um|umuz)|çocuklarım(?:ız)?|ol(?:a)?ma(?:dık|dım)|yapamadık|doğuramadım`),
];
const OWN_KK = kkRe(String.raw`(?<![\p{L}])(?:біз|біздің|мен|менің|бізде|менде)(?![\p{L}])|(?<![\p{L}])(?:балам|баламыз|балаларым|балаларымыз|перзентім|перзентіміз)(?![\p{L}])|(?:көрмедік|сүймедік|көрмедім|сүймедім|болмадық|болмадым)`);

/** Он, она, они, у неё — рассказывают о другом. */
const THIRD = re(
  `${L}(?:он|она|они|него|нее|неё|них|ней|ему|ей|им|его|ее|её|их|він|вона|вони|нього|неї|he|she|they|him|her|his|their|them|onun|onların|onlar)${R}|(?:그는|그녀|그들|걔)`,
);
const THIRD_KK = kkRe(String.raw`(?<![\p{L}])(?:оның|олардың|олар|ол|онда|оларда|баласы|балалары)(?![\p{L}])`);
/** «У сестры», «у Гали», «у соседей», «в деревне», «на улице»: чьи дети или где — не у рассказчика. Своя семья — исключение. */
const HERE = /^(?:нас|меня|мене|браке|браці|семье|сім'ї|родині|жизни|житті|замужестве|шлюбі|конце|итоге|общем|жаль|беду|самом|деле|старости)$/u;
const PLACE_CYR = /(?<![\p{L}])(?:у|в|во|на)\s+(?:(?:наш|мо|сво|это|то|вс)\p{L}{1,4}\s+)?([\p{L}']+)/giu;
const PLACE_EN = /\b(?:in|at|on)\s+(?:(?:the|our|my|that|this)\s+)?(?!(?:our\s+|my\s+)?(?:family|marriage|life|fact|end)\b)[\p{L}]+/iu;
const PLACE_KK = kkRe(String.raw`(?<![\p{L}])(?!(?:бізде|менде|отбасымызда|некеде|өмірде)(?![\p{L}]))\p{L}{2,}(?:да|де|та|те|нда|нде)(?![\p{L}])`);
const PLACE_TR = /(?<![\p{L}])(?!(?:bizde|bende|evliliğimizde|ailemizde|hayatımda|aslında|hayatta)(?![\p{L}]))\p{L}{3,}(?:da|de|ta|te|nda|nde)(?![\p{L}])/u;
const PLACE_KO = /[가-힣]{1,}(?:에는|에선|에서는|에서)(?![가-힣])/u;
const KO_US = /사이에|결혼|부부|평생/u;

/** «Долго», «тогда», «ещё», «дома», «больше детей не было»: не навсегда или не о том — вопрос прозвучит. */
const UNSURE =
  /(?<![\p{L}])(?:долго|долгое|тогда|еще|сначала|поначалу|пока|первое\s+время|первые|рядом|дома|видно|слышно|больше|других|общих|совместных|лет|года?|сперва|раньше|до\s+войны|теперь|сейчас|уже|довго|тоді|ще|спочатку|поки|більше|інших|спільних|років|вдома|поруч|зараз|yet|then|first|years?|more|other|another|still|until|long|home|around|now|anymore|henüz|önce|uzun|yıl|yıllarca|başka|daha|artık|evde|şimdi)(?![\p{L}])/iu;
const UNSURE_KK = kkRe(String.raw`(?<![\p{L}])(?:әлі|ұзақ|бастапқыда|алғашында|басқа|жыл|жылдай|кезде|енді|қазір|үйде)(?![\p{L}])`);
const UNSURE_KO = /처음|아직|오래|오랫동안|다른\s*아이|더\s*이상|더는|년\s*동안|그때|지금|집에/u;

// ---------------- свои дети ----------------

const N = "(?:двое|трое|четверо|пятеро|шестеро|семеро|восьмеро|много|один|одна|два|две|три|четыре|пять|шесть|семь|восемь|двоє|троє|четверо|п'ятеро|багато|\\d+)";
const KIDS = "(?:дет(?:и|ей|ок|ки|ишек)|сын(?:а|ок|овья|овей|очек)?|доч(?:ь|ка|ери|ерей|ки|ек|енька)|внук(?:и|ов)?|внуч(?:ка|ки|ек|ата)|правнук\\p{L}*|син(?:и|ів|а|ок)?|доньк\\p{L}*|діт(?:и|ей|ок)|онук\\p{L}*)";
/** Рассказывает о себе — если кусок не о другом: «сестра родила сына». */
const HAS_IF_MINE: readonly RegExp[] = [
  re(`${L}(?:родила|родил(?:ся|ась|ись)?|народила|народил(?:ся|ась)|вырастил[аи]?|воспитал[аи]?|виростил[аи]?)\\s+(?:я\\s+|мы\\s+|у\\s+(?:нас|меня|мене)\\s+)?(?:${N}\\s+)?(?:наш\\p{L}*\\s+|мой\\s+|моя\\s+|перв\\p{L}*\\s+|старш\\p{L}*\\s+)?${KIDS}${R}`),
  re(`${L}сво(?:его|ей|их|ими|ему)\\s+(?:сын|доч|дет|внук|внуч|син|доньк|діт|онук)`),
];
/** Прямо о своих: «мой сын», «у нас двое детей» — и рядом с другим человеком («мой сын Коля», «у моей дочери»). */
const HAS: readonly RegExp[] = [
  // «у нас двое детей», «у меня сын», «у нас родилась дочь», «детей у нас трое», «сын у нас один»
  re(`${L}у\\s+(?:нас|меня|мене)\\s+(?:(?:было|был|була|було|були|была|были|есть|є|уже|вже|потом|родил\\p{L}*|народил\\p{L}*|появил\\p{L}*|с\\s+\\p{L}+|всего|целых)\\s+){0,3}(?:${N}\\s+)?(?:маленьк\\p{L}*\\s+|взросл\\p{L}*\\s+)?${KIDS}${R}`),
  re(`${L}${KIDS}\\s+у\\s+(?:нас|меня|мене)\\s+(?:было\\s+|всего\\s+)?${N}${R}`),
re(`${L}${N}\\s+${KIDS}\\s+у\\s+(?:нас|меня|мене)${R}`),
  re(`${L}(?:мо(?:й|я|и|его|ей|их|ему|ю|им|ими)|наш(?:а|и|его|ей|их|у|им|ими)?|мій|моє?ї|мої(?:х|м)?)\\s+(?:старш\\p{L}*\\s+|младш\\p{L}*\\s+|перв\\p{L}*\\s+|единственн\\p{L}*\\s+)?(?:сын(?:а|у|ом|е|овья|овей|ок|очек)?|доч(?:ь|ка|ке|ку|кой|ери|ерью|ерей|ки)|дет(?:и|ей|ям|ьми|ях|ки)|внук(?:и|а|у|ом|ов|ам|ами)?|внуч\\p{L}+|син(?:а|у|ом|и|ок)?|доньк\\p{L}+|діт(?:и|ей|ям|ьми)|онук\\p{L}*)${R}`),
  // en
  /\b(?:my|our)\s+(?:(?:own|two|three|four|five|six|older|younger|eldest|oldest|youngest|only|first|little)\s+)*(?:sons?|daughters?|children|kids|child|baby|grand(?:children|kids|child|sons?|daughters?))\b/iu,
  /\b(?:we|i)\s+(?:have|had|raised|got)\s+(?:(?:a|an|one|two|three|four|five|six|seven|eight|many|\d+|little|beautiful|wonderful)\s+)+(?:sons?|daughters?|children|kids|child|baby|boys?|girls?|grandchildren)\b/iu,
  // ko
  /(?:우리|제|내|저희)\s*(?:큰\s*|작은\s*|막내\s*)?(?:아들|딸|자식들|아이들|애들|손자|손녀|손주)/u, /(?:아들|딸|아이|자식|자녀|애)(?:이|가|은|는|을|를|만)?\s*(?:하나|둘|셋|넷|다섯|여섯|\d+)/u,
  // tr
  /(?<![\p{L}])(?:oğlum(?:uz)?|kızım(?:ız)?|oğullarım(?:ız)?|kızlarım(?:ız)?|torunum(?:uz)?|torunlarım(?:ız)?)(?:[ıiuüaeyndl]\p{L}{0,4})?(?![\p{L}])|(?:bir|iki|üç|dört|beş|altı|\d+)\s+(?:çocuğum(?:uz)?|oğlum(?:uz)?|kızım(?:ız)?)|çocuklarım(?:ız)?(?!\p{L})(?!\s+(?:olma|yok|hiç))/iu,
];
const HAS_KK: readonly RegExp[] = [
  kkRe(String.raw`(?<![\p{L}])(?:бір|екі|үш|төрт|бес|алты|жеті|сегіз|көп|\d+)\s+(?:балам|баламыз|ұлым|ұлымыз|қызым|қызымыз|немерем|немереміз)`),
  kkRe(String.raw`(?<![\p{L}])(?:ұлым|ұлымыз|қызым|қызымыз|ұлдарым|қыздарым|немерем|немерелерім|немереміз|немерелеріміз)(?![\p{L}])`),
];
/**
 * Сын или дочь — о ком сказано: «сын бездетный», «my daughter has no children», «아들은 아이가 없어요». Детей нет у них, а у рассказчика
 * они как раз есть. «Ни сына, ни дочери», «нет сына» — не то.
 */
const CHILD_SUBJECT: readonly RegExp[] = [
  re(`(?<!${L}(?:ни|ані|нет|нема|немає|не\\s+было|не\\s+було)\\s+)${L}(?:сын|сынок|сыновья|дочь|дочка|доченька|дочери|дочки|син|сини|донька|доньки)${R}(?!\\s+(?:нет|не\\s+было|нема|немає|не\\s+було))`),
  /^\W*(?:(?:and|but|well|so|now)\s+)?(?:(?:neither|none|both|one|all)\s+of\s+)?(?:(?:my|our|the)\s+)?(?:(?:older|younger|eldest|oldest|youngest|only|first|other)\s+)?(?:son|sons|daughter|daughters|children|kids)\s+(?!or\b|and\s+no\b)/iu,
  /^\s*(?:(?:우리|저희|제|내|그런데|근데)\s*)*(?:(?:큰|작은|막내|첫째|둘째)\s*)?(?:아들|딸)(?!딸)(?:이|은|는|네는|네|내외는|애는)?\s+(?!없)/u,
  /^\s*(?:(?:benim|bizim|ama|ve)\s+)?(?:(?:büyük|küçük|tek)\s+)?(?:oğlum(?:uz)?|kızım(?:ız)?|oğullarım(?:ız)?|kızlarım(?:ız)?|çocuklarım(?:ız)?[ıi]n)(?:un|ün|ın|in)?\s+(?!yok|olma|hiç\s+olma)/iu,
];
/** Учительница, врач, хозяйка: «учительница у нас была строгая, своих детей не было» — о ней. «Я учительница» — о себе. */
const SOMEONE =
  /(?<![\p{L}])(?:учител\p{L}*|вчител\p{L}*|врач\p{L}*|лікар\p{L}*|доктор\p{L}*|фельдшер\p{L}*|председател\p{L}*|директор\p{L}*|хозя(?:йк|ин)\p{L}*|хазя(?:йк|їн)\p{L}*|воспитател\p{L}*|нян\p{L}{1,3}|бригадир\p{L}*|начальни\p{L}*|teachers?|doctors?|nurses?|landlady|landlord|boss|мұғалім\p{L}*|дәрігер\p{L}*|öğretmen\p{L}*|doktor\p{L}*|muhtar\p{L}*|hemşire\p{L}*)(?![\p{L}])/iu;
/** «У нас» — где или чья, а не «мы»: «жизнь у нас была трудная», «bizim köy», «біздің үй». */
const AT_US = /(?<![\p{L}])(?:(?:у|в)\s+(?:нас|меня|мене)|нам|мне|мені|us|bizim|benim|біздің|менің|бізде|менде)(?![\p{L}])|우리|저희/giu;
const NOT = /(?<![\p{L}])(?:нет|не|нема|немає|ни|no|not|never|didn't|жоқ|yok|hiç|olmadı|olmamış)(?![\p{L}])|없/iu;

// ---------------- разбор ----------------

const strip = (text: string) => text.replace(/«[^»]*»|"[^"]*"|„[^“]*“|“[^”]*”/gu, " . ").replace(/[’ʼ`]/g, "'").replace(/\s+/g, " ");
const sentencesOf = (text: string) => strip(text).split(/(?<=[.!?…])\s+/u).filter((s) => /\p{L}/u.test(s));
/** Куски предложения: «У нас двое детей, а у сестры детей не было» — о разных людях. */
const clausesOf = (s: string) =>
  s.split(/\s*[,;:()]\s*|\s+[—–-]\s+|\s+(?=(?:а|но|зато|але|проте|but|while|ал|бірақ|ama|fakat)\s)/iu).filter((c) => /\p{L}/u.test(c));

function placeOf(clause: string, lang: string): boolean {
  if (lang === "ko") return PLACE_KO.test(clause) && !KO_US.test(clause);
  if (lang === "en") return PLACE_EN.test(clause);
  if (lang === "tr") return PLACE_TR.test(low(clause));
  if (lang === "kk") return PLACE_KK.test(foldKk(low(clause)));
  return [...low(clause).matchAll(PLACE_CYR)].some((m) => !HERE.test(m[1]!));
}

type About = "own" | "other" | "spouse" | null;

/** «Мы», «я», «we» — и без «у нас». */
const strongOwn = (l: string, folded: string) => {
  const rest = l.replace(AT_US, " ");
  return OWN.some((r) => r.test(rest)) || Boolean(folded && OWN_KK.test(foldKk(rest)));
};
/** «Жизнь у нас была трудная» — о жизни, а не о рассказчике: «детей не было» в следующем куске ни к кому не привязано. «У нас с мужем» — о себе. */
const aboutLife = (clause: string) => {
  const l = low(clause);
  return !strongOwn(l, foldKk(l)) && (l.replace(AT_US, " ").match(/\p{L}{3,}/gu) ?? []).length > 1;
};

/** О ком кусок: о рассказчике, о другом человеке (или месте) — или не сказано. Другой человек главнее: «у меня сестра бездетная». */
function aboutOf(clause: string, lang: string, rules: ChildrenRules): About {
  // «우리 남편은» — «мой муж», а не «мы»
  const l = lang === "ko" ? clause.replace(/(?:우리|저희|제|내)\s*(?=남편|아내|집사람|마누라)/u, "") : low(clause);
  const folded = lang === "kk" ? foldKk(l) : "";
  if (THIRD.test(l) || (folded && THIRD_KK.test(folded)) || placeOf(clause, lang)) return "other";
  const words = [...clause.matchAll(/[\p{L}\p{M}][\p{L}\p{M}'-]*/gu)].map((m) => m[0]);
  const who = words.map((w) => rules.who(w, lang));
  if (who.includes("other")) return "other";
  if (rules.none(clause) ? CHILD_SUBJECT.some((r) => r.test(lang === "tr" ? l : clause)) : CHILD_SUBJECT[0]!.test(l) && ![...HAS, ...HAS_IF_MINE].some((r) => r.test(l))) return "other";
  if (SOMEONE.test(l) && !strongOwn(l, folded)) return "other";
  // «Галя детей не имела», «Anna had no children» — имя, а не начало фразы; муж и жена — это «мы»
  if (OWN.some((r) => r.test(l)) || (folded && OWN_KK.test(folded))) return "own";
  // «Муж детей не имел», «kocamın çocuğu yoktu» — может быть и о первом браке; «с мужем детей не было» — о себе
  if (who.includes("spouse") && !/(?<![\p{L}])(?:с|со|з|зі|with)\s/iu.test(l)) return "spouse";
  if (words.slice(1).some((w) => /^\p{Lu}\p{Ll}/u.test(w) && !/^(?:Бог|Господь|God|Allah|Алла|Құдай|Аллаһ)/u.test(w))) return "other";
  if (lang === "en" && /^\p{Lu}\p{Ll}+\s+(?:never|had|has|didn't|did|couldn't)\b/u.test(clause) && !/^(?:We|Never|No)\b/u.test(clause)) return "other";
  return null;
}

const uncertain = (clause: string, lang: string) => {
  const l = low(clause);
  return UNSURE.test(l) || (lang === "kk" && UNSURE_KK.test(foldKk(l))) || (lang === "ko" && UNSURE_KO.test(clause));
};
const mentions = (clause: string, lang: string, about: About) => {
  const l = low(clause);
  return (about !== "other" && HAS_IF_MINE.some((r) => r.test(l))) || HAS.some((r) => r.test(l)) || (lang === "kk" && HAS_KK.some((r) => r.test(foldKk(l))));
};

/**
 * Дети рассказчика из ответа. `own` — ответ на вопрос о своих детях: «детей не было» без «у нас» тоже о себе, если речь не
 * шла о другом человеке. Любое сомнение — ничего не решено.
 */
export function ownChildren(text: string, own: boolean, rules: ChildrenRules): OwnChildren {
  const out: OwnChildren = { none: false, one: false, has: false };
  let before: About = null; // о ком говорили в прошлых предложениях ответа
  for (const sentence of sentencesOf(text)) {
    const lang = textLang(sentence);
    const asks = /\?\s*$/u.test(sentence);
    let here: About = null; // о ком — в этом предложении
    for (const clause of clausesOf(sentence)) {
      const about = aboutOf(clause, lang, rules);
      const none = rules.none(clause);
      if (about && about !== "spouse" && (about !== "own" || none || !aboutLife(clause))) here = about; // «муж умер рано, детей не было» — о себе
      if (!none && !asks && mentions(clause, lang, about) && !NOT.test(low(clause))) out.has = true;
      if (asks || uncertain(clause, lang)) continue;
      const mine = about === "own" || (about === null && (here === "own" || (own && here === null && before !== "other")));
      if (none && mine) out.none = true;
      if (!none && mine && rules.one(clause)) out.one = true;
    }
    if (here) before = here;
  }
  if (out.one) out.has = true;
  if (out.has) out.none = false;
  return out;
}
