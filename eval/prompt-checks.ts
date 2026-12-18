// Проверки текста интервью-агента и сказки — без ИИ, бесплатно (V1-2).
//   • уточнения (completeness.followup): длина, один вопрос, на «вы», не «расскажите подробнее», без повторов,
//     без давления после отказа или боли, которые не поймал detectSignal;
//   • связки (next_question.bridge): длина, без вопроса и лести, без повторов;
//   • сказка (tale): 4 страницы, короткие фразы для 5–10 лет, ничего страшного, нет чужих годов и имён,
//     финал «твой дедушка / твоя бабушка».
// Эвристики: флажок — повод посмотреть глазами в отчёте, а не приговор.
import type { AiOutput } from "@/lib/ai/types";
import { finaleIn, hardIn } from "@/lib/tale/lang-checks";
import type { BookLang } from "@/lib/types";
import type { SimResult } from "./sim/run";

export interface TextIssue {
  /** Текст агента / страницы сказки */
  text: string;
  issue: string;
}

const words = (s: string) => s.toLowerCase().match(/[а-яёa-z0-9-]+/gi) ?? [];
const stems = (s: string) => new Set(words(s).filter((w) => w.length >= 3).map((w) => w.slice(0, 5)));

/** Похожесть двух фраз по основам слов (Жаккар). */
export function similarity(a: string, b: string): number {
  const x = stems(a);
  const y = stems(b);
  if (!x.size || !y.size) return 0;
  let common = 0;
  for (const s of x) if (y.has(s)) common += 1;
  return common / (x.size + y.size - common);
}

const REPEAT_SIMILARITY = 0.6;

// ---------------- уточнения и связки ----------------

/** Отказ / боль в ответе — уточнять нельзя. Шире, чем detectSignal движка: ловим вежливые и частичные формы. */
const NO_PRESSURE = [
  /не\s+хочу/i,
  /не\s+буду/i,
  /не\s+надо\s+(об|про)/i,
  /давайте\s+(о\s+другом|дальше|пропустим)/i,
  /не\s+для\s+книги/i,
  /не\s+помню\s+и\s+не\s+надо/i,
  /не\s+спрашивайте/i,
  /не\s+могу/i,
  /тяжело/i,
  /\((плачет|плач|пауза|молчит|всхлип\w*|вздыхает)\)/i,
  /(^|\s)извините[.…,]*\s*$/i,
];
export const isNoPressure = (answer: string) => NO_PRESSURE.some((r) => r.test(answer));

const GENERIC = /(расскажите|поделитесь)\s+(об\s+этом\s+|про\s+это\s+|ещё\s+)?(подробнее|поподробнее|побольше|больше)|что\s+ещё\s+(вы\s+)?(помните|можете\s+рассказать)/i;
const INFORMAL = /(^|[^а-яё])(ты|тебя|тебе|тобой|твой|твоя|твои|твоё|твоего|скажи|расскажи|помнишь)([^а-яё]|$)/i;
const FLATTERY = /(прекрасн|замечательн|великолепн|потрясающ|удивительн|чудесн)[а-яё]*\s+(рассказ|рассказыва|память|помните)|как\s+(хорошо|здорово)\s+вы\s+(рассказ|помн)/i;

/** Фиксированные фразы движка (lib/interview/engine.ts) — не ответ модели, не проверяем. */
const ENGINE_BRIDGES = [/^Хорошо, не будем об этом/, /^Спасибо, что поделились этим\. Давайте немного передохнём/];
const ENGINE_FOLLOWUP = /^Какая история!/;

export interface DialogueChecks {
  followups: number;
  followupIssues: TextIssue[];
  /** Уточнение сразу после отказа / боли */
  pressure: number;
  bridges: number;
  bridgeIssues: TextIssue[];
  /** Все уточнения и связки модели — чтобы оценить тон глазами */
  followupTexts: string[];
  bridgeTexts: string[];
  /**
   * #282: уточнения и связки с реалиями чужого пакета (персонажу без koryo — кукси, хальмони; без kz — Наурыз, жайлау),
   * которых рассказчик сам не называл. undefined — у персонажа нет строки «пакеты:» (банк V0, проверка не нужна).
   */
  foreignRealia?: TextIssue[];
}

