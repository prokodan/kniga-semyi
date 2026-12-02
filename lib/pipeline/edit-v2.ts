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

// ---------------- слова родства (#408: «Көке мой» → «Папа») ----------------

/** Падежи: им., род., дат., вин., твор., предл. */
type Paradigm = readonly [string, string, string, string, string, string];
const fixed = (w: string): Paradigm => [w, w, w, w, w, w];

interface KinGroup {
  /** Как это слово пишет редактор по-русски (все формы — по ним и ищем замену) */
  russian: Paradigm[];
  /** Слова рассказчика: формы, по которым узнаём слово в рассказе, и склонение (как говорит рассказчик) */
  own: { forms: string[]; paradigm: Paradigm }[];
}

const PAPA: Paradigm = ["папа", "папы", "папе", "папу", "папой", "папе"];
const OTEC: Paradigm = ["отец", "отца", "отцу", "отца", "отцом", "отце"];
const MAMA: Paradigm = ["мама", "мамы", "маме", "маму", "мамой", "маме"];
const MAT: Paradigm = ["мать", "матери", "матери", "мать", "матерью", "матери"];
const BABUSHKA: Paradigm = ["бабушка", "бабушки", "бабушке", "бабушку", "бабушкой", "бабушке"];
const DEDUSHKA: Paradigm = ["дедушка", "дедушки", "дедушке", "дедушку", "дедушкой", "дедушке"];

/**
 * Родство рассказчика, которое нельзя менять на «папа / мама» (§3.3). Казахские и корё мар — не склоняются
 * («у көке», «с аппади»); «апа» и «бабуся» рассказчики склоняют по-русски («к моей апе», «у бабуси»).
 */
const KIN: KinGroup[] = [
  {
    russian: [PAPA, OTEC],
    own: [
      { forms: ["көке", "көкем", "көкемнің", "көкеме", "көкемді"], paradigm: fixed("көке") },
      { forms: ["аппади"], paradigm: fixed("аппади") },
      { forms: ["әке", "әкем", "әкемнің", "әкеме"], paradigm: fixed("әке") },
    ],
  },
  {
    russian: [MAMA, MAT],
    own: [
      { forms: ["апа", "апы", "апе", "апу", "апой", "апам", "апамның", "апама"], paradigm: ["апа", "апы", "апе", "апу", "апой", "апе"] },
      { forms: ["омани"], paradigm: fixed("омани") },
      { forms: ["ене", "енем"], paradigm: fixed("ене") },
    ],
  },
  {
    russian: [BABUSHKA],
    own: [
      { forms: ["әже", "әжем", "әжемнің", "әжеме"], paradigm: fixed("әже") },
      { forms: ["хальмони"], paradigm: fixed("хальмони") },
      { forms: ["бабуся", "бабуси", "бабусе", "бабусю", "бабусей"], paradigm: ["бабуся", "бабуси", "бабусе", "бабусю", "бабусей", "бабусе"] },
    ],
  },
  {
    russian: [DEDUSHKA],
    own: [
      { forms: ["харабади"], paradigm: fixed("харабади") },
      { forms: ["ата", "атам"], paradigm: fixed("ата") },
    ],
  },
];

const lower = (s: string) => s.toLowerCase().replace(/ё/g, "е");
const TOKEN = /[\p{L}]+/gu;
function tokens(s: string): Set<string> {
  return new Set([...s.matchAll(TOKEN)].map((m) => lower(m[0])));
}
const withCase = (like: string, w: string) => (like[0] && like[0] !== like[0].toLowerCase() ? w[0]!.toUpperCase() + w.slice(1) : w);

/**
 * Слово родства рассказчика, которое редактор заменил на русское («Көке» → «Папа»), — вернуть. Только когда это
 * однозначно: в рассказе одно слово этой группы и ни одного русского («папа», «отец»), а в тексте нет ни одного
 * слова рассказчика и есть русское. Иначе (рассказчик сам говорит и «папа», и «көке») — не трогаем.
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
    let hit = false;
    out = out.replace(TOKEN, (w) => {
      const lw = lower(w);
      for (const p of g.russian) {
        const i = p.findIndex((f) => lower(f) === lw);
        if (i >= 0) {
          hit = true;
          return withCase(w, own.paradigm[i]!);
        }
      }
      return w;
    });
    if (hit) restored.push(own.paradigm[0]);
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
  return { text: out, fixed: fixedCount };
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
  ctx: { source: string; questions: string[]; people?: readonly string[]; /** история пункта «Жеті ата» (#547) */ ancestors?: boolean },
): { text_ru: string; title: string; quote: string | null; facts: AiOutput<"edit">["facts"]; notes: EditV2Notes } {
  const u = dropUnclear(out.text_ru);
  const k = keepKinship(u.text, ctx.source);
  const t = timeInWords(k.text, ctx.source);
  const y = yearsInText(t.text, ctx.source);
  const e = dropQuestionEcho(y.text, ctx.questions, ctx.source);
  const fixShort = (s: string) => yearsInText(timeInWords(keepKinship(s, ctx.source).text, ctx.source).text, ctx.source).text;
  const rawTitle = dropUnclearShort(out.title, "title") ?? out.title;
  const rawQuote = dropUnclearShort(out.quote, "quote");
  const n = splitNameLists(e.text || y.text, out.facts, ctx.people);
  const l = ladderStory(n.text, out.facts, ctx.people, ctx.ancestors);
  return {
    text_ru: l.text,
    title: fixShort(rawTitle),
    quote: rawQuote === null ? null : fixShort(rawQuote),
    facts: out.facts,
    notes: { unclear: u.dropped, kinship: k.restored, time: t.fixed, echo: e.dropped, years: y.fixed, names: n.split, ladders: l.ladders },
  };
}
