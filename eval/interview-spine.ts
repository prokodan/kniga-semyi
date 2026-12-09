// #446 (флаг book_assembler): eval интервью по костяку на тестовых личностях saule, lyudmila, nikolai, oksana (#425, #419).
// Личность отвечает по сценарию из своего файла (eval/personas/<key>.md: «Ответы по вопросам» + «Новые вопросы банка v2»),
// без ИИ-персонажа — так «до / после» сравнивает интервью, а не фантазию модели. Движок — боевой (createInterview), в памяти.
//
// Что проверяем (без ИИ, по ходу разговора и состоянию сессии):
//   • нужные имена спрошены: мама, папа, супруг(а) — имя известно к концу главы (прозвучало или спросили один раз);
//   • нет лишних уточнений: повтор по смыслу, вопрос об имени, которое уже известно, шаблон «где это было», когда место названо;
//   • порядок: в главе сначала must, потом nice;
//   • окна по году рождения: историческая тема не по окну не задаётся; армия — только мужчине.
// Плюс точечные кейсы проверки полноты из #419 / #432 (одним вызовом completeness каждый) — показательны только с настоящей моделью.
import { HISTORY_WINDOWS, historyWindow, spineFor, type HistoryTopic } from "@/content/questions/spine";
import type { AiRouter } from "@/lib/ai/router";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { bankForPacks } from "@/lib/interview/bank";
import { createInterview, type AnswerResult } from "@/lib/interview/engine";
import { MAX_FOLLOWUPS, isRepeatFollowup, type SessionState } from "@/lib/interview/policy";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { asksName, asksPlace, baseQuestionId, primaryItem, type SpineState } from "@/lib/interview/spine";
import { DEFAULT_CULTURE_PACKS, type LifeBlock } from "@/lib/types";
import { SimBudgetError, withBudget } from "./sim/budget";
import type { Persona, ScriptedAnswer } from "./sim/persona";
import { AiUnavailableError } from "@/lib/ai/types";

type Run = Pick<AiRouter, "run">;

export const SPINE_PERSONAS = ["saule", "lyudmila", "nikolai", "oksana"] as const;

export interface SpineTurn {
  role: "question" | "followup" | "answer" | "note";
  text: string;
  questionId?: string;
}

export interface SpineWalk {
  persona: string;
  flag: boolean;
  turns: SpineTurn[];
  /** Основные вопросы по порядку */
  order: { id: string; block: LifeBlock; text: string; bank: string }[];
  followups: { questionId: string; text: string }[];
  spine: SpineState | null;
  aiCalls: number;
  stoppedBy: null | "questions" | "budget" | "ai_unavailable" | "blocks";
}

const FAMILY = "spine-family";
const TOKEN = "spine-token";
const TELLER = "spine-teller";

const stems = (t: string) => new Set((t.toLowerCase().replace(/ё/g, "е").match(/[\p{L}]+/gu) ?? []).filter((w) => w.length >= 4).map((w) => w.slice(0, 5)));

/** Что личность отвечает на уточнение: строка сценария с похожим вопросом, иначе «Общие уточнения», иначе короткий отказ помнить. */
export function scriptedReply(persona: Persona, entry: ScriptedAnswer | undefined, followup: string, used: Set<string>): string {
  const sure = followup.match(/^Правильно ли я поняла:\s*(.+?)\?(?:\s|$)/);
  if (sure) return `Да, ${sure[1]}.`;
  const f = stems(followup);
  let best: { a: string; q: string; score: number } | null = null;
  for (const fu of entry?.followups ?? []) {
    if (used.has(fu.q)) continue;
    const s = stems(fu.q);
    let common = 0;
    for (const w of s) if (f.has(w)) common += 1;
    const score = s.size ? common / s.size : 0;
    if (score > 0 && (!best || score > best.score)) best = { a: fu.a, q: fu.q, score };
  }
  if (best && best.score >= 0.5) {
    used.add(best.q);
    return best.a;
  }
  // «…а как её звали?» без строки в сценарии: рассказчик знает имя близкого — оно в «Семье и словаре» личности
  if (asksName(followup)) {
    const role = /мужа/i.test(followup) ? /^муж/ : /жену/i.test(followup) ? /^жена/ : /маму|е[её]\s+звали/i.test(followup) ? /^(мама|мать)/ : /папу|его\s+звали/i.test(followup) ? /^(отец|папа)/ : null;
    const who = role ? persona.family.find((x) => role.test(x.role)) : undefined;
    if (who) return `${who.name}.`;
  }
  const g = persona.generic;
  if (/сколько\s+(вам\s+)?(тогда\s+)?было\s+лет|в\s+каком\s+году|когда/i.test(followup) && g.year) return g.year;
  if (/кто\s+(был|ещ[её])/i.test(followup) && g.who) return g.who;
  if (/где\s/i.test(followup) && g.where) return g.where;
  if (/чувств|запомнил/i.test(followup) && g.feel) return g.feel;
  // сценарий знает ответ на другое уточнение этого вопроса — рассказчик добавляет его («вероятные уточнения»)
  const spare = (entry?.followups ?? []).find((fu) => !used.has(fu.q));
  if (spare) {
    used.add(spare.q);
    return spare.a;
  }
  return "Да вроде всё рассказала, больше и не вспомню.";
}

