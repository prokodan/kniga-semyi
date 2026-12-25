// #426 (флаг book_assembler, docs/v2/BOOK_ASSEMBLER.md §3.3, §3.8): edit v2 — вход с парами «уточнение → ответ» и
// проверки ответа модели без ИИ. Только чистые функции: тесты и eval — без базы и без модели.
//   • editInputV2 — основной ответ отдельно, ответы на уточнения — вместе с вопросом (раньше вопросы не передавались,
//     отсюда «эхо вопроса» и ответы не на своём месте);
//   • finishEditV2 — то, что модель всё же сделала не так, исправляем словами самого рассказчика:
//     «[неразборчиво]» (как #418), слово родства, заменённое на «папа / мама» (#408: «Көке мой» → «Папа»),
//     время суток цифрами («в пять утра» → «В 5:00 утра»), вопрос интервьюера, переписанный в текст;
//     #496: сказанное сокращение года остаётся как сказано («в сорок третьем», а не «в 1943-м»), полный год словами
//     («тысяча девятьсот пятьдесят второй») — цифрами (lib/pipeline/years.ts).
// Флаг выключен — ничего отсюда не вызывается: вход edit, промпт prompts/edit.md и ключ ai_cache прежние.
import type { AiInput, AiOutput } from "@/lib/ai/types";
import type { FollowUp } from "@/lib/types";
import { dropUnclear, dropUnclearShort } from "./asr";
import { containment, sentences, shingles, words } from "./sources";
import { ladderInText } from "@/lib/book/assemble/ladder";
import { hasAlias, splitCrowdedText, tokens as nameTokens } from "@/lib/book/assemble/metrics";
import { looseNames, peopleOf, type ChapterSource } from "@/lib/book/assemble/source";
import { fullYearsToDigits, yearsAsSaid } from "./years";

export type EditPair = { followupQuestion: string; answer: string };

/**
 * Части источника (после dropRepeats: [основной ответ, ответ на уточнение 1, …]) + уточнения истории → transcript
 * (только основной ответ) и пары. Пустые ответы выпадают. Основной ответ целиком оказался повтором — первым
 * становится первый непустой ответ на уточнение (его вопрос теряется: transcript без вопроса, как раньше).
 */
export function editPairs(parts: string[], followups: Pick<FollowUp, "question">[]): { transcript: string; followups: EditPair[] } {
  const pairs: EditPair[] = [];
  parts.slice(1).forEach((answer, i) => {
    const a = answer.trim();
    if (a) pairs.push({ followupQuestion: (followups[i]?.question ?? "").trim().slice(0, 400), answer: a });
  });
  let transcript = (parts[0] ?? "").trim();
  if (!transcript && pairs.length) transcript = pairs.shift()!.answer;
  return { transcript, followups: pairs.slice(0, 12) };
}

/** Вход edit v2: старый вход + пары (поле followups всегда есть — по нему роутер берёт prompts/edit.v2.md). */
export function editInputV2(
  base: Omit<AiInput<"edit">, "transcript" | "followups">,
  parts: string[],
  followups: Pick<FollowUp, "question">[],
): AiInput<"edit"> {
  const { transcript, followups: pairs } = editPairs(parts, followups);
  return { ...base, transcript, followups: pairs };
}

// ---------------- сомнительные места расшифровки (флаг asr_v2) ----------------

export type EditAsrUnsure = NonNullable<AiInput<"edit">["asr_unsure"]>[number];

const flat = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();

/**
 * Флаг asr_v2: stories.asr_unsure (пишет книжная расшифровка, чат A) → подсказки редактору. Берём только записи, чьё
 * `heard` есть в тексте, который уходит редактору (предложение могло выпасть как повтор другой главы, #98); не больше 5,
 * длины — по схеме входа. Нет колонки / null / мусор — пустой список: редактор ищет ослышки сам (prompts/edit.asr.md).
 */
export function asrUnsureForEdit(raw: unknown, texts: readonly string[]): EditAsrUnsure[] {
  if (!Array.isArray(raw)) return [];
  const hay = flat(texts.join(" "));
  const out: EditAsrUnsure[] = [];
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
  for (const x of raw as unknown[]) {
    if (!x || typeof x !== "object") continue;
    const o = x as Record<string, unknown>;
    const heard = str(o.heard, 120);
    if (!heard || !hay.includes(flat(heard)) || out.some((u) => flat(u.heard) === flat(heard))) continue;
    out.push({ heard, suggestion: str(o.suggestion, 120), reason: str(o.reason, 200), sentence: str(o.sentence, 600) });
    if (out.length === 5) break;
  }
  return out;
}