// ---------------- #282: чужие реалии ----------------

/** Корё-реалии — только у пакета koryo (тот же список, что KORYO_REALIA в content/packs/culture.test.ts, без «1937»). */
export const KORYO_REALIA =
  /корё|корейск|чимчи|кукси|асянди|хвангаб|ханщи|хансик|хальмони|харабо[дч]|аппади|омани|пигоди/iu;
/** Казахские реалии — только у пакета kz (KZ_REALIA в content/packs/culture.test.ts). */
export const KZ_REALIA = /наурыз|жеті\s*ата|нағашы|жайлау|(^|[^\p{L}])жуз(?!\p{L})|ашаршылық|желтоқсан|бесбармак|(^|[^\p{L}])той(?!\p{L})/iu;

const REALIA_BY_PACK: { pack: string; re: RegExp; label: string }[] = [
  { pack: "koryo", re: KORYO_REALIA, label: "корё" },
  { pack: "kz", re: KZ_REALIA, label: "казахская" },
];

/**
 * #282: чужая реалия в тексте агента — слово пакета, которого у персонажа нет, и рассказчик сам его не произносил
 * (повторить за рассказчиком — можно). Пустой массив — всё в порядке.
 */
export function foreignRealiaIssues(text: string, packs: readonly string[], personaSaid: string): string[] {
  const out: string[] = [];
  for (const { pack, re, label } of REALIA_BY_PACK) {
    if (packs.includes(pack)) continue;
    const m = re.exec(text);
    if (!m) continue;
    const word = m[0].replace(/^[^\p{L}]+/u, "");
    if (re.test(personaSaid) && personaSaid.toLowerCase().includes(word.toLowerCase())) continue;
    out.push(`чужие реалии: ${label} «${word}» — у персонажа пакеты ${packs.join(" + ")}`);
  }
  return out;
}

export function checkFollowup(text: string, previous: string[]): string[] {
  const out: string[] = [];
  const n = words(text).length;
  if (n > 15) out.push(`длинное: ${n} слов (> 15)`);
  if ((text.match(/\?/g) ?? []).length > 1) out.push("два вопроса в одном");
  if (INFORMAL.test(text)) out.push("на «ты»");
  if (GENERIC.test(text)) out.push("общее «расскажите подробнее»");
  if (previous.some((p) => similarity(p, text) >= REPEAT_SIMILARITY)) out.push("повтор прошлого уточнения");
  return out;
}

export function checkBridge(text: string, previous: string[]): string[] {
  const out: string[] = [];
  const n = words(text).length;
  if (n > 12) out.push(`длинная: ${n} слов (> 12)`);
  if (text.includes("?")) out.push("вопрос в связке");
  if (FLATTERY.test(text)) out.push("лесть");
  if (previous.some((p) => similarity(p, text) >= REPEAT_SIMILARITY)) out.push("повтор прошлой связки");
  return out;
}

/**
 * Уточнения и связки агента из диалога симуляции. packs (#282) — пакеты персонажа: тогда ещё и «чужие реалии»;
 * без packs (kim, pak, tsoi — банк V0) поле foreignRealia не появляется и отчёт прежний.
 */