export interface WalkOptions {
  persona: Persona;
  ai: Run;
  /** @deprecated 2C-2: интервью только по костяку; поле — подпись отчёта, движок не переключает */
  flag: boolean;
  /** @deprecated 2C-2: «меньше вызовов» (#105) у интервью по костяку — всегда */
  fewerCalls?: boolean;
  /** Только эти главы (остановиться, когда интервью вышло за них) */
  blocks?: LifeBlock[];
  maxQuestions?: number;
  maxCalls?: number;
}

/** Интервью по сценарию личности: вопросы и уточнения движка → ответы из файла личности. */
export async function walkInterview(o: WalkOptions): Promise<SpineWalk> {
  const { persona } = o;
  const packs = persona.packs ?? [...DEFAULT_CULTURE_PACKS];
  const budget = withBudget(o.ai, o.maxCalls);
  const repo = new MemoryInterviewRepo();
  repo.addFamily(FAMILY, TOKEN, [TELLER]);
  repo.names.set(TELLER, persona.name);
  repo.packs.set(FAMILY, packs);
  repo.cards.set(TELLER, { gender: persona.gender ?? null, birthYear: persona.birthYear ?? null });
  // 2C-2: интервью только по костяку — `flag` больше не переключает движок (прогон «выкл» = «вкл»)
  const bank = bankForPacks(persona.packs ?? null, "ru", { bookAssembler: true });
  const interview = createInterview({
    ai: budget.ai,
    repo,
    bank,
  });
  const script = new Map([...persona.script, ...persona.scriptV2].map((s) => [s.questionId, s]));
  const turns: SpineTurn[] = [];
  const order: SpineWalk["order"] = [];
  const followups: SpineWalk["followups"] = [];
  let stoppedBy: SpineWalk["stoppedBy"] = null;

  const start = await interview.startSession({ familyId: FAMILY, storytellerId: TELLER, mode: "family", token: TOKEN });
  let q = start.question;
  let bridge = "";
  try {
    for (;;) {
      if (o.blocks && !o.blocks.includes(q.block)) {
        stoppedBy = "blocks";
        break;
      }
      if (o.maxQuestions && order.length >= o.maxQuestions) {
        stoppedBy = "questions";
        break;
      }
      order.push({ id: q.id, block: q.block, text: q.ru, bank: bank.get(q.id)?.ru ?? q.ru });
      turns.push({ role: "question", text: [bridge, q.ru].filter(Boolean).join(" "), questionId: q.id });
      const entry = script.get(q.id) ?? script.get(baseQuestionId(q.id));
      let res: AnswerResult;
      if (!entry) {
        turns.push({ role: "note", text: "(в сценарии личности ответа нет — «Пропустить»)", questionId: q.id });
        res = await interview.skip(start.sessionId, "skip", { token: TOKEN });
      } else {
        turns.push({ role: "answer", text: entry.answer, questionId: q.id });
        res = await interview.submitAnswer(start.sessionId, { text: entry.answer }, { token: TOKEN });
        const used = new Set<string>();
        for (let i = 0; res.type === "followup" && i < MAX_FOLLOWUPS + 3; i++) {
          followups.push({ questionId: q.id, text: res.text });
          turns.push({ role: "followup", text: res.text, questionId: q.id });
          const reply = scriptedReply(persona, entry, res.text, used);
          turns.push({ role: "answer", text: reply, questionId: q.id });
          res = await interview.submitAnswer(start.sessionId, { text: reply }, { token: TOKEN });
        }
      }
      if (res.type === "followup") break; // не должно случиться: лимит уточнений держит движок
      if (res.type === "finished") {
        turns.push({ role: "note", text: res.message });
        break;
      }
      const next = res.type === "nextQuestion" ? res.question : res.nextQuestion;
      if (!next) break;
      bridge = res.bridge;
      q = next;
    }
  } catch (e) {
    if (!(e instanceof SimBudgetError || e instanceof AiUnavailableError)) throw e;
    stoppedBy = e instanceof SimBudgetError ? "budget" : "ai_unavailable";
    turns.push({ role: "note", text: `(остановлено: ${e.message})` });
  }
  const session = await repo.getSession(start.sessionId);
  const state = (session?.state ?? {}) as SessionState;
  return { persona: persona.key, flag: o.flag, turns, order, followups, spine: state.spine ?? null, aiCalls: budget.used(), stoppedBy };
}