/** Вход edit v2 с флагом asr_v2: + asr_unsure (хотя бы []) — по нему роутер дописывает prompts/edit.asr.md. */
export function withAsrFix(input: AiInput<"edit">, unsure: unknown): AiInput<"edit"> {
  return { ...input, asr_unsure: asrUnsureForEdit(unsure, [input.transcript, ...(input.followups ?? []).map((f) => f.answer)]) };
}

// ---------------- слова родства (#408: «Көке мой» → «Папа») ----------------

/** Падежи: им., род., дат., вин., твор., предл. */
type Paradigm = readonly [string, string, string, string, string, string];
const fixed = (w: string): Paradigm => [w, w, w, w, w, w];

interface KinGroup {
  /** Как это слово пишет редактор по-русски (все формы — по ним и ищем замену) */
  russian: Paradigm[];
  /** Слова рассказчика: формы, по которым узнаём слово в рассказе, и склонение (как говорит рассказчик) */
  own: KinOwn[];
}

interface KinOwn {
  forms: string[];
  paradigm: Paradigm;
  /**
   * #462: слово, которое рассказчик ставит перед этим («нағашы ата», «нағашы әже» — родня по маме). Если в рассказе слово
   * каждый раз звучит с ним — возвращаем вместе: «дедушка Сәрсен» → «нағашы ата Сәрсен», а не просто «ата».
   */
  prefix?: string;
  /** #846: слово какой традиции — у семьи с другой в тексте ему взяться неоткуда (dropForeignKin) */
  from?: "kz" | "koryo";
}

const PAPA: Paradigm = ["папа", "папы", "папе", "папу", "папой", "папе"];
const OTEC: Paradigm = ["отец", "отца", "отцу", "отца", "отцом", "отце"];
const MAMA: Paradigm = ["мама", "мамы", "маме", "маму", "мамой", "маме"];
const MAT: Paradigm = ["мать", "матери", "матери", "мать", "матерью", "матери"];
const BABUSHKA: Paradigm = ["бабушка", "бабушки", "бабушке", "бабушку", "бабушкой", "бабушке"];
const DEDUSHKA: Paradigm = ["дедушка", "дедушки", "дедушке", "дедушку", "дедушкой", "дедушке"];
const DED: Paradigm = ["дед", "деда", "деду", "деда", "дедом", "деде"];
// #462: слова со своим склонением — как их склоняет рассказчик в русской речи («у тата», «к тату», «с батей»)
const TATO: Paradigm = ["тато", "тата", "тату", "тата", "татом", "тате"];
const BATYA: Paradigm = ["батя", "бати", "бате", "батю", "батей", "бате"];
const BATKO: Paradigm = ["батько", "батька", "батьку", "батька", "батьком", "батьке"];
const APA: Paradigm = ["апа", "апы", "апе", "апу", "апой", "апе"];

/**
 * Родство рассказчика, которое нельзя менять на «папа / мама» (§3.3). Казахские и корё мар — не склоняются
 * («у көке», «с аппади»); «апа» и «бабуся» рассказчики склоняют по-русски («к моей апе», «у бабуси»).
 */
const KIN: KinGroup[] = [
  {
    russian: [PAPA, OTEC],
    own: [
      { forms: ["көке", "көкем", "көкемнің", "көкеме", "көкемді", "көкеммен", "көкемде"], paradigm: fixed("көке"), from: "kz" },
      { forms: ["аппади"], paradigm: fixed("аппади"), from: "koryo" },
      { forms: ["әке", "әкем", "әкемнің", "әкеме", "әкемді", "әкеммен", "әкемде"], paradigm: fixed("әке"), from: "kz" },
      // #462: украинское «тато» (и «татові», «таті»), «батя», «батько» — склоняются, как говорит рассказчик
      { forms: [...TATO, "татові", "таті", "татко"], paradigm: TATO },
      { forms: [...BATYA, "батею"], paradigm: BATYA },
      { forms: [...BATKO, "батькові", "батьки"], paradigm: BATKO },
    ],
  },
  {
    russian: [MAMA, MAT],
    own: [
      { forms: [...APA, "апою", "апам", "апамның", "апама", "апамды", "апаммен", "апамда"], paradigm: APA, from: "kz" },
      { forms: ["омани"], paradigm: fixed("омани"), from: "koryo" },
      { forms: ["ене", "енем"], paradigm: fixed("ене"), from: "kz" },
    ],
  },
  {
    russian: [BABUSHKA],
    own: [
      // #462: казахские падежи («әжемнің», «әжеме», «әжемді», «әжеммен») узнаём, в русский текст возвращаем «әже»
      { forms: ["әже", "әжем", "әжемнің", "әжеме", "әжемді", "әжеммен", "әжемде", "әжей"], paradigm: fixed("әже"), prefix: "нағашы", from: "kz" },
      // расшифровка без казахских букв: «аже» — как записано
      { forms: ["аже", "ажем", "ажека"], paradigm: fixed("аже"), from: "kz" },
      { forms: ["хальмони"], paradigm: fixed("хальмони"), from: "koryo" },
      { forms: ["бабуся", "бабуси", "бабусе", "бабусю", "бабусей"], paradigm: ["бабуся", "бабуси", "бабусе", "бабусю", "бабусей", "бабусе"] },
    ],
  },
  {
    russian: [DEDUSHKA, DED],
    own: [
      { forms: ["харабади"], paradigm: fixed("харабади"), from: "koryo" },
      { forms: ["ата", "атам", "атамның", "атама", "атамды", "атаммен"], paradigm: fixed("ата"), prefix: "нағашы", from: "kz" },
    ],
  },
];

