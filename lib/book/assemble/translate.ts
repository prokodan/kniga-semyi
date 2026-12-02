// #447 (docs/v2/BOOK_ASSEMBLER.md §3.6) + #468: перевод главы ЦЕЛИКОМ — translate.ko / translate.kk с глоссарием семьи
// (names) и дополнением prompts/translate.chapter.md; после перевода — те же проверки без ИИ, что у истории (kr-check /
// kk-check на главу) и защита #468 (годы, старшинство, слово родства): один повтор с замечанием, потом исправления без ИИ.
// Перевод не прошёл проверки (остались флажки major или сломана структура абзацев) — глава этого языка не показывается,
// семья видит переводы историй, как сейчас. Без базы: вызывают сервер и eval.
// #529: имена корейской главы — строго по словарю семьи (lib/pipeline/name-dict.ts): однозначное расхождение код меняет
// сам, неоднозначное идёт замечанием в тот же один повтор; что осталось — флажок `name:dict` (глава показывается, в
// /admin/chapters — «проверить перевод»). У казахской главы — та же сверка «имя названо → словарное написание есть».
// #495: глава, собранная из казахского оригинала (`from: "kk"`), переводится на русский (translate.ru + дополнение
// главы); проверки — структура абзацев и годы (в казахском — в той же форме, что в оригинале, решение 02.12).
import { checkKk } from "@/eval/kk-check";
import { checkItem, koryoGlossary } from "@/eval/kr-check";
import type { AiRouter } from "@/lib/ai/router";
import { translateInput, type AiOutput } from "@/lib/ai/types";
import { fixCyrillic } from "@/lib/pipeline/cyrillic";
import { finishKk, kkLeftCount, kkRetryNote } from "@/lib/pipeline/kk";
import { fixKoOut, koGuardFlags, koRetryNote } from "@/lib/pipeline/ko-guard";
import { dictNameNote, enforceDictNames, mentionsRu, type DictNameIssue } from "@/lib/pipeline/name-dict";
import { applySpellings, type NamePair } from "@/lib/pipeline/names";
import type { BookLang } from "@/lib/types";
import { readerText, type ChapterCaption, type Composed } from "./checks";

type Ai = Pick<AiRouter, "run">;
type RunOpts = Parameters<AiRouter["run"]>[2];

export interface TranslationFlag {
  rule: string;
  severity: "major" | "minor";
  detail: string;
}

export interface ChapterTranslation {
  lang: BookLang;
  /** Подзаголовок главы */
  title: string;
  /** Абзацы через пустую строку, без строк подзаголовков */
  text: string;
  captions: ChapterCaption[];
  epigraph: string;
  flags: TranslationFlag[];
  /** Что исправлено без ИИ */
  fixed: string[];
  /** Нет флажков major и структура абзацев та же */
  ok: boolean;
  attempts: number;
  /** Как переводчик написал имена главы (после приведения к словарю) — eval запоминает написание первой главы */
  names: NamePair[];
  /** #529: имя названо в оригинале, а словарного написания в переводе нет (после замен и повтора) */
  nameErrors: DictNameIssue[];
}

export interface TranslateChapterInput {
  /** Язык перевода. ru — только вместе с `from: "kk"` (#495) */
  lang: BookLang;
  /** #495: язык оригинала главы; не задан — ru (как всегда) */
  from?: "ru" | "kk";
  /**
   * #494: замечание обратного перевода к прошлому переводу этой главы (backNote) — идёт в retry_note первого вызова
   * (свой ключ кэша). Не задано — вход как раньше.
   */
  hint?: string | null;
  block: string;
  chapter: Pick<Composed, "paragraphs" | "captions" | "epigraph" | "subtitle">;
  /** Глоссарий семьи: как её люди и места пишутся на языке перевода (вход names шага translate) */
  names: NamePair[];
  /** Обязательные написания словаря семьи (правка семьи важнее варианта переводчика) */
  required: NamePair[];
}