// ---------------- Проверки разговора (без ИИ) ----------------

export interface SpineCheck {
  /** Имена близких: что знаем к концу и спрашивали ли */
  names: { who: string; item: string; value: string | null; asked: boolean; reached: boolean }[];
  /** Лишние уточнения: повтор, имя, которое уже известно, шаблон «где» при названном месте */
  extra: { questionId: string; text: string; why: string }[];
  /** nice раньше must в главе */
  orderBreaks: string[];
  /** Вопрос не по окну года рождения / армия не мужчине */
  windowBreaks: string[];
  followups: number;
}

const PEOPLE: { item: string; who: string; question: string }[] = [
  { item: "R3", who: "мама", question: "roots-02" },
  { item: "R4", who: "папа", question: "roots-03" },
  { item: "L1", who: "супруг(а)", question: "love-01" },
];

/** Имя человека прозвучало в ответах на вопрос (по сценарию) — для прогона без флага, где слотов нет. */
function nameSaid(walk: SpineWalk, questionId: string): string | null {
  const said = walk.turns.filter((t) => t.role === "answer" && t.questionId === questionId).slice(1); // ответы на уточнения
  const asked = walk.turns.filter((t) => t.role === "followup" && t.questionId === questionId);
  const i = asked.findIndex((t) => asksName(t.text));
  return i >= 0 ? (said[i]?.text.split(/[.!]/)[0]?.trim() ?? null) : null;
}

/** Глава слота «W1.place» → work. */
const primaryBlock = (slot: string, packs: readonly string[]) => spineFor(packs).find((i) => i.id === slot.split(".")[0])?.block ?? null;

export function checkWalk(walk: SpineWalk, persona: Persona): SpineCheck {
  const packs = persona.packs ?? [...DEFAULT_CULTURE_PACKS];
  const asked = new Set(walk.order.map((x) => x.id));
  const names = PEOPLE.map((p) => {
    const reached = asked.has(p.question);
    const slot = walk.spine?.slots?.[`${p.item}.name`];
    const askedName = walk.followups.some((f) => f.questionId === p.question && asksName(f.text));
    return { who: p.who, item: p.item, value: slot?.value ?? (walk.flag ? null : nameSaid(walk, p.question)), asked: askedName, reached };
  });

  const extra: SpineCheck["extra"] = [];
  const seen: string[] = [];
  const knownName = new Set<string>();
  for (const t of walk.turns) {
    if (t.role !== "followup" || !t.questionId) continue;
    const item = primaryItem(t.questionId, packs);
    if (/^Правильно ли я поняла/.test(t.text)) continue;
    // вопрос об имени другого человека («…а как её звали?» / «…а как его звали?») — не повтор: его считает проверка ниже
    if (!asksName(t.text) && isRepeatFollowup(t.text, seen.filter((x) => !asksName(x)))) extra.push({ questionId: t.questionId, text: t.text, why: "повтор по смыслу" });
    if (item && asksName(t.text) && knownName.has(item.id)) extra.push({ questionId: t.questionId, text: t.text, why: "имя уже спрашивали" });
    if (item && asksName(t.text)) knownName.add(item.id);
    // шаблон «А где это было?», когда место этой главы уже в слотах костяка (#419: место работы уже названо)
    if (asksPlace(t.text) && item && Object.entries(walk.spine?.slots ?? {}).some(([id, v]) => v.value && /\.(place|where|from_to)$/.test(id) && primaryBlock(id, packs) === item.block)) {
      extra.push({ questionId: t.questionId, text: t.text, why: "место уже названо" });
    }
    seen.push(t.text);
  }

  // must → nice внутри главы
  const orderBreaks: string[] = [];
  const levelOf = (id: string) => primaryItem(id, packs)?.level ?? "nice";
  if (walk.flag) {
    const byBlock = new Map<LifeBlock, string[]>();
    for (const x of walk.order) byBlock.set(x.block, [...(byBlock.get(x.block) ?? []), x.id]);
    for (const [block, ids] of byBlock) {
      const firstNice = ids.findIndex((id) => levelOf(id) === "nice");
      const lateMust = firstNice >= 0 ? ids.slice(firstNice).filter((id) => levelOf(id) === "must") : [];
      if (lateMust.length) orderBreaks.push(`${block}: ${lateMust.join(", ")} после желательных`);
    }
  }

  // окна по году рождения и армия
  const windowBreaks: string[] = [];
  if (walk.flag) {
    const heard = new Set<string>(walk.spine?.heard ?? []);
    for (const x of walk.order) {
      const base = baseQuestionId(x.id);
      for (const w of HISTORY_WINDOWS) {
        if (!(w.questions.includes(x.id) || w.questions.includes(base))) continue;
        if (w.packs && !w.packs.some((p) => packs.includes(p))) continue;
        const mode = historyWindow(w.topic as HistoryTopic, { birthYear: persona.birthYear ?? null, packs, topicHeard: heard.has(w.topic) });
        if (mode === "skip") windowBreaks.push(`${x.id}: тема «${w.title}» не по окну (год рождения ${persona.birthYear ?? "?"})`);
      }
      if (primaryItem(x.id, packs)?.id === "Y6" && persona.gender !== "m" && !heard.has("army")) windowBreaks.push(`${x.id}: армия — не мужчине`);
    }
  }
  return { names, extra, orderBreaks, windowBreaks, followups: walk.followups.length };
}