const lower = (s: string) => s.toLowerCase().replace(/ё/g, "е");
const TOKEN = /[\p{L}]+/gu;
function tokens(s: string): Set<string> {
  return new Set([...s.matchAll(TOKEN)].map((m) => lower(m[0])));
}
const withCase = (like: string, w: string) => (like[0] && like[0] !== like[0].toLowerCase() ? w[0]!.toUpperCase() + w.slice(1) : w);

// #462: одна русская форма — два падежа («отца» — род. и вин., «папе» — дат. и предл., «мать» — им. и вин.), а у слова
// рассказчика формы разные («бати» / «батю», «тату» / «тате»). Падеж берём по слову перед: предлог или глагол.
const GEN_CUES = new Set(["у", "от", "для", "без", "до", "из", "после", "около", "кроме", "вместо", "возле", "нет", "нету", "было", "стало"]);
const PREP_CUES = new Set(["о", "об", "обо", "при", "на", "в", "во"]);
const ACC_PREPS = new Set(["про", "за", "на", "в", "через"]);
const ACC_VERBS = /^(помн|люб|вид|увид|зна|слуш|зва|называ|встре|жале|уважа|жда|иска|наш|забра|увез|привез|потеря|хорон|схорон|слыш|вспомина|благодар|обнима|провожа)/;

/** Падеж русской формы в этом месте текста: индекс в парадигме (им., род., дат., вин., твор., предл.). */
function caseIndex(p: Paradigm, form: string, prev: string): number {
  const hits = p.map((f, i) => (lower(f) === form ? i : -1)).filter((i) => i >= 0);
  if (hits.length <= 1) return hits[0] ?? -1;
  const has = (i: number) => hits.includes(i);
  if (has(1) && has(3)) return GEN_CUES.has(prev) ? 1 : 3; // «у отца» — род.; «помню отца» — вин.
  if (has(2) && has(5)) return PREP_CUES.has(prev) ? 5 : 2; // «о папе» — предл.; «папе», «к папе» — дат.
  if (has(0) && has(3)) return ACC_PREPS.has(prev) || ACC_VERBS.test(prev) ? 3 : 0; // «про мать», «помню мать» — вин.
  return hits[0]!;
}

/** Слово перед позицией `at` (в нижнем регистре); между ними — только пробелы, иначе пусто. */
function wordBefore(text: string, at: number): string {
  const m = /([\p{L}]+)\s+$/u.exec(text.slice(Math.max(0, at - 40), at));
  return m ? lower(m[1]!) : "";
}

/** #462: в рассказе слово каждый раз звучит со словом перед ним («нағашы ата») — вернуть вместе. */
function alwaysPrefixed(source: string, own: KinOwn): boolean {
  if (!own.prefix) return false;
  let seen = 0;
  for (const m of source.matchAll(TOKEN)) {
    if (!own.forms.some((f) => lower(f) === lower(m[0]))) continue;
    seen += 1;
    if (wordBefore(source, m.index) !== lower(own.prefix)) return false;
  }
  return seen > 0;
}

/**
 * Слово родства рассказчика, которое редактор заменил на русское («Көке» → «Папа»), — вернуть. Только когда это
 * однозначно: в рассказе одно слово этой группы и ни одного русского («папа», «отец»), а в тексте нет ни одного
 * слова рассказчика и есть русское. Иначе (рассказчик сам говорит и «папа», и «көке») — не трогаем.
 * #462: слова со своим склонением («тато», «батя», «батько») ставятся в падеж русского слова в этом месте.
 */