/** Перевод с подзаголовками «## …» → текст без них + подзаголовки по номерам абзацев. */
export function splitCaptions(translated: string, source: ChapterCaption[]): { text: string; captions: ChapterCaption[]; paragraphs: number; headings: number } {
  const blocks = translated.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const paragraphs: string[] = [];
  const captions: ChapterCaption[] = [];
  let headings = 0;
  for (const b of blocks) {
    const lines = b.split("\n");
    // подзаголовок мог приклеиться к абзацу одиночным переводом строки
    while (lines.length && /^#{1,6}\s+/.test(lines[0]!)) {
      const src = source[headings];
      headings += 1;
      if (src) captions.push({ paragraph: paragraphs.length, text: lines[0]!.replace(/^#{1,6}\s+/, "").trim(), item: src.item });
      lines.shift();
    }
    const rest = lines.join("\n").trim();
    if (rest) paragraphs.push(rest);
  }
  return { text: paragraphs.join("\n\n"), captions, paragraphs: paragraphs.length, headings };
}

function structureFlags(c: TranslateChapterInput["chapter"], s: ReturnType<typeof splitCaptions>): TranslationFlag[] {
  const flags: TranslationFlag[] = [];
  if (s.paragraphs !== c.paragraphs.length) flags.push({ rule: "structure", severity: "major", detail: `абзацев в переводе ${s.paragraphs}, в оригинале ${c.paragraphs.length} — абзацы должны совпадать` });
  if (s.headings !== c.captions.length) flags.push({ rule: "structure", severity: "major", detail: `подзаголовков «## » в переводе ${s.headings}, в оригинале ${c.captions.length}` });
  return flags;
}

const structureNote = (flags: TranslationFlag[]) => flags.filter((f) => f.rule === "structure").map((f) => f.detail).join("; ");

interface Attempt {
  out: AiOutput<"translate">;
  split: ReturnType<typeof splitCaptions>;
  flags: TranslationFlag[];
  fixed: string[];
  note: string | null;
  nameErrors: DictNameIssue[];
}

const majors = (a: Attempt) => a.flags.filter((f) => f.severity === "major").length;
/** Чем меньше, тем лучше попытка: сначала флажки major, потом имена не по словарю. */
const weight = (a: Attempt) => majors(a) * 100 + a.nameErrors.length;

const KK_NAME_TAIL = "[\\p{L}-]*";
/** #529 для казахского: имя названо в оригинале → каждое слово словарного написания есть в переводе (с окончанием). */
export function kkNameErrors(ru: string, kk: string, required: readonly NamePair[]): DictNameIssue[] {
  const out: DictNameIssue[] = [];
  for (const r of required) {
    if (!r.ko.trim() || !mentionsRu(ru, r.ru)) continue;
    const words = r.ko.trim().split(/[\s-]+/).filter((w) => w.length >= 3);
    const has = (w: string) => new RegExp(`(?<![\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${KK_NAME_TAIL}`, "u").test(kk);
    if (words.length && !words.every(has)) out.push({ ru: r.ru, ko: r.ko.trim(), variants: [] });
  }
  return out;
}

const fourDigitYears = (s: string) => new Set([...s.matchAll(/(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g)].map((m) => m[1]!));

export async function translateChapter(ai: Ai, input: TranslateChapterInput, opts?: RunOpts): Promise<ChapterTranslation> {
  const from = input.from ?? "ru";
  if (from === input.lang) throw new Error(`Перевод главы ${from} → ${input.lang} не нужен`);
  const ruText = readerText(input.chapter);
  const ru = { text: ruText, title: input.chapter.subtitle, quote: input.chapter.epigraph };
  const ruAll = `${ru.title}\n${ru.text}\n${ru.quote}`;
  const base = { text_ru: ru.text, title: ru.title, quote: ru.quote, ...(input.names.length ? { names: input.names } : {}), chapter: true as const };

  const finish = (raw: AiOutput<"translate">): Attempt => {
    const fixed: string[] = [];
    let out = raw;
    const flags: TranslationFlag[] = [];
    let note: string | null = null;
    let nameErrors: DictNameIssue[] = [];
    if (input.lang === "ko") {
      const sp = applySpellings(out, input.required);
      out = sp.out;
      fixed.push(...sp.fixed.map((f) => `имя ${f.from} → ${f.to}`));
      const cyr = fixCyrillic(out, input.required);
      out = cyr.out;
      fixed.push(...cyr.fixed.map((f) => `кириллица ${f.from} → ${f.to}`));
      const names = [...input.required, ...(out.names ?? []), ...input.names];
      // #468: замечание — по тому, что вернула модель; исправления без ИИ — после
      const guard = koGuardFlags(ruAll, `${out.title_ko}\n${out.text_ko}\n${out.quote_ko}`, names);
      note = koRetryNote(guard);
      const fx = fixKoOut(ru, out, names);
      out = fx.out;
      fixed.push(...fx.fixed.map((f) => `${f.rule}: ${f.from} → ${f.to}`));
      const left = koGuardFlags(ruAll, `${out.title_ko}\n${out.text_ko}\n${out.quote_ko}`, names);
      flags.push(...left.map((f) => ({ rule: `guard:${f.rule}`, severity: "major" as const, detail: f.detail })));
      // #529: имена — по словарю семьи; однозначное — заменяем, остальное — в замечание повтора и флажком
      const dn = enforceDictNames(ruAll, out, input.required);
      out = dn.out;
      fixed.push(...dn.fixed.map((f) => `имя по словарю ${f.from} → ${f.to}`));
      nameErrors = dn.open;
      const nameNote = dictNameNote(dn.open);
      if (nameNote) note = [note, nameNote].filter(Boolean).join(" ").slice(0, 600);
    } else if (input.lang === "kk") {
      const k = finishKk(out, ru.text, input.required);
      out = k.out;
      fixed.push(...k.fixed.map((f) => `${f.kind}: ${f.from} → ${f.to}`));
      note = kkLeftCount(k.left) ? kkRetryNote(k.left) : null;
      nameErrors = kkNameErrors(ruAll, `${out.title_ko}\n${out.text_ko}\n${out.quote_ko}`, input.required);
    } else {
      // #495: kk → ru. Годы оригинала цифрами — те же в переводе
      const have = fourDigitYears(`${out.title_ko}\n${out.text_ko}`);
      const lost = [...fourDigitYears(ruAll)].filter((y) => !have.has(y));
      if (lost.length) {
        flags.push({ rule: "year", severity: "major", detail: `в русском переводе нет годов оригинала: ${lost.slice(0, 6).join(", ")}` });
        note = `В прошлой попытке перевода пропали годы оригинала: ${lost.slice(0, 6).join(", ")}. Переведи заново целиком, каждый год — теми же цифрами.`;
      }
    }
    for (const e of nameErrors) flags.push({ rule: "name:dict", severity: "minor", detail: `«${e.ru}» по словарю семьи пишется ${e.ko} — в переводе главы такого написания нет` });
    const split = splitCaptions(out.text_ko, input.chapter.captions);
    const struct = structureFlags(input.chapter, split);
    flags.push(...struct);
    if (struct.length) note = [note, structureNote(struct)].filter(Boolean).join(" ").slice(0, 600);
    // те же правила без ИИ, что у истории: kr-check / kk-check на главу (без строк подзаголовков)
    if (input.lang === "ko") {
      const seen = new Set(flags.map((f) => f.detail));
      for (const f of checkItem({ id: input.block, kind: "chapter", label: input.block, block: input.block, text_ru: ru.text.replace(/^## .*$/gm, ""), text_ko: split.text, quote_ko: out.quote_ko }, koryoGlossary())) {
        // год уже проверен защитой #468 (там же исправление); остальное — как у истории
        if (f.rule === "year" && flags.some((x) => x.rule === "guard:year")) continue;
        if (!seen.has(f.issue)) flags.push({ rule: f.rule, severity: f.severity, detail: `${f.issue}${f.ko ? ` («${f.ko.slice(0, 40)}»)` : ""}` });
      }
    } else if (input.lang === "kk") {
      // решение 02.12 (#567): год в переводе — в той же форме, что в оригинале (цифры — где цифры, слова — где слова)
      for (const f of checkKk({ id: input.block, label: input.block, text_ru: ru.text.replace(/^## .*$/gm, ""), text_kk: split.text, title_kk: out.title_ko, quote_kk: out.quote_ko }, undefined, { yearsAsSaid: true }))
        flags.push({ rule: f.rule, severity: f.severity, detail: `${f.issue}${f.kk ? ` («${f.kk.slice(0, 40)}»)` : ""}` });
    }
    return { out, split, flags, fixed, note, nameErrors };
  };

  const first = input.hint?.trim() ? { ...base, retry_note: input.hint.trim().slice(0, 600) } : base;
  let best = finish(await ai.run("translate", translateInput(from, input.lang, first), opts));
  let attempts = 1;
  if (best.note && (majors(best) > 0 || best.nameErrors.length > 0 || input.lang === "kk")) {
    // один повтор с замечанием (свой ключ кэша); повтор хуже первой попытки не берём
    try {
      const again = finish(await ai.run("translate", translateInput(from, input.lang, { ...base, retry_note: best.note.slice(0, 600) }), opts));
      attempts = 2;
      if (weight(again) <= weight(best)) best = again;
    } catch {
      attempts = 2;
    }
  }
  return {
    lang: input.lang,
    title: best.out.title_ko,
    text: best.split.text,
    captions: best.split.captions,
    epigraph: best.out.quote_ko,
    flags: best.flags,
    fixed: best.fixed,
    ok: majors(best) === 0 && Boolean(best.split.text.trim()),
    attempts,
    names: best.out.names ?? [],
    nameErrors: best.nameErrors,
  };
}