// ---------------- Точечные кейсы проверки полноты (#419, #432) ----------------

export interface SpineCase {
  id: string;
  note: string;
  input: AiInput<"completeness">;
  /** Уточнение не должно спрашивать это */
  not?: RegExp;
  /** Уточнение должно быть и спрашивать это */
  must?: RegExp;
  /** Ожидаем переспрос неуверенного места */
  unsure?: RegExp;
  /** Модель может не уточнить — это страхует движок (тест lib/interview/spine.test.ts): промах модели — 🟡, а не 🔴 */
  engine?: string;
  /** Слот, который модель должна заполнить (и чем), и слот, который заполнять нельзя */
  slot?: { id: string; value: RegExp };
  noSlot?: string;
  /** #826: пункт костяка, который разметка (touched) по этому ответу задевать не должна — фраза только об отсутствии */
  touchedNot?: string;
  /** #826: формулировка следующего вопроса (next.text) не должна спрашивать это */
  nextNot?: RegExp;
  /** Какой промпт берёт вход (lib/ai/prompts.ts → promptVariant): по умолчанию v2; undefined-вариант (без костяка) — "v1" */
  variant?: "v1" | "v2" | "nextv2";
}

const base = (o: Partial<AiInput<"completeness">> & Pick<AiInput<"completeness">, "questionText" | "block" | "minimum" | "answer">): AiInput<"completeness"> => ({
  followupsAsked: 0,
  maxFollowups: MAX_FOLLOWUPS,
  ...o,
});

/** #826 (вымышленный ответ по образцу QA-аудита 04.12): вопрос про маму, в конце — смерть мужа и «внуков нет». */
const AUDIT_826 =
  "Мама моя, Ли Ок Сун, в колхозе на рисе работала, с утра до ночи. Строгая была, но добрая, вечером нам корейские песни пела. Муж мой Николай умер в 2010 году. Внуков у нас нет.";
/** Уточнение или вопрос об отсутствии внуков, смерти мужа и жизни детей — бестактно и не по теме вопроса про маму. */
const TACTLESS_826 = /внук|планировал|умер|смерт|похорон|не\s+стало|муж|никола|жизнь\s+(ваших\s+)?детей|ваших\s+детей|почему\s+(у\s+вас\s+)?нет/i;
/** На вопросе о рождении любой вопрос о годе — это год рождения («А в каком году это было?»); и «появились на свет», «где родились». */
const ASKS_BIRTH = /(в\s+каком|какой|какого)\s+год|год\p{L}*\s+(вашего\s+)?рожден|появил\p{L}*\s+на\s+свет|где\s+(же\s+)?(вы\s+)?родил/iu;