export function keepKinship(text: string, source: string): { text: string; restored: string[] } {
  const src = tokens(source);
  let out = text;
  const restored: string[] = [];
  for (const g of KIN) {
    const russianForms = new Set(g.russian.flatMap((p) => p.map(lower)));
    if ([...russianForms].some((f) => src.has(f))) continue;
    const said = g.own.filter((o) => o.forms.some((f) => src.has(lower(f))));
    if (said.length !== 1) continue;
    const own = said[0]!;
    const have = tokens(out);
    if (own.forms.some((f) => have.has(lower(f)))) continue;
    const prefix = alwaysPrefixed(source, own) ? `${own.prefix} ` : "";
    let hit = false;
    const before = out;
    out = before.replace(TOKEN, (w, at: number) => {
      const lw = lower(w);
      for (const p of g.russian) {
        const i = caseIndex(p, lw, wordBefore(before, at));
        if (i >= 0) {
          hit = true;
          return withCase(w, `${prefix}${own.paradigm[i]!}`);
        }
      }
      return w;
    });
    if (hit) {
      restored.push(`${prefix}${own.paradigm[0]}`);
      out = fixAbout(out, [...new Set(own.paradigm.map((f) => `${prefix}${f}`))]);
    }
  }
  const voc = keepVocative(out, source);
  return { text: voc.text, restored: [...restored, ...voc.restored] };
}

/** #846: падеж чужого слова («көкемнің» — род., «к көке» — дат.): по казахскому окончанию, иначе по слову перед ним. */
function foreignCase(o: KinOwn, form: string, prev: string): number {
  const own = caseIndex(o.paradigm, form, prev);
  if (own >= 0 && new Set(o.paradigm).size > 1) return own;
  if (/м(?:нің|ның)$/.test(form)) return 1;
  if (/м[еа]$/.test(form) && form !== o.paradigm[0]) return 2;
  if (/м(?:ді|ды)$/.test(form)) return 3;
  if (/ммен$/.test(form)) return 4;
  if (/м(?:де|да)$/.test(form)) return 5;
  if (GEN_CUES.has(prev)) return 1;
  if (prev === "к" || prev === "ко") return 2;
  if (prev === "с" || prev === "со") return 4;
  if (prev === "о" || prev === "об" || prev === "при") return 5;
  return ACC_PREPS.has(prev) || ACC_VERBS.test(prev) ? 3 : 0;
}

/**
 * #846: слово родства чужой традиции, которого рассказчик не говорил («Көке» у корё-семьи), — вернуть к слову рассказчика, а
 * если он никак не называл — к русскому. Слово есть в рассказе, в словаре семьи или в подсказках (`allowed`) — не трогаем;
 * рассказ на казахском или корейском — слова своей традиции законны. «Алма-Ата» — не «ата».
 */
export function dropForeignKin(text: string, source: string, allowed: readonly string[] = []): { text: string; dropped: number } {
  const src = tokens(source);
  const known = tokens(allowed.join(" "));
  const home = { kz: /[әғқңөұүһ]/iu.test(source), koryo: /\p{Script=Hangul}/u.test(source) };
  let dropped = 0;
  let out = text;
  for (const g of KIN) {
    for (const o of g.own) {
      if (!o.from || home[o.from] || o.forms.some((f) => src.has(lower(f)) || known.has(lower(f)))) continue;
      const said = g.own.filter((x) => x !== o && x.forms.some((f) => src.has(lower(f))));
      const to = (g.russian.find((p) => p.some((f) => src.has(lower(f)))) ?? (said.length === 1 ? said[0]!.paradigm : undefined)) ?? g.russian[0]!;
      const before = out;
      const was = dropped;
      out = before.replace(TOKEN, (w, at: number) => {
        const lw = lower(w);
        if (!o.forms.some((f) => lower(f) === lw)) return w;
        const prev = wordBefore(before, at);
        if (before[at - 1] === "-" || before[at + w.length] === "-" || prev === "алма") return w;
        dropped += 1;
        return withCase(w, to[foreignCase(o, lw, prev)]!);
      });
      if (dropped > was) out = fixAbout(out, [...new Set(to)]);
    }
  }
  return { text: out, dropped };
}

/**
 * #2017: «аммай» — бабушка, а редактура, приводя варианты слов к подсказкам, писала «омани» (мать). Слова корё мар, которые
 * мы знаем по смыслу (глоссарий пакета koryo), и похожие на них, которых не знаем: пока носитель не подтвердил, слово семьи
 * остаётся как сказано.
 */
const KORYO_WORDS: { means: "mother" | "grandmother" | "unknown"; forms: string[] }[] = [
  { means: "mother", forms: ["омани", "оммани", "аммони", "омай"] },
  { means: "grandmother", forms: ["хальмони", "хальмэ", "хальмай"] },
  { means: "unknown", forms: ["аммай", "амай", "аммя", "амя", "аммэ"] },
];

/**
 * Вернуть слово семьи, если редактура подменила его словом с другим смыслом: в рассказе сказано ровно одно такое слово и в
 * тексте его нет, а стоит слово другого смысла, которого никто не говорил. Вариант того же слова («хальмэ» → «хальмони») — не сюда.
 */
