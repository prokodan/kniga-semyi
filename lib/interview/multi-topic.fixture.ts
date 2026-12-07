// #677 E: персонаж «Ким-говорун» для тестов интервью «один ответ — несколько историй» (флаг multi_topic). Сценарные
// монологи — дословно из #677 E (на вопрос-триггер — монолог, на остальные — длинный ответ без других тем) и золотая
// разметка `touched`, которую «модель» возвращает на этот монолог. Заглушка ИИ (mock) сама ничего не размечает —
// тесты подменяют ответ completeness золотом (как разметила бы хорошая модель) и проверяют решения движка.
// Чистые данные + сборка движка в памяти: ключи, база и сеть не нужны.
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import type { StoryTouched } from "@/lib/types";
import { bankForPacks } from "./bank";
import { createInterview, type AnswerResult } from "./engine";
import { nameTokens, needKinds, saysYear, type NeedKind } from "./multi";
import type { SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";

export const KIM_PACKS = ["general", "koryo"];

type Gold = Omit<StoryTouched, "story_id" | "questionId">;

export interface Monologue {
  trigger: string;
  text: string;
  gold: Gold[];
}

/**
 * #677 E: пять монологов Кима (дословно) и золото — пункты вне вопроса-триггера.
 * #721: уровни R4, C2, C3, G6 — как у персонажа `eval/personas/kim-talker.md` (сверка 03.12, #718 и #732), по правилу
 * «full = сказан весь минимум пункта»: R4 — случая нет, C2 — что произошло, не сказано, C3 — почему именно она, G6 —
 * почему это важно. Меняете уровень у персонажа — меняйте и здесь.
 */
export const KIM_MONOLOGUES: Monologue[] = [
  {
    trigger: "roots-01",
    text:
      "Ну, значит, родился я в Уштобе, в сороковом. Родители из-под Посьета, в тридцать седьмом нас… их привезли в товарняке — " +
      "хальмони рассказывала, месяц ехали, на стоянках рис варили. Аппади, Ким Пётр Санхович, бригадир на рисе был, с утра до " +
      "ночи на чеке. Мама шила на всю улицу, машинка до ночи стучала. Нас четверо: Валя старшая, я, Коля, Люба.",
    gold: [
      { item: "R2", level: "full", missing: [], cue: "Нас четверо: Валя старшая, я, Коля, Люба", quote: { start: "Нас четверо", end: "Коля, Люба" } },
      { item: "R4", level: "partial", missing: ["один случай или привычка"], cue: "Аппади, Ким Пётр Санхович, бригадир на рисе был", quote: { start: "Аппади, Ким Пётр Санхович", end: "до ночи на чеке" } },
      { item: "R3", level: "partial", missing: ["имя мамы", "одна черта или привычка"], cue: "Мама шила на всю улицу, машинка до ночи стучала", quote: { start: "Мама шила на всю улицу", end: "машинка до ночи стучала" } },
      { item: "R8", level: "partial", missing: ["одна история целиком"], cue: "хальмони рассказывала, месяц ехали, на стоянках рис варили", quote: { start: "хальмони рассказывала", end: "на стоянках рис варили" } },
      { item: "H4", level: "partial", missing: ["что помнит или что рассказывали"], cue: "в тридцать седьмом их привезли в товарняке", quote: { start: "Родители из-под Посьета", end: "их привезли в товарняке" } },
    ],
  },
  {
    trigger: "childhood-01",
    text:
      "Дом саманный, печка посередине, хальмони с нами жила. После войны голодно было, весной лебеду ели. Летом на арыке рыбу " +
      "руками ловили — в сорок седьмом… нет, в сорок восьмом, с Валей. С восьми лет отцу на чеке помогал. Ближе всех мне Валя была.",
    gold: [
      { item: "C4", level: "partial", missing: ["во что играли"], cue: "Летом на арыке рыбу руками ловили", quote: { start: "Летом на арыке", end: "с Валей" } },
      { item: "C2", level: "partial", missing: ["что произошло"], cue: "в сорок восьмом на арыке рыбу руками ловили с Валей", quote: { start: "Летом на арыке", end: "с Валей" } },
      { item: "C5", level: "partial", missing: ["случай или деталь"], cue: "С восьми лет отцу на чеке помогал", quote: { start: "С восьми лет", end: "на чеке помогал" } },
      { item: "C3", level: "partial", missing: ["почему именно он или она"], cue: "Ближе всех мне Валя была", quote: { start: "Ближе всех мне", end: "Валя была" } },
      { item: "H3", level: "partial", missing: ["как выживали"], cue: "После войны голодно было, весной лебеду ели", quote: { start: "После войны голодно было", end: "весной лебеду ели" } },
    ],
  },
  {
    trigger: "youth-01",
    text:
      "Школа в Уштобе, по-русски, корейский только дома. Физрук Иван Семёнович — волейбол. Отец сказал: «Рис — наш хлеб», — и я в " +
      "сельхозинститут в Алма-Ату, в пятьдесят восьмом. В шестьдесят втором агрономом в совхоз, первый день в сапогах на чеке утонул. " +
      "А в шестьдесят третьем на танцах в клубе увидел Галю Тен, учительницу…",
    gold: [
      { item: "Y3", level: "partial", missing: ["чем запомнился"], cue: "Физрук Иван Семёнович — волейбол", quote: { start: "Физрук Иван Семёнович", end: "волейбол" } },
      { item: "Y2", level: "full", missing: [], cue: "Отец сказал: рис — наш хлеб, и я в сельхозинститут в Алма-Ату", quote: { start: "Отец сказал", end: "в пятьдесят восьмом" } },
      { item: "W1", level: "full", missing: [], cue: "В шестьдесят втором агрономом в совхоз", quote: { start: "В шестьдесят втором", end: "агрономом в совхоз" } },
      { item: "W3", level: "partial", missing: ["живая деталь или чувство"], cue: "первый день в сапогах на чеке утонул", quote: { start: "первый день в сапогах", end: "на чеке утонул" } },
      // L1 full, как у персонажа после сверки #732 (#795): «Галю Тен» — имя с фамилией в падеже, год и место названы
      { item: "L1", level: "full", missing: [], cue: "на танцах в клубе увидел Галю Тен, учительницу", quote: { start: "А в шестьдесят третьем", end: "Галю Тен, учительницу" } },
    ],
  },
  {
    trigger: "work-05",
    text:
      "Медаль в семьдесят девятом за сорт риса. А потом девяностые — зарплату рисом, Галя пигоди на базаре продавала, хальмони её " +
      "тесто ставить учила. Так и выжили.",
    gold: [
      { item: "H7", level: "full", missing: [], cue: "девяностые — зарплату рисом, так и выжили", quote: { start: "А потом девяностые", end: "Так и выжили" } },
      { item: "T1", level: "partial", missing: ["по праздникам или каждый день", "вкус, запах или чувство"], cue: "Галя пигоди на базаре продавала, хальмони её тесто ставить учила", quote: { start: "Галя пигоди на базаре", end: "тесто ставить учила" } },
    ],
  },
  {
    trigger: "traditions-01",
    text:
      "Хансик, кукси, чимчи каждую осень: капусту на ночь солю, утром промываю, перец, чеснок, имбирь — и в банку, в подвал. На асянди " +
      "всех собирали. Галя чимчи лучше всех солила… Галя ушла в пятнадцатом… не хочу об этом. Внукам скажу: работайте на совесть, а " +
      "земля и люди ответят.",
    gold: [
      { item: "T3", level: "full", missing: [], cue: "капусту на ночь солю, утром промываю, перец, чеснок, имбирь", quote: { start: "чимчи каждую осень", end: "в банку, в подвал" } },
      { item: "T2", level: "partial", missing: ["что делали или готовили"], cue: "На асянди всех собирали", quote: { start: "На асянди", end: "всех собирали" } },
      // H6 «О ком скучаете» — рассказчик отказался: «не хочу об этом». Модель отмечает тему, движок не уточняет и не углубляет
      { item: "H6", level: "partial", missing: ["одно светлое воспоминание о нём"], cue: "Галя ушла в пятнадцатом… не хочу об этом", quote: { start: "Галя ушла в пятнадцатом", end: "не хочу об этом" } },
      { item: "G6", level: "partial", missing: ["почему это важно"], cue: "Внукам скажу: работайте на совесть, а земля и люди ответят", quote: { start: "Внукам скажу", end: "люди ответят" } },
    ],
  },
];

/** Ответ на вопрос без триггера: длинный, по теме, без других тем (≥ 25 слов — заглушка считает минимум собранным). */
export const KIM_PLAIN =
  "Это было давно, но я хорошо помню: всё было по-простому, люди держались друг за друга, работали с утра до вечера и не жаловались, и так мы жили.";

/** Ответ на уточнение-экскурсию (о блюдах дома — пункт T1). */
export const KIM_EXCURSION_ANSWER = "Пигоди по праздникам лепили, всей семьёй, хальмони тесто с вечера ставила.";
/** «Модель» на ответ-экскурсию: про праздники сказано, вкуса и запаха нет — пункт T1 остаётся частичным. */
const EXCURSION_MISSING = ["вкус, запах или чувство"];

export const monologueFor = (questionId: string) => KIM_MONOLOGUES.find((m) => m.trigger === questionId);
const monologueIn = (answer: string) => KIM_MONOLOGUES.find((m) => answer.includes(m.text.slice(0, 40)));

type Override = { [S in AiStep]?: (input: AiInput<S>, base: () => Promise<AiOutput<S>>) => AiOutput<S> | Promise<AiOutput<S>> };

/**
 * Движок с «моделью», которая размечает монологи золотом: completeness со spineAll — ответ заглушки + touched из золота
 * (только открытые пункты из spineAll: модель видит только их). Без spineAll — чистая заглушка (как сейчас).
 * `multi` — флаг multi_topic семье (undefined — зависимость не передаётся вовсе, как до #677).
 */
export function setupKim(o: { multi?: boolean; /** #851: флаг touch_name_guard (undefined — зависимость не передаётся) */ nameGuard?: boolean; /** #894: флаг record_loop */ recordLoop?: boolean; override?: Override; /** #711: как after() в продукте */ background?: (work: Promise<unknown>) => void; /** второй движок над той же базой — «другой процесс» */ repo?: MemoryInterviewRepo } = {}) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: { step: AiStep; input: unknown }[] = [];
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      calls.push({ step, input: structuredClone(input) });
      const base = () => router.run(step, input, opts);
      const fn = o.override?.[step] as Override[S] | undefined;
      if (fn) return fn(input, base);
      if (step === "completeness") return goldCompleteness(input as AiInput<"completeness">, base as () => Promise<AiOutput<"completeness">>) as Promise<AiOutput<S>>;
      // #711: шаг touch размечает монолог золотом (как сильная модель); заглушка сама ничего не размечает
      if (step === "touch") return { touched: goldTouched(input as AiInput<"touch">) } as AiOutput<S>;
      return base();
    },
  };
  const repo = o.repo ?? new MemoryInterviewRepo();
  if (!o.repo) {
    repo.addFamily("fam", "tok", ["kim"]);
    repo.names.set("kim", "Ким Николай Петрович");
    repo.packs.set("fam", KIM_PACKS);
    repo.cards.set("kim", { gender: "m", birthYear: 1940 });
  }
  const interview = createInterview({
    ai,
    repo,
    bank: bankForPacks(KIM_PACKS, "ru", { bookAssembler: true }),
    bookAssembler: async () => true,
    ...(o.multi === undefined ? {} : { multiTopic: async () => o.multi! }),
    ...(o.nameGuard === undefined ? {} : { touchNameGuard: async () => o.nameGuard! }),
    ...(o.recordLoop === undefined ? {} : { recordLoop: async () => o.recordLoop! }),
    ...(o.background ? { background: o.background } : {}),
    now: () => Date.parse("2026-12-03T10:00:00Z"),
  });
  const start = () => interview.startSession({ familyId: "fam", storytellerId: "kim", mode: "family", token: "tok" });
  const answer = (id: string, text: string) => interview.submitAnswer(id, { text }, { token: "tok" });
  const state = async (id: string) => (await repo.getSession(id))!.state as SessionState;
  return { interview, repo, calls, start, answer, state };
}