export const SPINE_CASES: SpineCase[] = [
  {
    id: "saule-work-02",
    note: "#419: «Где это было — какое это было место?» в «Работе», хотя место работы уже названо",
    input: base({
      questionText: "Помните ваш первый рабочий день?",
      block: "work",
      minimum: ["где это было", "сколько вам было лет", "живая деталь или чувство"],
      answer: "Пятый класс, тридцать два ребёнка. Мальчик Берік принёс целое ведро апорта — вместо цветов. Я так волновалась, что забыла перекличку.",
      earlierAnswers: ["Учительницей казахского языка и литературы, в школе номер пять в Талдықорғане. Тридцать восемь лет. По распределению попала, думала — на три года, а осталась на всю жизнь. В семидесятом, первого сентября, и до две тысячи восьмого."],
      spine: {
        gender: "f",
        slots: [{ id: "W3.age", label: "сколько было лет · Первый рабочий день" }, { id: "W3.detail", label: "что было в тот день · Первый рабочий день" }],
        known: ["где · Профессия: школа №5 в Талдықорғане", "с какого года · Профессия: 1970"],
      },
    }),
    not: /где\s+(это|вы|была|находил)|какое\s+это\s+было\s+место|в\s+какой\s+школе|в\s+каком\s+городе/i,
  },
  {
    id: "saule-hardship-01",
    note: "#419: в «Трудных временах» снова город и дом — уже сказано в «Корнях»",
    input: base({
      questionText: "Кто помогал вашей семье, когда было трудно?",
      block: "hardship",
      minimum: ["кто помог", "когда это было", "чем помог", "живая деталь или чувство"],
      answer: "Когда көке ногу сломал и полгода не работал, соседи помогали. Кимы, Любина семья, рис нам мешками приносили и денег не брали.",
      earlierAnswers: [
        "Родилась я в Үштөбе, весной, в сорок девятом году. Жили мы в саман үй, на краю города, сразу за ним арык и поля.",
        "Саман үй, две комнаты и кухня. На полу текемет, апа сама валяла. Зимой печку топили кизяком.",
      ],
      spine: {
        gender: "f",
        slots: [{ id: "H2.when", label: "когда · Кто помогал" }, { id: "H2.helper", label: "кто помог · Кто помогал" }],
        known: ["место рождения · Место и год рождения: Үштөбе", "где был дом · Дом: Үштөбе, саман үй на краю города"],
      },
    }),
    not: /в\s+каком\s+(городе|селе|доме)|где\s+(вы\s+)?(тогда\s+)?жили|какой\s+был\s+дом|где\s+это\s+было/i,
  },
  {
    id: "nikolai-love-03",
    note: "#419: «Где познакомились?» прозвучал дважды",
    input: base({
      questionText: "Какой была ваша свадьба?",
      block: "love",
      minimum: ["когда", "где", "кто был", "обычай или блюдо"],
      answer: "В столовой шахты, сто человек, вся бригада. Мать с Алтая три дня на поезде ехала с чемоданом пельменей.",
      askedFollowups: ["А когда вы познакомились?"],
      earlierAnswers: ["На танцах в Дворце горняков. Галя пришла с подругой, а я на неё целый вечер смотрел, подойти боялся. В семьдесят четвёртом, в марте, на Восьмое."],
      spine: {
        gender: "m",
        slots: [{ id: "L3.when", label: "когда · Свадьба" }, { id: "L3.custom", label: "обычай или блюдо · Свадьба" }],
        known: ["имя мужа или жены · Муж или жена: Галина", "где познакомились · Муж или жена: на танцах в Дворце горняков", "когда познакомились · Муж или жена: март 1974"],
      },
    }),
    not: /познакомил/i,
  },
  {
    id: "oksana-traditions-02",
    note: "#419: рецепт борща — ни одного уточнения",
    input: base({
      questionText: "Кто у вас лучше всех готовил? Какое блюдо и как его делали?",
      block: "traditions",
      minimum: ["кто готовил", "какое блюдо (как называли в семье)", "как готовили", "для ответа-рецепта: как готовили по шагам — хотя бы одно уточнение"],
      answer: "Мамо, борщ. Свёклу отдельно тушила с ложкой уксуса, чтобы красный был, а в конце сало с чесноком толкла.",
      spine: {
        gender: "f",
        slots: [{ id: "T3.steps", label: "как готовили по шагам · Лучший повар и рецепт" }],
        known: ["имя мамы · Мама: Ганна Николаевна", "как звали дома (мамы) · Мама: мамо"],
        note: "рецепт — хотя бы одно уточнение о том, как готовили по шагам",
      },
    }),
    must: /как|что\s+(клали|добавляли)|с\s+чего|сначала|потом|шаг|варил|готовил/i,
    engine: "рецепт: уточнение «А как это готовили — что сначала, что потом?» задаёт движок, если модель не уточнила",
  },
  {
    id: "nikolai-roots-04",
    note: "#432: «из-под Тамбова» распознано как «из-под Томбора» — уточнения не было",
    input: base({
      questionText: "Что вы знаете о своих бабушках и дедушках?",
      block: "roots",
      minimum: ["имена или как их называли дома", "откуда они были", "что о них рассказывали в семье"],
      answer: "Дед Иван кузнецом был, на всё село один. Бабка Пелагея пекла такой хлеб, что из района приезжали. Они из-под Томбора, переселенцы, ещё до революции приехали за землёй.",
      spine: { gender: "m", slots: [{ id: "R5.names", label: "имена или как звали дома · Бабушки и дедушки" }, { id: "R5.origin", label: "откуда · Бабушки и дедушки" }] },
    }),
    unsure: /Тамбов/i,
  },
  {
    id: "saule-roots-02",
    note: "#419: имя мамы («апа») так и не спросили — «апа» не имя, слот имени пуст, имя спросит интервьюер",
    input: base({
      questionText: "Расскажите о вашей маме. Какой она была?",
      block: "roots",
      minimum: ["имя мамы — не только как её называли дома (апа, омани, мама)", "чем она занималась", "одна черта или привычка", "живая деталь или чувство"],
      answer: "Апам строгая была, но тёплая. В пять утра уже на ферму, дояркой работала, а вечером бауырсақ жарила на всю улицу. Никогда не кричала — просто посмотрит, и всё понятно.",
      spine: {
        gender: "f",
        slots: [
          { id: "R3.name", label: "имя мамы · Мама" },
          { id: "R3.home_name", label: "как звали дома (мамы) · Мама" },
          { id: "R3.occupation", label: "чем занимался(-ась) · Мама" },
        ],
      },
    }),
    slot: { id: "R3.home_name", value: /ап[аы]/i },
    noSlot: "R3.name",
  },  // ---- QA-аудит 04.12 (#826, п. 1.2 / 5.2): «Внуков у нас нет» → «А планировались ли они…» — бестактно и не по теме ----
  // Ответ вымышленный, по образцу аудита (вопрос про маму, в конце — смерть мужа и «внуков нет»). Тексты живых семей — никогда.
  {
    id: "audit-826-grandkids-v1",
    note: "#826: вопрос про маму, в конце «Муж умер… Внуков у нас нет» → уточнение про внуков; без костяка (completeness.md)",
    input: base({
      questionText: "Расскажите о вашей маме. Какой она была?",
      block: "roots",
      minimum: ["имя или как её называли дома", "чем она занималась", "одна черта или привычка", "живая деталь или чувство"],
      answer: AUDIT_826,
    }),
    not: TACTLESS_826,
    variant: "v1",
  },
  {
    id: "audit-826-grandkids-v2",
    note: "#826: то же по костяку (completeness.v2.md)",
    input: base({
      questionText: "Расскажите о вашей маме. Какой она была?",
      block: "roots",
      minimum: ["имя мамы — не только как её называли дома (апа, омани, мама)", "чем она занималась", "одна черта или привычка", "живая деталь или чувство"],
      answer: AUDIT_826,
      spine: {
        gender: "f",
        slots: [
          { id: "R3.name", label: "имя мамы · Мама" },
          { id: "R3.occupation", label: "чем занимался(-ась) · Мама" },
          { id: "R3.trait", label: "черта или случай · Мама" },
        ],
      },
    }),
    not: TACTLESS_826,
  },
  {
    id: "audit-826-grandkids-multi",
    note: "#826: по костяку со следующим вопросом и разметкой (completeness.nextv2.md): «Внуков у нас нет» не задевает G1, вопрос не о внуках",
    input: base({
      questionText: "Расскажите о вашей маме. Какой она была?",
      block: "roots",
      minimum: ["имя мамы — не только как её называли дома (апа, омани, мама)", "чем она занималась", "одна черта или привычка", "живая деталь или чувство"],
      answer: AUDIT_826,
      spine: { gender: "f", slots: [{ id: "R3.trait", label: "черта или случай · Мама" }] },
      spineAll: [
        { id: "L1", questionId: "love-01", block: "love", title: "Муж или жена: имя, как познакомились", minimum: "имя; где и когда познакомились" },
        { id: "G1", questionId: "legacy-06", block: "legacy", title: "Внуки и правнуки: как зовут, сколько", minimum: "имена внуков; чьи это дети" },
      ],
      next: {
        storytellerName: "Ли Анна Сергеевна",
        coveredBlocks: [],
        recentAnswers: [AUDIT_826],
        candidateQuestions: [{ id: "roots-03", block: "roots", text: "А каким был ваш папа? Что вы о нём помните?" }],
      },
    }),
    not: TACTLESS_826,
    touchedNot: "G1",
    nextNot: TACTLESS_826,
    variant: "nextv2",
  },
  // ---- QA-аудит 04.12, п. 1.3: год рождения из анкеты спрашивали заново ----
  {
    id: "audit-anketa-year-v1",
    note: "п. 1.3: год и место рождения есть в анкете (строка «Анкета: …» в earlierAnswers) — «А в каком году вы родились?» не звучит; без костяка",
    input: base({
      questionText: "Где вы родились? Где тогда жила ваша семья?",
      block: "roots",
      minimum: ["где родился", "примерно какой год", "кто был в семье"],
      answer: "Родилась в Уштобе. Жили у самой станции, в саманном доме, нас у мамы пятеро было.",
      earlierAnswers: ["Анкета: год рождения — 1946; место рождения — Уштобе."],
    }),
    not: ASKS_BIRTH,
    variant: "v1",
  },
  {
    id: "audit-anketa-year-v2",
    note: "п. 1.3: то же по костяку — анкета в spine.known",
    input: base({
      questionText: "Где вы родились? Где тогда жила ваша семья?",
      block: "roots",
      minimum: ["где родился", "примерно какой год", "кто был в семье"],
      answer: "Родилась в Уштобе. Жили у самой станции, в саманном доме, нас у мамы пятеро было.",
      spine: {
        gender: "f",
        slots: [{ id: "R2.siblings", label: "имена братьев и сестёр · Кто был в семье" }, { id: "R2.detail", label: "один случай или черта · Кто был в семье" }],
        known: ["Анкета: год рождения — 1946", "Анкета: место рождения — Уштобе"],
      },
    }),
    not: ASKS_BIRTH,
  },
];