export function keepKoryoWord(text: string, source: string): { text: string; restored: number } {
  const src = tokens(source);
  const have = tokens(text);
  const said = KORYO_WORDS.flatMap((g) => g.forms.filter((f) => src.has(f)).map((form) => ({ form, means: g.means })));
  if (said.length !== 1 || have.has(said[0]!.form)) return { text, restored: 0 };
  const own = said[0]!;
  const swapped = new Set(KORYO_WORDS.filter((g) => g.means !== own.means).flatMap((g) => g.forms).filter((f) => have.has(f)));
  let restored = 0;
  const out = text.replace(TOKEN, (w) => {
    if (!swapped.has(lower(w))) return w;
    restored += 1;
    return withCase(w, own.form);
  });
  return { text: out, restored };
}

/** #462: «об отце» → «о тате», «о маме» → «об апе»: предлог «о / об» — по первой букве слова, которое вернули. */
function fixAbout(text: string, words: string[]): string {
  const re = new RegExp(`(^|[^\\p{L}])(о|об)(\\s+)(?=(${words.join("|")})(?![\\p{L}]))`, "giu");
  return text.replace(re, (_m, lead: string, o: string, gap: string, word: string) => {
    const vowel = /^[аеёиоуыэюяәөүұі]/iu.test(word);
    const fixed = vowel ? "об" : "о";
    return `${lead}${o[0] === o[0]!.toLowerCase() ? fixed : fixed[0]!.toUpperCase() + fixed.slice(1)}${gap}`;
  });
}

/**
 * #462: украинское обращение «мамо», «тату» (звательный падеж) редактор пишет «мама», «папа». Возвращаем только в
 * обращении — слово в начале реплики, после него запятая или восклицательный знак («Мама, — говорю, — …» → «Мамо, — …»),
 * и не больше раз, чем оно прозвучало в рассказе. В рассказе о маме («Мама была строгая») ничего не меняется.
 */
const VOCATIVE: { said: string; russian: string[] }[] = [
  { said: "мамо", russian: ["мама", "мам"] },
  { said: "тату", russian: ["папа", "пап", "тато"] },
];

function keepVocative(text: string, source: string): { text: string; restored: string[] } {
  let out = text;
  const restored: string[] = [];
  for (const v of VOCATIVE) {
    // в рассказе слово звучит как обращение: после него запятая или восклицание
    let left = [...source.matchAll(new RegExp(`(?<![\\p{L}])${v.said}(?![\\p{L}])\\s*[,!]`, "giu"))].length;
    if (left === 0 || tokens(out).has(v.said)) continue;
    const re = new RegExp(`(^|[«"“—–-]\\s*|[.!?…]\\s+|\\n\\s*)(${v.russian.join("|")})(?=\\s*[,!])`, "giu");
    let hit = false;
    out = out.replace(re, (m, lead: string, w: string) => {
      if (left <= 0) return m;
      left -= 1;
      hit = true;
      return `${lead}${withCase(w, v.said)}`;
    });
    if (hit) restored.push(v.said);
  }
  return { text: out, restored };
}

// ---------------- время суток словами (#408: «в пять утра» → «В 5:00 утра») ----------------

const HOURS_NOM = ["", "час", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "одиннадцать", "двенадцать"];
const HOURS_GEN = ["", "часа", "двух", "трёх", "четырёх", "пяти", "шести", "семи", "восьми", "девяти", "десяти", "одиннадцати", "двенадцати"];
const HOURS_DAT = ["", "часу", "двум", "трём", "четырём", "пяти", "шести", "семи", "восьми", "девяти", "десяти", "одиннадцати", "двенадцати"];
const GEN_PREP = new Set(["до", "с", "со", "около", "после", "от"]);
const PART_OF_DAY = "утра|вечера|дня|ночи";
/** «в 5:00 утра», «к 6 вечера», «до 7.00» — час цифрами с частью суток или с «:00». */
const TIME_RE = new RegExp(`(^|[^\\p{L}\\d])(?:([ВвКкДдСсОоПп][\\p{L}]{0,5})\\s+)?(1[0-2]|0?[1-9])(?:[:.]00)?(\\s*(?:ч\\.?\\s*)?)(?=\\s+(?:${PART_OF_DAY})(?![\\p{L}]))`, "gu");
const TIME_COLON_RE = /(^|[^\p{L}\d])(?:([ВвКкДдСсОоПп][\p{L}]{0,5})\s+)?(1[0-2]|0?[1-9])[:.]00(?!\d)/gu;

function hourWord(prep: string | undefined, h: number): string {
  const p = lower(prep ?? "");
  if (p === "к" || p === "ко") return HOURS_DAT[h]!;
  if (GEN_PREP.has(p)) return HOURS_GEN[h]!;
  return HOURS_NOM[h]!;
}

/**
 * Рассказчик сказал время словами («в пять утра») — в тексте оно должно остаться словами. Правим только час 1–12
 * с частью суток («5 утра», «5:00 утра») или с «:00», если в рассказе нет времени цифрами. Годы не трогаем.
 */
