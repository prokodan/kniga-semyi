// #677 «Один ответ — несколько историй» (флаг multi_topic, только у сессии по костяку — book_assembler). Раздел B эпика.
//
// Длинный ответ проверка полноты размечает по ВСЕМ главам (вход spineAll → ответ touched, контракт #677 A). Здесь — что
// интервью с этой разметкой делает, без базы и ИИ (чистые функции, их гоняют тесты и eval):
//   • full — пункт рассказан: его вопрос больше не задаём (covered_question_ids);
//   • partial — задет частично: вопрос пункта в своей главе станет углублением «Вы рассказывали: «…». <о недостающем>»
//     (spine.deepen → askable / recallText в spine.ts);
//   • отказ рядом с пунктом («…не хочу об этом») — тему не уточняем и не углубляем: вопрос пункта пропущен;
//   • экскурсия — после принятого основного ответа не больше одного уточнения по самой важной «чужой» истории (пункт
//     другой главы, must, partial, не тяжёлый), лимиты EXCURSIONS; ответ на экскурсию — уточнение к той же истории,
//     вторую экскурсию из него не задаём; затем возврат в домашнюю главу фразой blockResume(home);
//   • память интервью — дайджест истории (начало ответа + cue всех touched + известное из слотов) вместо обрезки.
import { spineFor } from "@/content/questions/spine";
import type { LifeBlock, Question, StoryTouched } from "@/lib/types";
import { isHeavyItem } from "./gaps";
import { addUnique, detectSignal, isClosed, removeValue, wordCount, type SessionState } from "./policy";
import { NO_CHILDREN_ALSO_SKIP, askable, baseQuestionId, cueOf, noFollowups, primaryItem, type Ask, type FamilyItem, type SpineCtx, type SpineState } from "./spine";

/** Решение Данила 03.12 (#677 B2): экскурсий не больше 1 на основной ответ, 3 на главу, 6 на сессию. */
export const EXCURSIONS = { perAnswer: 1, perBlock: 3, perSession: 6 } as const;

/** Сессия по костяку с флагом multi_topic на старте. */
export function multiOn(sp: SpineCtx | null | undefined): sp is SpineCtx {
  return Boolean(sp?.spine.multi_on);
}

type Find = (id: string) => Question | undefined;

/** Пункт задаём этой семье: не пункт другого пола и, если детей нет, не о детях и внуках (как mustItems). */
function forFamily(item: FamilyItem, spine: SpineState): boolean {
  if (item.when?.gender && spine.gender !== item.when.gender) return false;
  if (spine.children === "none" && (item.when?.hasChildren || item.id === "L2" || item.questions.some((q) => NO_CHILDREN_ALSO_SKIP.includes(q)))) return false;
  return true;
}

/** Обрезать по слову, без висящих знаков. */
function cut(s: string, max: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const c = t.slice(0, max);
  const at = c.lastIndexOf(" ");
  return (at > max / 2 ? c.slice(0, at) : c).replace(/[\s,;:—-]+$/u, "");
}

/**
 * #677 A: вход `spineAll` — открытые пункты костяка семьи по всем главам, кроме пункта текущего вопроса (и `exclude`).
 * Порядок — костяка (стабильно для кэша). Минимум — часть заголовка пункта после «:», иначе первые пункты минимума вопроса.
 */
export function spineAllInput(find: Find, state: SessionState, sp: SpineCtx, question: Question, exclude: readonly string[] = []) {
  const own = primaryItem(question.id, sp.packs)?.id;
  const out: { id: string; questionId: string; block: LifeBlock; title: string; minimum: string }[] = [];
  for (const item of spineFor(sp.packs) as FamilyItem[]) {
    if (item.id === own || exclude.includes(item.id) || !forFamily(item, sp.spine)) continue;
    const q = find(item.questions[0]!);
    if (!q || q.id === question.id || isClosed(state, q.id)) continue;
    const [head, ...rest] = item.title.split(":");
    const tail = rest.join(":").trim();
    out.push({ id: item.id, questionId: q.id, block: item.block, title: cut(head!, 80), minimum: cut(tail || q.minimum.slice(0, 2).join(", "), 60) });
  }
  return out.slice(0, 80);
}

/**
 * #711: разметка отдельным шагом ИИ `touch` (модель сильнее, чем у проверки полноты) — для ответа от стольких слов.
 * Короче — размечает сама проверка полноты, как раньше. Порог — как у «длинного рассказа» (REFUSE_STORY_WORDS): самый
 * короткий монолог золота #677 E — 25 слов, самый длинный — 58.
 */