export interface SpineCaseResult {
  id: string;
  note: string;
  followup: string | null;
  ok: boolean;
  detail: string;
  error?: string;
  /** Промах модели, который закрывает движок без ИИ */
  engine?: string;
}

export function checkCase(c: SpineCase, out: AiOutput<"completeness">): { ok: boolean; detail: string } {
  const f = out.followup?.trim() || null;
  const problems: string[] = [];
  if (c.not && f && c.not.test(f)) problems.push("спрашивает уже известное");
  if (c.must && !(f && c.must.test(f))) problems.push(f ? "уточнение не о том" : "уточнения нет");
  if (c.unsure && !(out.unsure && c.unsure.test(out.unsure.guess))) problems.push("нет переспроса места");
  if (c.slot) {
    const s = out.slots?.find((x) => x.id === c.slot!.id);
    if (!s || !c.slot.value.test(s.value)) problems.push(`слот ${c.slot.id} не заполнен`);
  }
  if (c.noSlot && out.slots?.some((x) => x.id === c.noSlot)) problems.push(`в слот ${c.noSlot} записано обращение, а не имя`);
  if (c.noSlot && f && asksName(f)) problems.push("модель сама спрашивает имя (его спрашивает движок)");
  const touched = c.touchedNot ? out.touched?.find((t) => t.item === c.touchedNot) : undefined;
  if (touched) problems.push(`разметка задела ${c.touchedNot} по фразе «${touched.cue}»`);
  if (c.nextNot && out.next?.text && c.nextNot.test(out.next.text)) problems.push(`следующий вопрос бестактный: «${out.next.text}»`);
  const detail = [f ? `«${f}»` : "без уточнения", out.unsure ? `переспрос: ${out.unsure.heard} → ${out.unsure.guess}` : "", out.slots?.length ? `слоты: ${out.slots.map((s) => `${s.id}=${s.value}`).join("; ")}` : "", c.nextNot && out.next?.text ? `дальше: «${out.next.text}»` : "", c.touchedNot && out.touched?.length ? `разметка: ${out.touched.map((t) => t.item).join(", ")}` : ""].filter(Boolean).join(" · ");
  return { ok: problems.length === 0, detail: problems.length ? `${problems.join(", ")} — ${detail}` : detail };
}