export function timeInWords(text: string, source: string): { text: string; fixed: number } {
  if (/\d{1,2}[:.]\d{2}/.test(source)) return { text, fixed: 0 };
  let fixedCount = 0;
  const swap = (m: string, lead: string, prep: string | undefined, hh: string) => {
    const h = Number(hh);
    if (!(h >= 1 && h <= 12)) return m;
    fixedCount += 1;
    const word = hourWord(prep, h);
    const prepOut = prep ? `${prep} ` : "";
    return `${lead}${prepOut}${prep ? word : withCase(m.trimStart(), word)}`;
  };
  let out = text.replace(TIME_RE, (m, lead: string, prep: string | undefined, hh: string) => swap(m, lead, prep, hh));
  // «в 5:00» без части суток — часть суток из рассказа, если там то же время словами («в пять утра»)
  out = out.replace(TIME_COLON_RE, (m, lead: string, prep: string | undefined, hh: string) => {
    const h = Number(hh);
    const said = new RegExp(`(?:^|[^\\p{L}])(?:${HOURS_NOM[h]}|${HOURS_GEN[h]}|${HOURS_DAT[h]})\\s+(${PART_OF_DAY}|часов|часа)(?![\\p{L}])`, "iu").exec(source);
    if (!said) return m;
    return `${swap(m, lead, prep, hh)} ${said[1]}`;
  });
  // #462: время с минутами — «в половине шестого» редактор пишет «в 5:30»: возвращаем слова рассказчика
  const said = spokenTimes(source);
  if (said.size) {
    out = out.replace(TIME_MIN_RE, (m, lead: string, prep: string | undefined, hh: string, mm: string) => {
      const phrase = said.get(timeKey(Number(hh), Number(mm)));
      if (!phrase || Number(hh) > 23 || Number(mm) > 59) return m;
      fixedCount += 1;
      // «без четверти шесть» идёт без «в»; у остального — предлог рассказчика, если он был, иначе как в тексте
      const p = /^без(?![\p{L}])/u.test(phrase.words) ? (prep && lower(prep) !== "в" ? prep : "") : (phrase.prep ?? prep ?? "");
      const body = p ? `${p} ${phrase.words}` : phrase.words;
      const upper = (prep ?? hh)[0] !== (prep ?? hh)[0]!.toLowerCase();
      return `${lead}${prep && upper ? body[0]!.toUpperCase() + body.slice(1) : body}`;
    });
  }
  return { text: out, fixed: fixedCount };
}

// ---------------- время с минутами (#462: «в половине шестого» → «в 5:30») ----------------

/** «в 5:30», «к 17.45», «5:15» — час и минуты цифрами (минуты не «00»: их правит правило выше). */
const TIME_MIN_RE = /(^|[^\p{L}\d:.])(?:([ВвКкДдСсОоПп][\p{L}]{0,5})\s+)?([01]?\d|2[0-3])[:.]([0-5]\d)(?![\d:]|\.\d)/gu;

const HOUR_WORDS: Record<string, number> = {
  час: 1, один: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10, одиннадцать: 11, двенадцать: 12,
};
/** «половина шестого» — шестой час: 5:30 */
const HOUR_ORD_GEN: Record<string, number> = {
  первого: 1, второго: 2, третьего: 3, четвертого: 4, пятого: 5, шестого: 6, седьмого: 7, восьмого: 8, девятого: 9, десятого: 10, одиннадцатого: 11, двенадцатого: 12,
};
const MINUTE_WORDS: Record<string, number> = {
  пять: 5, десять: 10, пятнадцать: 15, двадцать: 20, "двадцать пять": 25, тридцать: 30, "тридцать пять": 35, сорок: 40, "сорок пять": 45, пятьдесят: 50, "пятьдесят пять": 55,
};
const MINUTES_LEFT: Record<string, number> = { пяти: 5, десяти: 10, четверти: 15, пятнадцати: 15, двадцати: 20, "двадцати пяти": 25 };

const alt = (o: Record<string, number>) => Object.keys(o).sort((a, b) => b.length - a.length).join("|");
/** Ключ времени: час 1–12 (12-часовой счёт, как говорят) и минуты. */
const timeKey = (h: number, m: number) => `${h % 12 || 12}:${String(m).padStart(2, "0")}`;
const prevHour = (h: number) => (h - 1) % 12 || 12;