export const TOUCH_MIN_WORDS = 25;

/** #711: запись разметки шага `touch` — как StoryTouched, плюс «рассказчик сам отказался говорить об этом» (#712). */
export type TouchMark = StoryTouched & { refused?: boolean };

/**
 * #711: вход шага `touch` — те же открытые пункты, что в `spineAll` проверки полноты, но с вопросом банка и минимумом
 * по частям (`need`), а не одной строкой. Правило уровня — как у золота #677 E (сверка N3 03.12): full — только если
 * сказан ВЕСЬ минимум пункта костяка (заголовок после «:» — «Папа: имя, чем занимался, случай»). У пункта без такого
 * минимума — минимум вопроса банка: обязательны части «по фактам», «краски» (живая деталь или чувство) — нет.
 * `must` — обязательные части. Пометки для модели в скобках и после «—» в минимуме вопроса отрезаем.
 */
export function touchItems(find: Find, state: SessionState, sp: SpineCtx, question: Question, exclude: readonly string[] = []) {
  const spine = spineFor(sp.packs) as FamilyItem[];
  return spineAllInput(find, state, sp, question, exclude).map((i) => {
    const q = find(i.questionId)!;
    const tail = spine.find((x) => x.id === i.id)?.title.split(":").slice(1).join(":") ?? "";
    const own = tail.split(",").map((m) => cut(m, 120)).filter(Boolean);
    const bank = q.minimum.map((m) => cut(m.split(/\s[—(]/u)[0]!, 120)).filter((m) => m && !/^для ответа/i.test(m));
    const need = (own.length ? own : bank).slice(0, 8);
    const must = own.length ? need : need.filter((n) => !isColorNeed(n));
    return { id: i.id, questionId: i.questionId, block: i.block, title: i.title, question: cut(q.ru, 300), need, must };
  });
}

/** #711: стоит ли звать шаг `touch` на эту реплику. */
export function touchWorthy(latest: string): boolean {
  return wordCount(latest) >= TOUCH_MIN_WORDS;
}

/** Для сравнения фраз: без регистра, «ё» и знаков. */
const flat = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d]+/gu, " ").trim();

/**
 * #711: части минимума-«краски» — без них пункт всё равно рассказан («живая деталь или чувство», «один случай»,
 * «черта или привычка», «чьи-то слова», «что запомнилось») и необязательные («правнуки, если есть»). Остальные части —
 * «по фактам» (кто, имя, что, где, когда, почему): без любой из них пункт рассказан частично.
 */
const COLOR_NEED = /деталь|чувств|случай|черт[аы]\b|привычк|чьи-то\s+слова|его\s+слова|что\s+запомнилось|воспоминани|если\s+есть/iu;
export const isColorNeed = (need: string): boolean => COLOR_NEED.test(need);

/** Слова есть в ответе: дословно (без знаков и регистра) или почти — не меньше 80 % слов от 4 букв. */
function grounded(words: string, flatAnswer: string, answerWords: ReadonlySet<string>): boolean {
  const w = flat(words);
  if (!w) return false;
  if (flatAnswer.includes(w)) return true;
  const long = w.split(" ").filter((x) => x.length >= 4);
  return long.length >= 2 && long.filter((x) => answerWords.has(x)).length / long.length >= 0.8;
}

/**
 * #711: ответ шага `touch` → записи разметки. Модель приводит доказательства (`found`: часть need → слова ответа), уровень
 * считает движок: слова должны быть в ответе; нет ни одной подтверждённой части — записи нет (тема только названа);
 * full — подтверждены ВСЕ обязательные части (`must` пункта: весь минимум пункта костяка, а у пункта без него — части
 * «по фактам» минимума вопроса); иначе partial, `missing` — чего нет (сначала обязательное).
 * Заодно режем длину: cue ≤ 120 знаков по слову (и он тоже из ответа — иначе берём подтверждённые слова), missing ≤ 3,
 * границы куска ≤ 160 знаков, записей ≤ 12, пункт только из входа, один пункт — одна запись.
 */