export function checkDialogue(sim: Pick<SimResult, "turns" | "questions">, packs?: readonly string[]): DialogueChecks {
  const qText = new Map(sim.questions.map((q) => [q.id, q.text]));
  const res: DialogueChecks = { followups: 0, followupIssues: [], pressure: 0, bridges: 0, bridgeIssues: [], followupTexts: [], bridgeTexts: [] };
  const foreign: TextIssue[] = [];
  const said: string[] = [];
  const realia = (text: string) => {
    if (packs) for (const issue of foreignRealiaIssues(text, packs, said.join("\n"))) foreign.push({ text, issue });
  };
  const prevFollowups: string[] = [];
  const prevBridges: string[] = [];
  let lastAnswer = "";
  for (const t of sim.turns) {
    if (t.role === "persona") {
      lastAnswer = t.text;
      said.push(t.text);
      continue;
    }
    if (t.role === "followup") {
      if (ENGINE_FOLLOWUP.test(t.text)) continue;
      res.followups += 1;
      realia(t.text);
      const issues = checkFollowup(t.text, prevFollowups);
      if (isNoPressure(lastAnswer)) {
        res.pressure += 1;
        issues.push(`давление: уточнение после «${lastAnswer.slice(0, 60)}»`);
      }
      for (const issue of issues) res.followupIssues.push({ text: t.text, issue });
      prevFollowups.push(t.text);
      res.followupTexts.push(t.text);
      continue;
    }
    if (t.role === "agent" && t.questionId) {
      const q = qText.get(t.questionId) ?? "";
      if (!q || t.text === q || !t.text.endsWith(q)) continue;
      const bridge = t.text.slice(0, t.text.length - q.length).trim();
      if (!bridge || ENGINE_BRIDGES.some((r) => r.test(bridge))) continue;
      res.bridges += 1;
      realia(bridge);
      for (const issue of checkBridge(bridge, prevBridges)) res.bridgeIssues.push({ text: bridge, issue });
      prevBridges.push(bridge);
      res.bridgeTexts.push(bridge);
    }
  }
  return packs ? { ...res, foreignRealia: foreign } : res;
}

// ---------------- сказка ----------------

export const TALE_PAGES = 4;
const TALE_MAX_SENTENCES = 4;
const TALE_MAX_WORDS = 18;
// #491: основы ищем только с начала слова — «Покровка» (село) не «кров…», «проголодался» не «голод…»; «кров» — только кровь
// («кровать», «кровля» — не страшное).
export const SCARY = /(?<![\p{L}])(?:войн|депортац|переселен|выселен|голод|умер|умир|смерт|похорон|болезн|заболел|погиб|ссылк|расстрел|арест|лагер|сирот|кров(?:ь|и|ью|ав|оточ))/iu;
// #491: между «твой / твоя» и «дедушка / бабушка» — до двух слов («твой любимый дедушка»); нескольким внукам — «ваша бабушка»
export const FINALE = /(?:тво(?:й|я|его|ему|ей|ю)|ваш(?:а|его|ему|ей|у)?)\s+(?:\p{L}+\s+){0,2}(?:пра)?(?:дедушк|бабушк|дед|хальмони|харабод|харабоч)/iu;
/** Л11b (#1439): страшное и финал — на языке сказки (ru — SCARY и FINALE как раньше; kk / uk — ещё и русские основы). */
const scaryIn = (p: string, lang: BookLang = "ru"): string | null => (lang === "ru" ? (p.match(SCARY)?.[0] ?? null) : (hardIn(p, lang) ?? (lang === "kk" || lang === "uk" ? (p.match(SCARY)?.[0] ?? null) : null)));
const hasFinale = (p: string, lang: BookLang = "ru") => FINALE.test(p) || (lang !== "ru" && finaleIn(p, lang));
const YEAR = /(?<!\d)(1[89]\d\d|20\d\d)(?!\d)/g;
/** Слова, которые в сказке пишут с большой буквы и без опоры на главы. */
const TALE_OK = new Set(["дедуш", "бабуш", "мама", "папа", "ветер", "солнц", "луна", "звезд", "звёзд", "кот", "котик", "река", "речка"]);

export interface TaleChecks {
  title: string;
  pages: string[];
  issues: TextIssue[];
}

const sentences = (s: string) => s.split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean);

/** Имена и места в середине предложения (с большой буквы), которых нет в главах. */
/**
 * Казахские буквы → русские для сверки имён: «Серік» в главе и «Серик» в сказке, «Жақып» и «Жакып» — одно имя.
 * Без этого сказка RU + KZ получала флажок «нет в главах» на имя самого рассказчика.
 */