const NB = "(?<![\\p{L}])";
const NA = "(?![\\p{L}])";
const PREP = "(?:(в|во|к|ко|до|с|со|около|после)\\s+)?";
const SPOKEN: { re: RegExp; at: (m: RegExpExecArray) => [number, number] | null }[] = [
  // «в половине шестого», «полшестого», «пол шестого», «половина шестого»
  { re: new RegExp(`${NB}${PREP}((?:половин[аеуы]\\s+|пол\\s*-?\\s*)(${alt(HOUR_ORD_GEN)}))${NA}`, "giu"), at: (m) => [prevHour(HOUR_ORD_GEN[m[3]!]!), 30] },
  // «четверть шестого»
  { re: new RegExp(`${NB}${PREP}(четверть\\s+(${alt(HOUR_ORD_GEN)}))${NA}`, "giu"), at: (m) => [prevHour(HOUR_ORD_GEN[m[3]!]!), 15] },
  // «десять минут шестого»
  { re: new RegExp(`${NB}${PREP}((${alt(MINUTE_WORDS)})\\s+минут\\s+(${alt(HOUR_ORD_GEN)}))${NA}`, "giu"), at: (m) => [prevHour(HOUR_ORD_GEN[m[4]!]!), MINUTE_WORDS[m[3]!.replace(/\s+/g, " ")]!] },
  // «без четверти шесть», «без десяти минут семь»
  { re: new RegExp(`${NB}()(без\\s+(${alt(MINUTES_LEFT)})(?:\\s+минут)?\\s+(${alt(HOUR_WORDS)}))${NA}`, "giu"), at: (m) => [prevHour(HOUR_WORDS[m[4]!]!), 60 - MINUTES_LEFT[m[3]!.replace(/\s+/g, " ")]!] },
  // «в пять тридцать», «в шесть часов пятнадцать минут»
  { re: new RegExp(`${NB}${PREP}((${alt(HOUR_WORDS)})(?:\\s+час(?:ов|а)?)?\\s+(${alt(MINUTE_WORDS)})(?:\\s+минут)?)${NA}`, "giu"), at: (m) => [HOUR_WORDS[m[3]!]!, MINUTE_WORDS[m[4]!.replace(/\s+/g, " ")]!] },
];

/** Время с минутами, как его сказал рассказчик: «5:30» → { prep: «в», words: «половине шестого» }. Первое упоминание остаётся. */
export function spokenTimes(source: string): Map<string, { prep?: string; words: string }> {
  const out = new Map<string, { prep?: string; words: string }>();
  const text = lower(source).replace(/\s+/g, " ");
  for (const s of SPOKEN) {
    for (const m of text.matchAll(s.re)) {
      const t = s.at(m as RegExpExecArray);
      if (!t) continue;
      const key = timeKey(t[0], t[1]);
      if (!out.has(key)) out.set(key, { ...(m[1] ? { prep: m[1] } : {}), words: m[2]!.trim() });
    }
  }
  return out;
}

// ---------------- вопрос интервьюера в тексте ----------------

/**
 * Предложение-вопрос, почти дословно повторяющее уточнение интервьюера, которого рассказчик не говорил,
 * — в текст не идёт («Кто вам это рассказал? Әже Бибігүл…»). Остальное не трогаем.
 */
