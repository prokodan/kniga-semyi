// Л6b (#1382): защиты перевода — правила ЯЗЫКА НАЗНАЧЕНИЯ, а не пары «ru → X». История на языке рассказа (Л4e) и глава
// новой пары (Л2b-1) переводятся с оригинала на kk / ko / en / uk / ru напрямую; до Л6b у них была только проверка годов.
// Теперь то же, что у ru → ko и ru → kk, по языку перевода:
//   • любой язык — годы оригинала цифрами остаются теми же цифрами (один повтор с замечанием);
//   • ko — #468 годы и старшинство (подсказки старшинства — по языку оригинала, sibling-cues.ts), слово родства, кириллица
//     (#163), #529 имена строго по словарю семьи (однозначное — заменяем, остальное — в замечание того же повтора);
//   • kk — finishKk (алфавит, русские слова, обращение к внукам, имена по словарю, родство #343) и старшинство іні / аға;
//   • tr (ТР3) — старшинство: младший брат / сестра оригинала не становится abi / ağabey / abla, старший — küçük kardeş.
// Пары ru → ko и ru → kk сюда НЕ ходят: у них свой путь (steps/translate.ts toKorean / toKazakh, assemble/translate.ts),
// вход, ключи кэша и результат — прежние. Чистые функции + один повтор через `run` (без базы): конвейер, сборщик, eval.
import { translateInput, type AiInput, type AiOutput } from "@/lib/ai/types";
import type { BookLang } from "@/lib/types";
import { fixCyrillic } from "./cyrillic";
import { finishKinshipKk, finishKk, kkLeftCount, kkRetryNote, type KkResult } from "./kk";
import { fixKoOut, koGuardFlags, koRetryNote } from "./ko-guard";
import { dictNameNote, enforceDictNames, type DictNameIssue } from "./name-dict";
import { applySpellings, type NamePair } from "./names";
import { fixLatinNames, sameAcrossScripts, withLatinAliases } from "./name-script";
import { siblingCues, siblingsIn } from "./sibling-cues";

type Out = AiOutput<"translate">;
export type PairRun = (input: AiInput<"translate">) => Promise<Out>;

export interface PairSource {
  text: string;
  title: string;
  quote: string;
}

export interface PairDict {
  /** Подсказка переводчику (вход names): как писать имена семьи на языке перевода */
  names: NamePair[];
  /** Обязательные написания словаря семьи на языке перевода (правка семьи важнее варианта переводчика) */
  required: NamePair[];
}

export interface PairLeft {
  rule: "year" | "guard:year" | "guard:sibling" | "guard:kin-typo" | "name:dict" | "kk";
  detail: string;
  /** major — ошибка смысла (год, старшинство); minor — написание, алфавит */
  severity: "major" | "minor";
}

export interface PairFinished {
  out: Out;
  /** Что исправлено без ИИ — строками для логов и eval */
  fixed: string[];
  /** Что осталось после исправлений */
  left: PairLeft[];
  /** Замечание к повтору (по ответу модели ДО исправлений); null — повтор не нужен */
  note: string | null;
  /** #529: имя названо в оригинале, а словарного написания в переводе нет */
  nameErrors: DictNameIssue[];
  /** kk: остаток finishKk (для #343 после повтора) */
  kk?: KkResult<Out>;
  /**
   * Сколько замечаний у ответа модели — как считают ru → ko (флажки #468 до исправлений + имена #529) и ru → kk (остаток
   * после исправлений): повтор берём, только если у него их меньше.
   */
  score: number;
}

const FOUR_DIGIT_YEAR = /(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g;
const yearsOf = (s: string) => new Set([...s.matchAll(FOUR_DIGIT_YEAR)].map((m) => m[1]!));

/** Годы оригинала цифрами, которых нет в переводе (заголовок + текст). */
export function lostYears(src: PairSource, out: Pick<Out, "title_ko" | "text_ko">): string[] {
  const have = yearsOf(`${out.title_ko}\n${out.text_ko}`);
  return [...yearsOf(`${src.title}\n${src.text}`)].filter((y) => !have.has(y));
}

export const yearsNote = (lost: readonly string[]) =>
  `В прошлой попытке перевода пропали годы оригинала: ${lost.slice(0, 6).join(", ")}. Переведи заново целиком, каждый год — теми же цифрами.`;

const all = (o: Pick<Out, "title_ko" | "text_ko" | "quote_ko">) => `${o.title_ko}\n${o.text_ko}\n${o.quote_ko}`;

// ТР3: старшинство в турецком переводе. Старшие — abi / ağabey / abla / büyük kardeş, младшие — küçük kardeş.
const TR_OLDER = /(?<!\p{L})(abi(?:m|si|miz|ler|yi|ye|nin|min|me|mle|den|mden|mi)?|ağabey\p{L}{0,6}|abla\p{L}{0,6}|büyük\s+(?:kız\s+|erkek\s+)?kardeş\p{L}{0,6})(?!\p{L})/iu;
const TR_YOUNGER = /(?<!\p{L})küçük\s+(?:kız\s+|erkek\s+)?kardeş\p{L}{0,6}(?!\p{L})/iu;

/** Окна вокруг имени в переводе: слово старшинства стоит рядом («ağabeyim Erbol», «Ayşe abla»). Имя — то же или то же другим письмом (Ербол = Erbol). */
function aroundName(text: string, names: readonly string[]): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\p{Lu}[\p{L}]+/gu)) {
    const w = m[0];
    if (names.some((n) => n === w || sameAcrossScripts(n, w))) out.push(text.slice(Math.max(0, m.index - 30), m.index + w.length + 30));
  }
  return out;
}