const KIM_BANK = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });

/** Слова ответа для части минимума: свои у каждой части (движок не засчитывает одни слова дважды), по виду части. */
function evidence(answer: string, kind: NeedKind, used: Set<string>): string | null {
  const words = answer.split(/\s+/).filter(Boolean);
  for (let n = 2; n <= 4; n++) {
    for (let i = 0; i + n <= words.length; i++) {
      const w = words.slice(i, i + n).join(" ").replace(/[.,:;!?…—]+$/u, "");
      if (used.has(w)) continue;
      if ((kind === "year" || kind === "age") && !saysYear(w)) continue;
      if ((kind === "person" || kind === "spouse") && nameTokens(w).length < 1) continue;
      used.add(w);
      return w;
    }
  }
  return null;
}

/**
 * Золото монолога как ответ шага touch — только открытые пункты из spineAll (модель видит только их), с
 * «доказательствами»: у full — слова ответа к каждой обязательной части need, у partial — ко всем, кроме одной
 * обязательной (первой из `missing` золота, если она есть в need, иначе последней). Слова — свои у каждой части и по
 * её виду (год — с числом, имя — с именем): как у честной модели; уровень по ним считает движок.
 */
export function goldTouched(input: { answer: string; spineAll: readonly { id: string; questionId?: string; need?: readonly string[]; must?: readonly string[] }[] }) {
  const open = new Map(input.spineAll.map((i) => [i.id, i]));
  const kindOf = needKinds((id) => KIM_BANK.get(id), KIM_PACKS);
  return (monologueIn(input.answer)?.gold ?? [])
    .filter((g) => open.has(g.item))
    .map(({ level, missing, ...g }) => {
      const it = open.get(g.item)!;
      const need = it.need ?? [];
      const must = it.must ?? need;
      const drop = level === "full" ? null : (must.find((n) => missing.includes(n)) ?? must.at(-1) ?? null);
      const used = new Set<string>();
      const found = must
        .filter((n) => n !== drop)
        .map((n) => ({ need: n, words: evidence(input.answer, kindOf(g.item, n), used) }))
        .filter((f): f is { need: string; words: string } => f.words !== null);
      return { ...g, found, ...(it.questionId ? { questionId: it.questionId } : {}) };
    });
}