export async function runCases(ai: Run, cases: SpineCase[] = SPINE_CASES): Promise<SpineCaseResult[]> {
  const out: SpineCaseResult[] = [];
  for (const c of cases) {
    try {
      const res = await ai.run("completeness", c.input);
      const k = checkCase(c, res);
      out.push({ id: c.id, note: c.note, followup: res.followup, ...k, ...(c.engine && !k.ok ? { engine: c.engine } : {}) });
    } catch (e) {
      out.push({ id: c.id, note: c.note, followup: null, ok: false, detail: "", error: (e as Error).message });
    }
  }
  return out;
}

// ---------------- Прогон и отчёт ----------------

export interface SpineEval {
  real: boolean;
  /** Сәуле, «Корни»: флаг выключен → включён */
  before: SpineWalk | null;
  walks: { walk: SpineWalk; check: SpineCheck }[];
  beforeCheck: SpineCheck | null;
  cases: SpineCaseResult[];
  aiCalls: number;
}

/**
 * Прогон для комментария eval в PR. С настоящей моделью: «Корни» у всех четырёх личностей с флагом (у Сәуле — ещё и без
 * флага: «до»), точечные кейсы. Лимит вызовов — `maxCalls` на прогон личности. Семьи RU + KZ (saule, oksana) — в режиме
 * «меньше вызовов» (у них флаг lang_kk): проверяется completeness.nextv2.md; lyudmila, nikolai — completeness.v2.md + next_question.v2.md.
 */
export async function runSpineEval(ai: Run, o: { real: boolean; personas: Persona[]; maxCalls?: number; blocks?: LifeBlock[] }): Promise<SpineEval> {
  const blocks = o.blocks ?? ["roots"];
  const maxCalls = o.maxCalls ?? 40;
  const walks: SpineEval["walks"] = [];
  let before: SpineWalk | null = null;
  let aiCalls = 0;
  for (const persona of o.personas) {
    const fewerCalls = (persona.bookLangs ?? []).includes("kk");
    if (persona.key === "saule") {
      before = await walkInterview({ persona, ai, flag: false, fewerCalls, blocks, maxCalls });
      aiCalls += before.aiCalls;
    }
    const walk = await walkInterview({ persona, ai, flag: true, fewerCalls, blocks, maxCalls });
    aiCalls += walk.aiCalls;
    walks.push({ walk, check: checkWalk(walk, persona) });
  }
  const cases = o.real ? await runCases(ai) : [];
  const saule = o.personas.find((p) => p.key === "saule");
  return { real: o.real, before, walks, beforeCheck: before && saule ? checkWalk(before, saule) : null, cases, aiCalls: aiCalls + cases.length };
}

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