export function normalizeTouch(
  raw: readonly { item: string; questionId?: string; found?: readonly { need: string; words: string }[]; cue: string; quote: { start: string; end: string }; refused?: boolean }[],
  items: readonly { id: string; need: readonly string[]; must?: readonly string[] }[],
  answer: string,
): TouchMark[] {
  const flatAnswer = flat(answer);
  const answerWords = new Set(flatAnswer.split(" "));
  const out = new Map<string, TouchMark>();
  for (const r of raw) {
    const item = items.find((i) => i.id === r.item.trim());
    if (!item || out.has(item.id)) continue;
    const proven = (need: string) =>
      (r.found ?? []).some((f) => {
        const a = flat(f.need);
        const b = flat(need);
        return Boolean(a) && (a === b || a.includes(b) || b.includes(a)) && grounded(f.words, flatAnswer, answerWords);
      });
    const have = item.need.filter(proven);
    if (have.length === 0) continue;
    const facts = item.must ?? item.need.filter((n) => !isColorNeed(n));
    const lacking = [...facts.filter((n) => !have.includes(n)), ...item.need.filter((n) => !facts.includes(n) && !have.includes(n) && !/если\s+есть/iu.test(n))];
    const full = facts.every((n) => have.includes(n));
    let cue = cut(r.cue, 120).replace(/^[«"]+|[»"]+$/gu, "");
    if (!grounded(cue, flatAnswer, answerWords)) cue = cut((r.found ?? []).find((f) => grounded(f.words, flatAnswer, answerWords))?.words ?? "", 120);
    if (!cue) continue;
    out.set(item.id, {
      item: item.id,
      level: full ? "full" : "partial",
      missing: full ? [] : lacking.map((m) => cut(m, 120)).slice(0, 3),
      cue,
      quote: { start: r.quote.start.trim().slice(0, 160), end: r.quote.end.trim().slice(0, 160) },
      ...(r.refused ? { refused: true } : {}),
    });
  }
  return [...out.values()].slice(0, 12);
}

/**
 * #712: «зона отказа» в ответе — предложения, где рассказчик отказался говорить («Галя чимчи лучше всех солила… Галя
 * ушла в пятнадцатом… не хочу об этом.»: многоточие предложение не кончает). Отказ отдельной короткой фразой («Не хочу об
 * этом.») относится к сказанному перед ним — в зону входит и предыдущее предложение. Нет отказа — пусто.
 */
export function refusalZones(answer: string): string[] {
  const text = answer.replace(/\.{2,}/g, "…").replace(/\s+/g, " ").trim();
  if (!text || detectSignal(text) !== "refuses") return [];
  const sentences = text.split(/(?<=[.!?])\s+/u).filter(Boolean);
  const zones: string[] = [];
  sentences.forEach((sentence, i) => {
    if (detectSignal(sentence) !== "refuses") return;
    zones.push(flat(sentence));
    // «Давайте дальше.» — не отказ от темы, а просьба идти дальше: предыдущее предложение не трогаем
    if (wordCount(sentence) <= 6 && i > 0 && /не\s+(хочу|буду|стану|надо)|не\s+спрашивайте/i.test(sentence)) zones.push(flat(sentences[i - 1]!));
  });
  return zones.filter(Boolean);
}

/** Фраза (cue, начало или конец куска) лежит в зоне отказа: дословно или почти (≥ 70 % её слов от 4 букв — в зоне). */
function inZone(phrase: string, zones: readonly string[]): boolean {
  const p = flat(phrase);
  if (!p) return false;
  const words = p.split(" ").filter((w) => w.length >= 4);
  return zones.some((z) => {
    if (z.includes(p)) return true;
    if (words.length < 3) return false;
    const zw = new Set(z.split(" "));
    return words.filter((w) => zw.has(w)).length / words.length >= 0.7;
  });
}

/**
 * Рядом с куском — отказ рассказчика («Галя ушла в пятнадцатом… не хочу об этом»): тему не уточняем и не углубляем.
 * #712: отказом считается и то, что cue взят из предложения с отказом, хотя слов отказа в нём нет («Галя чимчи лучше всех
 * солила» из «…солила… Галя ушла в пятнадцатом… не хочу об этом.») — такая фраза не должна прозвучать в «Вы
 * рассказывали: «…»». Шаг `touch` может пометить отказ сам (`refused`) — верим, только если отказ в ответе вообще есть.
 */
