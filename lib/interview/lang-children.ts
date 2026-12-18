// [Л8c] A-20 (#1410): «детей нет» на казахском, корейском, английском и украинском (ТР2 — и турецком) — для childrenFrom (spine.ts). Русские
// шаблоны остаются в spine.ts как были; эти срабатывают дополнительно и русских фраз не задевают (тест lang-children.test.ts).
// Правило то же, что в русском: в ответе на вопрос о своих детях (`own`) «детей не было» — достаточно; в другом ответе —
// только рядом с «у нас / у меня» (we / I, біз / мен, 우리 / 저, у нас / у мене) или с притяжательной формой своих детей.

import { foldKk, kkRegex as kkRe } from "./policy";

/** «Детей нет / не было» на kk / ko / en / uk. */
const NONE: readonly RegExp[] = [
  // en: «we never had children», «I had no kids», «we didn't have any children», «no children», «childless»
  /\b(?:never\s+had|didn't\s+have|did\s+not\s+have|don't\s+have|do\s+not\s+have|had\s+no|have\s+no|haven't\s+had|couldn't\s+have|could\s+not\s+have)\s+(?:any\s+)?(?:children|kids|a\s+child|a\s+baby)\b/i,
  /\bno\s+(?:children|kids)\b|\bchildless\b/i,
  // uk: «дітей у нас не було», «дітей немає», «не було в нас дітей», «бездітні»
  /(?<![\p{L}])(?:діт(?:ей|ок)|дитин\p{L}*)\s+(?:(?:у|в)\s+(?:нас|мене)\s+)?(?:немає|нема|не\s+було|не\s+мали|не\s+мала|не\s+мав|бог\s+не\s+дав)(?![\p{L}])/iu,
  /(?<![\p{L}])(?:немає|нема|не\s+було|не\s+мали|не\s+мала|не\s+мав)\s+(?:(?:у|в)\s+(?:нас|мене)\s+)?(?:дітей|діточок)(?![\p{L}])|(?<![\p{L}])бездітн\p{L}*/iu,
];
/** То же по-казахски — по свёрнутому тексту (foldKk: расшифровка пишет и без ә ғ қ ң ө ұ ү һ). */
const NONE_KK: readonly RegExp[] = [
  // kk: «балаларымыз болған жоқ», «балам жоқ», «баламыз болмады», «бала көрмедік», «перзент сүймедік»
  kkRe(String.raw`(?<![\p{L}])(?:бала|перзент)(?:лар)?(?:ым|ымыз|мыз|м|ымыз|ларымыз)?\s+(?:болған\s+жоқ|болмады|болмаған|жоқ|жоқ\s+еді|болмапты)(?![\p{L}])`),
  kkRe(String.raw`(?<![\p{L}])(?:бала|перзент)\s+(?:көрмедік|көрмедім|сүймедік|сүймедім|көрмеген|сүймеген)(?![\p{L}])|(?<![\p{L}])балалы\s+болма(?:дық|дым|ды)|(?<![\p{L}])баласыз(?![\p{L}])`),
];
const NONE_KO: readonly RegExp[] = [
  // ko: «아이가 없었어요», «자식이 없어요», «애는 없었다», «아이를 못 낳았어요», «무자식»
  /(?<![가-힣])(?:아이|애|자식|자녀|아기)(?:가|이|은|는|도|들이|들은|들도)?\s*(?:없었|없어|없습|없다|없고|없이|안\s*생겼|못\s*가졌)/u,
  /(?<![가-힣])(?:아이|애|자식|아기)(?:를|는|도)?\s*못\s*(?:낳았|낳아|낳고|가졌)|무자식/u,
];

/**
 * ТР2 (#1540): «детей нет» по-турецки — по тексту в нижнем регистре с локалью tr: «çocuğumuz olmadı», «hiç çocuğum
 * olmadı», «çocuklarımız yoktu», «çocuk sahibi olamadık», «çocuksuz».
 */
const NONE_TR: readonly RegExp[] = [
  /(?<![\p{L}])(?:hiç\s+)?çocu(?:ğ|k)(?:um|umuz|u|ları|larım|larımız)?\s+(?:hiç\s+)?(?:olmadı|olmamış|olamadı|olmadı\p{L}*|yok|yoktu|yokmuş)(?![\p{L}])/u,
  /(?<![\p{L}])çocuk\s+sahibi\s+ol(?:a)?ma(?:dık|dım|dı|mış)(?![\p{L}])|(?<![\p{L}])çocuksuz\p{L}*/u,
  /(?<![\p{L}])çocuk\s+(?:yapamadık|doğuramadım|olmadı)(?![\p{L}])/u,
];
/** «Biz / ben», притяжательные «çocuğumuz / çocuğum», 1-е лицо «olamadık» — про свою семью. */
const OWN_TR = /(?<![\p{L}])(?:biz|ben|bizim|benim)(?![\p{L}])|çocuğ(?:um|umuz)|çocuklarım(?:ız)?|ol(?:a)?ma(?:dık|dım)|yapamadık|doğuramadım/u;

/** «У нас / у меня» на kk / ko / en / uk — «детей нет» про свою семью, а не «в деревне детей не было». */
const OWN: readonly RegExp[] = [
  /\b(?:we|I|us|our|my|me)\b|\bof\s+our\s+own\b/i,
  /(?<![\p{L}])(?:у|в)\s+(?:нас|мене)(?![\p{L}])|(?<![\p{L}])(?:ми|я)\s+(?:не\s+мали|не\s+мала|не\s+мав)/iu,
  /우리|저희|저는|제가|나는|내가|저한테|나한테/u,
];
const OWN_KK: readonly RegExp[] = [
  kkRe(String.raw`(?<![\p{L}])(?:біз|біздің|мен|менің|бізде|менде)(?![\p{L}])|(?<![\p{L}])(?:балам|баламыз|балаларым|балаларымыз|перзентім|перзентіміз)(?![\p{L}])|(?:көрмедік|сүймедік|көрмедім|сүймедім|болмадық|болмадым)`),
];

const apos = (t: string) => t.replace(/[’ʼ`]/g, "'");

/** «Детей нет» на kk / ko / en / uk / tr. `own` — ответ на вопрос о своих детях (как в русском childrenFrom). */
export function noChildrenOther(text: string, own: boolean): boolean {
  const t = apos(text);
  const folded = foldKk(t);
  const low = t.toLocaleLowerCase("tr");
  const tr = NONE_TR.some((r) => r.test(low));
  const hit = [...NONE, ...NONE_KO].some((r) => r.test(t)) || NONE_KK.some((r) => r.test(folded)) || tr;
  if (!hit) return false;
  return own || OWN.some((r) => r.test(t)) || OWN_KK.some((r) => r.test(folded)) || (tr && OWN_TR.test(low));
}
