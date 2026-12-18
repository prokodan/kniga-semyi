// #447 (docs/v2/BOOK_ASSEMBLER.md §3.5, §3.8): ответ модели assemble → глава, и проверки главы КОДОМ, без доверия модели.
//   compose — части ответа → абзацы, порядок историй (#499: хронология, костяк — вторым ключом), подзаголовки (captionFor),
//             эпиграф и подзаголовок главы только из слов рассказчика; то, что можно исправить его же словами без ИИ,
//             исправляем («[неразборчиво]», слово родства, время цифрами, год — как сказан, вопрос интервьюера, связка
//             голосом ведущего «Теперь про…», слова порядка в лесенке, абзац-перечень имён делим по предложениям);
//   check   — факты (ничего не добавлено и ничего не потеряно), «Голос», длина, слова семьи, «Перечень имён» (#501: только
//             названные по имени), чистота, связки голосом ведущего, предложение, разорванное на части.
// Не прошло — замечание для ОДНОГО повтора (retry_note), потом глава отклоняется и семья видит истории, как сейчас.
// Чистые функции: их же вызывает eval (eval/assembler.ts).
//
// Л2b-2 (#1305, флаг book_any_lang): язык правил — третий аргумент compose / checkChapter (ChapterLang). Без него — «ru»,
// и всё работает как раньше на любом тексте (казахская глава #495 в проде тоже). С языком kk / ko / en / uk:
//   языконезависимое (числа и годы цифрами, имена из словаря и facts, длина, новые слова, «Голос», порядок, повторы,
//   разорванное предложение, скобки) — работает как есть; русское (морфология, годы и время словами, «папа» вместо
//   «көке», подписи пунктов костяка) — выключено с пометкой «Л2b-2: только ru» либо заменено аналогом из lang-rules.ts.
import { captionIn } from "@/lib/book/spine-captions";
import { captionFor, type StorytellerGender } from "@/content/questions/spine";
import type { AiOutput } from "@/lib/ai/types";
import { dropUnclear } from "@/lib/pipeline/asr";
import { dropQuestionEcho, keepKinship, timeInWords } from "@/lib/pipeline/edit-v2";
import { exactYearsRu, yearsAsSaid } from "@/lib/pipeline/years";
import { digitYears, FACT_SPLIT, foreignScriptWords, kinLost, kinSwaps, koHumblePronouns, koPoliteSentences, numeralDiff, rulesOf, UNCLEAR_ANY, type ChapterLang } from "./lang-rules";
import { ANCESTOR_CHAIN, chainLadder, isLadderBlock, isShortList, joinShortList, ladderStep, listLadder } from "./ladder";
import { dropAdjacent, mergeShort, SHORT_STORY_WORDS, splitGlued } from "./q1";
import { fold, hasAlias, nameFinder, namesMetric, splitParagraphs, splitSentences, tokens, voiceMetric, type VoiceMetric } from "./metrics";
import { HOME_WORDS, WEAK_STEMS, familyVocabulary, storyYear, familyWordsIn, homeNamings, isKinWord, looseNames, orderStories, peopleOf, personFinder, shortIds, sourceBlocks, spineItemOf, standardSwaps, type ChapterSource, type SourceStory } from "./source";

export { ladderStep };
export type { ChapterLang };

// ---------------- пороги ----------------
// Числа живут в спецификации ОТК (lib/otk/spec.ts → OTK_THRESHOLDS): сборщик в продукте и ворота eval берут их оттуда.
// Здесь — только имена, под которыми их знает код сборщика. Как подбирались — docs/DECISIONS.md 01.12 (#447, #498, #501)
// и 02.12 (#527): «Голос» 55 % (70 % отклонял связные главы с целыми фактами, пересказ — ≤ 40 %); связность 2,8 под
// оценщика gpt-5.4-mini (он строже Flash на ≈ 0,4 балла).
import { OTK_THRESHOLDS, otkThresholdsFor } from "@/lib/otk/spec";

/** «Голос»: доля предложений главы, почти дословно взятых из ответов рассказчика. */
export const VOICE_MIN: number = OTK_THRESHOLDS.voiceMin;
/** Длина главы к сумме историй (§3.5). Нижняя граница учитывает, что повторы одних фактов убираются. */
export const LENGTH_MIN: number = OTK_THRESHOLDS.lengthMin;
export const LENGTH_MAX: number = OTK_THRESHOLDS.lengthMax;
/** Новых (не из историй) слов-связок — не больше этой доли слов главы; имена, места и числа новыми быть не могут вовсе. */
export const NEW_WORDS_MAX: number = OTK_THRESHOLDS.newWordsMax;
/** «Перечень имён»: абзац с ≥ 3 новыми людьми главы — перечень (§3.8 «Люди»). */
export const NAMES_THRESHOLD: number = OTK_THRESHOLDS.namesThreshold;
/** Подзаголовки по пунктам костяка — в главах длиннее (§3.8 «Ритм»). */
export const CAPTION_MIN_WORDS: number = OTK_THRESHOLDS.captionMinWords;
/**
 * Оценщик «Связности» (рубрика): средняя пяти осей ниже — «не прошла». 2C-4: в сборке показ решает только попарное
 * сравнение lib/otk/pairwise.ts; рубрика — для eval и ОТК (диагностика). Сменится оценщик — порог подбирать заново.
 */
export const COHERENCE_MIN: number = OTK_THRESHOLDS.coherenceMin;

// ---------------- глава ----------------

export interface ChapterParagraph {
  text: string;
  /** «Лесенка» предков: строки через перевод строки */
  ladder: boolean;
  /** stories.id, из которых абзац */
  stories: string[];
}

export interface ChapterCaption {
  /** Номер абзаца (с 0), перед которым стоит подзаголовок */
  paragraph: number;
  text: string;
  /** Пункт костяка: R3 */
  item: string;
}

export interface Composed {
  /** Абзацы через пустую строку; лесенка — абзац со строками через одиночный перевод строки */
  text: string;
  paragraphs: ChapterParagraph[];
  captions: ChapterCaption[];
  epigraph: string;
  subtitle: string;
  /** Порядок историй в главе (stories.id) */
  storyOrder: string[];
  /** Что исправлено без ИИ */
  fixed: string[];
  /** Истории, которых нет ни в одной части ответа */
  missingStories: string[];
}

/** Служебные слова связок: их появление в главе — не «новое содержание». */
const CONNECTIVES = new Set(
  "потом тогда когда после позже раньше сначала затем тоже также только просто очень были была было будет этот этого этом этой этих того тому такой такая такие который которая которые которых звали зовут жили жила жил помню помнится говорила говорил рассказывала рассказывал рассказала рассказал тогда-то вместе всегда никогда иногда часто однажды сейчас теперь тогдашний наши наша наше нашей нашего моей моего моему моих свой своя свои своей своих него неё них ними нему если чтобы потому поэтому затем всего всех этого-то между около через перед возле рядом здесь туда оттуда домой лет года году годы годах"
    .split(/\s+/)
    .map((w) => fold(w).slice(0, 5)),
);