export function refusedTouch(t: Pick<TouchMark, "cue" | "quote" | "refused">, answer: string): boolean {
  if (detectSignal(t.cue) === "refuses") return true;
  const zones = refusalZones(answer);
  if (zones.length === 0) return false;
  if (t.refused) return true;
  if (inZone(t.cue, zones)) return true;
  const start = t.quote.start.trim();
  const end = t.quote.end.trim();
  const from = start ? answer.indexOf(start) : -1;
  const to = end ? answer.indexOf(end, Math.max(from, 0)) : -1;
  if (from < 0 && to < 0) return false;
  const a = Math.max(from, 0);
  const b = to >= 0 ? to + end.length : a + start.length;
  // кусок и конец его предложения («…не хочу об этом.»)
  const after = answer.slice(b, b + 120);
  const stop = after.search(/[.!?](\s|$)/u);
  return detectSignal(answer.slice(a, b) + (stop >= 0 ? after.slice(0, stop + 1) : after)) === "refuses";
}

/** Слить разметку истории: по пункту — full сильнее partial, иначе свежая запись. */
export function mergeTouched(prev: readonly StoryTouched[] | null | undefined, next: readonly StoryTouched[]): StoryTouched[] {
  const out = new Map<string, StoryTouched>();
  for (const t of prev ?? []) out.set(t.item, t);
  for (const t of next) {
    const was = out.get(t.item);
    if (was?.level === "full" && t.level === "partial") continue;
    out.set(t.item, t);
  }
  return [...out.values()].slice(0, 24);
}

export interface TouchedApplied {
  /** Разметка для stories.touched (с questionId пункта; уже закрытые пункты тоже — их кусок нужен сборщику) */
  entries: StoryTouched[];
  /** Вопросы пунктов, рассказанных полностью, — больше не задаём */
  covered: string[];
  /** Вопросы пунктов, задетых частично, — углубление в своей главе */
  deepened: string[];
  /** Вопросы тем, от которых рассказчик отказался рядом с куском, — пропущены */
  refused: string[];
}

/**
 * #677 B1: учесть разметку ответа. `answer` — всё сказанное по истории (для поиска отказа рядом с куском), `storyId` —
 * основная история. Пункт текущего вопроса и пункты, которых нет у семьи, пропускаем.
 */
export function applyTouched(
  state: SessionState,
  sp: SpineCtx,
  touched: readonly TouchMark[] | undefined,
  ctx: { find: Find; question: Question; answer: string; storyId: string; /** #711: вопросы, которые разметка не трогает (поздняя разметка — вопрос, что звучит сейчас) */ except?: readonly string[] },
): TouchedApplied {
  const res: TouchedApplied = { entries: [], covered: [], deepened: [], refused: [] };
  if (!touched?.length) return res;
  const items = spineFor(sp.packs) as FamilyItem[];
  const own = primaryItem(ctx.question.id, sp.packs)?.id;
  const s = sp.spine;
  for (const { refused: saidNo, ...t } of touched) {
    const item = items.find((i) => i.id === t.item);
    if (!item || item.id === own) continue;
    const q = ctx.find(item.questions[0]!);
    if (!q || q.id === ctx.question.id) continue;
    res.entries.push({ ...t, questionId: q.id });
    if (isClosed(state, q.id) || !forFamily(item, s) || ctx.except?.includes(q.id)) continue;
    const key = baseQuestionId(q.id);
    if (refusedTouch({ ...t, refused: saidNo }, ctx.answer)) {
      // #698 (решение Данила): отказ рядом с куском = пропуск темы, как кнопка «пропустить». #712: и не возвращается —
      // ни «позже», ни углублением, ни вопросом по пробелу (#492)
      state.skipped_question_ids = addUnique(state.skipped_question_ids, q.id);
      state.later_question_ids = removeValue(state.later_question_ids, q.id);
      if (s.deepen?.[key]) delete s.deepen[key];
      s.asked = addUnique(s.asked, `${item.id}:told`);
      res.refused.push(q.id);
      continue;
    }
    if (t.level === "full") {
      state.covered_question_ids = addUnique(state.covered_question_ids, q.id);
      state.later_question_ids = removeValue(state.later_question_ids, q.id);
      if (s.deepen?.[key]) delete s.deepen[key];
      // #677 B7: пункт рассказан — вопрос-пробел «пустой пункт» (#492) о нём не задаём
      s.asked = addUnique(s.asked, `${item.id}:told`);
      res.covered.push(q.id);
      continue;
    }
    const cue = cueOf(t.cue, 0);
    if (!cue) continue;
    const prev = s.deepen?.[key];
    s.deepen = { ...(s.deepen ?? {}), [key]: { cue: prev?.cue ?? cue, missing: t.missing.slice(0, 3), storyId: prev?.storyId ?? ctx.storyId } };
    res.deepened.push(q.id);
  }
  return res;
}

export interface Excursion {
  question: Question;
  item: FamilyItem;
  ask: Ask;
  entry: StoryTouched;
}

