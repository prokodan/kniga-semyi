// #468 (флаг book_assembler): годы и родство в корейском не искажаются. Проверки перевода ru → ko БЕЗ ИИ и исправления
// словами оригинала. Нашлось в eval #463: «в 1952 году» → 1年에 (год потерял цифры), младший брат Гешка → 오빠 (старший),
// аппади → 아버들 (опечатка в слове родства). Что делаем:
//   koGuardFlags — что не так: год оригинала не написан теми же четырьмя цифрами; младший брат / сестра названы старшими
//                  (и наоборот); слово 아버지 / 어머니 с опечаткой;
//   koRetryNote  — замечание для ОДНОГО повтора перевода (retry_note → prompts/translate.retry.md);
//   fixKo        — то, что можно исправить однозначно: «1년에» → «1952년에», «게슈카 오빠» → «남동생 게슈카».
// Чистые функции: их вызывают перевод истории (lib/pipeline/steps/translate.ts — только с флагом) и перевод главы
// целиком (lib/book/assemble/translate.ts). Без флага ничего отсюда не вызывается: вход translate и ключ ai_cache прежние.
import { exactYearsRu } from "./years";
import { fitParticle } from "./cyrillic";
import { sameEntity } from "./entities";
import type { NamePair } from "./names";
import { type KnownSiblings, type SiblingInSource, mentions, siblingCues, siblingsIn } from "./sibling-cues";
import type { BookLang } from "@/lib/types";

export interface KoGuardFlag {
  rule: "year" | "sibling" | "kin-typo";
  /** Что не так — по-русски, для замечания модели, логов и админки */
  detail: string;
  /** Фрагмент корейского */
  ko?: string;
}