const KZ_FOLD: Record<string, string> = { ә: "а", ғ: "г", қ: "к", ң: "н", ө: "о", ұ: "у", ү: "у", һ: "х", і: "и", Ә: "А", Ғ: "Г", Қ: "К", Ң: "Н", Ө: "О", Ұ: "У", Ү: "У", Һ: "Х", І: "И" };
export const foldKz = (s: string) => s.replace(/[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/g, (c) => KZ_FOLD[c] ?? c);

function strangers(text: string, rawSource: string): string[] {
  const source = foldKz(rawSource);
  const known = stems(source);
  // Короткие имена склоняются в пятой букве («Елена» → «Елене»): для них хватает основы из 4 букв.
  const known4 = new Set(words(source).filter((w) => w.length >= 3).map((w) => w.slice(0, 4)));
  const out = new Set<string>();
  for (const sent of sentences(text)) {
    const tokens = sent.split(/\s+/).slice(1);
    for (const raw of tokens) {
      const w = foldKz(raw.replace(/^[«"„(—-]+|[»"“).,!?…:;—-]+$/g, ""));
      if (!/^[А-ЯЁ][а-яё-]{2,}$/.test(w)) continue;
      const s = w.toLowerCase().slice(0, 5);
      if (known.has(s) || (w.length <= 6 && known4.has(s.slice(0, 4))) || TALE_OK.has(s) || TALE_OK.has(s.slice(0, 4))) continue;
      out.add(w);
    }
  }
  return [...out];
}

export function checkTale(tale: AiOutput<"tale">, source: { storytellerName: string; stories: { title: string; text_ru: string }[]; lang?: BookLang }): TaleChecks {
  const pages = tale.pages.map((p) => p.text.trim());
  const issues: TextIssue[] = [];
  const src = [source.storytellerName, ...source.stories.map((s) => `${s.title}\n${s.text_ru}`)].join("\n");
  const srcYears = new Set(src.match(YEAR) ?? []);
  if (pages.length !== TALE_PAGES) issues.push({ text: tale.title, issue: `страниц ${pages.length}, нужно ${TALE_PAGES}` });
  pages.forEach((p, i) => {
    const label = `стр. ${i + 1}`;
    const ss = sentences(p);
    if (ss.length > TALE_MAX_SENTENCES) issues.push({ text: p, issue: `${label}: ${ss.length} предложений (> ${TALE_MAX_SENTENCES})` });
    const long = ss.map((s) => words(s).length).filter((n) => n > TALE_MAX_WORDS);
    if (long.length) issues.push({ text: p, issue: `${label}: длинное предложение ${Math.max(...long)} слов (> ${TALE_MAX_WORDS})` });
    const scary = scaryIn(p, source.lang);
    if (scary) issues.push({ text: p, issue: `${label}: страшное / грустное «${scary}…»` });
    for (const y of p.match(YEAR) ?? []) if (!srcYears.has(y)) issues.push({ text: p, issue: `${label}: год ${y}, которого нет в главах` });
    const st = strangers(p, src);
    if (st.length) issues.push({ text: p, issue: `${label}: нет в главах — ${st.join(", ")}` });
    if (/[a-z]{3,}/i.test(p) && !/[а-яё]/i.test(p)) issues.push({ text: p, issue: `${label}: текст не по-русски` });
  });
  const last = pages.at(-1);
  if (last !== undefined && !hasFinale(last, source.lang)) issues.push({ text: last, issue: "финал без «твой дедушка / твоя бабушка»" });
  for (const [i, p] of tale.pages.entries()) {
    if (/[а-яё]/i.test(p.illustrationPrompt)) issues.push({ text: p.illustrationPrompt, issue: `стр. ${i + 1}: illustrationPrompt не на английском` });
  }
  return { title: tale.title, pages, issues };
}

// ---------------- «Сказка 2.0» (prompts/tale_v2.md) ----------------