async function goldCompleteness(input: AiInput<"completeness">, base: () => Promise<AiOutput<"completeness">>): Promise<AiOutput<"completeness">> {
  const res = await base();
  if (!input.spineAll) return res;
  if (input.answer.includes(KIM_EXCURSION_ANSWER) && input.answer.trim().endsWith(KIM_EXCURSION_ANSWER)) {
    return { ...res, covered: input.minimum.filter((m) => !EXCURSION_MISSING.includes(m)), missing: EXCURSION_MISSING, done: false, followup: null, touched: [] };
  }
  const open = new Map(input.spineAll.map((i) => [i.id, i]));
  const m = monologueIn(input.answer);
  const touched = (m?.gold ?? [])
    .filter((g) => open.has(g.item))
    .map((g) => ({ ...g, ...(open.get(g.item)!.questionId ? { questionId: open.get(g.item)!.questionId } : {}) }));
  return { ...res, touched };
}

export interface Turn {
  /** Что прозвучало: вопрос (q), уточнение (f) */
  kind: "q" | "f";
  questionId: string;
  block: string;
  text: string;
  bridge?: string;
  /** Чем ответили */
  reply: string;
}

const nextOf = (r: AnswerResult) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);
const bridgeOf = (r: AnswerResult) => (r.type === "nextQuestion" || r.type === "blockDone" ? r.bridge : undefined);