const YEAR_RU = /(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g;
/** Годы оригинала цифрами, по порядку первого упоминания, без повторов. */
export function digitYearsRu(ru: string): number[] {
  return [...new Set([...ru.matchAll(YEAR_RU)].map((m) => Number(m[1])))];
}
const yearsInKo = (ko: string) => new Set([...ko.matchAll(/(?<!\d)(\d{4})(?!\d)/g)].map((m) => Number(m[1])));

/** «1년에», «52년에» — число из 1–3 цифр перед 년; не длительность («1년 동안», «2년간», «3년 만에», «1년 후»). */
const SHORT_YEAR = /(?<!\d)(\d{1,3})(\s*년)(?!\s*(?:동안|간|만에|만|후|뒤|전|째|쯤|차|치|생))/g;

/**
 * Годы оригинала: цифрами и словами. #496: сокращение («в сорок третьем») с флагом остаётся в русском тексте как сказано,
 * а в корейском год всё равно пишется четырьмя цифрами (1943년) — как велит prompts/translate.ko.md.
 */
export function yearsOfOriginal(ru: string, from: BookLang = "ru"): number[] {
  // Л6b: годы словами («в сорок третьем») умеем читать только по-русски; у другого оригинала — годы цифрами
  return [...new Set([...digitYearsRu(ru), ...(from === "ru" ? exactYearsRu(ru) : [])])];
}

function missingYears(ru: string, ko: string, from: BookLang = "ru"): number[] {
  const have = yearsInKo(ko);
  return yearsOfOriginal(ru, from).filter((y) => !have.has(y));
}

/** Обрезанный год: цифры — начало или конец года, а самого такого числа в оригинале нет. */
function truncatedOf(token: string, year: number, ru: string): boolean {
  const y = String(year);
  if (!(y.startsWith(token) || y.endsWith(token))) return false;
  return !new RegExp(`(?<!\\d)${token}(?!\\d)`).test(ru);
}

// ── старшинство братьев и сестёр ──
// Л6b (#1382): слова старшинства и имена — по языку оригинала (sibling-cues.ts); ru — прежние выражения, байт в байт.

/** 오빠 / 누나 / 언니 / 형 (형 — только отдельным словом с частицей: не 형제, 형편) */
const OLDER_KO = /(오빠|누나|언니|형님|(?<![가-힣])형(?=[은이가을과도의에께한]|\s|[,.!?]|$))/g;
const YOUNGER_KO = /동생/g;

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const koOf = (names: readonly NamePair[], ru: string) => names.find((n) => sameEntity(n.ru, ru))?.ko.trim() || null;

const OLDER_WORD = "(오빠|누나|언니|형님|형)";
const YOUNGER_WORD = "((?:남|여)?동생)";

/** #2017: к сказанному в рассказе — что о человеке знает словарь семьи; рассказ главнее. */
const withKnown = (said: SiblingInSource[], other: SiblingInSource[], known: readonly SiblingInSource[] = []) => [
  ...said,
  ...known.filter((k) => ![...said, ...other].some((x) => sameEntity(x.name, k.name))),
];

/** Что в корейском переводе не так относительно русского оригинала (только годы и родство — #468). */
export function koGuardFlags(ru: string, ko: string, names: readonly NamePair[] = [], from: BookLang = "ru", known?: KnownSiblings): KoGuardFlag[] {
  const flags: KoGuardFlag[] = [];
  for (const y of missingYears(ru, ko, from)) flags.push({ rule: "year", detail: `год ${y} из оригинала не написан в переводе цифрами (${y}년)` });

  const cues = siblingCues(from);
  const saidYounger = cues ? siblingsIn(ru, cues.younger, cues) : [];
  const saidOlder = cues ? siblingsIn(ru, cues.older, cues) : [];
  const younger = withKnown(saidYounger, saidOlder, known?.younger);
  const older = withKnown(saidOlder, saidYounger, known?.older);
  for (const s of younger) {
    const k = koOf(names, s.name);
    if (!k) continue;
    const m = new RegExp(`${esc(k)}\\s*${OLDER_WORD}|${OLDER_WORD}\\s*${esc(k)}`).exec(ko);
    if (m) flags.push({ rule: "sibling", ko: m[0], detail: `${s.name} — ${s.sister ? "младшая сестра" : "младший брат"}, а в переводе «${m[0]}» (старшие); нужно ${s.sister ? "여동생" : "남동생"}` });
  }
  for (const s of older) {
    const k = koOf(names, s.name);
    if (!k) continue;
    const m = new RegExp(`${esc(k)}\\s*${YOUNGER_WORD}|${YOUNGER_WORD}\\s*${esc(k)}`).exec(ko);
    if (m) flags.push({ rule: "sibling", ko: m[0], detail: `${s.name} — ${s.sister ? "старшая сестра" : "старший брат"}, а в переводе «${m[0]}» (младшие)` });
  }
  // без имён: в оригинале только младшие, а в переводе есть старшие и ни одного 동생
  const hasYounger = Boolean(cues && mentions(ru, cues.younger));
  const hasOlder = Boolean(cues && mentions(ru, cues.older));
  if (hasYounger && !hasOlder && !flags.some((f) => f.rule === "sibling")) {
    const olderKo = ko.match(OLDER_KO) ?? [];
    if (olderKo.length && !YOUNGER_KO.test(ko)) flags.push({ rule: "sibling", ko: olderKo[0], detail: `в оригинале младший брат / сестра, а в переводе «${olderKo[0]}» (старшие) и нет 동생` });
    YOUNGER_KO.lastIndex = 0;
  }

  // опечатка в слове родства: 아버들, 어머나… вместо 아버지 / 어머니 (восклицание «어머나!» не трогаем)
  for (const m of ko.matchAll(/(아버(?![지님])[가-힣]|어머(?![니님나])[가-힣])/g))
    flags.push({ rule: "kin-typo", ko: m[0], detail: `«${m[0]}» — опечатка в слове родства (нужно ${m[0].startsWith("아버") ? "아버지" : "어머니"})` });
  // #318: «에버지» вместо 아버지
  if (/에버지/.test(ko)) flags.push({ rule: "kin-typo", ko: "에버지", detail: "«에버지» — опечатка в слове родства (нужно 아버지)" });
  return flags;
}

/** Замечание к повтору перевода. Текст детерминирован: те же флажки → тот же вход → тот же ключ кэша. */
export function koRetryNote(flags: readonly KoGuardFlag[]): string | null {
  if (!flags.length) return null;
  return `В прошлой попытке перевода: ${flags.slice(0, 6).map((f) => f.detail).join("; ")}. Переведи заново целиком и исправь именно это.`.slice(0, 600);
}

export interface KoFix {
  rule: KoGuardFlag["rule"];
  from: string;
  to: string;
}

/** Однозначные исправления без ИИ: обрезанный год, старшинство рядом с именем, опечатка 아버들 / 어머들. */
export function fixKo(ru: string, ko: string, names: readonly NamePair[] = [], from: BookLang = "ru", known?: KnownSiblings): { text: string; fixed: KoFix[] } {
  const fixed: KoFix[] = [];
  let text = ko;

  // годы: пропавшие годы оригинала ↔ «короткие» годы перевода, по порядку
  let missing = missingYears(ru, text, from);
  if (missing.length) {
    text = text.replace(SHORT_YEAR, (m, num: string, tail: string) => {
      const i = missing.findIndex((y) => truncatedOf(num, y, ru));
      if (i < 0) return m;
      const y = missing[i]!;
      missing = missing.filter((_, j) => j !== i);
      fixed.push({ rule: "year", from: `${num}${tail}`, to: `${y}${tail}` });
      return `${y}${tail}`;
    });
  }

  // младший брат / сестра рядом с именем: «게슈카 오빠는» → «남동생 게슈카는», «오빠 게슈카» → «남동생 게슈카»
  const cues = siblingCues(from);
  for (const s of cues ? withKnown(siblingsIn(ru, cues.younger, cues), siblingsIn(ru, cues.older, cues), known?.younger) : []) {
    const k = koOf(names, s.name);
    if (!k) continue;
    const word = s.sister ? "여동생" : "남동생";
    text = text.replace(new RegExp(`${esc(k)}\\s*${OLDER_WORD}(으로|로|을|를|은|는|가|이|과|와)?`, "g"), (m, _w: string, p: string | undefined) => {
      const to = `${word} ${k}${fitParticle(k, p)}`;
      fixed.push({ rule: "sibling", from: m, to });
      return to;
    });
    text = text.replace(new RegExp(`${OLDER_WORD}\\s*${esc(k)}`, "g"), (m) => {
      const to = `${word} ${k}`;
      fixed.push({ rule: "sibling", from: m, to });
      return to;
    });
  }

  // опечатка: 아버들 → 아버지, 어머들 → 어머니 (слог после 아버 / 어머 — не 지 / 니 / 님); частица — под новое слово
  text = text.replace(/(아버(?![지님])[가-힣]|어머(?![니님나])[가-힣])(으로|을|를|은|는|이|가|과|와)?/g, (m, w: string, p: string | undefined) => {
    const word = w.startsWith("아버") ? "아버지" : "어머니";
    const to = `${word}${p === "이" ? "가" : fitParticle(word, p)}`;
    fixed.push({ rule: "kin-typo", from: m, to });
    return to;
  });
  text = text.replace(/에버지/g, (m) => {
    fixed.push({ rule: "kin-typo", from: m, to: "아버지" });
    return "아버지";
  });
  return { text, fixed };
}

/** Перевод (text_ko / title_ko / quote_ko) с исправлениями fixKo во всех трёх полях. */
export function fixKoOut<T extends { text_ko: string; title_ko: string; quote_ko: string }>(
  ru: { text: string; title: string; quote: string },
  out: T,
  names: readonly NamePair[] = [],
  /** Л6b: язык оригинала (по умолчанию ru — как всегда) */
  from: BookLang = "ru",
  /** #2017: старшинство из словаря семьи */
  known?: KnownSiblings,
): { out: T; fixed: KoFix[] } {
  // каждое поле — со своим оригиналом: год из текста не должен «найтись» в заголовке
  // #2017: старшинство — одно на весь рассказ: в заголовке и цитате «моложе на три года» не повторят
  const cues = siblingCues(from);
  const all = `${ru.title}\n${ru.text}\n${ru.quote}`;
  const sib: KnownSiblings | undefined = cues
    ? { younger: withKnown(siblingsIn(all, cues.younger, cues), siblingsIn(all, cues.older, cues), known?.younger), older: withKnown(siblingsIn(all, cues.older, cues), siblingsIn(all, cues.younger, cues), known?.older) }
    : known;
  const t = fixKo(ru.text, out.text_ko, names, from, sib);
  const h = fixKo(ru.title, out.title_ko, names, from, sib);
  const q = fixKo(ru.quote, out.quote_ko, names, from, sib);
  return { out: { ...out, text_ko: t.text, title_ko: h.text, quote_ko: q.text }, fixed: [...t.fixed, ...h.fixed, ...q.fixed] };
}

type KoOut = { text_ko: string; title_ko: string; quote_ko: string; names?: NamePair[] };

/**
 * Один повтор перевода ru → ko по замечанию проверок (#468): первая попытка — как всегда (тот же вход и ключ кэша);
 * есть флажки — `rerun(note)` (вход с retry_note → prompts/translate.retry.md); берём повтор, только если флажков стало
 * меньше. Сбой повтора перевод не роняет. Общий для конвейера (steps/translate.ts) и eval (eval/sim/run.ts).
 */
export async function retryKoIfFlagged<T extends KoOut>(
  ru: { text: string; title: string; quote: string },
  first: T,
  dictionary: readonly NamePair[],
  rerun: (note: string) => Promise<T>,
  /**
   * #529: ещё одна проверка того же перевода (имена по словарю семьи — lib/pipeline/name-dict.ts): её замечание идёт в
   * тот же ОДИН повтор, а число её расхождений — в счёт «стало меньше». Не задана — как раньше (#468).
   */
  extra?: (out: T) => { note: string | null; count: number },
  /** Л6b: язык оригинала (по умолчанию ru — как всегда) */
  from: BookLang = "ru",
  /** #2017: старшинство из словаря семьи */
  known?: KnownSiblings,
): Promise<{ out: T; flags: KoGuardFlag[]; left: number; retried: boolean; error?: string }> {
  const ruAll = `${ru.title}\n${ru.text}\n${ru.quote}`;
  const flagsOf = (o: T) => koGuardFlags(ruAll, `${o.title_ko}\n${o.text_ko}\n${o.quote_ko}`, [...dictionary, ...(o.names ?? [])], from, known);
  const flags = flagsOf(first);
  const more = extra?.(first) ?? { note: null, count: 0 };
  const note = [koRetryNote(flags), more.note].filter(Boolean).join(" ").slice(0, 600) || null;
  const total = flags.length + more.count;
  if (!note) return { out: first, flags, left: 0, retried: false };
  try {
    const again = await rerun(note);
    const left = flagsOf(again).length + (extra?.(again).count ?? 0);
    return left < total ? { out: again, flags, left, retried: true } : { out: first, flags, left: total, retried: true };
  } catch (e) {
    return { out: first, flags, left: total, retried: true, error: (e as Error).message.slice(0, 120) };
  }
}