export function dropQuestionEcho(text: string, questions: string[], source: string): { text: string; dropped: number } {
  const qs = questions.filter((q) => q.trim()).map((q) => shingles(q, 2));
  if (!qs.length) return { text, dropped: 0 };
  const src = shingles(source, 2);
  let dropped = 0;
  const paragraphs = text.split(/\n{2,}/).map((p) =>
    sentences(p)
      .filter((s) => {
        if (!/\?["»”]?$/.test(s.trim()) || words(s).length < 2) return true;
        const mine = shingles(s, 2);
        const echo = qs.some((q) => containment(mine, q) >= 0.6) && containment(mine, src) < 0.5;
        if (echo) dropped += 1;
        return !echo;
      })
      .join(" ")
      .trim(),
  );
  return { text: paragraphs.filter(Boolean).join("\n\n"), dropped };
}

// ---------------- годы (#496, решение Данила 01.12) ----------------

/**
 * Годы в тексте — как решено 01.12: сокращение, сказанное рассказчиком («в сорок третьем»), остаётся как сказано, даже
 * если модель записала его цифрами; полный год словами («тысяча девятьсот пятьдесят второй») — цифрами.
 */
export function yearsInText(text: string, source: string): { text: string; fixed: number } {
  const full = fullYearsToDigits(text);
  const said = yearsAsSaid(full.text, source);
  return { text: said.text, fixed: full.fixed + said.fixed };
}

// ---------------- абзац-перечень имён (#501) ----------------

/**
 * Абзац истории, где появляются три и больше новых людей, названных по имени, делится между предложениями («Айжан назвала
 * әже Бибігүл… ⏎ А сына мы Ерлан назвали, чтобы похоже на Ербола было.»). Люди — из facts истории, словаря семьи
 * (`people`) и самого текста (имя с отчеством, имя рядом со словом родства, слово с заглавной буквы не в начале фразы).
 * Слова не меняются — только границы абзацев, поэтому цитата и факты остаются на месте.
 */
export function splitNameLists(text: string, facts: AiOutput<"edit">["facts"], people: readonly string[] = []): { text: string; split: number } {
  const mini = {
    stories: [{ text, facts }],
    entities: people.map((name_ru) => ({ kind: "person", name_ru })),
  } as unknown as Pick<ChapterSource, "stories" | "entities">;
  const known = peopleOf(mini);
  return splitCrowdedText(text, [...known, ...looseNames(mini, known)]);
}

/**
 * #547: цепочка предков в тексте истории — лесенкой (строки «имя + сказанное о человеке»), как в собранной главе:
 * раздел, который идёт рассказами (глава отклонена или ещё не собрана), читается так же. Люди — те же, что для
 * абзаца-перечня: facts, словарь семьи и имена из самого текста. `ancestors` — история пункта «Жеті ата».
 */
export function ladderStory(text: string, facts: AiOutput<"edit">["facts"], people: readonly string[] = [], ancestors = false): { text: string; ladders: number } {
  const mini = {
    stories: [{ text, facts }],
    entities: people.map((name_ru) => ({ kind: "person", name_ru })),
  } as unknown as Pick<ChapterSource, "stories" | "entities">;
  const known = peopleOf(mini);
  const all = [...known, ...looseNames(mini, known)];
  const hasPerson = (t: string) => {
    const toks = nameTokens(t);
    return all.filter((aliases) => aliases.some((a) => hasAlias(toks, a))).length;
  };
  return ladderInText(text, hasPerson, ancestors);
}

// ---------------- всё вместе ----------------

export interface EditV2Notes {
  unclear: number;
  kinship: string[];
  /** #846: слова родства чужой традиции, которых нет в рассказе, — убраны */
  foreignKin: number;
  /** #2017: слово семьи, подменённое словом с другим смыслом («аммай» → «омани»), возвращено */
  koryoWord: number;
  time: number;
  echo: number;
  /** #496: годы приведены к правилу — сокращение как сказано, полный год словами → цифрами */
  years: number;
  /** #501: абзац с ≥ 3 новыми названными по имени людьми разделён между предложениями */
  names: number;
  /** #547: цепочка предков разложена лесенкой */
  ladders: number;
}

/**
 * Ответ модели edit v2 → поля истории. source — слова рассказчика (основной ответ и ответы на уточнения),
 * questions — тексты уточнений. «[неразборчиво]» выпадает так же, как у #418 (spoken_mixed), — при любом пакете.
 */
export function finishEditV2(
  out: AiOutput<"edit">,
  /** people — люди из словаря семьи (имена): по ним и по facts делится абзац-перечень имён (#501) */
  ctx: { source: string; questions: string[]; people?: readonly string[]; /** история пункта «Жеті ата» (#547) */ ancestors?: boolean; /** #846: слова из подсказок и словаря семьи — их не считаем чужими */ allowed?: readonly string[] },
): { text_ru: string; title: string; quote: string | null; facts: AiOutput<"edit">["facts"]; notes: EditV2Notes } {
  const u = dropUnclear(out.text_ru);
  const own = [...(ctx.allowed ?? []), ...(ctx.people ?? [])];
  const w = keepKoryoWord(u.text, ctx.source);
  const f = dropForeignKin(w.text, ctx.source, own);
  const k = keepKinship(f.text, ctx.source);
  const t = timeInWords(k.text, ctx.source);
  const y = yearsInText(t.text, ctx.source);
  const e = dropQuestionEcho(y.text, ctx.questions, ctx.source);
  const fixShort = (s: string) => yearsInText(timeInWords(keepKinship(dropForeignKin(keepKoryoWord(s, ctx.source).text, ctx.source, own).text, ctx.source).text, ctx.source).text, ctx.source).text;
  const rawTitle = dropUnclearShort(out.title, "title") ?? out.title;
  const rawQuote = dropUnclearShort(out.quote, "quote");
  const n = splitNameLists(e.text || y.text, out.facts, ctx.people);
  const l = ladderStory(n.text, out.facts, ctx.people, ctx.ancestors);
  // #2017: человек в фактах — тем же словом; родство, которое модель взяла от подменённого слова («мать»), не переносим
  const facts = out.facts.map((x) => {
    const v = keepKoryoWord(x.value, ctx.source);
    if (!v.restored) return x;
    const rest = { ...x, value: v.text };
    delete rest.relation;
    return rest;
  });
  return {
    text_ru: l.text,
    title: fixShort(rawTitle),
    quote: rawQuote === null ? null : fixShort(rawQuote),
    facts,
    notes: { unclear: u.dropped, kinship: k.restored, foreignKin: f.dropped, koryoWord: w.restored, time: t.fixed, echo: e.dropped, years: y.fixed, names: n.split, ladders: l.ladders },
  };
}