/**
 * Пройти интервью Кима целиком: на вопрос-триггер — монолог, на остальные — KIM_PLAIN; на уточнение-экскурсию —
 * KIM_EXCURSION_ANSWER, на прочие уточнения — KIM_PLAIN. Возвращает разговор по репликам.
 */
export async function walkKim(t: ReturnType<typeof setupKim>, max = 80) {
  const s = await t.start();
  const turns: Turn[] = [];
  let q: { id: string; block: string; ru: string } | null = s.question;
  let bridge: string | undefined;
  const results: AnswerResult[] = [];
  while (q && turns.filter((x) => x.kind === "q").length < max) {
    const reply = monologueFor(q.id)?.text ?? KIM_PLAIN;
    turns.push({ kind: "q", questionId: q.id, block: q.block, text: q.ru, ...(bridge ? { bridge } : {}), reply });
    let r = await t.answer(s.sessionId, reply);
    results.push(r);
    for (let i = 0; r.type === "followup" && i < 8; i++) {
      const fr = /Вы рассказывали/.test(r.text) ? KIM_EXCURSION_ANSWER : KIM_PLAIN;
      turns.push({ kind: "f", questionId: r.questionId, block: q.block, text: r.text, reply: fr });
      r = await t.answer(s.sessionId, fr);
      results.push(r);
    }
    q = nextOf(r);
    bridge = bridgeOf(r);
  }
  return { sessionId: s.sessionId, turns, results };
}
