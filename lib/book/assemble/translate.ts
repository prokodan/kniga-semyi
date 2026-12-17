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
// Флаг kr_structure_retry (#852; решает вызывающий — `structureRetry`): перевод вернул не то число абзацев — в замечании
// повтора первым идёт явное «ровно N абзацев»; не помогло и абзац ровно один лишний — склейка без ИИ (mergeExtraParagraph),
// все проверки заново, и только потом ok. Без флага — как было, байт в байт.
import { checkKk } from "@/eval/kk-check";
import { checkItem, glossaryNamesIn, koryoGlossary, stripExtraParens } from "@/eval/kr-check";
import type { AiRouter } from "@/lib/ai/router";
import { translateInput, type AiOutput } from "@/lib/ai/types";
import { fixCyrillic } from "@/lib/pipeline/cyrillic";
import { finishKk, kkLeftCount, kkRetryNote } from "@/lib/pipeline/kk";
import { fixKoOut, koGuardFlags, koRetryNote } from "@/lib/pipeline/ko-guard";
import { dictNameNote, enforceDictNames, mentionsRu, type DictNameIssue } from "@/lib/pipeline/name-dict";
import { applySpellings, type NamePair } from "@/lib/pipeline/names";
import { finishPair } from "@/lib/pipeline/pair-rules";
import type { BookLang } from "@/lib/types";
import { chapterParas, paragraphNote, parseBackNote } from "./back";
import { readerText, type ChapterCaption, type Composed } from "./checks";
import { TRANSLATION_POLICY } from "./translate-policy";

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
  /** #567 «б» п. 3: какие абзацы (с 1) переведены заново по замечанию обратного перевода; нет — перевод целиком */
  retranslated?: number[];
}