/**
 * #677 B2: экскурсия после принятого основного ответа — самая важная «чужая» история: пункт другой главы, must, задет
 * частично, есть чего не хватает, не тяжёлый (isHeavyItem: «Трудные времена», исторические темы, супруг), тема не
 * отклонена и не отложена, нет трудной паузы, вопрос этой семье задаём (не «детей нет»), углубления по пункту ещё не было.
 * Лимиты — EXCURSIONS. null — экскурсии нет.
 */
export function pickExcursion(state: SessionState, sp: SpineCtx, home: Question, touched: readonly StoryTouched[], find: Find): Excursion | null {
  const s = sp.spine;
  if (!multiOn(sp) || state.emotional_pause || s.excursion) return null;
  const ex = s.excursions ?? { perBlock: {}, total: 0 };
  if (ex.total >= EXCURSIONS.perSession || (ex.perBlock[home.block] ?? 0) >= EXCURSIONS.perBlock) return null;
  const items = spineFor(sp.packs) as FamilyItem[];
  const order = (id: string) => items.findIndex((i) => i.id === id);
  const asked = new Set(s.asked ?? []);
  const candidates = touched
    .filter((t) => t.level === "partial" && t.missing.length > 0)
    .sort((a, b) => order(a.item) - order(b.item));
  for (const entry of candidates) {
    const item = items.find((i) => i.id === entry.item);
    if (!item || item.level !== "must" || item.block === home.block || isHeavyItem(item) || !forFamily(item, s)) continue;
    if (asked.has(`${item.id}:deepen`)) continue;
    const question = find(item.questions[0]!);
    if (!question || isClosed(state, question.id) || (state.later_question_ids ?? []).includes(question.id)) continue;
    if (!s.deepen?.[baseQuestionId(question.id)] || noFollowups(question.id, s)) continue;
    const ask = askable(question, sp);
    if (!ask || ask.reword || !ask.recall) continue;
    return { question, item, ask, entry };
  }
  return null;
}

/** Экскурсия задана: лимиты и «углубление по пункту было» (B7: ключ в spine.asked — вопрос-пробел о нём не задаём). */
export function countExcursion(sp: SpineCtx, home: LifeBlock, ex: Excursion, storyId: string): void {
  const s = sp.spine;
  const prev = s.excursions ?? { perBlock: {}, total: 0 };
  s.excursions = { perBlock: { ...prev.perBlock, [home]: (prev.perBlock[home] ?? 0) + 1 }, total: prev.total + 1 };
  s.asked = addUnique(s.asked, `${ex.item.id}:deepen`);
  s.excursion = { questionId: ex.question.id, item: ex.item.id, home, storyId, cue: s.deepen?.[baseQuestionId(ex.question.id)]?.cue ?? ex.entry.cue };
}

/**
 * #677 B4: память интервью об истории — вместо первых 300 знаков: начало ответа, cue всех задетых пунктов и известное
 * из слотов, что звучит в этом ответе. Отдельного вызова ИИ нет.
 */
export function storyDigest(answer: string, touched: readonly StoryTouched[] | null | undefined, facts: readonly string[] = []): string {
  const text = answer.replace(/\s+/g, " ").trim();
  if (!text) return "";
  const head = text.length > 240 ? `${cut(text, 240)}…` : text;
  const cues = [...new Set((touched ?? []).map((t) => t.cue.trim()).filter(Boolean))].map((c) => `«${c}»`);
  const low = text.toLowerCase().replace(/ё/g, "е");
  const said = facts.filter((f) => {
    const value = f.split(": ").slice(1).join(": ").toLowerCase().replace(/ё/g, "е");
    const stem = value.match(/[\p{L}]{3,}/u)?.[0]?.slice(0, 5);
    return Boolean(stem && low.includes(stem));
  });
  return [head, cues.length ? `ещё о: ${cues.join("; ")}` : "", said.length ? `известно: ${said.join("; ")}` : ""]
    .filter(Boolean)
    .join(" — ")
    .slice(0, 900);
}

/** Запись истории: `latest` — последний ответ (уточнение); кусок из него — помечаем записью уточнения. */
export function withStoryIds(entries: readonly StoryTouched[], main: { transcript: string | null }, latest: string, latestId?: string): StoryTouched[] {
  if (!latestId) return [...entries];
  return entries.map((t) => (!(main.transcript ?? "").includes(t.quote.start) && latest.includes(t.quote.start) ? { ...t, story_id: latestId } : t));
}