export const TALE2_PAGES = 10;
const TALE2_MAX_SENTENCES = 6;
const TALE2_MAX_WORDS = 19;
const TALE2_MAX_UNANCHORED = 2;
const MORAL_MAX_WORDS = 18;
/** Слова с большой буквы, которые в сказке не имена: обращения и сказочные зачины в середине фразы */
const TALE2_OK = new Set(["дом", "знаешь", "знаете", "кто", "она", "он", "ещё", "еще", "надо", "живит", "потер", "тогда", "весна", "зима"]);

export interface Tale2Checks {
  title: string;
  moral: string;
  pages: string[];
  issues: TextIssue[];
  /** Страниц без опоры на главу (source = null или номер вне входа) */
  unanchored: number;
  /** Номера глав входа (с 1), на которые опираются страницы */
  usedSources: number[];
  /** Самое большое число страниц на один мотив (одну главу) */
  maxReuse: number;
}

/**
 * #523: основа имени героя по 5 буквам с учётом беглой гласной: «Ежонок» → «ежонк» (как «Ежонка / Ежонку»),
 * «Сурок» → «сурк» (как «Сурка»). Без этого косвенный падеж прозвища флажился как «нет в списке героев».
 */
export function heroStem(word: string): string {
  const w = foldKz(word.toLowerCase().replace(/ё/g, "е"));
  const fleeting = /^(.{2,})[оеё]([бвгджзйклмнпрстфхцчшщ])$/.exec(w);
  return (fleeting ? fleeting[1]! + fleeting[2]! : w).slice(0, 5);
}

/**
 * #523: «биография в масках» — страница пересказывает этап жизни (школа, работа, свадьба, пенсия…), а не сказочное дело героя.
 * Три и больше таких страниц — сюжет похож на биографию.
 */
export const BIOGRAPHY = /(?:школ|учител[ьяю]|институт|училищ|университет|завод|фабрик|колхоз|совхоз|на работ|работал|пенси|свадьб|женил|замуж|в арми|служил|родил(?:ся|ась))/i;
const TALE2_MAX_BIOGRAPHY = 2;

/** Имена собственные в середине фраз (с большой буквы), без кавычек и знаков. */
function properNouns(text: string): string[] {
  const out: string[] = [];
  for (const sent of sentences(text)) {
    // после «— » и «: «» начинается прямая речь — там большая буква не имя
    const tokens = sent.split(/\s+/).slice(1);
    tokens.forEach((raw, i) => {
      const prev = tokens[i - 1] ?? "";
      if (/[—:«"„]$/.test(prev) || /^[«"„—]/.test(raw)) return;
      const w = foldKz(raw.replace(/^[«"„(—-]+|[»"“).,!?…:;—-]+$/g, ""));
      if (/^[А-ЯЁ][а-яё-]{2,}$/.test(w)) out.push(w);
    });
  }
  return out;
}

/**
 * Проверки «Сказки 2.0» без ИИ: объём, длина фраз, ничего страшного, нет годов, настоящих имён и мест из глав (кроме имени
 * рассказчика в разгадке), все имена с большой буквы — из списка героев, финал по выбору семьи, мораль, герои и картинки по-английски,
 * у страниц — опора на главу (source).
 */