/**
 * ТР3: старшинство братьев и сестёр в турецком переводе — как в оригинале. Младший оригинала («младший брат Гешка», «інім
 * Ербол», «little brother Tom») рядом со словом старшего (abi / ağabey / abla) — ошибка; старший рядом с «küçük kardeş» — тоже.
 * Имя оригинала ищем в переводе как есть (латиница) или по словарю семьи (names: ru → написание на tr).
 */
export function trSiblingFlags(from: BookLang, srcAll: string, text: string, names: readonly NamePair[]): string[] {
  const cues = siblingCues(from);
  if (!cues) return [];
  const spell = (n: string) => [n, ...names.filter((p) => p.ru === n).map((p) => p.ko)];
  const flags: string[] = [];
  for (const [re, wrong, who] of [
    [cues.younger, TR_OLDER, "младший"],
    [cues.older, TR_YOUNGER, "старший"],
  ] as const) {
    for (const s of siblingsIn(srcAll, re, cues)) {
      const hit = aroundName(text, spell(s.name)).some((w) => wrong.test(w));
      if (hit) flags.push(`${s.name}: в оригинале ${who} ${s.sister ? "(сестра)" : "(брат)"}, в переводе — ${who === "младший" ? "abi / ağabey / abla" : "küçük kardeş"}`);
    }
  }
  return flags;
}

const trSiblingNote = (flags: readonly string[]) =>
  `В прошлой попытке перевода нарушено старшинство: ${flags.slice(0, 4).join("; ")}. Младший брат или сестра — «küçük kardeş» («kardeşim»), старший брат — «ağabey» («abi»), старшая сестра — «abla»; старшинство — ровно как в оригинале.`;

/** Правила языка `to` без ИИ для перевода с оригинала на языке `from` (не ru → ko / ru → kk). */
export function finishPair(from: BookLang, to: BookLang, src: PairSource, raw: Out, dict: PairDict): PairFinished {
  const srcAll = `${src.title}\n${src.text}\n${src.quote}`;
  const fixed: string[] = [];
  const left: PairLeft[] = [];
  let out = raw;
  let note: string | null = null;
  let nameErrors: DictNameIssue[] = [];
  let kk: KkResult<Out> | undefined;
  let score = 0;

  if (to === "ko") {
    const sp = applySpellings(out, dict.required);
    out = sp.out;
    fixed.push(...sp.fixed.map((f) => `имя ${f.from} → ${f.to}`));
    // #163: кириллицы (и у оригинала en — латиницы имён) в корейском быть не должно: словарное написание или хангыль
    const cyr = fixCyrillic(out, dict.required);
    out = cyr.out;
    fixed.push(...cyr.fixed.map((f) => `кириллица ${f.from} → ${f.to}`));
    // Л9a (#1391): у оригинала по-английски — имена словаря латиницей («Tom은») → словарным написанием
    const lat = fixLatinNames(out, dict.required);
    out = lat.out;
    fixed.push(...lat.fixed.map((f) => `латиница ${f.from} → ${f.to}`));
    const names = [...dict.required, ...(out.names ?? []), ...dict.names];
    // #468: замечание — по тому, что вернула модель; исправления без ИИ — после
    const before = koGuardFlags(srcAll, all(out), names, from);
    note = koRetryNote(before);
    score += before.length;
    const fx = fixKoOut(src, out, names, from);
    out = fx.out;
    fixed.push(...fx.fixed.map((f) => `${f.rule}: ${f.from} → ${f.to}`));
    for (const f of koGuardFlags(srcAll, all(out), names, from)) left.push({ rule: `guard:${f.rule}`, detail: f.detail, severity: "major" });
    // #529: имена — по словарю семьи; однозначное — заменяем, остальное — в замечание того же повтора и флажком
    const dn = enforceDictNames(srcAll, out, dict.required, from);
    out = dn.out;
    fixed.push(...dn.fixed.map((f) => `имя по словарю ${f.from} → ${f.to}`));
    nameErrors = dn.open;
    score += dn.open.length;
    const nn = dictNameNote(dn.open);
    if (nn) note = [note, nn].filter(Boolean).join(" ").slice(0, 600);
  } else {
    if (to === "kk") {
      kk = finishKk(out, srcAll, dict.required, { from, names: dict.names });
      out = kk.out;
      fixed.push(...kk.fixed.map((f) => `${f.kind}: ${f.from} → ${f.to}`));
      score += kkLeftCount(kk.left);
      note = kkLeftCount(kk.left) ? kkRetryNote(kk.left) : null;
      const l = kk.left;
      for (const w of l.sibling ?? []) left.push({ rule: "kk", detail: `старшинство: ${w}`, severity: "major" });
      for (const w of l.kinship ?? []) left.push({ rule: "kk", detail: `родство: «${w}» (бабушки в оригинале нет)`, severity: "major" });
      if (l.latin.length || l.hangul || l.russian.length)
        left.push({ rule: "kk", detail: `не по-казахски: ${[...l.latin, ...l.russian, l.hangul ? "хангыль" : ""].filter(Boolean).slice(0, 8).join(", ")}`, severity: "minor" });
    }
    if (to === "tr") {
      const flags = trSiblingFlags(from, srcAll, all(out), [...dict.required, ...dict.names]);
      score += flags.length;
      for (const f of flags) left.push({ rule: "guard:sibling", detail: f, severity: "major" });
      if (flags.length) note = trSiblingNote(flags);
    }
    // годы — у любого языка перевода: те же цифры, что в оригинале (у ko — защита #468 выше)
    const lost = lostYears(src, out);
    score += lost.length;
    if (lost.length) {
      left.push({ rule: "year", detail: `в переводе (${to}) нет годов оригинала: ${lost.slice(0, 6).join(", ")}`, severity: "major" });
      note = [yearsNote(lost), note].filter(Boolean).join(" ").slice(0, 600);
    }
  }
  return { out, fixed, left, note, nameErrors, score, ...(kk ? { kk } : {}) };
}