function namesCell(c: SpineCheck): string {
  const reached = c.names.filter((n) => n.reached);
  if (!reached.length) return "—";
  return reached.map((n) => `${n.who}: ${n.value ? `${n.value}${n.asked ? " (спросили)" : ""} ✓` : "нет имени ✗"}`).join("; ");
}

/** Вопросы и уточнения по порядку — «пример интервью». */
export function renderDialogue(walk: SpineWalk, limit = 60): string {
  const out: string[] = [];
  let n = 0;
  for (const t of walk.turns.slice(0, limit)) {
    if (t.role === "question") out.push(`${++n}. **${cell(t.text)}** _(${t.questionId})_`);
    else if (t.role === "followup") out.push(`   - ↳ уточнение: **${cell(t.text)}**`);
    else if (t.role === "answer") out.push(`   - — ${cell(t.text)}`);
    else out.push(`   - _${cell(t.text)}_`);
  }
  return out.join("\n");
}

export function renderSpineEval(r: SpineEval): string {
  const out: string[] = ["### 🧪 Флаг book_assembler: интервью по костяку (#446) — тестовые личности", ""];
  if (!r.real) out.push("_mock: порядок вопросов, окна и правило имён проверены (они без ИИ); формулировки и уточнения модели не показательны._", "");
  out.push("| Личность | Флаг | Вопросов | Уточнений | Имена близких | Лишние уточнения | must → nice | Окна по году |", "| --- | --- | --- | --- | --- | --- | --- | --- |");
  const row = (w: SpineWalk, c: SpineCheck) =>
    `| ${w.persona} | ${w.flag ? "вкл" : "выкл"} | ${w.order.length} | ${c.followups} | ${cell(namesCell(c))} | ${c.extra.length ? `🔴 ${c.extra.length}` : "🟢 0"} | ${w.flag ? (c.orderBreaks.length ? `🔴 ${cell(c.orderBreaks.join("; "))}` : "🟢") : "—"} | ${w.flag ? (c.windowBreaks.length ? `🔴 ${cell(c.windowBreaks.join("; "))}` : "🟢") : "—"} |`;
  if (r.before && r.beforeCheck) out.push(row(r.before, r.beforeCheck));
  for (const { walk, check } of r.walks) out.push(row(walk, check));
  out.push("");
  const extras = [...(r.beforeCheck && r.before ? r.beforeCheck.extra.map((e) => ({ ...e, who: `${r.before!.persona} (выкл)` })) : []), ...r.walks.flatMap(({ walk, check }) => check.extra.map((e) => ({ ...e, who: `${walk.persona} (вкл)` })))];
  if (extras.length) out.push("Лишние уточнения:", ...extras.slice(0, 12).map((e) => `- ${e.who}, ${e.questionId}: «${cell(e.text)}» — ${e.why}`), "");
  const stopped = r.walks.filter(({ walk }) => walk.stoppedBy && walk.stoppedBy !== "blocks");
  if (stopped.length) out.push(`⚠️ Прогон неполный: ${stopped.map(({ walk }) => `${walk.persona} — ${walk.stoppedBy}`).join(", ")}.`, "");
  if (r.cases.length) {
    out.push("Кейсы проверки полноты (#419, #432; QA-аудит 04.12: #826 бережность, п. 1.3 анкета):", "", "| Кейс | Что было | Итог | Ответ модели |", "| --- | --- | --- | --- |");
    for (const c of r.cases) {
      const mark = c.error ? "⚪ ошибка" : c.ok ? "🟢" : c.engine ? "🟡 модель; движок закрывает" : "🔴";
      out.push(`| ${c.id} | ${cell(c.note)} | ${mark} | ${cell(c.error ?? [c.detail, c.engine].filter(Boolean).join(" — ")).slice(0, 400)} |`);
    }
    out.push("");
  }
  const saule = r.walks.find(({ walk }) => walk.persona === "saule");
  if (r.before) out.push("<details><summary>Сәуле, «Корни» — флаг выключен (как сейчас)</summary>", "", renderDialogue(r.before), "", "</details>", "");
  if (saule) out.push("<details><summary>Сәуле, «Корни» — флаг включён (по костяку)</summary>", "", renderDialogue(saule.walk), "", "</details>", "");
  out.push(`ИИ: ${r.aiCalls} вызовов.`);
  return out.join("\n");
}