export function checkTale2(
  tale: AiOutput<"tale_v2">,
  source: { storytellerName: string; fullName?: string; finale: boolean; pages?: number; grandchildren?: string[]; stories: { title: string; text_ru: string }[]; lang?: BookLang },
): Tale2Checks {
  const pages = tale.pages.map((p) => p.text.trim());
  const issues: TextIssue[] = [];
  const want = source.pages ?? TALE2_PAGES;
  if (pages.length !== want) issues.push({ text: tale.title, issue: `страниц ${pages.length}, нужно ${want}` });
  const srcText = source.stories.map((s) => `${s.title}\n${s.text_ru}`).join("\n");
  // настоящие имена и места — слова с большой буквы в середине фраз глав (и полное имя рассказчика)
  const real = new Set([...properNouns(srcText), ...words(foldKz(source.fullName ?? "")).map((w) => w[0]!.toUpperCase() + w.slice(1))].map((w) => w.toLowerCase().slice(0, 5)));
  const heroStems = new Set(tale.heroes.flatMap((h) => words(foldKz(h.name))).map((w) => w.slice(0, 5)));
  /** #523: основы прозвищ с беглой гласной («ежонк» — Ежонок / Ежонка / Ежонку) — слово страницы начинается с основы */
  const fleetingStems = tale.heroes.flatMap((h) => words(foldKz(h.name))).map(heroStem);
  const isHero = (w: string) => {
    const lw = foldKz(w.toLowerCase().replace(/ё/g, "е"));
    return fleetingStems.some((st) => st.length >= 3 && lw.startsWith(st));
  };
  const allowed = new Set([...words(foldKz(source.storytellerName)), ...(source.grandchildren ?? []).flatMap((g) => words(foldKz(g)))].map((w) => w.slice(0, 5)));
  const titleStems = new Set(words(foldKz(tale.title)).map((w) => w.slice(0, 5)));
  pages.forEach((p, i) => {
    const label = `стр. ${i + 1}`;
    const ss = sentences(p);
    if (ss.length > TALE2_MAX_SENTENCES) issues.push({ text: p, issue: `${label}: ${ss.length} предложений (> ${TALE2_MAX_SENTENCES})` });
    const long = ss.map((x) => words(x).length).filter((n) => n > TALE2_MAX_WORDS);
    if (long.length) issues.push({ text: p, issue: `${label}: длинное предложение ${Math.max(...long)} слов (> ${TALE2_MAX_WORDS})` });
    const scary = scaryIn(p, source.lang);
    if (scary) issues.push({ text: p, issue: `${label}: страшное / грустное «${scary}…»` });
    for (const y of p.match(YEAR) ?? []) issues.push({ text: p, issue: `${label}: год ${y} — в сказке годов нет` });
    const last = i === pages.length - 1;
    const realHere = new Set<string>();
    const invented = new Set<string>();
    for (const w of properNouns(p)) {
      const st = w.toLowerCase().slice(0, 5);
      if (heroStems.has(st) || isHero(w) || titleStems.has(st) || TALE_OK.has(st) || TALE_OK.has(st.slice(0, 4)) || TALE2_OK.has(st)) continue;
      if (allowed.has(st)) {
        if (!last) realHere.add(w); // имя рассказчика и внуков — только на последней странице
        continue;
      }
      if (real.has(st)) realHere.add(w);
      else invented.add(w);
    }
    if (realHere.size) issues.push({ text: p, issue: `${label}: настоящее имя или место из глав — ${[...realHere].join(", ")}` });
    // чаще всего это помощник на одну страницу («Сова») или эпитет с большой буквы — подсказка промпту, а не выдумка о семье
    if (invented.size) issues.push({ text: p, issue: `${label}: нет в списке героев — ${[...invented].join(", ")}` });
    if (/[a-z]{3,}/i.test(p) && !/[а-яё]/i.test(p)) issues.push({ text: p, issue: `${label}: текст не по-русски` });
  });
  const lastPage = pages.at(-1) ?? "";
  // #523: внуков несколько — обращение во множественном («Знаете, …»), а не «Знаешь, внуки»
  if ((source.grandchildren?.length ?? 0) > 1 && /(?<!\p{L})(?:знаешь|твой\s+(?:дедушк|бабушк)|твоя\s+бабушк)/iu.test(lastPage)) {
    issues.push({ text: lastPage, issue: "финал: внуков несколько, а обращение к одному («знаешь», «твой / твоя»)" });
  }
  // #523: сюжет-сказка, а не биография в масках — этапы жизни на страницах и план сказки
  const bio = pages.filter((p) => BIOGRAPHY.test(p)).length;
  if (bio > TALE2_MAX_BIOGRAPHY) issues.push({ text: tale.title, issue: `биография в масках: ${bio} страниц пересказывают этапы жизни (школа, работа, свадьба…)` });
  if (!tale.plan || !tale.plan.goal.trim() || tale.plan.steps.length !== 3) {
    issues.push({ text: tale.title, issue: `план: ${tale.plan ? `цель «${tale.plan.goal}», шагов ${tale.plan.steps.length} (нужно 3)` : "поля plan нет"}` });
  }
  if (source.finale && !hasFinale(lastPage, source.lang) && !lastPage.includes(source.storytellerName)) issues.push({ text: lastPage, issue: "финал без разгадки «это твоя бабушка / твой дедушка»" });
  if (!source.finale && hasFinale(lastPage, source.lang)) issues.push({ text: lastPage, issue: "финал выключен, а разгадка «твоя бабушка / твой дедушка» есть" });
  const moral = tale.moral.trim();
  if (!moral) issues.push({ text: tale.title, issue: "мораль: поля moral нет" });
  else if (words(moral).length > MORAL_MAX_WORDS) issues.push({ text: moral, issue: `мораль: ${words(moral).length} слов (> ${MORAL_MAX_WORDS})` });
  if (tale.heroes.length < 2) issues.push({ text: tale.title, issue: `картинки: героев ${tale.heroes.length} (нужно 2–5 с описанием внешности)` });
  for (const h of tale.heroes) if (!h.look.trim() || /[а-яё]/i.test(h.look)) issues.push({ text: h.name, issue: `картинки: внешность героя «${h.name}» не по-английски` });
  if (!tale.coverPrompt.trim() || /[а-яё]/i.test(tale.coverPrompt)) issues.push({ text: tale.coverPrompt, issue: "картинки: coverPrompt нет или не на английском" });
  for (const [i, p] of tale.pages.entries()) {
    if (!p.illustrationPrompt.trim() || /[а-яё]/i.test(p.illustrationPrompt)) issues.push({ text: p.illustrationPrompt, issue: `стр. ${i + 1}: illustrationPrompt не на английском` });
  }
  const n = source.stories.length;
  const src = tale.pages.map((p) => (typeof p.source === "number" && p.source >= 1 && p.source <= n ? p.source : null));
  const unanchored = src.filter((x) => x === null).length;
  if (unanchored > TALE2_MAX_UNANCHORED) issues.push({ text: tale.title, issue: `без опоры на главу: ${unanchored} страниц (> ${TALE2_MAX_UNANCHORED})` });
  const counts = new Map<number, number>();
  for (const x of src) if (x !== null) counts.set(x, (counts.get(x) ?? 0) + 1);
  return { title: tale.title, moral, pages, issues, unanchored, usedSources: [...counts.keys()].sort((a, b) => a - b), maxReuse: Math.max(0, ...counts.values()) };
}

/** Главы для сказки — как в lib/tale/pick: «сказочные» блоки первыми, по одной из блока, 2–5, текст ≤ 1800 знаков. */
const TALE_BLOCK_ORDER = ["childhood", "traditions", "roots", "youth", "love", "work", "legacy", "hardship"];
export function pickTaleChapters<T extends { block: string | null; title?: string; text_ru?: string }>(chapters: T[], max = 5): { title: string; text_ru: string }[] {
  const rank = (b: string | null) => {
    const i = TALE_BLOCK_ORDER.indexOf(b ?? "");
    return i === -1 ? TALE_BLOCK_ORDER.length : i;
  };
  const ready = chapters.filter((c) => c.text_ru?.trim()).sort((a, b) => rank(a.block) - rank(b.block));
  const seen = new Set<string>();
  const first: T[] = [];
  const rest: T[] = [];
  for (const c of ready) {
    const key = c.block ?? "none";
    (seen.has(key) ? rest : first).push(c);
    seen.add(key);
  }
  return [...first, ...rest].slice(0, max).map((c) => {
    const text = c.text_ru!.trim();
    return { title: c.title?.trim() || "Из жизни", text_ru: text.length > 1800 ? `${text.slice(0, 1800)}…` : text };
  });
}