export interface PairTranslated extends PairFinished {
  /** Было ли замечание и повтор; kept — какую попытку оставили */
  retry: { note: string; kept: "first" | "retry"; error?: string } | null;
}

/**
 * Перевод с оригинала на языке `from` на `to` по правилам языка `to`: первая попытка (вход и ключ кэша — как у Л4e, плюс
 * словарь names у kk) → исправления без ИИ → есть замечание — ОДИН повтор с retry_note (свой ключ кэша) → берём попытку,
 * где осталось меньше; повтор упал — первая. kk: родство #343 — последним шагом, как у ru → kk.
 */
export async function translatePair(run: PairRun, from: BookLang, to: BookLang, src: PairSource, dictIn: PairDict): Promise<PairTranslated> {
  const srcAll = `${src.title}\n${src.text}\n${src.quote}`;
  // Л9a (#1391): оригинал по-английски — имена словаря (по-русски) ещё и под написанием оригинала («Tom» → 톰, как «Том»)
  const dict = withLatinAliases(from, srcAll, dictIn);
  const base = { text_ru: src.text, title: src.title, quote: src.quote, ...(dict.names.length ? { names: dict.names.slice(0, 80) } : {}) };
  const kin = (f: PairFinished): PairFinished => {
    if (!f.kk?.left.kinship?.length) return f;
    const k = finishKinshipKk(f.kk, srcAll, from);
    const done = k.fixed.slice(f.kk.fixed.length).map((x) => `${x.kind}: ${x.from} → ${x.to}`);
    return { ...f, out: k.out, kk: k, fixed: [...f.fixed, ...done], left: f.left.filter((l) => !l.detail.startsWith("родство:")).concat((k.left.kinship ?? []).map((w) => ({ rule: "kk" as const, detail: `родство: «${w}» (бабушки в оригинале нет)`, severity: "major" as const }))) };
  };
  const first = finishPair(from, to, src, await run(translateInput(from, to, base)), dict);
  if (!first.note) return { ...kin(first), retry: null };
  const note = first.note;
  try {
    const again = finishPair(from, to, src, await run(translateInput(from, to, { ...base, retry_note: note })), dict);
    return again.score < first.score ? { ...kin(again), retry: { note, kept: "retry" } } : { ...kin(first), retry: { note, kept: "first" } };
  } catch (e) {
    return { ...kin(first), retry: { note, kept: "first", error: (e as Error).message.slice(0, 120) } };
  }
}

/** Строки в лог без текста истории: что исправлено, что осталось, был ли повтор. */
export function pairLogLines(id: string, from: BookLang, to: BookLang, t: PairTranslated): { info: string[]; warn: string[] } {
  const info: string[] = [];
  const warn: string[] = [];
  const tag = `[pipeline] ${from}→${to} ${id}`;
  if (t.fixed.length) info.push(`${tag}: ${t.fixed.slice(0, 12).join(", ")}`);
  if (t.retry) info.push(`${tag}: повтор с замечанием — оставлена ${t.retry.kept === "retry" ? "вторая" : "первая"} попытка${t.retry.error ? ` (повтор: ${t.retry.error})` : ""}`);
  if (t.left.length) warn.push(`${tag}: осталось ${t.left.length} — ${[...new Set(t.left.map((l) => l.rule))].join(", ")}`);
  if (t.nameErrors.length) warn.push(`${tag}: #529 имя не по словарю семьи — ${t.nameErrors.length}`);
  return { info, warn };
}