const slice5 = (token: string) => token.slice(0, 5);
const norm = (s: string) => fold(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const wordCount = (s: string) => tokens(s).length;
const BASE_FORM: Record<string, string> = { апам: "апа", көкем: "көке", анам: "ана", әкем: "әке", әжем: "әже", атам: "ата" };

/** Слово рассказчика для подписи пункта «Мама» / «Папа»: «Апа», «Көке» (§3.8), если оно звучит в историях пункта. */
function homeWord(caption: string, texts: string[]): string | undefined {
  const group = caption === "Мама" ? HOME_WORDS.mother : caption === "Папа" ? HOME_WORDS.father : null;
  if (!group) return undefined;
  const counts = new Map<string, number>();
  for (const t of texts.join(" ").toLowerCase().match(/[\p{L}]+/gu) ?? []) {
    if (!(group as readonly string[]).includes(t)) continue;
    const base = BASE_FORM[t] ?? t;
    counts.set(base, (counts.get(base) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

// ---------------- связка голосом ведущего (#483: «Теперь про нағашы:») ----------------

/** Объявление темы с продолжением: «Теперь про нағашы: под Талдықорғаном жили.», «Что касается школы, то…» */
const ANNOUNCE_PREFIX = [
  /^(?:а\s+)?(?:теперь|дальше|далее)\s+(?:расскажу\s+|скажу\s+)?(?:про|о|об|обо)\s+(?:[\p{L}-]+\s*){1,4}\s*[:—–]\s*/iu,
  /^что\s+касается\s+(?:[\p{L}-]+\s*){1,4},\s*(?:то\s+)?/iu,
];
/** Объявление темы отдельной фразой: «Теперь про нағашы.», «Перейдём к школе.» */
const ANNOUNCE_WHOLE = [
  /^(?:а\s+)?(?:теперь|далее)\s+(?:расскажу\s+|скажу\s+)?(?:про|о|об|обо)\s+(?:[\p{L}-]+\s*){1,4}[.!…]?$/iu,
  /^(?:перейд[её]м\s+к|поговорим\s+(?:про|о|об|обо))\s+(?:[\p{L}-]+\s*){1,4}[.!…:]?$/iu,
];
/** Что считаем голосом ведущего при проверке (шире, чем умеем чинить). */
const ANNOUNCE_ANY = /^(?:а\s+)?(?:теперь|далее)\s+(?:\p{L}+\s+)?(?:про|о|об|обо)\s|^(?:перейд[её]м\s+к|поговорим\s+(?:про|о|об)|что\s+касается)\s/iu;

const normText = (s: string) => fold(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/**
 * Фраза — слова самого рассказчика: почти дословно есть в его историях или ответах (мерка «Голоса»); короткая (до трёх
 * слов) — дословно. «А сейчас о нём мало кто помнит.» при сказанном «Сейчас о нём мало кто помнит.» — его слова, а не
 * объявление темы: такие фразы не трогаем и голосом ведущего не считаем.
 */
function saidByNarrator(sentence: string, sources: string[], stem?: (token: string) => string): boolean {
  const v = voiceMetric(sentence, sources, stem);
  if (v.sentences > 0) return v.verbatim > 0;
  const src = normText(sources.join("\n"));
  return src.includes(normText(sentence));
}

/** Фразы главы, которые звучат голосом ведущего («Теперь про…»), а не рассказчика; сказанное самим рассказчиком — не в счёт. */
export function announcerSentences(text: string, sourceText: string, lang: ChapterLang = "ru"): string[] {
  const sources = [sourceText];
  // Л2b-2: у kk / ko / en / uk — объявление темы на своём языке (lang-rules.ts); русское выражение на них не сработает
  const announce = rulesOf(lang)?.announce ?? ANNOUNCE_ANY;
  return splitParagraphs(text)
    .flatMap(splitSentences)
    .filter((sentence) => announce.test(sentence.trim()) && !saidByNarrator(sentence.trim(), sources, rulesOf(lang)?.stemOf));
}

/**
 * Связка голосом ведущего → слова рассказчика, без ИИ. «Теперь про нағашы: под Талдықорғаном жили.» → фраза истории,
 * из которой взят остаток («Нағашы мои под Талдықорғаном жили.»); такой фразы нет — остаётся остаток с заглавной буквы.
 * Объявление отдельной фразой («Теперь про нағашы.») выпадает. Если рассказчик сам так сказал — не трогаем.
 */
function dropAnnouncers(paragraph: string, storySentences: string[], sources: string[], chapterNorm: () => string): { text: string; fixed: number } {
  let fixed = 0;
  const out: string[] = [];
  for (const sentence of splitSentences(paragraph)) {
    const t = sentence.trim();
    const whole = ANNOUNCE_WHOLE.some((re) => re.test(t));
    const prefix = whole ? undefined : ANNOUNCE_PREFIX.map((re) => re.exec(t)?.[0]).find(Boolean);
    if ((!whole && !prefix) || saidByNarrator(t, sources)) {
      out.push(sentence);
      continue;
    }
    fixed += 1;
    if (whole) continue;
    const rest = t.slice(prefix!.length).trim();
    if (!rest) continue;
    const need = tokens(rest).map((w) => w.slice(0, 5));
    // фраза истории, из которой взят остаток: все его слова (по основе) в ней есть, и её самой в главе ещё нет
    const best = storySentences
      .map((x) => ({ x, have: new Set(tokens(x).map((w) => w.slice(0, 5))) }))
      .filter(({ x, have }) => need.length >= 2 && need.filter((w) => have.has(w)).length / need.length >= 0.8 && tokens(x).length <= need.length + 6 && !chapterNorm().includes(normText(x)))
      .sort((a, b) => tokens(a.x).length - tokens(b.x).length)[0];
    out.push(best ? best.x : rest[0]!.toUpperCase() + rest.slice(1));
  }
  return { text: out.join(" "), fixed };
}

// ---------------- предложение, разорванное на части (#483: «переставлять можно только целые предложения») ----------------

/**
 * Предложения историй, которые в главе разорваны: целиком предложения нет, а два его куска (от трёх слов каждый) стоят
 * в разных местах главы (не соседними фразами). Соседние куски — это «точка вместо запятой», так можно; кусок, унесённый
 * от своего начала, теряет смысл («Рассказала әже Бибігүл.» без того, о чём рассказала).
 */
export function tornSentences(storyTexts: string[], paragraphs: { text: string; ladder?: boolean }[]): string[] {
  const chapter: string[][] = [];
  for (const p of paragraphs) for (const sentence of p.ladder ? [p.text] : splitSentences(p.text)) chapter.push(p.ladder ? [] : tokens(sentence));
  const whole = normText(paragraphs.map((p) => p.text).join(" "));
  const isRun = (part: string[], full: string[]) => {
    for (let i = 0; i + part.length <= full.length; i++) if (part.every((w, j) => w === full[i + j])) return true;
    return false;
  };
  const torn: string[] = [];
  for (const sentence of storyTexts.flatMap((t) => splitParagraphs(t)).flatMap(splitSentences)) {
    const full = tokens(sentence);
    if (full.length < 6 || whole.includes(normText(sentence))) continue;
    const at = chapter.map((c, i) => (c.length >= 3 && c.length < full.length && isRun(c, full) ? i : -1)).filter((i) => i >= 0);
    if (at.length >= 2 && at[at.length - 1]! - at[0]! >= 2) torn.push(sentence.trim());
  }
  return [...new Set(torn)];
}

// ---------------- абзац без подлежащего (#531 п. 1) ----------------

const SUBJECT_WORDS = new Set("я мы он она оно они ты вы это то тот та те кто все каждый никто мне меня нам нас него нее них ему ей им".split(" "));
const LEAD_WORDS = new Set("всегда никогда часто иногда редко еще тоже потом сначала не и а но так очень".split(" "));
const ADJECTIVE_END = /(ий|ый|ой|ая|яя|ое|ее|ые|ие)$/;
const PAST_VERB_END = /(л|ла|ло|ли|лся|лась|лось|лись)$/;

/**
 * Фраза начинается без того, кто действует: «Тихий, высокий, сетку никогда не надевал, пчёлы его не трогали.»,
 * «Всегда плакала.» В истории её понимают по соседней фразе; отдельным абзацем она теряет подлежащее. Признак: в первых
 * пяти словах нет ни местоимения, ни человека (имя, слово родства, слово с заглавной буквы не в начале), а фраза
 * начинается перечнем прилагательных («Тихий, высокий, …») или глаголом прошедшего времени (после «всегда / никогда / не»).
 */
export function startsWithoutSubject(sentence: string, people: readonly (readonly string[])[] = []): boolean {
  const raw = sentence.trim().match(/[\p{L}]+(?:-[\p{L}]+)?/gu) ?? [];
  if (!raw.length) return false;
  const toks = raw.map((w) => fold(w));
  const head = toks.slice(0, 5);
  const named = head.some((t, i) => SUBJECT_WORDS.has(t) || isKinWord(raw[i]!) || (i > 0 && /^\p{Lu}/u.test(raw[i]!)) || people.some((aliases) => aliases.some((a) => hasAlias([t], a))));
  if (named) return false;
  if (toks[0]!.length >= 4 && ADJECTIVE_END.test(toks[0]!) && new RegExp(`^\\s*${raw[0]},`, "u").test(sentence)) return true;
  let i = 0;
  while (i < 2 && i < toks.length - 1 && LEAD_WORDS.has(toks[i]!)) i += 1;
  return toks[i]!.length >= 4 && PAST_VERB_END.test(toks[i]!);
}

/**
 * #531 п. 1: абзац, который начинается фразой без подлежащего, приклеиваем к предыдущему абзацу ТОЙ ЖЕ истории — там
 * стоит фраза, по которой понятно, о ком речь. Слова не меняются; лесенку и абзац другой истории не трогаем.
 */
export function glueSubjectless(paragraphs: ChapterParagraph[], people: readonly (readonly string[])[]): { paragraphs: ChapterParagraph[]; glued: number } {
  const out: ChapterParagraph[] = [];
  let glued = 0;
  for (const p of paragraphs) {
    const prev = out.at(-1);
    const first = p.ladder ? "" : (splitSentences(p.text)[0] ?? "");
    if (prev && !prev.ladder && !p.ladder && prev.stories[0] === p.stories[0] && startsWithoutSubject(first, people)) {
      out[out.length - 1] = { ...prev, text: `${prev.text} ${p.text}` };
      glued += 1;
    } else out.push(p);
  }
  return { paragraphs: out, glued };
}

// ---------------- «әже Бибігүл» трижды (#531 п. 3) ----------------

/**
 * Полное называние «слово родства + имя» («әже Бибігүл») остаётся при первом упоминании в главе; дальше — так, как
 * рассказчик зовёт этого человека и сам, без имени («әже»). Только для пар из homeNamings (слово родства стоит с одним
 * именем, и рассказчик говорит его и отдельно) и только если полное называние встречается в главе от трёх раз: два
 * раза — не повтор, а речь рассказчика. Лесенку не трогаем. Имя из главы не пропадает — первое упоминание полное.
 */
export function shortenRepeatedNamings(paragraphs: ChapterParagraph[], namings: readonly { role: string; name: string }[]): { paragraphs: ChapterParagraph[]; shortened: number } {
  let shortened = 0;
  let out = paragraphs;
  for (const { role, name } of namings) {
    // «әже Бибігүл», «бабки Пелагеи»: слово родства, за ним имя (основа без последней буквы — падежи)
    const stem = name.length > 4 ? name.slice(0, name.length - 1) : name;
    const re = new RegExp(`(?<![\\p{L}])(${role})\\s+(\\p{Lu}[\\p{L}]+)(?![\\p{L}-])`, "giu");
    const isIt = (n: string) => fold(n).startsWith(stem) && fold(n).length <= name.length + 3;
    const total = out.filter((p) => !p.ladder).reduce((n, p) => n + [...p.text.matchAll(re)].filter((m) => isIt(m[2]!)).length, 0);
    if (total < 3) continue;
    let seen = 0;
    out = out.map((p) => {
      if (p.ladder) return p;
      const text = p.text.replace(re, (m, r: string, n: string) => {
        if (!isIt(n)) return m;
        seen += 1;
        if (seen === 1) return m;
        shortened += 1;
        return r;
      });
      return text === p.text ? p : { ...p, text };
    });
  }
  return { paragraphs: out, shortened };
}

// ---------------- один факт о человеке другими словами (#571) ----------------

/** Вид факта о человеке — по глаголу фразы (слова уже без «ё» и казахских букв — fold). */
const FACT_KINDS: readonly { kind: string; verb: RegExp }[] = [
  { kind: "work", verb: /^(работа|прорабо|отрабо|трудил|служил)/ },
  { kind: "home", verb: /^(жил|жила|жили|прожил|прожила|прожили)$/ },
  { kind: "birth", verb: /^(родил|рожден)/ },
  { kind: "death", verb: /^(умер|умерл|погиб|сконча)/ },
  { kind: "wedding", verb: /^(женил|пожени|замуж|свадьб)/ },
  { kind: "move", verb: /^(переех|приех|уехал|пересел)/ },
];

/**
 * Слова одного дела: дело названо одним словом («шофёром») — и о том же деле рассказано подробно («на полуторке, зерно
 * возил»). Без модели пересказ не узнать, поэтому список короткий и только из очевидных пар «профессия ↔ её орудие,
 * место, действие»; дела вне списка код не трогает — о них модели говорит подсказка repeats во входе assemble. Место
 * работы («в колхозе») — не название дела: «на ферму, дояркой» его не заменяет.
 */
const TRADES: readonly { name: RegExp; told: RegExp }[] = [
  { name: /^(шофер|водител)/, told: /^(полуторк|грузовик|машин|автобаз|возил|рейс|баранк)/ },
  { name: /^доярк/, told: /^(ферм|коров|доил|молок)/ },
  { name: /^(тракторист|механизатор|комбайнер)/, told: /^(трактор|комбайн|пахал|сеял)/ },
  { name: /^(учител|педагог|преподавател)/, told: /^(школ|урок|класс|ученик|учениц|преподава)/ },
  { name: /^кузнец/, told: /^(кузн|ковал|подков|молот)/ },
  { name: /^(пчеловод|пасечник)/, told: /^(пчел|улей|улья|ульев|пасек|соты)/ },
  { name: /^(бухгалтер|счетовод)/, told: /^(счет|контор|ведомост)/ },
  { name: /^(шахтер|горняк)/, told: /^(шахт|забо[йе]|уголь|угля)/ },
  { name: /^(врач|доктор|фельдшер|медсестр)/, told: /^(больниц|лечил|госпитал|медпункт|роддом|поликлиник)/ },
  { name: /^(повар|кухарк)/, told: /^(столов|готовил|варил|кухн)/ },
  { name: /^(чабан|пастух)/, told: /^(отар|овец|овцы|пасл|жайлау|стад)/ },
  { name: /^(машинист|железнодорожник)/, told: /^(паровоз|тепловоз|депо|поезд|станци)/ },
  { name: /^(портних|шве[яию])/, told: /^(шила|шил|машинк|ателье|кроил)/ },
  { name: /^(продав|завмаг)/, told: /^(магазин|прилав|торгов|лавк)/ },
];

const NARRATOR = new Set(["я", "мы"]);
/** Отрицание меняет факт на обратный («шофёром не работал») — такую фразу повтором не считаем и подробной не берём. */
const NEGATION = new Set(["не", "ни", "нет", "никогда", "никто", "нигде", "некогда"]);
const negated = (toks: string[]) => toks.some((t) => NEGATION.has(t));
const CLAUSE_LEAD = /^(?:а|и|но|да)\s+/iu;
/** Род человека по слову, которым его зовёт рассказчик, — чтобы поставить его же глагол в нужной форме («апа … работала»). */
const FEMININE = new Set<string>([...HOME_WORDS.mother, ...HOME_WORDS.grandmother, "мама", "мать", "бабушка", "бабка", "баба", "сестра", "тётя", "тетя", "жена", "дочь", "дочка", "апай", "тәте", "жеңге"].map((w) => fold(w)));
const MASCULINE = new Set<string>([...HOME_WORDS.father, ...HOME_WORDS.grandfather, "папа", "отец", "дед", "дедушка", "деда", "брат", "дядя", "муж", "сын", "аға", "ағай"].map((w) => fold(w)));

/** Глагол прошедшего времени в роде человека: «работал» → «работала» (ж.), «трудилась» → «трудился» (м.). Не умеем — null. */
function verbFor(verb: string, gender: "f" | "m"): string | null {
  const m = /^(.+л)(а|и|о)?(с[ья])?$/u.exec(verb);
  if (!m) return null;
  const reflexive = Boolean(m[3]);
  return gender === "f" ? `${m[1]}а${reflexive ? "сь" : ""}` : `${m[1]}${reflexive ? "ся" : ""}`;
}

interface ToldSentence {
  /** Номер абзаца и фразы в нём */
  pi: number;
  si: number;
  story: string;
  text: string;
  toks: string[];
  /** О ком фраза (personFinder); у фразы без подлежащего — тот, о ком была предыдущая фраза той же истории */
  who: Set<string>;
  inherited: boolean;
}

/**
 * #571 — один факт о человеке сказан дважды РАЗНЫМИ словами в двух историях главы: «Көке мой шофёром работал, апа в
 * колхозе.» в рассказе о рождении и «Көке на полуторке работал, зерно возил.» в рассказе об отце. Дословный повтор и
 * повтор теми же словами убирают правила выше (#547); здесь — пересказ. Уходит БЕДНОЕ упоминание (о человеке — одно
 * слово дела), подробное остаётся — где бы в главе они ни стояли. Фраза делится на части по людям («көке …, апа …»);
 * часть — повтор, если в другой истории о том же сказано подробнее:
 *   — тот же человек (имя или домашнее обращение) и тот же вид факта — по глаголу: работа, где жили, рождение, смерть,
 *     свадьба, переезд (у части без глагола — «апа в колхозе» — глагол предыдущей части);
 *   — каждое значимое слово части есть в подробной фразе или это название дела, о котором она рассказывает
 *     (TRADES: «шофёром» ↔ «на полуторке… возил»), и подробная фраза богаче по содержанию.
 * Все части — повторы: фраза выпадает. Повтор — только часть: она уходит, остальные остаются фразой; части без глагола
 * возвращается глагол рассказчика из той же фразы в роде человека («Апа в колхозе работала.») — род знаем только по
 * слову родства, иначе фразу не трогаем. Как в #547, фраза остаётся, если следующая фраза истории на неё опирается.
 * И ничего не теряется: после правки в главе те же имена, места, годы и числа (lostFacts), те же слова семьи, длина не
 * ниже порога — иначе правки нет (о повторе модели говорит подсказка repeats).
 */
export function dropRetold(
  paragraphs: ChapterParagraph[],
  src: Pick<ChapterSource, "stories" | "entities" | "birthYear">,
  leans: (next: string | undefined) => boolean,
): { paragraphs: ChapterParagraph[]; dropped: string[] } {
  const ordered = orderStories(src.stories, src.birthYear);
  const { who, isWho } = personFinder(peopleOf(src));
  const kindOf = (toks: string[]) => FACT_KINDS.find((k) => toks.some((t) => k.verb.test(t)))?.kind ?? null;
  const isKindVerb = (t: string) => FACT_KINDS.some((k) => k.verb.test(t));
  const contentOf = (toks: string[]) => toks.filter((t) => t.length >= 4 && !isWho(t) && !isKindVerb(t) && !WEAK_STEMS.has(t.slice(0, 5)) && !CONNECTIVES.has(t.slice(0, 5)));
  const stemSet = (words: string[]) => new Set(words.map((x) => x.slice(0, 5)));
  const hasVerb = (toks: string[]) => toks.some((t) => t.length >= 4 && PAST_VERB_END.test(t));

  const all: ToldSentence[] = [];
  let last: { story: string; who: Set<string> } | null = null;
  paragraphs.forEach((p, pi) => {
    if (p.ladder) return;
    const story = p.stories[0] ?? "";
    splitSentences(p.text).forEach((text, si) => {
      const toks = tokens(text);
      const own = who(toks);
      const narrator = toks.some((t) => NARRATOR.has(t));
      const inherit = own.size === 0 && !narrator && last !== null && last.story === story;
      all.push({ pi, si, story, text, toks, who: inherit ? last!.who : own, inherited: inherit });
      if (own.size) last = { story, who: own };
      else if (narrator || !last || last.story !== story) last = null;
    });
  });

  // глава с правками: фраза → null (убрана) или новый текст
  const edits = new Map<ToldSentence, string | null>();
  const render = (extra?: [ToldSentence, string | null]) => {
    const at = (pi: number, si: number) => all.find((x) => x.pi === pi && x.si === si);
    return paragraphs
      .map((p, pi) => {
        if (p.ladder) return p;
        const kept = splitSentences(p.text).flatMap((sentence, si) => {
          const s = at(pi, si);
          const edit = s && extra && extra[0] === s ? extra[1] : s && edits.has(s) ? edits.get(s)! : sentence;
          return edit === null ? [] : [edit];
        });
        return { ...p, text: kept.join(" ") };
      })
      .filter((p) => p.text.trim());
  };
  const textOf = (ps: ChapterParagraph[]) => ps.map((p) => p.text).join("\n\n");
  const vocabulary = familyVocabulary(src);
  const sourceWords = wordCount(ordered.map((s) => s.text).join("\n\n"));
  const safe = (s: ToldSentence, edit: string | null) => {
    const before = textOf(render());
    const after = textOf(render([s, edit]));
    // F2: сравниваем сами потери, а не их число — правка не должна терять имя, даже если другая «потеря» при этом ушла
    const lostBefore = new Set(lostFacts(ordered, before));
    if (lostFacts(ordered, after).some((x) => !lostBefore.has(x))) return false;
    if (familyWordsIn(after, vocabulary).size < familyWordsIn(before, vocabulary).size) return false;
    return !sourceWords || wordCount(after) / sourceWords >= LENGTH_MIN || wordCount(before) / sourceWords < LENGTH_MIN;
  };

  const keepers = new Set<ToldSentence>();
  const dropped: string[] = [];
  for (const s of all) {
    if (s.inherited || s.toks.length < 3 || keepers.has(s)) continue;
    // части фразы — по людям: «Көке мой шофёром работал» + «апа в колхозе»; кусок без человека — к предыдущей части
    const clauses: { raw: string; toks: string[]; who: Set<string> }[] = [];
    for (const chunk of s.text.replace(/[.!?…]+$/u, "").split(/[,;]\s+/)) {
      const toks = tokens(chunk.replace(CLAUSE_LEAD, ""));
      const w = who(toks);
      if (w.size || !clauses.length) clauses.push({ raw: chunk.trim(), toks, who: w });
      else {
        const prev = clauses[clauses.length - 1]!;
        prev.raw = `${prev.raw}, ${chunk.trim()}`;
        prev.toks.push(...toks);
      }
    }
    if (clauses.some((c) => c.who.size === 0)) continue;
    const used: ToldSentence[] = [];
    let kind: string | null = null;
    let verb: string | null = null;
    const parts = clauses.map((c) => {
      const own = kindOf(c.toks);
      const gapped = !own && !hasVerb(c.toks);
      // «апа в колхозе» — глагола нет: тот же, что у предыдущей части фразы («работал»)
      kind = own ?? (gapped ? kind : null);
      if (own) verb = (c.raw.match(/[\p{L}]+/gu) ?? []).find((w) => FACT_KINDS.some((k) => k.kind === own && k.verb.test(fold(w)))) ?? null;
      const content = contentOf(c.toks);
      const k = kind;
      const fuller =
        k && content.length && !negated(c.toks)
          ? all.find((t) => {
              if (t === s || t.story === s.story || edits.has(t) || negated(t.toks)) return false;
              if (![...c.who].some((x) => t.who.has(x))) return false;
              const verbs = t.toks.filter((x) => FACT_KINDS.some((f) => f.kind === k && f.verb.test(x)));
              // у фразы без подлежащего человек — по соседней фразе: «работали» (все) к одному человеку не относим
              if (!verbs.length || (t.inherited && verbs.every((x) => x.endsWith("ли")))) return false;
              const stems = stemSet(t.toks);
              // слова дела — в той же части фразы, что и глагол («на полуторке работал»), или в части без своего человека
              // сразу за ней («…, зерно возил»): «на машине приехал, а работал уже бригадиром» — не о деле шофёра
              const chunks = t.text.split(/[,;]\s+/).map((x) => tokens(x));
              const at = chunks.findIndex((ch) => ch.some((x) => verbs.includes(x)));
              const near = [...(chunks[at] ?? []), ...(chunks[at + 1] && who(chunks[at + 1]!).size === 0 && !chunks[at + 1]!.some((x) => NARRATOR.has(x)) ? chunks[at + 1]! : [])];
              const told = (word: string) => TRADES.some((tr) => tr.name.test(word) && near.some((x) => tr.told.test(x)));
              return content.every((word) => stems.has(word.slice(0, 5)) || told(word)) && stemSet(contentOf(t.toks)).size > stemSet(content).size;
            })
          : undefined;
      if (fuller) used.push(fuller);
      return { c, gapped, verb, repeat: Boolean(fuller) };
    });
    if (!parts.some((x) => x.repeat)) continue;
    // что остаётся от фразы: части-не-повторы; части без глагола — глагол рассказчика в роде человека
    let edit: string | null = null;
    const rest = parts.filter((x) => !x.repeat);
    if (rest.length) {
      const kept: string[] = [];
      for (const x of rest) {
        if (!x.gapped) {
          kept.push(x.c.raw);
          continue;
        }
        const gender = x.c.toks.some((t) => FEMININE.has(t)) ? "f" : x.c.toks.some((t) => MASCULINE.has(t)) ? "m" : null;
        const v = gender && x.verb ? verbFor(x.verb, gender) : null;
        if (!v) break;
        kept.push(`${x.c.raw} ${v}`);
      }
      if (kept.length !== rest.length) continue;
      const joined = kept.join(", ").replace(CLAUSE_LEAD, "");
      edit = `${joined[0]!.toUpperCase()}${joined.slice(1)}${/[.!?…]+$/u.exec(s.text)?.[0] ?? "."}`;
    }
    const here = all.filter((x) => x.pi === s.pi);
    const after = paragraphs[s.pi + 1];
    const next = here.find((x) => x.si === s.si + 1)?.text ?? (after && !after.ladder && after.stories[0] === s.story ? splitSentences(after.text)[0] : undefined);
    if (leans(next) || !safe(s, edit)) continue;
    edits.set(s, edit);
    dropped.push(edit === null ? s.text : `${s.text} → ${edit}`);
    for (const t of used) keepers.add(t);
  }
  return edits.size ? { paragraphs: render(), dropped } : { paragraphs, dropped: [] };
}

/** Абзац, где появляются ≥ 3 новых человека, делим по предложениям: третий новый человек начинает новый абзац. */
function splitCrowded(
  paragraphs: ChapterParagraph[],
  people: string[][],
  /** Абзац — из истории о предках (пункт костяка «Жеті ата»): цепочку в одном предложении раскладываем лесенкой */
  isAncestors: (p: ChapterParagraph) => boolean,
): { paragraphs: ChapterParagraph[]; split: number; ladders: number } {
  const seen = new Set<number>();
  const out: ChapterParagraph[] = [];
  let split = 0;
  let ladders = 0;
  // #750: имя — у слова с заглавной буквы («светлая ему память» — не «Света»), как в метрике «Перечень имён»
  const hasPerson = (text: string) => {
    const found = nameFinder(text);
    return people.filter((aliases) => aliases.some(found)).length;
  };
  const ladderOf = (sentence: string) => chainLadder(sentence, hasPerson);
  const fresh = (text: string, mark: boolean) => {
    const found = nameFinder(text);
    const idx: number[] = [];
    people.forEach((aliases, i) => {
      if (!seen.has(i) && aliases.some(found)) idx.push(i);
    });
    if (mark) for (const i of idx) seen.add(i);
    return idx;
  };
  for (const p of paragraphs) {
    if (p.ladder) {
      fresh(p.text, true); // предки лесенки дальше не «новые»
      out.push(p);
      continue;
    }
    if (fresh(p.text, false).length < NAMES_THRESHOLD) {
      fresh(p.text, true);
      out.push(p);
      continue;
    }
    let cur: string[] = [];
    let curNew = 0;
    for (const s of splitSentences(p.text)) {
      const n = fresh(s, false).length;
      // #616: не предки, а фраза-перечень родных («родители, Серёга старший, потом Валька и бабка Пелагея») — тоже
      // строками: три новых человека в одном предложении между предложениями не разделить
      const steps = n >= NAMES_THRESHOLD ? ((isAncestors(p) || ANCESTOR_CHAIN.test(s) ? ladderOf(s) : null) ?? listLadder(s, hasPerson)) : null;
      if (steps) {
        // цепочка предков в одном предложении — лесенка словами рассказчика (§3.8), а не абзац-перечень
        if (steps.head) cur.push(steps.head);
        if (cur.length) out.push({ ...p, text: cur.join(" ") });
        out.push({ ...p, text: steps.lines.join("\n"), ladder: true });
        ladders += 1;
        fresh(s, true);
        cur = [];
        curNew = 0;
        continue;
      }
      // находка Данила 04.12: короткое перечисление внутри фразы («Нас четверо: Валя, старшая, я, Коля, Люба») остаётся
      // фразой на своём месте — не столбик и не повод делить абзац; её люди дальше не новые
      if (n >= NAMES_THRESHOLD && isShortList(s, hasPerson)) {
        fresh(s, true);
        cur.push(s);
        continue;
      }
      if (cur.length && curNew + n >= NAMES_THRESHOLD) {
        out.push({ ...p, text: cur.join(" ") });
        split += 1;
        cur = [];
        curNew = 0;
      }
      fresh(s, true);
      cur.push(s);
      curNew += n;
    }
    if (cur.length) out.push({ ...p, text: cur.join(" ") });
  }
  return { paragraphs: out, split, ladders };
}


/** Ответ модели → глава. Ничего не дописывает: только раскладывает части и чистит то, чего в главе быть не должно. */
export function compose(src: ChapterSource, out: AiOutput<"assemble">, lang: ChapterLang = "ru"): Composed {
  // Л2b-2: rules = null — русские правила (и вызов без языка: как до Л2b-2 на любом тексте)
  const rules = rulesOf(lang);
  const ru = !rules;
  const stemOf = rules?.stemOf ?? slice5;
  const connectives = rules?.connectives ?? CONNECTIVES;
  const ordered = orderStories(src.stories, src.birthYear);
  const ids = shortIds(ordered);
  const real = new Map([...ids.entries()].map(([id, short]) => [short, id]));
  const sourceText = ordered.map((s) => s.text).join("\n\n");
  const answersText = ordered.flatMap((s) => s.answers).join("\n\n");
  const questions = ordered.flatMap((s) => [s.question, ...s.followups.map((f) => f.question)]);
  const fixed: string[] = [];

  // 1. части → с настоящими id; часть без известной истории — к предыдущей
  let parts = out.parts.map((p) => ({ ...p, stories: p.stories.map((s) => real.get(s.trim())).filter((s): s is string => !!s) }));
  parts.forEach((p, i) => {
    if (!p.stories.length) p.stories = i > 0 ? [...parts[i - 1]!.stories] : ordered[0] ? [ordered[0].id] : [];
  });
  parts = parts.filter((p) => p.stories.length && p.text.trim());

  // 2. порядок историй главы (#499: хронология по годам, костяк — вторым ключом; orderStories): части идут в порядке своих
  // историй, внутри истории порядок частей — как у модели
  const byId = new Map(src.stories.map((s) => [s.id, s]));
  const place = new Map(ordered.map((s, i) => [s.id, i]));
  // у части с несколькими историями главная — первая в списке (связка-переход относится к истории, которую продолжает)
  const itemOrder = (p: { stories: string[] }) => place.get(p.stories[0]!) ?? Number.MAX_SAFE_INTEGER;
  const sorted = parts.map((p, i) => ({ p, i })).sort((a, b) => itemOrder(a.p) - itemOrder(b.p) || a.i - b.i);
  if (sorted.some((x, i) => x.i !== i)) fixed.push("порядок частей приведён к порядку историй");
  parts = sorted.map((x) => x.p);

  // 3. абзацы; чистка словами рассказчика
  let paragraphs: ChapterParagraph[] = [];
  let unclear = 0;
  let time = 0;
  let echo = 0;
  let years = 0;
  let ladderWords = 0;
  const kin = new Set<string>();
  for (const p of parts) {
    if (p.ladder) {
      const lines = p.text
        .split(/\n+/)
        .map((l) => l.replace(/^\s*(?:[-–—•*↳>]|\d+[.)])\s+/, "").trim())
        .filter(Boolean);
      // ступенька лесенки — короткая строка из одной фразы; проза, попавшая в лесенку («Дальше забыла, стыдно. Жалайыр мы…»),
      // выходит из неё обычным абзацем
      const isStep = (l: string) => wordCount(l) <= 12 && !/[.!?…]\s+\S/.test(l);
      // #531 п. 2: строка-заголовок («Жеті ата я пятерых помню:») — слова рассказчика о цепочке, а не предок: она короткая
      // и раньше считалась первой ступенькой. Заголовок — строка до первой ступеньки, которая кончается двоеточием или
      // сказана от «я» без тире («Ахмет — мой көке» — ступенька).
      const firstPersonLine = rules?.ladderHeader ?? /(?<![\p{L}])(я|мне|помню|знаю)(?![\p{L}])/iu;
      const isHeader = (l: string) => /[:：]$/.test(l.trim()) || (!/[—–]/.test(l) && firstPersonLine.test(l));
      let headers = 0;
      while (lines.length - headers > 3 && isHeader(lines[headers]!)) headers += 1;
      const headerLines = lines.splice(0, headers);
      if (headerLines.length) {
        paragraphs.push({ text: headerLines.join(" "), ladder: false, stories: p.stories });
        fixed.push("заголовок лесенки вынесен из неё абзацем");
      }
      const first = lines.findIndex(isStep);
      let last = first;
      while (last >= 0 && last + 1 < lines.length && isStep(lines[last + 1]!)) last += 1;
      if (first >= 0 && last - first + 1 >= 3) {
        const head = lines.slice(0, first).join(" ");
        const tail = lines.slice(last + 1).join(" ");
        if (head) paragraphs.push({ text: head, ladder: false, stories: p.stories });
        const steps = lines.slice(first, last + 1);
        const clean = steps.map(ladderStep);
        if (clean.some((l, i) => l !== steps[i]!.replace(/[.;,]$/, "").trim())) ladderWords += 1;
        paragraphs.push({ text: clean.join("\n"), ladder: true, stories: p.stories });
        if (tail) paragraphs.push({ text: tail, ladder: false, stories: p.stories });
        if (head || tail) fixed.push("проза вынесена из лесенки отдельным абзацем");
        continue;
      }
    }
    let text = p.text.replace(/^#{1,6}\s.*$/gm, "").trim();
    const u = dropUnclear(text);
    unclear += u.dropped;
    // Л2b-2: только ru — возврат слова родства («папа» → «көке»), время суток и год словами разбирают русскую речь
    // (lib/pipeline/edit-v2.ts, years.ts). У kk / ko / en / uk правки нет: замену слова родства и числа, записанные не так,
    // как сказаны, ловит проверка (kinSwaps, numeralDiff, «числа, которых нет в историях») и уходит модели замечанием.
    const k = ru ? keepKinship(u.text, answersText) : { text: u.text, restored: [] as string[] };
    k.restored.forEach((w) => kin.add(w));
    const t = ru ? timeInWords(k.text, answersText) : { text: k.text, fixed: 0 };
    time += t.fixed;
    // #496: сокращение года — как в историях («в сорок третьем»), даже если модель записала его цифрами
    const y = ru ? yearsAsSaid(t.text, sourceText) : { text: t.text, fixed: 0 };
    years += y.fixed;
    const e = dropQuestionEcho(y.text, questions, answersText);
    echo += e.dropped;
    text = e.text || y.text;
    for (const block of text.split(/\n{2,}/)) {
      // #547: история с флагом хранит цепочку предков уже лесенкой (строками); модель может вернуть её в обычной части —
      // строки не склеиваем в прозу без запятых, а оставляем лесенкой
      if (isLadderBlock(block)) {
        paragraphs.push({ text: block.split(/\n+/).map((l) => ladderStep(l)).filter(Boolean).join("\n"), ladder: true, stories: p.stories });
        continue;
      }
      const para = block.replace(/\s*\n\s*/g, " ").trim();
      if (para) paragraphs.push({ text: para, ladder: false, stories: p.stories });
    }
  }
  if (unclear) fixed.push(`«[неразборчиво]»: убрано предложений — ${unclear}`);
  if (kin.size) fixed.push(`слово родства рассказчика возвращено: ${[...kin].join(", ")}`);
  if (time) fixed.push(`время суток словами: ${time}`);
  if (echo) fixed.push(`вопрос интервьюера убран: ${echo}`);
  if (years) fixed.push(`год записан как в историях (словами): ${years}`);
  if (ladderWords) fixed.push(`слова порядка убраны из лесенки («потом», «дальше»): ${ladderWords}`);

  // Q1 (#1083, флаг assembler_q1): ответ на следующий вопрос, приклеенный моделью к хвосту прошлого рассказа, — своим абзацем
  if (src.q1) {
    const g = splitGlued(paragraphs, ordered.map((s) => ({ id: s.id, text: s.text })));
    paragraphs = g.paragraphs;
    if (g.split) fixed.push(`ответ на следующий вопрос отделён от прошлого рассказа абзацем: ${g.split}`);
  }

  // 3а. находка Данила 04.12: короткий перечень родных, разложенный столбиком (рассказ хранит его строками с правки
  // #616, или так вернула модель), — снова фразой: «Нас четверо: Валя, старшая, я, Коля, Люба.» Столбик — только для
  // длинного перечня имён (LIST_LADDER_PEOPLE) и для цепочки предков (её joinShortList не трогает).
  {
    const chain = (p: ChapterParagraph) => /жеті ата|жети ата|колен/i.test(spineItemOf(byId.get(p.stories[0] ?? "")?.questionId ?? null, src.block)?.title ?? "");
    const next: ChapterParagraph[] = [];
    let joinedLists = 0;
    for (const p of paragraphs) {
      const prev = next[next.length - 1];
      const head = prev && !prev.ladder && prev.stories[0] === p.stories[0] && /[:：]$/.test(prev.text.trim()) ? prev : null;
      const phrase = p.ladder && !chain(p) ? joinShortList(head ? (splitSentences(head.text).at(-1) ?? head.text) : null, p.text.split("\n")) : null;
      if (!phrase) {
        next.push(p);
        continue;
      }
      joinedLists += 1;
      if (head) {
        const before = splitSentences(head.text).slice(0, -1).join(" ");
        next[next.length - 1] = { ...head, text: `${before ? `${before} ` : ""}${phrase}` };
      } else next.push({ ...p, text: phrase, ladder: false });
    }
    if (joinedLists) {
      paragraphs = next;
      fixed.push(`короткий перечень родных возвращён во фразу (столбик — только для длинного перечня имён): ${joinedLists}`);
    }
  }

  // 3б. связка голосом ведущего («Теперь про нағашы: …») → слова рассказчика из той же истории
  // Л2b-2: только ru — правка читает русское «Теперь про…: …» и достраивает фразу. У других языков объявление темы не
  // чинится, а ловится проверкой (announcerSentences с правилами языка) и уходит модели замечанием.
  const narratorSources = [sourceText, ...ordered.flatMap((s) => s.answers)];
  let announcers = 0;
  paragraphs = paragraphs
    .map((p) => {
      if (p.ladder || !ru) return p;
      const own = p.stories.flatMap((id) => splitParagraphs(byId.get(id)?.text ?? "").flatMap(splitSentences));
      const d = dropAnnouncers(p.text, own, narratorSources, () => normText(paragraphs.map((x) => x.text).join(" ")));
      announcers += d.fixed;
      return { ...p, text: d.text };
    })
    .filter((p) => p.text.trim());
  if (announcers) fixed.push(`связка голосом ведущего («Теперь про…») заменена словами рассказчика: ${announcers}`);

  // 3а. один факт — один раз: фраза, дословно повторяющая фразу ДРУГОЙ истории выше по главе, выпадает («Жалайыр мы, Ұлы жүз.»
  // сказано и в ответе о рождении, и в жеті ата). Только дословные повторы от 3 слов; пересказ тем же смыслом — дело модели.
  const said = new Map<string, string>();
  let repeats = 0;
  paragraphs = paragraphs
    .map((p) => {
      if (p.ladder) return p;
      const kept = splitSentences(p.text).filter((sentence) => {
        const key = norm(sentence);
        if (key.split(" ").length < 3) return true;
        const owner = said.get(key);
        if (owner !== undefined && owner !== p.stories[0]) {
          repeats += 1;
          return false;
        }
        if (owner === undefined) said.set(key, p.stories[0] ?? "");
        return true;
      });
      return { ...p, text: kept.join(" ") };
    })
    .filter((p) => p.text.trim());
  if (repeats) fixed.push(`дословный повтор фразы из другой истории убран: ${repeats}`);

  // 3а″. #547 (повторы фактов об одном человеке): фраза, ВСЕ слова которой уже есть в одной фразе другой истории выше по
  // главе («Көке мой шофёром работал, апа в колхозе.» … «Көке шофёром работал.»), нового не говорит — выпадает. Имён, годов
  // и мест при этом не теряется: они все есть в первой фразе. Пересказ другими словами («на полуторке работал, зерно
  // возил») сюда не попадает — его разбирает следующий шаг (#571, dropRetold).
  // Фразу не убираем, если следующая фраза той же истории опирается на неё: начинается без подлежащего («Иногда брал меня
  // в кабину…») или с «он / она / они» — без убранной фразы было бы неясно, о ком речь.
  const knownPeople = peopleOf(src);
  const LEANS = /^(?:[\p{L}-]+[\s,]+){0,2}(он|она|они|его|её|ее|ему|ей|им|них|него|неё|нее|ним|ней)(?![\p{L}])/iu;
  // «Иногда брал меня в кабину…»: глагол прошедшего времени первым словом (после «иногда / потом / и…») — действует тот,
  // о ком была предыдущая фраза («меня» здесь не подлежащее, поэтому startsWithoutSubject такую фразу не ловит)
  const verbFirst = (x: string) => {
    const w = (x.trim().match(/[\p{L}]+/gu) ?? []).map(fold);
    let i = 0;
    while (i < 2 && i < w.length - 1 && LEAD_WORDS.has(w[i]!)) i += 1;
    return Boolean(w[i] && w[i]!.length >= 4 && PAST_VERB_END.test(w[i]!));
  };
  // Л2b-2: только ru — «опирается на предыдущую фразу» узнаётся по русской морфологии (окончания глаголов и
  // прилагательных, местоимения). У других языков узнать это нечем, поэтому считаем, что любая следующая фраза может
  // опираться: правки, убирающие фразу (ниже), при таком ответе её не трогают.
  const leansOnPrevious = ru ? (next: string | undefined) => Boolean(next && (startsWithoutSubject(next, knownPeople) || verbFirst(next) || LEANS.test(next.trim()))) : (next: string | undefined) => Boolean(next);
  const stems = (x: string) => new Set(tokens(x).map((t) => stemOf(t)));
  const earlier: { story: string; set: Set<string> }[] = [];
  let subsets = 0;
  paragraphs = paragraphs
    .map((p, pi) => {
      if (p.ladder) return p;
      const own = p.stories[0] ?? "";
      const sentences = splitSentences(p.text);
      const after = paragraphs[pi + 1];
      const kept = sentences.filter((sentence, si) => {
        const set = stems(sentence);
        const next = sentences[si + 1] ?? (after && !after.ladder && after.stories[0] === own ? splitSentences(after.text)[0] : undefined);
        const covered =
          set.size >= 3 && tokens(sentence).length >= 3 && !leansOnPrevious(next) && earlier.some((e) => e.story !== own && e.set.size > set.size && [...set].every((w) => e.set.has(w)));
        if (covered) subsets += 1;
        else earlier.push({ story: own, set });
        return !covered;
      });
      return { ...p, text: kept.join(" ") };
    })
    .filter((p) => p.text.trim());
  if (subsets) fixed.push(`повтор факта теми же словами в другой истории убран: ${subsets}`);

  // 3а‴. #571: тот же факт о человеке другими словами («көке шофёром работал» ↔ «көке на полуторке работал, зерно возил»):
  // бедная фраза выпадает, подробная остаётся — если ничего не теряется и следующая фраза на неё не опирается
  // Л2b-2: только ru — словари профессий и глаголов («шофёром работал» ↔ «на полуторке работал») русские
  const retold = ru ? dropRetold(paragraphs, src, leansOnPrevious) : { paragraphs, dropped: [] as string[] };
  paragraphs = retold.paragraphs;
  if (retold.dropped.length) fixed.push(`повтор факта другими словами убран — подробнее сказано в другой истории: ${retold.dropped.map((x) => `«${x}»`).join(", ")}`.slice(0, 300));

  // 3в. #531: абзац без подлежащего — к предыдущему абзацу той же истории; «әже Бибігүл» в третий раз — «әже»
  // Л2b-2: только ru — фраза без подлежащего узнаётся по русским окончаниям, «роль + имя» — по русскому порядку слов и
  // словарю домашних слов; у других языков эти две правки выключены
  const glue = ru ? glueSubjectless(paragraphs, knownPeople) : { paragraphs, glued: 0 };
  paragraphs = glue.paragraphs;
  if (glue.glued) fixed.push(`абзац без подлежащего присоединён к предыдущему: ${glue.glued}`);
  const namings = ru ? shortenRepeatedNamings(paragraphs, homeNamings(src)) : { paragraphs, shortened: 0 };
  paragraphs = namings.paragraphs;
  if (namings.shortened) fixed.push(`повтор полного называния («әже Бибігүл» → «әже»): ${namings.shortened}`);

  // Q1 (#1083 #1085, флаг assembler_q1): повтор соседнего абзаца выпадает; короткие ответы подряд — одним абзацем
  if (src.q1) {
    const d = dropAdjacent(paragraphs, leansOnPrevious);
    paragraphs = d.paragraphs;
    if (d.dropped.length) fixed.push(`повтор соседнего абзаца убран: ${d.dropped.map((x) => `«${x}»`).join(", ")}`.slice(0, 300));
    const long = wordCount(paragraphs.map((p) => p.text).join(" ")) > CAPTION_MIN_WORDS;
    const itemOf = (p: ChapterParagraph) => spineItemOf(byId.get(p.stories[0] ?? "")?.questionId ?? null, sourceBlocks(src))?.id ?? null;
    const shortStory = (id: string) => wordCount(byId.get(id)?.text ?? "") < SHORT_STORY_WORDS;
    // одна тема: не «Трудные времена» (там каждый пункт — своё время: война, 1937, девяностые) и не разные годы — у разных
    // времён граница рассказов остаётся (eval Q1: судья предпочёл рассказы, где сведены декабрь 1986-го и девяностые)
    const yearOf = (p: ChapterParagraph) => p.stories.map((id) => byId.get(id)).map((s) => (s ? storyYear(s) : null)).find((y) => y !== null) ?? null;
    const oneTime = (x: ChapterParagraph, y: ChapterParagraph) => {
      const [a, b] = [yearOf(x), yearOf(y)];
      return a === null || b === null || a === b;
    };
    const m = mergeShort(paragraphs, (p) => p.stories.every(shortStory), (x, y) => src.block !== "hardship" && oneTime(x, y) && (!long || itemOf(x) === itemOf(y)));
    paragraphs = m.paragraphs;
    if (m.merged) fixed.push(`короткие ответы сведены в один абзац: ${m.merged}`);
    // сведённые ответы стали соседями — повтор между ними проверяем ещё раз
    if (m.merged) {
      const again = dropAdjacent(paragraphs, leansOnPrevious);
      paragraphs = again.paragraphs;
      if (again.dropped.length) fixed.push(`повтор в сведённых коротких ответах убран: ${again.dropped.map((x) => `«${x}»`).join(", ")}`.slice(0, 300));
    }
  }

  // 4. «Перечень имён»: абзац с ≥ 3 новыми людьми делим по предложениям
  const ancestors = (p: ChapterParagraph) => /жеті ата|жети ата|колен/i.test(spineItemOf(byId.get(p.stories[0] ?? "")?.questionId ?? null, src.block)?.title ?? "");
  // раскладка — по людям главы и по именам-догадкам из текста (looseNames): лишняя граница абзаца безвредна, а отказ
  // главе (проверка «Перечень имён») — только по людям, которых знаем наверняка
  const known = knownPeople;
  const crowded = splitCrowded(paragraphs, [...known, ...looseNames(src, known)], ancestors);
  paragraphs = crowded.paragraphs;
  if (crowded.split) fixed.push(`абзац-перечень имён разделён: ${crowded.split}`);
  if (crowded.ladders) fixed.push(`цепочка предков или перечень родных разложены лесенкой: ${crowded.ladders}`);

  const text = paragraphs.map((p) => p.text).join("\n\n");

  // 5. эпиграф — дословная фраза историй; иначе яркая фраза первой истории, которая есть в главе
  const inSource = (s: string) => norm(s).length >= 8 && (norm(sourceText).includes(norm(s)) || ordered.some((x) => norm(x.quote).includes(norm(s))));
  let epigraph = out.epigraph.trim().replace(/^[«"„]|[»"“]$/g, "").trim();
  if (!inSource(epigraph)) {
    const quote = ordered.map((s) => s.quote.trim()).find((q) => q && norm(text).includes(norm(q))) ?? ordered.map((s) => s.quote.trim()).find(Boolean) ?? "";
    if (epigraph) fixed.push("эпиграф не из слов рассказчика — взята цитата истории");
    epigraph = quote;
  }

  // 6. подзаголовок главы — только из слов историй; иначе заголовок первой истории
  const srcStems = new Set(tokens(`${sourceText}\n${ordered.map((s) => s.title).join("\n")}`).map((t) => stemOf(t)));
  let subtitle = out.subtitle.trim().replace(/[.«»"]/g, "").slice(0, 80);
  const subWords = tokens(subtitle).filter((t) => t.length >= (rules?.minWord ?? 4));
  if (!subtitle || subWords.some((t) => !srcStems.has(stemOf(t)) && !connectives.has(stemOf(t)))) {
    if (subtitle) fixed.push("подзаголовок главы не из слов рассказчика — взят заголовок истории");
    subtitle = ordered[0]?.title ?? "";
  }

  // 6б. находка Данила 04.12 («Уштобе, сорок первый» — и подзаголовок, и первая фраза главы): подзаголовок не повторяет
  // начало текста. Совпал — берём заголовок рассказа главы, который начало не повторяет; нет такого — подзаголовка нет
  // (глава называется разделом: «Глава 4 · Трудные времена»).
  {
    const start = paragraphs.find((p) => !p.ladder)?.text ?? "";
    const first = norm(splitSentences(start)[0] ?? "");
    const repeats = (t: string) => {
      const key = norm(t);
      // начало фразы — повтор, только если заголовок из двух и больше слов («Мама» перед «Мама у нас была мастерица…» — не повтор)
      return !!key && !!first && (first === key || (key.includes(" ") && first.startsWith(`${key} `)) || (first.length >= 8 && key.startsWith(first)));
    };
    if (subtitle && repeats(subtitle)) {
      const other = ordered.map((s) => s.title.trim().replace(/[.«»"]/g, "").slice(0, 80)).find((t) => t && !repeats(t));
      fixed.push(other ? "подзаголовок повторял первую фразу главы — взят заголовок рассказа" : "подзаголовок повторял первую фразу главы — убран");
      subtitle = other ?? "";
    }
  }

  // 6а. #513: эпиграф не повторяет подзаголовок главы и её первую фразу (одна фраза дважды подряд читается как опечатка).
  // Совпал — берём яркую фразу другой истории, которая есть в главе и не совпадает; нет такой — эпиграфа нет.
  const opening = paragraphs.find((p) => !p.ladder)?.text ?? "";
  const clashes = (e: string) => {
    const key = norm(e);
    if (!key) return false;
    const first = norm(splitSentences(opening)[0] ?? "");
    return key === norm(subtitle) || norm(opening).startsWith(key) || (first.length >= 8 && key.startsWith(first));
  };
  if (epigraph && clashes(epigraph)) {
    const other = ordered.map((s) => s.quote.trim().replace(/^[«"„]|[»"“]$/g, "").trim()).find((q) => q && inSource(q) && norm(text).includes(norm(q)) && !clashes(q));
    fixed.push(other ? "эпиграф повторял начало главы или подзаголовок — взята фраза другой истории" : "эпиграф повторял начало главы или подзаголовок — убран");
    epigraph = other ?? "";
  }

  // 7. подзаголовки по пунктам костяка (главы > ~600 слов): перед первым абзацем каждого пункта
  // Л3a (#1334): глава на языке рассказа (правила языка — только за book_any_lang) — подписи на её языке
  // (lib/book/spine-captions.ts); подписи на этом языке нет (пол неизвестен и подписи по полу разные) — без подзаголовка.
  const captions: ChapterCaption[] = [];
  if (wordCount(text) > CAPTION_MIN_WORDS) {
    const done = new Set<string>();
    paragraphs.forEach((p, i) => {
      const first = p.stories[0];
      const story = first ? byId.get(first) : undefined;
      const item = story ? spineItemOf(story.questionId, sourceBlocks(src)) : null;
      if (!item || done.has(item.id)) return;
      done.add(item.id);
      const own = src.stories.filter((s) => spineItemOf(s.questionId, sourceBlocks(src))?.id === item.id).map((s) => s.text);
      const word = item.captionFromSlot ? homeWord(item.caption.f, own) : undefined;
      const slots = item.captionFromSlot && word ? { [item.captionFromSlot]: word } : {};
      const caption = ru ? captionFor(item, src.gender as StorytellerGender | null, slots) : captionIn(item, lang, src.gender as StorytellerGender | null, slots);
      if (caption) captions.push({ paragraph: i, text: caption, item: item.id });
    });
  }

  const used = new Set(paragraphs.flatMap((p) => p.stories));
  const storyOrder: string[] = [];
  for (const p of paragraphs) for (const id of p.stories) if (!storyOrder.includes(id)) storyOrder.push(id);
  return { text, paragraphs, captions, epigraph, subtitle, storyOrder, fixed, missingStories: ordered.filter((s) => !used.has(s.id)).map((s) => s.id) };
}

/** Глава так, как её читает читатель (и оценщик): подзаголовки строками «## …» перед своими абзацами. */
export function readerText(c: Pick<Composed, "paragraphs" | "captions">): string {
  const cap = new Map(c.captions.map((x) => [x.paragraph, x.text]));
  return c.paragraphs.map((p, i) => (cap.has(i) ? `## ${cap.get(i)}\n\n${p.text}` : p.text)).join("\n\n");
}

// ---------------- проверки ----------------

/**
 * Проверки главы. У каждого правила (кроме служебной отметки «fixed» — исправлено без ИИ) есть критерий в спецификации
 * ОТК и метрика eval — это сверяет тест паритета lib/otk/spec.test.ts. pairwise — попарное сравнение (judge_pairwise).
 */
export const CHECK_NAMES = ["structure", "facts", "voice", "length", "words", "names", "clean", "coherence", "pairwise", "fixed"] as const;
export type CheckName = (typeof CHECK_NAMES)[number];

export interface CheckIssue {
  check: CheckName;
  /** fail — глава не проходит; fixed — исправлено без ИИ; info — к сведению */
  severity: "fail" | "fixed" | "info";
  detail: string;
}

export interface ChapterScores {
  voice: VoiceMetric;
  /** Слов в главе / слов в историях */
  lengthRatio: number;
  names: { paragraphs: number; flagged: number; maxNew: number };
  facts: { lost: string[]; extra: string[]; newWords: string[]; newWordShare: number };
}

export interface ChapterChecks {
  ok: boolean;
  issues: CheckIssue[];
  scores: ChapterScores;
  /** Замечание модели для одного повтора; null — замечаний нет */
  retryNote: string | null;
}

/** Русские слова родства: в главе их не должно стать больше, чем в историях («көке» → «папа» — потеря голоса). */
const RUSSIAN_KIN = [
  { word: "папа", stems: ["папа", "папы", "папе", "папу", "папой", "отец", "отца", "отцу", "отцом", "отце"] },
  { word: "мама", stems: ["мама", "мамы", "маме", "маму", "мамой", "мать", "матер"] },
  { word: "бабушка", stems: ["бабушк"] },
  { word: "дедушка", stems: ["дедушк"] },
];

const digits = (s: string) => new Set(s.match(/\d+/g) ?? []);

/** Название через дефис с заглавной буквы: «Алма-Ата», «Кзыл-Орда», «Усть-Каменогорск», «Ростов-на-Дону». */
const COMPOUND = /\p{Lu}[\p{L}]*(?:-[\p{L}]+)+/gu;

/**
 * #750: «Алма-Ате» в рассказе и «Алма-Ату» в главе — одно название: частей столько же, каждая совпадает до падежного
 * окончания («ате» — «ату», «ростова» — «ростов», «на» — «на»).
 */
function sameCompound(a: string, b: string): boolean {
  const [x, y] = [fold(a).split("-"), fold(b).split("-")];
  if (x.length !== y.length) return false;
  return x.every((p, i) => {
    const q = y[i]!;
    if (p === q) return true;
    if (Math.abs(p.length - q.length) > 2) return false;
    const min = Math.min(p.length, q.length);
    let k = 0;
    while (k < min && p[k] === q[k]) k += 1;
    return k >= Math.max(2, min - 2);
  });
}

/**
 * Слова с заглавной буквы не в начале предложения (и все — в лесенке): имена и места. found(название через дефис) —
 * true, если оно целиком найдено в другом тексте: тогда его части отдельными словами не считаются (#750: «Ате» из
 * «Алма-Ате» — не имя). Не найдено — части идут по одной, как раньше.
 */
function properNouns(paragraphs: { text: string; ladder?: boolean }[], found?: (compound: string) => boolean): string[] {
  const out: string[] = [];
  for (const p of paragraphs) {
    const lines = p.ladder ? p.text.split("\n") : splitSentences(p.text);
    for (const raw of lines) {
      const line = found ? raw.replace(COMPOUND, (c) => (found(c) ? " " : c)) : raw;
      // «Кзыл-Орда», «Алма-Ата», «Юго-Восток» — по частям: слова историй тоже разбиты по дефису
      const words = line.match(/[\p{L}]+/gu) ?? [];
      const head = raw.match(/[\p{L}]+/u)?.[0];
      words.forEach((w, i) => {
        if (!/^\p{Lu}/u.test(w) || w.length < 3) return;
        if (i === 0 && !p.ladder && w === head) return;
        out.push(w);
      });
    }
  }
  return out;
}

const stem5 = (w: string) => fold(w).slice(0, Math.max(3, Math.min(5, fold(w).length - 1)));

/**
 * «Потеряно при сборке»: что есть в историях и чего нет в главе — числа и годы (цифрами и словами), имена и места
 * (слова с заглавной буквы), люди, места и годы из facts историй. Одна функция у проверки главы и у правок compose,
 * которые убирают фразу (#571): правка, после которой здесь появилось бы новое, не делается.
 */
export function lostFacts(ordered: readonly Pick<SourceStory, "text" | "facts" | "answers" | "title" | "quote">[], chapterText: string, lang: ChapterLang = "ru"): string[] {
  const rules = rulesOf(lang);
  // Л2b-2: годы словами читает только русский разбор; у других языков год — цифрами (digitYears), словами — numeralDiff
  const yearsIn = rules ? digitYears : exactYearsRu;
  const sourceText = ordered.map((s) => s.text).join("\n\n");
  const chYears = yearsIn(chapterText);
  const chapterToks = tokens(chapterText);
  const chDigits = digits(chapterText);
  const lost: string[] = [];
  for (const d of digits(sourceText)) if (!chDigits.has(d) && !(/^(1[89]\d\d|20[0-4]\d)$/.test(d) && chYears.has(Number(d)))) lost.push(d);
  for (const y of yearsIn(sourceText)) if (!chYears.has(y)) lost.push(String(y));
  if (rules) lost.push(...numeralDiff(sourceText, chapterText, rules).lost);
  const chStems = new Set(chapterToks.map((t) => t.slice(0, 5)));
  const chShort = new Set(chapterToks.map(stem5));
  // F2 (ОТК 47304673319, pak «Детство»): «Света Ли» в facts и «Светой Ли» в главе — то же имя. Основа в 5 букв («света» ≠
  // «свето») падеж не узнаёт, и глава с именем на месте отклонялась как «потерявшая» его. Имя в другом падеже узнаём тем же
  // сравнением, что «Перечень имён» (nameFinder: основа без последней буквы, у имени с заглавной — слово с заглавной;
  // «светлая» — не «Света»).
  const chName = nameFinder(chapterText);
  // Л2b-2: у языка без заглавных букв (ko) слово стоит с частицей («영희가») — ищем подстрокой
  const chFolded = fold(chapterText);
  const inChapter = (w: string) => (rules && !rules.cased ? chFolded.includes(fold(w)) : chStems.has(fold(w).slice(0, 5)) || chShort.has(stem5(w)) || (/^\p{Lu}/u.test(w) && chName(w)));
  // #750: название через дефис — одно слово; в главе оно может стоять в другом падеже («Алма-Ате» → «Алма-Ату»)
  const chCompounds = chapterText.match(COMPOUND) ?? [];
  const keptCompound = (c: string) => chCompounds.some((x) => sameCompound(x, c));
  for (const w of new Set(properNouns(ordered.flatMap((s) => s.text.split(/\n+/).map((text) => ({ text }))), keptCompound))) if (!inChapter(w)) lost.push(w);
  for (const s of ordered) {
    for (const f of s.facts) {
      if ((f.type === "person" || f.type === "place") && f.value.trim()) {
        const names = f.value.split(rules ? FACT_SPLIT : /\s+и\s+|,|\//).map((x) => x.trim()).filter(Boolean);
        for (const n of names) {
          const main = (n.match(/[\p{L}][\p{L}-]*/gu) ?? []).filter((w) => w.length >= (rules && !rules.cased ? 2 : 3));
          // Л2b-2: без заглавных букв (ko) имя сверяем подстрокой — и в тексте истории, и в главе
          if (rules && !rules.cased) {
            if (main.length && main.some((w) => fold(s.text).includes(fold(w))) && !main.some((w) => inChapter(w))) lost.push(n);
            continue;
          }
          // факт считается, если он был в тексте истории (модель edit иногда пишет в facts то, чего нет в тексте). F2: в
          // тексте — в любом падеже («Света Ли» в facts, «со Светой Ли» в рассказе): раньше такой факт не считался вовсе, и
          // глава, потерявшая имя, проходила проверку, если имя стояло первым словом фразы (properNouns его не берёт)
          if (main.length && main.some((w) => hasAlias(tokens(s.text), w)) && !main.some((w) => inChapter(w))) lost.push(n);
        }
      }
      if (f.year && yearsIn(s.text).has(f.year) && !chYears.has(f.year)) lost.push(String(f.year));
    }
  }
  return [...new Set(lost)];
}

export function checkChapter(src: ChapterSource, c: Composed, lang: ChapterLang = "ru"): ChapterChecks {
  // Л2b-2: rules = null — русские правила (и вызов без языка: как до Л2b-2 на любом тексте)
  const rules = rulesOf(lang);
  const stemOf = rules?.stemOf ?? slice5;
  const minWord = rules?.minWord ?? 4;
  const connectives = rules?.connectives ?? CONNECTIVES;
  const yearsIn = rules ? digitYears : exactYearsRu;
  const issues: CheckIssue[] = c.fixed.map((detail) => ({ check: "fixed" as const, severity: "fixed" as const, detail }));
  const fail = (check: CheckName, detail: string) => issues.push({ check, severity: "fail", detail });
  // В3a (#1508): пороги длины и новых слов — версии книги (одно место правды с eval версий); без версии — общие, как раньше
  const ot = otkThresholdsFor(src.edition);
  const ordered = orderStories(src.stories, src.birthYear);
  const ids = shortIds(ordered);
  const sourceText = ordered.map((s) => s.text).join("\n\n");
  const answers = ordered.flatMap((s) => s.answers);
  const everything = `${sourceText}\n${answers.join("\n")}\n${ordered.map((s) => `${s.title}\n${s.quote}`).join("\n")}`;

  // структура
  if (!c.text.trim()) fail("structure", "глава пустая");
  if (c.missingStories.length) fail("structure", `истории не вошли в главу: ${c.missingStories.map((id) => ids.get(id)).join(", ")}`);

  // факты: ничего не добавлено
  // годы — цифрами и словами (#496: «в сорок третьем» в историях и в главе — один и тот же 1943)
  const srcDigits = digits(everything);
  const srcYears = yearsIn(everything);
  const chYears = yearsIn(c.text);
  // #530 (oksana «Трудные времена»: «числа и годы, которых нет в историях: 1930, 1986»): год из ВОПРОСА БАНКА, на который
  // отвечает история («о голоде начала 1930-х», «о декабре 1986 года»), — не выдумка модели: это тема вопроса, и промпт
  // сам велит достраивать ответ-обрывок словами вопроса. Только год основного вопроса (банк вычитан людьми); годы из
  // уточнений ИИ, другие числа, имена и места из вопросов новыми быть по-прежнему не могут.
  // #552: в интервью мог прозвучать вопрос в формулировке модели (stories.question_text) — год берём только из вопроса банка
  const askedYears = yearsIn(ordered.map((s) => s.bankQuestion ?? s.question).join("\n"));
  const isKnownYear = (d: string) => /^(1[89]\d\d|20[0-4]\d)$/.test(d) && (srcYears.has(Number(d)) || askedYears.has(Number(d)));
  // Л2b-2: числа словами у kk / en / uk — по списку числительных языка («in forty-one» не становится «in fifty-one»)
  const extraNumerals = rules ? numeralDiff(everything, c.text, rules).extra : [];
  const extraNumbers = [...new Set([...[...digits(c.text)].filter((d) => !srcDigits.has(d) && !isKnownYear(d)), ...[...chYears].filter((y) => !srcYears.has(y) && !askedYears.has(y)).map(String), ...extraNumerals])];
  const srcStems = new Set(tokens(everything).map((t) => stemOf(t)));
  const srcShort = new Set(tokens(everything).map(stem5));
  const known = (w: string) => srcStems.has(stemOf(fold(w))) || srcShort.has(stem5(w));
  // Л2b-2: имя узнаётся по заглавной букве; у языка без них (ko) новых имён так не найти — их ловит «слова не из
  // историй» ниже (основа в два слога, порог тот же), а потерю — словарь семьи и facts (lostFacts)
  const extraNames = rules && !rules.cased ? [] : [...new Set(properNouns(c.paragraphs).filter((w) => !known(w)))];
  const chapterTokens = tokens(c.text).filter((t) => t.length >= minWord && !/^\d+$/.test(t));
  // Слова вопросов этой главы — не «новое содержание»: промпт сам велит достроить ответ-обрывок словами вопроса («Что вам
  // сразу понравилось?» + «Что он сам подошёл…» → «Понравилось мне в нём, что он сам подошёл…»). eval #498: Flash делает
  // это чаще Flash-Lite, и 8 глав из 38 отклонялись за «школа, запомнилась, мечтала» — слова из вопросов интервьюера.
  // Имена, места и числа из вопроса новыми быть по-прежнему не могут (extraNames, extraNumbers — только по историям).
  const askedStems = new Set(tokens(ordered.flatMap((s) => [s.question, ...s.followups.map((f) => f.question)]).join("\n")).map((t) => stemOf(t)));
  const newWords = [...new Set(chapterTokens.filter((t) => !srcStems.has(stemOf(t)) && !askedStems.has(stemOf(t)) && !connectives.has(stemOf(t))))];
  const newShare = chapterTokens.length ? chapterTokens.filter((t) => newWords.includes(t)).length / chapterTokens.length : 0;
  if (extraNumbers.length) fail("facts", `в главе есть числа и годы, которых нет в историях: ${extraNumbers.slice(0, 8).join(", ")}`);
  if (extraNames.length) fail("facts", `в главе есть имена или места, которых нет в историях: ${extraNames.slice(0, 8).join(", ")}`);
  if (newShare > ot.newWordsMax) fail("facts", `связки добавляют новое содержание — слова не из историй: ${newWords.slice(0, 12).join(", ")}`);

  // факты: ничего не потеряно — числа и годы историй, имена и места историй, facts историй
  const lostUnique = lostFacts(ordered, c.text, lang);
  if (lostUnique.length) fail("facts", `потеряно при сборке (есть в историях, нет в главе): ${lostUnique.slice(0, 12).join(", ")}`);

  // голос и длина
  const voice = voiceMetric(c.text, answers, rules?.stemOf);
  const srcWords = wordCount(sourceText);
  const lengthRatio = srcWords ? wordCount(c.text) / srcWords : 0;
  if (voice.sentences > 0 && voice.share < VOICE_MIN)
    fail("voice", `голос: только ${Math.round(voice.share * 100)} % предложений почти дословно из слов рассказчика (нужно ≥ ${Math.round(VOICE_MIN * 100)} %) — меньше пересказа`);
  if (lengthRatio < ot.lengthMin) fail("length", `глава короче историй (${lengthRatio.toFixed(2)} от их длины, нужно ≥ ${ot.lengthMin}) — ничего не сокращай`);
  if (lengthRatio > ot.lengthMax) fail("length", `глава длиннее историй (${lengthRatio.toFixed(2)} от их длины, нужно ≤ ${ot.lengthMax}) — ничего не добавляй`);

  // слова семьи — как в историях
  const vocabulary = familyVocabulary(src);
  const said = familyWordsIn(sourceText, vocabulary);
  const kept = familyWordsIn(c.text, vocabulary);
  const lostWords = [...said.entries()].filter(([k]) => !kept.has(k)).map(([, w]) => w);
  if (lostWords.length) fail("words", `слова семьи пропали или заменены: ${lostWords.slice(0, 10).join(", ")} — пиши их как в историях`);

  // одно слово родства для одного человека — как говорит рассказчик: русских «папа / мама / бабушка» в главе не больше, чем в историях
  const kinCount = (text: string, stems: string[]) => tokens(text).filter((t) => stems.some((st) => t.startsWith(st) && t.length <= st.length + 3)).length;
  // Л2b-2: русская проверка («көке» → «папа») — и у глав на других языках: русского слова родства в них быть не должно
  // вовсе. Плюс аналог на языке главы: одно слово родства заменено другим («апам» → «анам», «Mum» → «Mother»).
  const swapped = RUSSIAN_KIN.filter((g) => kinCount(c.text, g.stems) > kinCount(sourceText, g.stems)).map((g) => g.word);
  if (swapped.length) fail("words", `слова родства заменены русскими (${swapped.map((w) => `«${w}»`).join(", ")} в главе чаще, чем в историях) — называй родных так, как рассказчик`);
  const kinSwapped = rules ? kinSwaps(`${sourceText}\n${answers.join("\n")}`, c.text, rules) : [];
  if (kinSwapped.length) fail("words", `слово родства заменено другим (${kinSwapped.map((w) => `«${w}»`).join(", ")} — рассказчик так не говорил) — называй родных так, как рассказчик`);
  // Л4a: слова семьи защищены от «нормализации» на любом языке. (1) Слово родства рассказчика пропало из главы целиком
  // («마마» сказано — «마마» в главе нет). (2) На месте слова корё мар — стандартное корейское, которого он не говорил
  // («짐치» → «김치»). (3) Слово другим письмом — кириллица в корейской или английской главе, «오мани»: так выглядит слово
  // семьи, подменённое записью из русского правила, и кусок рассказа, переведённый на русский.
  if (rules) {
    const speaker = `${sourceText}\n${answers.join("\n")}`;
    const kinGone = kinLost(speaker, c.text, rules).filter((w) => !kinSwapped.includes(w));
    if (kinGone.length) fail("words", `слово родства рассказчика пропало (${kinGone.map((w) => `«${w}»`).join(", ")}) — называй родных так, как рассказчик, не заменяй его слово стандартным`);
    // слово из вопроса интервьюера («국수도 만드셨어요?») — не подмена: промпт сам велит достраивать ответ-обрывок словами вопроса
    const standard = standardSwaps(`${speaker}\n${ordered.flatMap((s) => [s.question, ...s.followups.map((f) => f.question)]).join("\n")}`, c.text, lang);
    if (standard.length) fail("words", `слово семьи заменено стандартным (${standard.slice(0, 6).map((w) => `«${w}»`).join(", ")} — рассказчик так не говорил) — пиши слова семьи как в историях`);
    const alien = foreignScriptWords(everything, c.text);
    if (alien.length) fail("words", `в главе слова другим письмом, которых нет в историях: ${alien.slice(0, 6).join(", ")} — пиши слова рассказчика его письмом, как в историях`);
  }

  // «Перечень имён» — в прозе (лесенка — и есть способ не перечислять предков в абзаце)
  const people = peopleOf(src);
  const names = namesMetricWithLadders(c.paragraphs, people);
  if (names.flagged) fail("names", `перечень имён: в одном абзаце ≥ ${NAMES_THRESHOLD} новых людей, названных по имени (${names.examples[0]?.people.join(", ") ?? ""}) — цепочку предков вынеси лесенкой; остальных вводи по одному-двое на абзац, каждого — со своей фразой из истории`);

  // связки — только голосом рассказчика (#483): «Теперь про нағашы:» — голос ведущего
  const announcers = announcerSentences(c.text, `${sourceText}\n${answers.join("\n")}`, lang);
  if (announcers.length) fail("clean", `связка голосом ведущего: «${announcers[0]!.slice(0, 60)}» — не объявляй тему («Теперь про…», «Что касается…»), начни фразой самого рассказчика`);

  // переставлять можно только целые предложения (#483): кусок фразы, унесённый от своего начала, теряет смысл
  const torn = tornSentences(ordered.map((s) => s.text), c.paragraphs);
  if (torn.length) fail("structure", `предложение истории разорвано на части, и они стоят в разных местах: «${torn[0]!.slice(0, 80)}» — переставляй только целые предложения`);

  // чистота
  if (/\[\s*неразборчиво/i.test(c.text) || (rules && UNCLEAR_ANY.test(c.text))) fail("clean", "в главе осталось «[неразборчиво]»");
  const paren = (s: string) => (s.match(/\(/g) ?? []).length;
  if (paren(c.text) > paren(sourceText)) fail("clean", "в главе появились пояснения в скобках, которых нет в историях");
  if (/^#{1,6}\s/m.test(c.text)) fail("clean", "в тексте главы остались заголовки");
  // Л2b-2: корейская глава — повествование 한다체 (решение 25.11). Рассказчик говорит в 해요체 / 합쇼체; если модель оставила
  // его окончания больше чем в пятой части фраз (и не в одной-двух), глава уходит на повтор с замечанием.
  if (lang === "ko") {
    const polite = koPoliteSentences(c.paragraphs.filter((p) => !p.ladder).map((p) => p.text).join("\n"));
    const total = c.paragraphs.filter((p) => !p.ladder).flatMap((p) => splitSentences(p.text)).length;
    const humble = koHumblePronouns(c.paragraphs.filter((p) => !p.ladder).map((p) => p.text).join("\n"));
    if (humble.length && polite.length <= total * 0.2) fail("clean", `стиль речи: «${humble[0]}» в повествовании (${humble.length}) — в 한다체 рассказчик говорит «나 / 내 / 우리»: «저는 … 태어났다» → «나는 … 태어났다»`);
    if (polite.length >= 3 && polite.length > total * 0.2) fail("clean", `стиль речи: ${polite.length} из ${total} фраз кончаются на 해요체 / 습니다체 («${polite[0]!.slice(0, 40)}») — повествование пиши в 한다체 (했다, 살았다), меняя только окончание сказуемого`);
  }

  const fails = issues.filter((i) => i.severity === "fail");
  return {
    ok: fails.length === 0,
    issues,
    scores: {
      voice,
      lengthRatio,
      names: { paragraphs: names.paragraphs, flagged: names.flagged, maxNew: names.maxNew },
      facts: { lost: lostUnique, extra: [...extraNumbers, ...extraNames], newWords: newWords.slice(0, 40), newWordShare: newShare },
    },
    retryNote: fails.length ? fails.map((f) => `• ${f.detail}`).join("\n").slice(0, 1200) : null,
  };
}

/** «Перечень имён» главы: лесенка не считается абзацем-перечнем, но её люди дальше уже не новые. */
export function namesMetricWithLadders(paragraphs: ChapterParagraph[], people: string[][]) {
  // лесенку подаём по строке — в строке один предок, порог ≥ 3 она не превысит, а люди станут «виденными»
  const flat = paragraphs.flatMap((p) => (p.ladder ? p.text.split("\n") : [p.text]));
  const m = namesMetric(flat, people, NAMES_THRESHOLD);
  return { ...m, paragraphs: paragraphs.filter((p) => !p.ladder).length };
}