export interface TranslateChapterInput {
  /** Язык перевода. ru — только вместе с `from: "kk"` (#495) */
  lang: BookLang;
  /** #495: язык оригинала главы; не задан — ru (как всегда). Л2b-1: любой язык книги — translate(from, to) */
  from?: BookLang;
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
  /**
   * #567 «б» п. 3: прошлый перевод этой главы (лучший на сейчас), к которому относится `hint`. Замечание по абзацам —
   * заново переводим только их, остальной текст берём отсюда. Не задано — прошлый перевод получаем тем же вызовом без
   * `hint` (ключ ai_cache тот же — бесплатно; так делает eval).
   */
  previous?: { title: string; text: string; captions: ChapterCaption[]; epigraph: string } | null;
  /**
   * Флаг kr_structure_retry (#852): число абзацев не совпало — повтор с явным числом абзацев, потом склейка лишнего
   * абзаца без ИИ. Не задано — как раньше.
   */
  structureRetry?: boolean;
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

/**
 * #852: замечание повтора с явным числом абзацев — идёт в retry_note первым (обрезка 600 знаков его не съест).
 * Подзаголовки не совпали — их строка прежняя.
 */
export function structureRetryNote(want: { paragraphs: number; headings: number }, got: { paragraphs: number; headings: number }): string {
  const out: string[] = [];
  if (got.paragraphs !== want.paragraphs)
    out.push(
      `В оригинале ровно ${want.paragraphs} абз. — в переводе должно быть ровно ${want.paragraphs} абз., в прошлой попытке получилось ${got.paragraphs}. ` +
        "Переводи абзац в абзац: длинный абзац не дели на два, соседние не объединяй; между абзацами — одна пустая строка, внутри абзаца пустых строк нет.",
    );
  if (got.headings !== want.headings) out.push(`подзаголовков «## » в переводе ${got.headings}, в оригинале ${want.headings}`);
  return out.join(" ");
}

const size = (s0: string) => s0.replace(/\s+/g, "").length;

/**
 * #852: в переводе ровно один лишний абзац — склеиваем одну пару соседних без ИИ. Пара — та, после склейки которой доли
 * длин абзацев перевода ближе всего к долям оригинала (модель делит длинный абзац: обе половины должны остаться напротив
 * своего абзаца оригинала); при равенстве — самая короткая пара, потом первая. Через подзаголовок и лесенку не клеим;
 * подзаголовки после склейки должны остаться на местах оригинала, если такая пара есть. Нечего клеить — null.
 */
export function mergeExtraParagraph(
  paras: readonly string[],
  captions: readonly ChapterCaption[],
  source: { paragraphs: readonly { text: string; ladder?: boolean }[]; captions: readonly ChapterCaption[] },
): { paras: string[]; captions: ChapterCaption[]; at: number } | null {
  const n = source.paragraphs.length;
  if (n < 1 || paras.length !== n + 1) return null;
  const srcTotal = source.paragraphs.reduce((a, p) => a + size(p.text), 0) || 1;
  const srcShare = source.paragraphs.map((p) => size(p.text) / srcTotal);
  const lens = paras.map(size);
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  const shift = (i: number) => captions.map((c) => (c.paragraph > i ? { ...c, paragraph: c.paragraph - 1 } : c));
  const samePlaces = (i: number) => {
    const moved = shift(i);
    return moved.length === source.captions.length && moved.every((c, k) => c.paragraph === source.captions[k]!.paragraph);
  };
  let options: { at: number; fit: number; pair: number }[] = [];
  for (let i = 0; i < n; i++) {
    if (captions.some((c) => c.paragraph === i + 1)) continue; // между абзацами стоит подзаголовок
    if (source.paragraphs[i]!.ladder || paras[i]!.includes("\n") || paras[i + 1]!.includes("\n")) continue; // лесенка — построчно
    const merged = [...lens.slice(0, i), lens[i]! + lens[i + 1]!, ...lens.slice(i + 2)];
    const fit = merged.reduce((a, l, k) => a + Math.abs(l / total - srcShare[k]!), 0);
    options.push({ at: i, fit, pair: lens[i]! + lens[i + 1]! });
  }
  const placed = options.filter((o) => samePlaces(o.at));
  if (placed.length) options = placed;
  const pick = options.sort((a, b) => a.fit - b.fit || a.pair - b.pair || a.at - b.at)[0];
  if (!pick) return null;
  const i = pick.at;
  return { paras: [...paras.slice(0, i), `${paras[i]!.trim()} ${paras[i + 1]!.trim()}`, ...paras.slice(i + 2)], captions: shift(i), at: i };
}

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

const bare = (s: string) => s.replace(/[\s'"«»“”‘’「」『』.,!?…—–-]+/g, "");
const bigrams = (s: string) => {
  const out = new Map<string, number>();
  for (let i = 0; i < s.length - 1; i++) out.set(s.slice(i, i + 2), (out.get(s.slice(i, i + 2)) ?? 0) + 1);
  return out;
};
/** Похожесть двух фраз 0–1 (коэффициент Дайса по парам букв, без пробелов и знаков). */
function dice(a: string, b: string): number {
  const x = bigrams(bare(a));
  const y = bigrams(bare(b));
  let both = 0;
  let total = 0;
  for (const [k, n] of x) both += Math.min(n, y.get(k) ?? 0);
  for (const n of [...x.values(), ...y.values()]) total += n;
  return total ? (2 * both) / total : 0;
}

/**
 * Эпиграф перевода — фраза текста дословно (правило `quote` kr-check). Не нашёлся — ближайшая фраза текста, если она
 * похожа (≥ 0,6: модель поменяла кавычки или слово); иначе пусто. Пустой и найденный — как есть.
 */
export function fixQuote(text: string, quote: string): string {
  const ws = (x: string) => x.replace(/\s+/g, "");
  if (!quote.trim() || ws(text).includes(ws(quote))) return quote; // как сверяет kr-check (без пробелов)
  const sentences = text.split(/(?<=[.!?…])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  let best = "";
  let score = 0;
  for (const s of sentences) {
    const d = dice(s, quote);
    if (d > score) [best, score] = [s, d];
  }
  return score >= 0.6 ? best : "";
}

const fourDigitYears = (s: string) => new Set([...s.matchAll(/(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g)].map((m) => m[1]!));

/**
 * Перевод главы без замечания, уже сделанный этим же роутером в этом процессе (eval: повтор по абзацам берёт прошлый
 * перевод отсюда, а не новым вызовом — и бюджет вызовов eval не тратится). Сервер передаёт прошлый перевод сам (`previous`).
 */
const firstAttempts = new WeakMap<object, Map<string, ChapterTranslation>>();
const attemptKey = (i: TranslateChapterInput) =>
  JSON.stringify([i.lang, i.from ?? "ru", i.block, i.chapter.paragraphs.map((p) => p.text), i.chapter.captions, i.chapter.epigraph, i.chapter.subtitle, i.names, i.required]);

export async function translateChapter(ai: Ai, input: TranslateChapterInput, opts?: RunOpts): Promise<ChapterTranslation> {
  const res = await translateChapterOnce(ai, input, opts);
  if (!input.hint?.trim()) {
    const memo = firstAttempts.get(ai) ?? new Map<string, ChapterTranslation>();
    if (memo.size > 200) memo.clear();
    memo.set(attemptKey(input), res);
    firstAttempts.set(ai, memo);
  }
  return res;
}

async function translateChapterOnce(ai: Ai, input: TranslateChapterInput, opts?: RunOpts): Promise<ChapterTranslation> {
  const from = input.from ?? "ru";
  if (from === input.lang) throw new Error(`Перевод главы ${from} → ${input.lang} не нужен`);
  // пары до Л2b-1 (ru → ko, ru → kk, kk → ru) — байт в байт как были; остальные — общий путь translate(from, to)
  const legacy = (from === "ru" && (input.lang === "ko" || input.lang === "kk")) || (from === "kk" && input.lang === "ru");
  const ruText = readerText(input.chapter);
  const ru = { text: ruText, title: input.chapter.subtitle, quote: input.chapter.epigraph };
  const ruAll = `${ru.title}\n${ru.text}\n${ru.quote}`;
  // #567 «б» п. 2: топонимы, фамилии и реалии глоссария из этой главы — в инструкцию перевода (names) как обязательные;
  // топоним и фамилия — ещё и в required (код приводит к ним после перевода). Глоссарий важнее словаря для мест (как guardSpelling).
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  // термин, который словарь семьи уже пишет так же (то же корейское написание), не дублируем
  // только топонимы и фамилии: реалии (печка, чеки…) в names переводчик возвращает как «имена» — словарь семьи
  // засорялся ими, и следующие главы падали на «имя не по словарю» (прогон eval 46844565215). Реалии — правила промпта.
  const gloss = (input.lang === "ko" && from === "ru" ? glossaryNamesIn(ruAll, koryoGlossary()) : []).filter(
    (g) => (g.section === "place" || g.section === "surname") && ![...input.names, ...input.required].some((n) => same(n.ko, g.ko)),
  );
  const glossRequired: NamePair[] = gloss.map(({ ru: r, ko }) => ({ ru: r, ko }));
  const required = [...input.required.filter((r) => !glossRequired.some((g) => same(g.ru, r.ru))), ...glossRequired];
  const names = [...input.names.filter((n) => !gloss.some((g) => same(g.ru, n.ru))), ...gloss.map(({ ru: r, ko }) => ({ ru: r, ko }))].slice(0, 80);
  const base = { text_ru: ru.text, title: ru.title, quote: ru.quote, ...(names.length ? { names } : {}), chapter: true as const };

  const finish = (raw: AiOutput<"translate">): Attempt => {
    const fixed: string[] = [];
    let out = raw;
    const flags: TranslationFlag[] = [];
    let note: string | null = null;
    let nameErrors: DictNameIssue[] = [];
    // Л2b-1: правила ko / kk без ИИ знают русский оригинал (родство, годы словами, русские слова) — только у ru → ko / kk;
    // остальные пары (kk → ru, kk → en, uk → ko…) — общие проверки: годы оригинала, эпиграф, структура абзацев
    if (input.lang === "ko" && from === "ru") {
      const sp = applySpellings(out, required);
      out = sp.out;
      fixed.push(...sp.fixed.map((f) => `имя ${f.from} → ${f.to}`));
      const cyr = fixCyrillic(out, required);
      out = cyr.out;
      fixed.push(...cyr.fixed.map((f) => `кириллица ${f.from} → ${f.to}`));
      const names = [...required, ...(out.names ?? []), ...input.names];
      // #468: замечание — по тому, что вернула модель; исправления без ИИ — после
      const guard = koGuardFlags(ruAll, `${out.title_ko}\n${out.text_ko}\n${out.quote_ko}`, names);
      note = koRetryNote(guard);
      const fx = fixKoOut(ru, out, names);
      out = fx.out;
      fixed.push(...fx.fixed.map((f) => `${f.rule}: ${f.from} → ${f.to}`));
      // #567: эпиграф должен быть фразой текста дословно (правило quote). Модель чуть переписала — берём ближайшую фразу
      // текста; ничего похожего — глава без эпиграфа на этом языке (лучше, чем перевод главы не показать вовсе)
      const q = fixQuote(out.text_ko, out.quote_ko);
      if (q !== out.quote_ko) {
        fixed.push(q ? `эпиграф → фраза текста «${q.slice(0, 40)}»` : "эпиграф не нашёлся в тексте — без эпиграфа");
        out = { ...out, quote_ko: q };
      }
      // #567 «б» п. 1: пояснения в скобках, которых нет в оригинале, — убираем кодом (правило paren их больше не найдёт)
      const pr = stripExtraParens(out.text_ko, ru.text.replace(/^## .*$/gm, ""), koryoGlossary());
      if (pr.removed.length) {
        out = { ...out, text_ko: pr.text };
        fixed.push(...pr.removed.map((x) => `скобки: ${x} → без пояснения`));
      }
      const left = koGuardFlags(ruAll, `${out.title_ko}\n${out.text_ko}\n${out.quote_ko}`, names);
      flags.push(...left.map((f) => ({ rule: `guard:${f.rule}`, severity: "major" as const, detail: f.detail })));
      // #529: имена — по словарю семьи; однозначное — заменяем, остальное — в замечание повтора и флажком
      const dn = enforceDictNames(ruAll, out, required);
      out = dn.out;
      fixed.push(...dn.fixed.map((f) => `имя по словарю ${f.from} → ${f.to}`));
      nameErrors = dn.open;
      const nameNote = dictNameNote(dn.open);
      if (nameNote) note = [note, nameNote].filter(Boolean).join(" ").slice(0, 600);
    } else if (input.lang === "kk" && from === "ru") {
      const k = finishKk(out, ru.text, input.required);
      out = k.out;
      fixed.push(...k.fixed.map((f) => `${f.kind}: ${f.from} → ${f.to}`));
      note = kkLeftCount(k.left) ? kkRetryNote(k.left) : null;
      nameErrors = kkNameErrors(ruAll, `${out.title_ko}\n${out.text_ko}\n${out.quote_ko}`, input.required);
    } else if (!legacy && (input.lang === "ko" || input.lang === "kk")) {
      // Л6b (#1382): новая пара на ko / kk (kk → ko, en → kk, uk → ko…) — правила языка назначения, как у ru → ko / ru → kk:
      // ko — #468 годы и старшинство (по словам языка оригинала), слово родства, кириллица, #529 имена по словарю;
      // kk — алфавит, русские слова, обращение к внукам, имена, родство (#343), старшинство іні / аға; годы — у обоих
      const p = finishPair(from, input.lang, ru, out, { names: input.names, required });
      out = p.out;
      fixed.push(...p.fixed);
      note = p.note;
      nameErrors = p.nameErrors;
      for (const l of p.left) flags.push({ rule: l.rule, severity: l.severity, detail: l.detail });
      const q = fixQuote(out.text_ko, out.quote_ko);
      if (q !== out.quote_ko) {
        fixed.push(q ? `эпиграф → фраза текста «${q.slice(0, 40)}»` : "эпиграф не нашёлся в тексте — без эпиграфа");
        out = { ...out, quote_ko: q };
      }
    } else {
      // #495: kk → ru. Годы оригинала цифрами — те же в переводе. Л2b-1: так же любая пара не ru → ko / kk
      const have = fourDigitYears(`${out.title_ko}\n${out.text_ko}`);
      const lost = [...fourDigitYears(ruAll)].filter((y) => !have.has(y));
      if (!legacy) {
        // эпиграф — фраза текста дословно (как у корейского #567); не нашёлся — без эпиграфа на этом языке
        const q = fixQuote(out.text_ko, out.quote_ko);
        if (q !== out.quote_ko) {
          fixed.push(q ? `эпиграф → фраза текста «${q.slice(0, 40)}»` : "эпиграф не нашёлся в тексте — без эпиграфа");
          out = { ...out, quote_ko: q };
        }
      }
      if (lost.length) {
        flags.push({ rule: "year", severity: "major", detail: `${input.lang === "ru" ? "в русском переводе" : `в переводе (${input.lang})`} нет годов оригинала: ${lost.slice(0, 6).join(", ")}` });
        note = `В прошлой попытке перевода пропали годы оригинала: ${lost.slice(0, 6).join(", ")}. Переведи заново целиком, каждый год — теми же цифрами.`;
      }
    }
    for (const e of nameErrors) flags.push({ rule: "name:dict", severity: "minor", detail: `«${e.ru}» по словарю семьи пишется ${e.ko} — в переводе главы такого написания нет` });
    const split = splitCaptions(out.text_ko, input.chapter.captions);
    const struct = structureFlags(input.chapter, split);
    flags.push(...struct);
    if (struct.length)
      note = (
        input.structureRetry
          ? [structureRetryNote({ paragraphs: input.chapter.paragraphs.length, headings: input.chapter.captions.length }, split), note]
          : [note, structureNote(struct)]
      )
        .filter(Boolean)
        .join(" ")
        .slice(0, 600);
    // те же правила без ИИ, что у истории: kr-check / kk-check на главу (без строк подзаголовков) — у ru → ko / kk
    if (input.lang === "ko" && from === "ru") {
      const seen = new Set(flags.map((f) => f.detail));
      for (const f of checkItem({ id: input.block, kind: "chapter", label: input.block, block: input.block, text_ru: ru.text.replace(/^## .*$/gm, ""), text_ko: split.text, quote_ko: out.quote_ko }, koryoGlossary())) {
        // год уже проверен защитой #468 (там же исправление); остальное — как у истории
        if (f.rule === "year" && flags.some((x) => x.rule === "guard:year")) continue;
        if (!seen.has(f.issue)) flags.push({ rule: f.rule, severity: f.severity, detail: `${f.issue}${f.ko ? ` («${f.ko.slice(0, 40)}»)` : ""}` });
      }
    } else if (input.lang === "kk" && from === "ru") {
      // решение 02.12 (#567): год в переводе — в той же форме, что в оригинале (цифры — где цифры, слова — где слова)
      for (const f of checkKk({ id: input.block, label: input.block, text_ru: ru.text.replace(/^## .*$/gm, ""), text_kk: split.text, title_kk: out.title_ko, quote_kk: out.quote_ko }, undefined, { yearsAsSaid: true }))
        flags.push({ rule: f.rule, severity: f.severity, detail: `${f.issue}${f.kk ? ` («${f.kk.slice(0, 40)}»)` : ""}` });
    }
    return { out, split, flags, fixed, note, nameErrors };
  };

  /** #852: попытка с одним лишним абзацем → та же попытка со склеенной парой, проверенная заново; не тот случай — null */
  const glue = (a: Attempt): Attempt | null => {
    const n = input.chapter.paragraphs.length;
    if (a.split.paragraphs !== n + 1 || a.split.headings !== input.chapter.captions.length) return null;
    const m = mergeExtraParagraph(chapterParas(a.split.text), a.split.captions, input.chapter);
    if (!m) return null;
    const cap = new Map(m.captions.map((c) => [c.paragraph, c.text]));
    const text = m.paras.map((p, i) => (cap.has(i) ? `## ${cap.get(i)}\n\n${p}` : p)).join("\n\n");
    const again = finish({ ...a.out, text_ko: text });
    const done = `структура: абзацы ${m.at + 1} и ${m.at + 2} перевода склеены без ИИ (было ${n + 1}, в оригинале ${n})`;
    return { ...again, fixed: [...a.fixed, done, ...again.fixed.filter((f) => !a.fixed.includes(f))] };
  };

  const result = (best: Attempt, attempts: number, retranslated?: number[]): ChapterTranslation => ({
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
    ...(retranslated ? { retranslated } : {}),
  });

  // #567 «б» п. 3: замечание обратного перевода по абзацам — заново только эти абзацы (каждый своим вызовом, с замечанием),
  // остальной текст главы — из прошлого перевода. Место не найдено / абзацев слишком много / прошлый перевод не той
  // структуры — повтор главы целиком, как раньше.
  const plan = parseBackNote(input.hint);
  if (plan && !plan.whole && plan.paras.size <= TRANSLATION_POLICY.paragraphsPerRetry) {
    const prev =
      input.previous ??
      (await (async () => {
        // прошлый перевод — тем же входом без замечания (ключ ai_cache тот же); модели-исключения повтора и «мимо кэша»
        // (#633: раунд повтора после непринятого) к нему не относятся
        const plain = opts ? { ...opts, avoidModels: undefined, noCache: undefined } : undefined;
        const p = firstAttempts.get(ai)?.get(attemptKey({ ...input, hint: null })) ?? (await translateChapter(ai, { ...input, hint: null, previous: null }, plain));
        return { title: p.title, text: p.text, captions: p.captions, epigraph: p.epigraph };
      })());
    const paras = chapterParas(prev.text);
    if (paras.length === input.chapter.paragraphs.length && [...plan.paras.keys()].every((i) => i >= 0 && i < paras.length)) {
      const cap = new Map(prev.captions.map((c) => [c.paragraph, c.text]));
      const order = [...plan.paras.entries()].sort((a, b) => a[0] - b[0]);
      // один проход по абзацам с замечаниями — ОДНИМ вызовом (абзацы через пустую строку); extra — замечание правил к
      // прошлому проходу (имена, годы…). Модель вернула другое число абзацев — каждый абзац своим вызовом.
      const clean = (s0: string) =>
        s0
          .split("\n")
          .filter((l) => !/^#{1,6}\s+/.test(l))
          .join("\n")
          .split(/\n{2,}/)
          .map((x) => x.trim())
          .filter(Boolean);
      const callOne = (idx: number[], items: string[]) =>
        ai.run("translate", translateInput(from, input.lang, { ...base, text_ru: idx.map((i) => input.chapter.paragraphs[i]!.text).join("\n\n"), title: "", quote: "", retry_note: paragraphNote(items, idx.length) }), opts);
      const pass = async (base0: string[], extra: string | null) => {
        const paras1 = [...base0];
        const idx = order.map(([i]) => i);
        const items = [...order.flatMap(([, it], k) => it.map((x) => (idx.length > 1 ? `абзац ${k + 1}: ${x}` : x))), ...(extra ? [extra] : [])];
        const blocks = clean((await callOne(idx, items)).text_ko);
        let calls = 1;
        if (blocks.length === idx.length) idx.forEach((i, k) => (paras1[i] = blocks[k]!));
        else if (idx.length === 1 && blocks.length) paras1[idx[0]!] = blocks.join("\n");
        else
          for (const [i, it] of order) {
            const one = clean((await callOne([i], extra ? [...it, extra] : it)).text_ko);
            calls += 1;
            if (one.length) paras1[i] = one.join("\n");
          }
        const merged = paras1.map((p, i) => (cap.has(i) ? `## ${cap.get(i)}\n\n${p}` : p)).join("\n\n");
        return { attempt: finish({ text_ko: merged, title_ko: prev.title, quote_ko: prev.epigraph }), done: idx.map((i) => i + 1), calls };
      };
      let best = await pass(paras, null);
      let calls = best.calls;
      // как у перевода целиком: остались флажки правил — ещё один проход тех же абзацев с замечанием; хуже — не берём
      if (best.attempt.note && (majors(best.attempt) > 0 || best.attempt.nameErrors.length > 0)) {
        try {
          const again = await pass(paras, best.attempt.note.slice(0, 300));
          calls += again.calls;
          if (weight(again.attempt) <= weight(best.attempt)) best = again;
        } catch {
          calls += 1;
        }
      }
      return result(best.attempt, calls, best.done);
    }
  }

  const first = input.hint?.trim() ? { ...base, retry_note: input.hint.trim().slice(0, 600) } : base;
  let best = finish(await ai.run("translate", translateInput(from, input.lang, first), opts));
  const tried = [best];
  let attempts = 1;
  if (best.note && (majors(best) > 0 || best.nameErrors.length > 0 || (input.lang === "kk" && from === "ru"))) {
    // один повтор с замечанием (свой ключ кэша); повтор хуже первой попытки не берём
    try {
      const again = finish(await ai.run("translate", translateInput(from, input.lang, { ...base, retry_note: best.note.slice(0, 600) }), opts));
      attempts = 2;
      tried.push(again);
      if (weight(again) <= weight(best)) best = again;
    } catch {
      attempts = 2;
    }
  }
  // #852 (флаг kr_structure_retry): и после повтора абзац лишний — склейка без ИИ и все проверки заново (finish);
  // берём, только если стало лучше
  if (input.structureRetry) {
    for (const a of [best, ...tried.filter((x) => x !== best)]) {
      const glued = glue(a);
      if (glued && weight(glued) < weight(best)) {
        best = glued;
        break;
      }
    }
  }
  return result(best, attempts);
}
