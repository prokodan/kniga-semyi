// Интервью по костяку главы (#446, docs/v2/BOOK_ASSEMBLER.md §3.2, §3.8) — логика поверх ДАННЫХ content/questions/spine.ts
// (#425): порядок must → nice, кому какой пункт задаём (пол, дети, окна по году рождения), слоты и правило имён, пробелы,
// бесплатная глава. Чистые функции без базы и ИИ — их гоняют тесты и eval (eval/interview-spine.ts).
//
// Всё здесь работает у сессии с `state.spine` — его кладёт движок при старте каждой сессии (2C-2: интервью v1 без
// костяка удалено).
import {
  CHILDREN_BRANCH,
  HISTORY_WINDOWS,
  SPINE,
  familyAskFor,
  historyWindow,
  isHomeWordOnly,
  itemSkippedWithoutChildren,
  nameSlotAction,
  skippedWithoutChildren,
  spineFor,
  type HistoryTopic,
  type SpineItem,
  type SpineLevel,
  type StorytellerGender,
  type WindowMode,
} from "@/content/questions/spine";
import { PACK_SUFFIX, recordedPacks } from "@/content/packs";
import { DEFAULT_CULTURE_PACKS, type LifeBlock, type Question } from "@/lib/types";
import type { QuestionBank } from "./bank";
import { CONFIRM_TAIL, GLOSSARY_PLACES, surnameOnly } from "./names";
import { placePrepOther } from "./lang-kin";
import { noChildrenOther } from "./lang-children";
import { ownChildren, type OwnChildren } from "./own-children";
import { personOf } from "./own-kin";
import { parseYearOther } from "./lang-years";
import { BLOCK_ORDER, detectSignal, griefPause, isClosed, saysAbsence, saysDeath, type SessionState } from "./policy";
import { hasPermission, RECALL_FOREIGN } from "./phrases/recall";

// ---------------- Состояние ----------------

export type ChildrenKnown = "none" | "one" | "many";

export interface SlotValue {
  value: string;
  /** false — расслышано неуверенно (распознавание, обрывок): один переспрос */
  sure: boolean;
}

/** Что звучало в рассказе: исторические темы (для окон «память семьи») и армия. */
export type HeardTopic = HistoryTopic | "army";

/** Костяк в `sessions.state.spine` (jsonb, без миграции). Есть у каждой сессии с 07.12 (нет — сессия v1, не продолжается). */
export interface SpineState {
  /** Пакеты семьи на старте сессии (general + слои) — по ним костяк: must у kz / koryo, пакетные пункты */
  packs?: string[];
  /** Пол рассказчика — storytellers.gender (#415 / #459); null — не указан */
  gender?: StorytellerGender | null;
  /** Год рождения — карточка /start, иначе из ответа на R1; null — неизвестен (= «не застал», самое бережное) */
  birth_year?: number | null;
  /** Место рождения из анкеты /start (QA-аудит 04.12, п. 1.3); нет поля — не указано */
  birth_place?: string;
  /** Дети: нет поля — ещё не знаем */
  children?: ChildrenKnown;
  /**
   * [И1] #1697 (флаг interview_kin): родство в ответах — только своё: «отец мужа Иван» — не муж, «у сестры детей не было» — не
   * о рассказчике. Ставит движок на каждом ходу; число — версия правил, по которым перепроверены факты прошлых ответов.
   * Флаг выключен — поля нет, правила прежние.
   */
  own_kin?: number;
  /** [И1] #1697: факты прошлых ответов уже перечитаны по этим правилам — один раз за беседу. */
  kin_checked?: boolean;
  /** [И1] #1697: вопросы, закрытые по чужому родству («детей нет» — о сестре), — снова открыты, пока о них не рассказали. */
  kin_open?: string[];
  /** Слоты «R3.name» → значение; заполняются из любого ответа и уточнения */
  slots?: Record<string, SlotValue>;
  /** Пункты, по которым имя уже спросили явно («Вы называли её апа, а как её звали по имени?») — один раз */
  name_asked?: string[];
  /** Пункты, по которым неуверенное имя уже переспросили — один раз */
  name_confirmed?: string[];
  /** Слот, чьё имя сейчас переспрашиваем (ответ придёт через name_check движка) */
  checking?: string | null;
  /** Пункт, чьё имя сейчас спросили явно — следующий ответ и есть имя (запасной разбор без ИИ) */
  asking?: string | null;
  /** Ограничение бесплатной главы действует: сессия семьи (у киоска АКНЦ — нет) */
  paywall?: boolean;
  heard?: HeardTopic[];
  /**
   * #486: слова рассказчика, в которых тема прозвучала («Отец с войны с осколком в ноге пришёл») — вопрос темы не задаём
   * заново, а уточняем: «Вы рассказывали: «…». Расскажите об этом подробнее». Нет — тема известна из facts / без цитаты.
   */
  heard_cue?: Partial<Record<HeardTopic, string>>;
  /** #2020: из какого рассказа цитата темы и проверена ли она по чистой расшифровке (cues.ts). Нет — старая сессия: как была. */
  heard_from?: Partial<Record<HeardTopic, { storyId: string; quote?: "ok" | "wait" | "none" }>>;
  /** #432: какие неуверенные имена / места уже переспросили в этой сессии («тамбов») — второй раз не спрашиваем */
  unsure_asked?: string[];
  /** Формулировка текущего вопроса (её написал next_question) — чтобы продолженная сессия показала тот же текст */
  question_text?: string | null;
  /** Предложение продолжить книгу после must-пунктов «Корней» уже показано */
  offer_shown?: boolean;
  /** Бесплатная глава закончилась, оплаты нет — интервью ждёт (вопрос следующей главы уже выбран) */
  locked?: boolean;
  /** Книга оплачена (демо-заказ) — проверили один раз, больше в базу не ходим */
  paid?: boolean;
  /** @deprecated 2C-2: был подфлаг gap_questions на старте сессии; теперь вопросы по пробелам — всегда. Не читается (старые сессии). */
  gap_on?: boolean;
  /**
   * #492: пробелы, о которых уже спросили («R4:empty», «R3:name», «C1:year») — во всех сессиях рассказчика (новая сессия
   * берёт список из прошлой): второй раз о том же не спрашиваем, что бы ни ответили.
   */
  asked?: string[];
  /** #492: сколько вопросов по пробелам задано в этой сессии — не больше GAPS_PER_SESSION */
  gap_count?: number;
  /** #492: сейчас звучит вопрос по пробелу: какой и из какого раздела к нему ушли (туда вернёмся после ответа) */
  gap?: { key: string; from: LifeBlock } | null;
  /**
   * @deprecated 2C-2: флаги multi_topic (#677), touch_name_guard (#851), record_loop (#893) на старте сессии; теперь их
   * поведение — всегда. Не пишутся и не читаются (поля остались в sessions.state старых сессий).
   */
  multi_on?: boolean;
  /** @deprecated 2C-2: см. multi_on */
  name_guard?: boolean;
  /** @deprecated 2C-2: см. multi_on */
  record_loop?: true;
  /**
   * #893: сколько формулировок модели в этой сессии отклонила проверка фактов без ИИ
   * (lib/interview/fact-check.ts) — вместо них прозвучал вопрос банка. Только число, без текста вопроса.
   */
  fact_rejected?: number;
  /**
   * #677 B1: пункты, которые рассказчик уже задел частично в другом ответе, — ключ: id вопроса пункта (без суффикса пакета).
   * Когда вопрос приходит в своей главе — не задаём заново, а углубляем: «Вы рассказывали: «cue». <вопрос о missing[0]>».
   */
  deepen?: Record<string, { cue: string; missing: string[]; storyId: string; /** #2020: цитата по чистой расшифровке — cues.ts; wait / none — вопрос без цитаты */ quote?: "ok" | "wait" | "none" }>;
  /**
   * Решение Данила 04.12 (ночь): рядом с рассказом об этом пункте в чужом ответе прозвучало горе или пауза («слёзы сами
   * текут, как маму вспомню»). Тема не снята: вопрос пункта звучит из банка, без цитаты, с припиской «Если не хочется —
   * можно пропустить»; углублений и экскурсий по нему нет. Ключ — вопрос пункта без суффикса пакета.
   */
  tender?: string[];
  /** #677 B2: сколько экскурсий задано — по разделу, из которого ушли, и за сессию */
  excursions?: { perBlock: Partial<Record<LifeBlock, number>>; total: number };
  /** #677 B2: сейчас звучит экскурсия — уточнение по «чужой» истории к рассказу storyId; после ответа — назад в home */
  excursion?: { questionId: string; item: string; home: LifeBlock; storyId: string; cue: string } | null;
  /**
   * #711: разметка шага `touch` не успела к ответу интервью (её не ждём — задержка до мостика прежняя): вход вызова
   * запоминаем и на следующем ходу берём ответ из кэша ИИ (вызов доработал в фоне) — разметка применяется к выбору
   * следующих вопросов. `tries` — сколько ходов уже ждали (не больше TOUCH_WAIT_TURNS, потом забываем).
   */
  touch_wait?: {
    storyId: string;
    questionId: string;
    latestId?: string;
    tries: number;
    input: { questionText: string; block: LifeBlock; answer: string; spineAll: { id: string; questionId?: string; block: LifeBlock; title: string; question: string; need: string[]; must: string[] }[] };
  } | null;
}

export interface SpineCtx {
  packs: readonly string[];
  spine: SpineState;
}

/** Костяк сессии или null — сессия идёт как до #446. Возвращает сам объект состояния (его правит движок). */
export function spineOf(state: SessionState): SpineCtx | null {
  if (!state.spine) return null;
  return { packs: recordedPacks(state.spine.packs), spine: state.spine };
}

// ---------------- Пункт костяка вопроса ----------------

/** «traditions-01-koryo» (вопрос второго слоя) → «traditions-01»; «roots-kz-01» — как есть. */
export const baseQuestionId = (id: string) => id.replace(PACK_SUFFIX, "");

export type FamilyItem = SpineItem & { level: SpineLevel };

/** Главный пункт костяка вопроса: тот, где вопрос — основной (первый в списке); иначе первый, который его упоминает. */
export function primaryItem(questionId: string, packs: readonly string[]): FamilyItem | null {
  const items = spineFor(packs);
  const base = baseQuestionId(questionId);
  const has = (i: SpineItem, id: string) => i.questions.includes(id);
  return (
    items.find((i) => i.questions[0] === questionId || i.questions[0] === base) ??
    items.find((i) => has(i, questionId) || has(i, base)) ??
    null
  );
}

// ---------------- Кому какой пункт задаём ----------------

/** Сколько историй вмещает глава (банк v1: 8 глав × 5): армия (Y6) — только пока в «Юности» меньше (и когда рассказчик заговорил сам, #484). */
export const CHAPTER_ROOM = 5;

/**
 * Детей нет → про внуков (G1, legacy-06) тоже не спрашиваем. В CHILDREN_BRANCH документа этого нет — решение 2c
 * (вопрос «Как зовут ваших внуков?» бездетному человеку ранит), подтверждено Данилом 01.12 (#484, docs/DECISIONS.md).
 */
export const NO_CHILDREN_ALSO_SKIP: readonly string[] = ["legacy-06"];
// #654: список «детей нет» теперь один — CHILDREN_BRANCH.none.skipQuestions (love-06, love-04, legacy-06); константа выше
// осталась для читающих её тестов и eval.

export interface Ask {
  question: Question;
  item: FamilyItem | null;
  level: SpineLevel;
  /** Как спрашивать — для next_question (память семьи, детство после войны, один ребёнок…) */
  note?: string;
  /** Бережная фраза пункта: «Если не хочется — можно пропустить» */
  gentle?: string;
  /** #555: пол рассказчика для текста банка без ИИ (m / f; null — не указан). Нет поля — текст банка как есть. */
  gender?: StorytellerGender | null;
  /** Текст банка задавать нельзя (детей нет, а вопрос «о детях и внуках») — только в формулировке next_question */
  reword?: boolean;
  window?: WindowMode;
  /**
   * #486: тема вопроса уже прозвучала — не задаём его заново, а уточняем сказанное (cue — слова рассказчика, null — тема
   * известна, а цитаты нет). Без ИИ — текст уточнения из recallText, с ИИ — пометка в note для next_question.
   * #677 B1 (флаг multi_topic): углубление пункта, задетого частично в другом ответе, — `missing` (чего не хватает); `topic`
   * — только у исторической темы.
   */
  recall?:
    | { topic: HeardTopic; cue: string | null; missing?: string | null; noQuote?: true }
    | {
        topic?: undefined;
        cue: string;
        missing: string | null;
        /** #851: углубление спрашивает имя — вопрос без ИИ («А как звали вашу маму?») */
        nameAsk?: string;
        /** #2020: чистой расшифровки ещё нет — слова рассказчика вслух не повторяем */
        noQuote?: true;
      };
  /** #2020: год рождения рассказчика — чтобы годы родителей не приписать ему */
  birthYear?: number | null;
  /** Вопрос пункта по askable (решение Данила 04.12): формулировку модели со словами горя, паузы или смерти близкого не берём. */
  multi?: true;
  /** Рядом с этой темой прозвучало горе (spine.tender): вопрос — только из банка, без цитаты, с припиской «можно пропустить». */
  tender?: true;
  /** #893: углубление не повторяет вопрос банка (repeatsQuestion); есть у вопроса пункта по askable */
  noRepeat?: true;
}

function windowsFor(questionId: string, packs: readonly string[]) {
  const base = baseQuestionId(questionId);
  return HISTORY_WINDOWS.filter(
    (w) => (w.questions.includes(questionId) || w.questions.includes(base)) && (!w.packs || w.packs.some((p) => packs.includes(p))),
  );
}

const heard = (s: SpineState, t: HeardTopic) => (s.heard ?? []).includes(t);
/** #2020: цитата темы — только проверенная по чистой расшифровке; иначе тема без цитаты («Вы уже вспоминали о войне»). */
const heardCue = (s: SpineState, t: HeardTopic): string | null => {
  return unheard(s, t) ? null : (s.heard_cue?.[t] ?? null);
};
/** Цитата темы есть, но по чистой расшифровке не проверена. */
const unheard = (s: SpineState, t: HeardTopic): boolean => Boolean(s.heard_from?.[t] && s.heard_from[t]!.quote !== "ok");

/**
 * Задаём ли вопрос этой семье сейчас и как. null — не задаём (не тот пол, детей нет, тема не по окну года рождения).
 * `answeredInBlock` — сколько историй уже есть в главе вопроса (для «если в „Юности“ ещё есть место»).
 */
export function askable(q: Question, ctx: SpineCtx, answeredInBlock = 0): Ask | null {
  const { packs, spine } = ctx;
  const item = primaryItem(q.id, packs);
  const base = baseQuestionId(q.id);
  const notes: string[] = [];
  let reword = false;
  let window: WindowMode | undefined;
  let recall: Ask["recall"];

  // Армия (Y6): только мужчине; женщине — только если сама заговорила об армии. И всем — только пока в «Юности» меньше
  // CHAPTER_ROOM историй (решение Данила 01.12, #484, docs/DECISIONS.md): заговорил сам — первым из желательных, но не сверх.
  if (item?.when?.gender) {
    const spoke = item.id === "Y6" && heard(spine, "army");
    if (spine.gender !== item.when.gender && !spoke) return null;
    if (answeredInBlock >= CHAPTER_ROOM) return null;
    if (spoke) {
      const cue = heardCue(spine, "army");
      notes.push(`рассказчик уже упоминал службу${cue ? ` («${cue}»)` : ""} — не задавайте вопрос заново: спросите про случай или армейского друга`);
      recall = { topic: "army", cue };
    }
  }

  // Ветка «детей нет»
  if (spine.children === "none") {
    // #654: и сам вопрос о детях (love-06, L2) — «детей нет» уже известно, спрашивать «расскажите о ваших детях» нельзя
    if ((item && itemSkippedWithoutChildren(item)) || skippedWithoutChildren().includes(base) || NO_CHILDREN_ALSO_SKIP.includes(base)) return null;
    const partial = CHILDREN_BRANCH.none.partial.find((p) => p.question === base);
    if (partial) {
      notes.push(`детей нет — часть «${partial.part}» не спрашивайте совсем; без уточнений`);
      reword = true;
    }
  } else if (spine.children === "one" && (item?.when?.hasChildren || base === "legacy-03")) {
    notes.push("один ребёнок — в единственном числе");
  }

  // Исторические темы — по окну года рождения
  for (const w of windowsFor(q.id, packs)) {
    const mode = historyWindow(w.topic, { birthYear: spine.birth_year ?? null, packs, topicHeard: heard(spine, w.topic) });
    if (mode === "skip") return null;
    window = mode;
    if (mode === "postwar_childhood") notes.push("детство после войны: спросите о послевоенном детстве семьи, а не о самой войне");
    if (mode === "family") notes.push(`память семьи: сам рассказчик этого не застал — спросите только, что рассказывали старшие («${familyAskFor(w, packs)}»); отказ — без уточнений`);
    // #486: тема уже прозвучала — вопрос заново не задаём, а уточняем сказанное
    if (heard(spine, w.topic)) {
      const cue = heardCue(spine, w.topic);
      notes.push(`тема уже звучала в рассказе${cue ? `: «${cue}»` : ""} — не задавайте вопрос заново, попросите рассказать подробнее о том, что уже сказано`);
      recall = { topic: w.topic, cue, ...(unheard(spine, w.topic) ? { noQuote: true as const } : {}) };
    }
  }

  // #677 B1: пункт уже задет частично в другом ответе — углубление вместо вопроса заново. Окна по году
  // рождения (выше) и бережность (ниже) остаются; у исторической темы цитата из разметки точнее цитаты словаря.
  // Решение Данила 04.12: цитата с горем, паузой или отказом в «Вы рассказывали: «…»» не звучит никогда — последний
  // рубеж (такую запись не пропускает и разметка, lib/interview/multi.ts)
  const tender = Boolean(spine.tender?.includes(base));
  const kept = !tender ? spine.deepen?.[base] : undefined;
  const deep = kept && !(griefPause(kept.cue) || detectSignal(kept.cue) === "refuses" || saysDeath(kept.cue) || saysAbsence(kept.cue)) ? kept : undefined;
  // #851: имени в разметке нет — углубление спрашивает его, вопрос собирает код
  const nameAsk = deep && item && deep.missing.some(isNameNeed) ? nameDeepenAsk(item.id, spine) : null;
  // #2020: цитата не проверена по чистой расшифровке — вопрос без цитаты
  const noQuote = deep && (deep.quote === "wait" || deep.quote === "none") ? { noQuote: true as const } : {};
  const head = noQuote.noQuote ? "его слова не цитируйте, задайте один короткий вопрос" : `начните с «Вы рассказывали: «${deep?.cue}».»`;
  if (deep && nameAsk) {
    notes.push(`углубление: об этом рассказчик уже говорил${noQuote.noQuote ? "" : `: «${deep.cue}»`} — вопрос банка заново не задавайте: ${head} и спросите имя: «${nameAsk}»`);
    recall = { cue: deep.cue, missing: NAME_NEED, nameAsk, ...noQuote };
  } else if (deep) {
    const missing = deepMissing(item, deep.missing);
    notes.push(
      `углубление: об этом рассказчик уже говорил${noQuote.noQuote ? "" : `: «${deep.cue}»`} — вопрос банка заново не задавайте: ${noQuote.noQuote ? head : `${head} и задайте один короткий вопрос`}` +
        `${missing ? ` о том, чего не хватает: ${missing}` : " — попросите рассказать подробнее"}`,
    );
    recall = recall?.topic ? { topic: recall.topic, cue: deep.cue, missing, ...noQuote } : { cue: deep.cue, missing, ...noQuote };
  }

  if (item?.gentle) notes.push(`бережно: в конце добавьте «${gentlePhrase(item.gentle)}»`);
  return {
    question: q,
    item,
    level: item?.level ?? "nice",
    ...(notes.length ? { note: notes.join("; ") } : {}),
    ...(item?.gentle || tender ? { gentle: gentlePhrase(item?.gentle ?? TENDER_PHRASE) } : {}),
    gender: spine.gender ?? null,
    ...(spine.birth_year ? { birthYear: spine.birth_year } : {}),
    ...(reword ? { reword } : {}),
    ...(window ? { window } : {}),
    ...(recall ? { recall } : {}),
    multi: true as const,
    ...(tender ? { tender: true as const } : {}),
    noRepeat: true as const,
  };
}

/**
 * #677: чего не хватает пункту — первый пункт минимума, о котором можно спросить в углублении. Имя мамы, папы, супруга
 * спрашивает правило имён (nameStep) после ответа — в углублении его не спрашиваем; фамилию супруга (#735 п. 3: имя
 * названо, фамилии нет) правило имён не спрашивает — её спрашивает углубление. null — спрашивать «подробнее».
 */
export function deepMissing(item: Pick<SpineItem, "id"> | null | undefined, missing: readonly string[]): string | null {
  const person = item && PERSON[item.id];
  const ask = missing.map((m) => m.trim()).filter((m) => m && !(person && /^имя|как\s+звали/i.test(m)));
  // #735 п. 3: у супруга названо только имя и нет года знакомства — спрашиваем фамилию и год одним вопросом
  if (ask[0] && /^фамили/i.test(ask[0]) && ask.slice(1).some((m) => /(^|\s)(год|годы|когда|лет)(\s|$)/i.test(m))) return "фамилия и год";
  return ask[0] ?? null;
}

/**
 * #851 (флаг touch_name_guard): пункты, чей минимум требует имени человека (content/questions/spine.ts): R3 «Мама: имя…»,
 * R4 «Папа: имя…» (слот name), R5 «Бабушки и дедушки: имена…» (слот names), L1 «Муж или жена: имя…» (слот name). Домашнее
 * обращение («омани», «аппади», «хальмони», «апа», «көке») и слово родства («мать») — не имя. Другие пункты с именами в
 * минимуме (R2 братья и сёстры, L2 дети, Y3 учитель…) сюда не входят: имя там — одна часть из нескольких, не суть пункта.
 */
export const NAME_ITEMS: readonly string[] = ["R3", "R4", "R5", "L1"];
/** #851: часть missing «имя» — имени близкого в куске ответа нет. */
export const NAME_NEED = "имя";
/** Часть missing об имени: «имя» (guardNames), «имя мамы» / «имена или как звали дома» (минимум пункта). */
export const isNameNeed = (m: string): boolean => /^(?:имя|имена)(?:\s|$)/iu.test(m.trim());

/** #851: вопрос углубления об имени без ИИ — тот же текст, что у правила имён; у бабушек и дедушек — свой. */
export function nameDeepenAsk(itemId: string, spine: SpineState): string | null {
  if (!NAME_ITEMS.includes(itemId)) return null;
  if (itemId === "R5") return "А как звали ваших бабушек и дедушек?";
  return nameAskText(itemId, spine);
}

/** Приписка к вопросу о теме, рядом с которой прозвучало горе. */
export const TENDER_PHRASE = "Если не хочется — можно пропустить";

const gentlePhrase = (g: string) => (/[.!?…]$/.test(g.trim()) ? g.trim() : `${g.trim()}.`);

/** Порядок в главе: must, потом nice; внутри — по костяку. Армия, о которой рассказчик уже заговорил, — первой из nice. */
export function orderAsks(asks: Ask[], spine: SpineState): Ask[] {
  const idx = (a: Ask) => (a.item ? SPINE.findIndex((i) => i.id === a.item!.id) : Number.MAX_SAFE_INTEGER);
  const rank = (a: Ask) => (a.level === "must" ? 0 : a.item?.id === "Y6" && heard(spine, "army") ? 1 : 2);
  return asks
    .map((a, i) => ({ a, i }))
    .sort((x, y) => rank(x.a) - rank(y.a) || idx(x.a) - idx(y.a) || x.i - y.i)
    .map((x) => x.a);
}

/**
 * Кандидаты следующего вопроса по костяку — как candidateQuestions (#99: один раздел, текущий до конца, потом следующий по
 * порядку фаз, в конце — отложенные «позже»), но: сначала только пустые must главы, потом nice; пункты «не для этой семьи»
 * не задаём. `closed` — вопросы, которые этой семье не задаём: движок засчитывает их пройденными, когда глава исчерпана.
 */
export function spineCandidates(
  bank: QuestionBank,
  state: SessionState,
  ctx: SpineCtx,
  excludeId?: string,
  currentBlock?: LifeBlock,
): { asks: Ask[]; closed: string[] } {
  const later = new Set(state.later_question_ids ?? []);
  const closed: string[] = [];
  const rank = (b: LifeBlock) => {
    const i = BLOCK_ORDER.indexOf(b);
    return i < 0 ? BLOCK_ORDER.length : i;
  };
  const answered = new Set(state.answered_question_ids ?? []);
  const inBlock = (b: LifeBlock) => bank.inBlock(b).filter((q) => answered.has(q.id)).length;

  const pick = (pool: readonly Question[]): Ask[] => {
    const blocks = [...new Set(pool.map((q) => q.block))].sort((a, b) => rank(a) - rank(b));
    if (currentBlock && blocks.includes(currentBlock)) blocks.unshift(...blocks.splice(blocks.indexOf(currentBlock), 1));
    for (const b of blocks) {
      const qs = pool.filter((q) => q.block === b);
      const asks = qs.map((q) => askable(q, ctx, inBlock(b))).filter((a): a is Ask => a !== null);
      if (asks.length > 0) {
        const ordered = orderAsks(asks, ctx.spine);
        const must = ordered.filter((a) => a.level === "must");
        return must.length > 0 ? must : ordered;
      }
      closed.push(...qs.map((q) => q.id)); // глава исчерпана: остались только пункты «не для этой семьи»
    }
    return [];
  };

  const open = bank.all().filter((q) => q.id !== excludeId && !isClosed(state, q.id) && !later.has(q.id));
  let asks = pick(open);
  if (asks.length === 0) {
    asks = pick(bank.all().filter((q) => later.has(q.id) && q.id !== excludeId && !isClosed(state, q.id)));
  }
  return { asks, closed };
}

// ---------------- Что звучало: темы, армия, дети, год рождения ----------------

const ARMY = /((?<![а-яё])арми[июяей]|(?<![а-яё])служил[аи]?(?![а-яё])|на\s+службе|стройбат|демобилиз|дембел|призвали\s+(в|меня))/i;
/** «По смыслу „Корней“»: переезд или потеря предков в тридцатые (окно asharshylyk) — эвристика без ИИ. */
const ASHARSHYLYK = /(голод|ашаршылы|аштық|аштык|откочев|раскулач|тридцат(ые|ых|ом|ого)|\b193\d)/i;

// #486: «тема звучала» — по смыслу, а не по трём ключевым словам. Словарь без ИИ: формы слов, обороты («с войны пришёл»,
// «осколок в ноге», «в сорок третьем», «в вагонах везли»), казахские слова. Проверяем по предложениям: в предложении
// про Афган / Чечню «воевал» — не Великая Отечественная. Ловит лишнее — вопрос всё равно бережный («что рассказывали»).
const L = "(?<![\\p{L}])";
const R = "(?![\\p{L}])";
const re = (body: string) => new RegExp(body, "iu");
export const TOPIC_LEXICON: Record<HeardTopic, RegExp> = {
  war: re(
    `${L}(войн(а|ы|у|е|ой|ах)${R}|воевал\\p{L}*|фронт\\p{L}*|фронтовик\\p{L}*|похоронк\\p{L}*|осколк\\p{L}*|осколок|контуз\\p{L}*|` +
      `эвакуац\\p{L}*|эвакуир\\p{L}*|блокад\\p{L}*|трударм\\p{L}*|трудов(ая|ой|ую)\\s+арми\\p{L}*|в\\s+тылу|пропал\\p{L}*\\s+без\\s+вести|` +
      `(день|до|после)\\s+победы|сорок\\s+(перв|втор|трет|четв[её]рт|пят)(ом|ого|ьем|ьего)${R}|194[1-5]${R}|` +
      `қара\\s+қағаз|соғыс\\p{L}*|еңбек\\s+әскер\\p{L}*)`,
  ),
  deportation_1937: re(
    `${L}(депортац\\p{L}*|переселени\\p{L}*|выселени\\p{L}*|выселил\\p{L}*|выслали|высылк\\p{L}*|в\\s+вагонах|товарняк\\p{L}*|` +
      `телятник\\p{L}*|тридцать\\s+седьм\\p{L}*|1937${R}|спецпоселен\\p{L}*|с\\s+дальнего\\s+востока)`,
  ),
  asharshylyk: re(`${L}(ашаршылы\\p{L}*|аштық|аштык|голодомор\\p{L}*|голодн\\p{L}*\\s+год\\p{L}*|голод\\p{L}*\\s+тридцат\\p{L}*|откочевал\\p{L}*|раскулач\\p{L}*)`),
  zheltoksan: re(`${L}(желтоқсан\\p{L}*|желтоксан\\p{L}*|декабрьск\\p{L}*\\s+событ\\p{L}*)`),
  nineties: re(
    `${L}(девяностые|девяностых|девяностом|в\\s+девяносто\\s+\\p{L}+(ом|ом\\s+году)${R}|199\\d${R}|перестройк\\p{L}*|развал\\p{L}*\\s+союза|союз\\s+развал\\p{L}*|` +
      `по\\s+талонам|челнок\\p{L}*|челночи\\p{L}*|зарплат\\p{L}*\\s+не\\s+плат\\p{L}*)`,
  ),
  army: ARMY,
};
/**
 * Л3b (#1327, флаг interview_lang_full): те же темы в рассказе по-английски и по-украински — «тема уже звучала» понимает
 * «the war», «війна», «the nineties», «дев’яності». Отдельным словарём: русский выше не меняется (его поведение — в тестах #486).
 * Апостроф украинского — любой из ' ’ ʼ.
 */
const AP = "['’ʼ]";
export const TOPIC_LEXICON_EN_UK: Record<HeardTopic, RegExp> = {
  war: re(
    `${L}(wars?${R}|wartime|world\\s+war|(at|to|from)\\s+the\\s+front(?=\\s*([.,;!?—–-]|$|in\\s|with\\s))|front\\s*line\\p{L}*|evacuat\\p{L}*|blockade|siege\\s+of\\s+leningrad|labou?r\\s+army|` +
      `missing\\s+in\\s+action|victory\\s+day|(before|after)\\s+the\\s+victory|` +
      `війн(а|и|у|і|ою|ах)${R}|воюва\\p{L}*|воював\\p{L}*|евакуац\\p{L}*|евакуюва\\p{L}*|похоронк\\p{L}*|пропа\\p{L}*\\s+безвісти|` +
      `(день|до|після)\\s+перемоги|трудов(а|ій|у)\\s+армі\\p{L}*)`,
  ),
  deportation_1937: re(
    `${L}(deport\\p{L}*|resettle\\p{L}*|exiled|in\\s+exile|cattle\\s+(cars?|wagons?|trucks?)|freight\\s+(cars?|wagons?|trains?)|from\\s+the\\s+far\\s+east|special\\s+settle\\p{L}*|` +
      `депортац\\p{L}*|переселенн\\p{L}*|виселенн\\p{L}*|виселил\\p{L}*|вислали|у\\s+вагонах|товарняк\\p{L}*|з\\s+далекого\\s+сходу|спецпоселенн\\p{L}*|тридцять\\s+сьом\\p{L}*)`,
  ),
  asharshylyk: re(`${L}(famine|hunger\\s+years?|holodomor|dekulak\\p{L}*|голодомор\\p{L}*|розкуркул\\p{L}*|голодн\\p{L}*\\s+рок\\p{L}*)`),
  zheltoksan: re(`${L}(zheltoqsan|zheltoksan|jeltoqsan|december\\s+(events|1986)|грудн\\p{L}*\\s+под\\p{L}*)`),
  nineties: re(
    `${L}(the\\s+nineties|the\\s+90s|'90s|perestroika|collapse\\s+of\\s+the\\s+(soviet\\s+)?union|(soviet\\s+)?union\\s+(fell|collapsed)|ration\\s+(cards|coupons)|shuttle\\s+trad\\p{L}*|` +
      `(wages|salar\\p{L}*)\\s+(were\\s+)?(not|never)\\s+paid|дев${AP}?ян\\p{L}*\\s*рок\\p{L}*|дев${AP}?яност[іи]\\p{L}*|перебудов\\p{L}*|розпад\\p{L}*\\s+союзу|по\\s+талонах|човник\\p{L}*|` +
      `зарплат\\p{L}*\\s+не\\s+плат\\p{L}*)`,
  ),
  army: re(
    `${L}(the\\s+army|in\\s+the\\s+military|military\\s+service|served\\s+in\\s+the|(was|got)\\s+drafted|conscript\\p{L}*|demobili[sz]\\p{L}*|` +
      `армі(я|ї|ю|єю)${R}|служив${R}|служила${R}|служили${R}|на\\s+службі|призвали|демобіліз\\p{L}*)`,
  ),
};
/** Предложение про другую войну (Афган, Чечня, «холодная война») — не Великая Отечественная. Л3b: и по-английски / по-украински. */
const OTHER_WAR = /(афган|чечн|чечен|холодн\p{L}*\s+войн|войн\p{L}*\s+в\s+(корее|вьетнаме)|afghan|chechn|cold\s+war|korean\s+war|vietnam|холодн\p{L}*\s+війн|в\s+(кореї|в['’ʼ]єтнамі))/iu;
const CUE_MAX = 140;

/** Цитата для «Вы рассказывали: «…»» — предложение целиком, длинное — окно вокруг найденного, без висящих знаков. */
export function cueOf(sentence: string, at: number): string {
  let t = sentence.replace(/\s+/g, " ").trim();
  if (t.length > CUE_MAX) {
    const from = Math.max(0, at - 50);
    let cut = t.slice(from, from + CUE_MAX);
    if (from > 0) cut = `…${cut.slice(cut.indexOf(" ") + 1)}`;
    if (from + CUE_MAX < t.length) cut = `${cut.slice(0, cut.lastIndexOf(" "))}…`;
    t = cut;
  }
  return t.replace(/[«»"]/g, "").replace(/[\s,;:—-]+$/u, "").replace(/[.!?]+$/u, "");
}

/**
 * #486: какие темы прозвучали в тексте и в каких словах. Ашаршылық по смыслу «Корней» (тридцатые, голод без слова
 * «ашаршылық») — только в «Корнях» (`block = roots`), явные слова — в любой главе.
 */
export function topicCues(text: string, block?: LifeBlock | null): { topic: HeardTopic; cue: string }[] {
  const out: { topic: HeardTopic; cue: string }[] = [];
  const sentences = text.split(/(?<=[.!?…])\s+|\n+/u).filter((x) => x.trim());
  for (const topic of Object.keys(TOPIC_LEXICON) as HeardTopic[]) {
    for (const sentence of sentences) {
      if (topic === "war" && OTHER_WAR.test(sentence)) continue;
      const m =
        TOPIC_LEXICON[topic].exec(sentence) ??
        TOPIC_LEXICON_EN_UK[topic].exec(sentence) ?? // Л3b (#1327): рассказ по-английски / по-украински
        (topic === "asharshylyk" && block === "roots" ? ASHARSHYLYK.exec(sentence) : null);
      if (m) {
        out.push({ topic, cue: cueOf(sentence, m.index) });
        break;
      }
    }
  }
  return out;
}

/** Отметить прозвучавшие темы (первая цитата темы остаётся). */
export function markHeard(spine: SpineState, found: { topic: HeardTopic; cue: string | null }[], storyId?: string): void {
  for (const f of found) {
    if (!heard(spine, f.topic)) spine.heard = [...(spine.heard ?? []), f.topic];
    if (f.cue && !spine.heard_cue?.[f.topic]) {
      spine.heard_cue = { ...(spine.heard_cue ?? {}), [f.topic]: f.cue };
      if (storyId) spine.heard_from = { ...(spine.heard_from ?? {}), [f.topic]: { storyId } };
    }
  }
}

/**
 * #486: темы из прошлого — рассказы и facts глав (события) до этой сессии, в т. ч. записанные без флага. По рассказам —
 * с цитатой; по facts — без цитаты (это пересказ редактора, а не слова рассказчика).
 */
export function heardBefore(answers: readonly string[], events: readonly string[]): { topic: HeardTopic; cue: string | null }[] {
  const out = new Map<HeardTopic, string | null>();
  const take = (topic: HeardTopic, cue: string | null) => {
    if (topic !== "army" && !out.has(topic)) out.set(topic, cue);
  };
  for (const a of answers) for (const f of topicCues(a)) take(f.topic, f.cue);
  for (const e of events) for (const f of topicCues(e)) take(f.topic, null);
  return [...out].map(([topic, cue]) => ({ topic, cue }));
}

const CHILDREN_NONE =
  /(дет(ей|ишек|ок)|реб[её]нк\p{L}*)\s+(у\s+(нас|меня)\s+)?(нет|не\s+было|не\s+случилось|бог\s+не\s+дал)|(нет|не\s+было)\s+(у\s+(нас|меня)\s+)?(детей|деток)|бездетн/iu;
const CHILDREN_OWN = /у\s+(нас|меня)/i;
const CHILDREN_ONE =
  /(один|единственный)\s+(сын|реб[её]нок|сыночек)|(одна|единственная)\s+(дочь|дочка|доченька)|(сын|дочь|дочка|реб[её]нок)\s+у\s+(нас|меня)\s+(один|одна)/i;
/** Вопросы, ответ на которые — про своих детей (там «детей нет» не требует «у нас / у меня»). */
const CHILDREN_QUESTIONS = ["love-06", "love-04", "legacy-03", "legacy-06"];

/** Дети из ответа. `own` — ответ на вопрос о своих детях; иначе «детей нет» считаем только рядом с «у нас / у меня». */
export function childrenFrom(text: string, own: boolean): ChildrenKnown | null {
  if (CHILDREN_NONE.test(text) && (own || CHILDREN_OWN.test(text))) return "none";
  // Л8c (A-20, #1410): «детей нет» на kk / ko / en / uk (lang-children.ts); русские шаблоны — выше, как были
  if (noChildrenOther(text, own)) return "none";
  if (CHILDREN_ONE.test(text)) return "one";
  return null;
}

/** [И1] #1697 (флаг interview_kin): то же, но только о самом рассказчике — разбор по кускам предложения, own-children.ts. */
export function ownChildrenFrom(text: string, own: boolean): OwnChildren {
  return ownChildren(text, own, {
    none: (c) => CHILDREN_NONE.test(c) || noChildrenOther(c, true),
    one: (c) => CHILDREN_ONE.test(c),
    who: personOf,
  });
}

/** Вопрос о своих детях или внуках: «детей не было» в ответе на него — о себе, если речь не о другом человеке. */
export const asksOwnChildren = (questionId: string): boolean => CHILDREN_QUESTIONS.includes(baseQuestionId(questionId));

const TENS: [RegExp, number][] = [
  [/двадцат/, 20], [/тридцат/, 30], [/сорок|сороков/, 40], [/пят[ьи]десят/, 50], [/шест[ьи]десят/, 60],
  [/сем[ьи]десят/, 70], [/вос[ье]м[ьи]десят/, 80], [/девяност/, 90],
];
const UNITS: [RegExp, number][] = [
  [/перв/, 1], [/втор/, 2], [/трет/, 3], [/четв[её]рт/, 4], [/пят(ом|ого|ый)/, 5], [/шест(ом|ого|ой)/, 6],
  [/седьм/, 7], [/восьм/, 8], [/девят(ом|ого|ый)/, 9],
];

/** Год из рассказа: «1949», «в сорок девятом году», «в пятидесятом». Только XX век; не нашли — null. */
export function parseYear(text: string): number | null {
  const d = text.match(/(?<!\d)(19[0-9]{2})(?!\d)/);
  if (d) return Number(d[1]);
  const t = text.toLowerCase().replace(/ё/g, "е");
  const withYear = t.match(/(?<![а-я])(?:в|во)\s+([а-я]+)(?:\s+([а-я]+))?\s+год(?:у|а)?(?![а-я])/);
  const bare = t.match(/(?<![а-я])(?:в|во)\s+([а-я]+десят[а-я]*|двадцат[а-я]+|тридцат[а-я]+|сорок[а-я]*|девяност[а-я]+)(?:\s+([а-я]+))?/);
  for (const m of [withYear, bare]) {
    if (!m) continue;
    const tens = TENS.find(([r]) => r.test(m[1]!));
    if (!tens) continue;
    const unit = m[2] ? UNITS.find(([r]) => r.test(m[2]!)) : undefined;
    // «в сорок лет», «в пятьдесят» — возраст, а не год: нужен порядковый («девятом», «пятидесятом»)
    if (!unit && !/(ом|ого|ый|ой)$/.test(m[1]!)) continue;
    return 1900 + tens[1] + (unit ? unit[1] : 0);
  }
  // Л8c (A-21, #1411): год словами на kk / uk / en / ko — только если русский путь не нашёл (lang-years.ts)
  return parseYearOther(text);
}

/** [И1] #1697: «детей нет» — о рассказчике; заговорил о своих детях — прежнее «детей нет» снято, вопросы о них снова звучат. */
export function absorbChildren(spine: SpineState, kids: OwnChildren): void {
  if (kids.one) spine.children = "one";
  else if (kids.has && spine.children === "none") delete spine.children;
  else if (kids.none && spine.children === undefined) spine.children = "none";
}

/** Учесть ответ: исторические темы, армия, дети, год рождения (из ответа на R1, если на /start не указан). */
export function absorbAnswer(spine: SpineState, text: string, question: Pick<Question, "id" | "block">, /** #2020: рассказ, откуда цитаты тем */ storyId?: string): void {
  // #486: темы по словарю смысла (а не по трём ключевым словам), с цитатой — чтобы уточнять, а не спрашивать заново.
  // Ответ на вопрос самой темы — не «звучала раньше»: его вопрос уже закрыт.
  markHeard(spine, topicCues(text, question.block), storyId);
  const base = baseQuestionId(question.id);
  if (spine.own_kin) absorbChildren(spine, ownChildrenFrom(text, asksOwnChildren(base)));
  const kids = spine.own_kin ? null : childrenFrom(text, CHILDREN_QUESTIONS.includes(base));
  if (kids && (spine.children === undefined || kids === "none" || spine.children !== "none")) spine.children = kids;
  if (spine.birth_year == null && base === "roots-01") {
    const y = parseYear(text);
    if (y && y >= 1900 && y <= 2015) spine.birth_year = y;
  }
}

// ---------------- Слоты ----------------

export const slotId = (item: string, key: string) => `${item}.${key}`;

/** Близкие, чьё имя книге нужно обязательно: мама, папа, супруг(а). */
const PERSON: Record<string, { ask: (home: string | null, g: StorytellerGender | null | undefined) => string }> = {
  R3: { ask: (home) => (home ? `Вы называли её ${home}, а как её звали по имени?` : "А как звали вашу маму?") },
  R4: { ask: (home) => (home ? `Вы называли его ${home}, а как его звали по имени?` : "А как звали вашего папу?") },
  L1: { ask: (_h, g) => (g === "f" ? "А как звали вашего мужа?" : g === "m" ? "А как звали вашу жену?" : "А как звали вашу вторую половину?") },
};
/**
 * #492: вопрос об имени близкого без ИИ — тот же текст, что у правила имён («Вы называли её апа, а как её звали по
 * имени?» / «А как звали вашу маму?»). null — у пункта имя не спрашиваем (не мама, не папа и не супруг).
 */
export function nameAskText(itemId: string, spine: SpineState): string | null {
  const person = PERSON[itemId];
  if (!person) return null;
  const home = spine.slots?.[slotId(itemId, "home_name")]?.value ?? null;
  return person.ask(home && !/^(мама|папа)$/i.test(home) ? home : null, spine.gender);
}

/** Слоты-имена и списки имён, которые берём из любого ответа любой главы (древо, сказка, подписи). */
const GLOBAL_SLOTS = ["R3.name", "R3.home_name", "R4.name", "R4.home_name", "L1.name", "L2.names", "L2.count", "G1.grandchildren", "R1.place", "R1.year"];

function slotDefs(packs: readonly string[]) {
  return spineFor(packs).flatMap((item) => item.slots.map((s) => ({ id: slotId(item.id, s.key), item, slot: s })));
}

/** «имя мамы · Мама», «чем занимался(-ась) · Папа» — подпись слота вместе с пунктом: модель видит, о ком речь. */
const slotLabel = (d: { item: SpineItem; slot: { label: string } }) => `${d.slot.label} · ${d.item.title.split(":")[0]!}`;

/** Открытые слоты для проверки полноты: вся текущая глава + имена близких из других глав. Не больше 40. */
export function openSlots(packs: readonly string[], block: LifeBlock, spine: SpineState): { id: string; label: string }[] {
  const filled = spine.slots ?? {};
  // #654: «детей нет» — слоты детей и внуков (L2, L4, G1) проверке полноты не даём: уточнений «как зовут детей?» не будет
  const noKids = spine.children === "none";
  const defs = slotDefs(packs).filter((d) => !filled[d.id]?.sure && !(noKids && itemSkippedWithoutChildren(d.item)));
  const own = defs.filter((d) => d.item.block === block);
  const global = defs.filter((d) => d.item.block !== block && GLOBAL_SLOTS.includes(d.id));
  return [...own, ...global].slice(0, 40).map((d) => ({ id: d.id, label: slotLabel(d).slice(0, 120) }));
}

const NAME_STOP = new Set(
  ("не да нет я мы но а и ну её ее его звали зовут имя она он это так вот маму мама папу папа отца отец мать по как уже ой ох просто все всё в у " +
    "наверное кажется забыл забыла помню звать её-то его-то их наш наша мою моего")
    .split(" "),
);

const YEARISH = /\d|десят|сорок|девяност|тридцат|двадцат|нулев|тысяч/i;

/** Значение слота взято из этого ответа: хоть одно его слово (по основе) звучит в ответе. Год может быть записан цифрами. */
function saidIn(value: string, answer: string): boolean {
  const a = answer.toLowerCase().replace(/ё/g, "е");
  const words = (value.toLowerCase().replace(/ё/g, "е").match(/[\p{L}]{3,}/gu) ?? []).map((w) => w.slice(0, Math.min(w.length, 5)));
  return words.length === 0 || words.some((w) => a.includes(w));
}

/**
 * Записать слоты из ответа модели. Домашнее обращение в слоте-имени — не имя: уходит в «как звали дома».
 * `answer` — рассказ, из которого слоты: значение, которого в нём нет (модель взяла из прошлых глав или придумала), и
 * «когда» без года («три дня ехала мать») не записываем — по слотам интервью решает, что уже известно.
 */
export function applySlots(
  spine: SpineState,
  slots: readonly { id: string; value: string; sure?: boolean }[] | undefined,
  packs: readonly string[],
  answer?: string,
): void {
  if (!slots?.length) return;
  const defs = new Map(slotDefs(packs).map((d) => [d.id, d]));
  const out = { ...(spine.slots ?? {}) };
  for (const s of slots) {
    const d = defs.get(s.id);
    const value = s.value?.replace(/\s+/g, " ").trim().slice(0, 200);
    if (!d || !value) continue;
    if (d.slot.kind === "year" ? !YEARISH.test(value) : answer !== undefined && !saidIn(value, answer)) continue;
    // #2020: одна фамилия — не имя («мама, Пак»): «А чем занималась ваша мама, Пак?» звучать не должно
    if (d.slot.kind === "name" && surnameOnly(value)) continue;
    let id = s.id;
    if (d.slot.kind === "name" && isHomeWordOnly(value)) {
      const home = slotId(d.item.id, "home_name");
      if (!defs.has(home)) continue;
      id = home;
    }
    const prev = out[id];
    if (prev?.sure) continue; // уверенное значение (сказано ясно или подтверждено переспросом) не перетираем
    out[id] = { value, sure: s.sure !== false };
  }
  spine.slots = out;
}

/** Известное рассказчика одной строкой на слот: «имя мамы: Күләш» — для next_question и проверки полноты. */
export function knownFacts(packs: readonly string[], spine: SpineState, block?: LifeBlock): string[] {
  const filled = spine.slots ?? {};
  const defs = slotDefs(packs).filter((d) => filled[d.id]);
  const line = (d: (typeof defs)[number]) => `${slotLabel(d)}: ${filled[d.id]!.value}`;
  const own = defs.filter((d) => d.item.block === block);
  const rest = defs.filter((d) => d.item.block !== block);
  return [...own, ...rest].map((d) => line(d).slice(0, 200)).slice(0, 30);
}

/** Известное по одному пункту — для кандидата next_question («имя мамы: Күләш», «как звали дома (мамы): апа»). */
export function itemKnown(item: SpineItem, spine: SpineState): { known: string[]; empty: string[] } {
  const filled = spine.slots ?? {};
  const known: string[] = [];
  const empty: string[] = [];
  for (const s of item.slots) {
    const v = filled[slotId(item.id, s.key)];
    if (v) known.push(`${s.label}: ${v.value}`.slice(0, 200));
    else if (s.kind !== "home_name") empty.push(s.label.slice(0, 120));
  }
  return { known: known.slice(0, 8), empty: empty.slice(0, 8) };
}

// ---------------- Правило имён (без ИИ) ----------------

const HOME = /(^|[^\p{L}])(апа(?:м|сы)?|көке(?:м)?|аппади|омани)(?![\p{L}])/iu;
const HOME_BASE: [RegExp, string][] = [[/^апа/i, "апа"], [/^көке/i, "көке"], [/^аппади/i, "аппади"], [/^омани/i, "омани"]];

/** Домашнее обращение в ответе («Апам строгая была» → «апа») — для вопроса «Вы называли её апа, а как её звали по имени?». */
export function detectHomeWord(text: string, who?: "mother" | "father"): string | null {
  // Прогон интервью 02.12: в ответе о маме «Отец у нас, аппади… мама, омани» — брали первое слово, и вопрос звучал
  // «Вы называли её аппади…». Обращение берём того, о ком пункт: мама — апа / омани, папа — көке / аппади.
  for (const m of text.matchAll(new RegExp(HOME.source, "giu"))) {
    const word = HOME_BASE.find(([r]) => r.test(m[2]!))?.[1] ?? null;
    if (word && (!who || HOME_OF[word] === who)) return word;
  }
  return null;
}
const HOME_OF: Record<string, "mother" | "father"> = { апа: "mother", омани: "mother", көке: "father", аппади: "father" };

// ---------------- [Л11a] #1444: место — не имя человека ----------------

/** Предлог места перед словом с большой буквы: «в Уштобе», «из Ташкента», «in Ushtobe», «з Уштобе» — место, не человек. */
const PLACE_BEFORE_RU = /(?:^|[^\p{L}-])(?:в|во|из|из-под|под|на|через|около|возле)\s+$/iu;
const placeKey = (s: string) => s.normalize("NFC").toLowerCase().replace(/ё/g, "е");

/**
 * Словарь мест семьи: место рождения из анкеты, заполненные слоты-места костяка (R1.place и др.) и места глоссария
 * (names.ts). Из многословных мест («Дальний Восток») — ещё каждое слово от пяти букв.
 */
export function familyPlaces(spine: SpineState | null | undefined, packs: readonly string[] = DEFAULT_CULTURE_PACKS): string[] {
  const filled = spine?.slots ?? {};
  const own = slotDefs(packs)
    .filter((d) => d.slot.kind === "place" && filled[d.id]?.value)
    .map((d) => filled[d.id]!.value);
  const all = [...(spine?.birth_place ? [spine.birth_place] : []), ...own, ...GLOSSARY_PLACES];
  const out = new Set<string>();
  for (const p of all) {
    for (const part of p.split(/[,;]/)) {
      const k = placeKey(part.trim());
      if (k.length >= 4) out.add(k);
      for (const w of k.split(/\s+/)) if (w.length >= 5) out.add(w);
    }
  }
  return [...out];
}

/**
 * Слово — место из словаря: то же слово с падежным или казахским окончанием («Уштобе», «Ташкенте», «Москве», «Үштөбеде»).
 * Общее начало — всё место без двух последних букв (не меньше четырёх), слово не короче места без одной: «Алма» — не «Алматы».
 */
function inPlaces(word: string, places: readonly string[]): boolean {
  const w = placeKey(word);
  return places.some((p) => {
    if (w.length < p.length - 1) return false;
    let i = 0;
    while (i < p.length && i < w.length && p[i] === w[i]) i++;
    return i >= Math.max(4, p.length - 2);
  });
}

/** [Л11a] #1444: слово с большой буквы — место, а не имя: после предлога места (ru и kk / en / uk) или из словаря мест семьи. */
export function isPlaceWord(word: string, before: string, places: readonly string[]): boolean {
  return PLACE_BEFORE_RU.test(before) || placePrepOther(before) || inPlaces(word, places);
}

/**
 * Имя из ответа без ИИ (запасной путь: модель не вернула слоты). `explicit` — это ответ на наш вопрос об имени: берём первое
 * слово с заглавной (до двух подряд: «Ахмет Жақсыбекұлы»). Иначе — только явные формы «звали Күләш», «Күләш-апа».
 * [Л11a] #1444: в ответе на вопрос об имени место — не имя («Я родилась в 1941 году в Уштобе.»): слово после предлога
 * места или из словаря мест семьи (`places`, familyPlaces) пропускаем.
 */
export function detectName(text: string, explicit: boolean, places: readonly string[] = []): string | null {
  const cap = "\\p{Lu}[\\p{L}’'-]+";
  const ok = (w: string) => !NAME_STOP.has(w.toLowerCase().replace(/ё/g, "е")) && !isHomeWordOnly(w);
  if (!explicit) {
    const called = text.match(new RegExp(`(?:звали|зовут|по имени|имя(?:\\s+(?:её|ее|его))?)\\s+(?:её|ее|его|была?|—|-)?\\s*(${cap}(?:\\s+${cap})?)`, "u"));
    if (called && called[1]!.split(/\s+/).every(ok)) return called[1]!;
    const withHome = text.match(new RegExp(`(${cap})-(?:апа|көке|аппади|омани)(?![\\p{L}])`, "u"));
    return withHome && ok(withHome[1]!) ? withHome[1]! : null;
  }
  // Ответ на «…а как её звали?»: первое слово с заглавной — имя, только если оно стоит как имя: за ним точка, запятая,
  // конец или второе слово с заглавной («Ахмет Жақсыбекұлы»), либо рядом «звали / зовут». «Летом шестьдесят девятого…» — не имя.
  const tokens = [...text.matchAll(new RegExp(`${cap}`, "gu"))].map((m) => ({ w: m[0], i: m.index! }));
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k]!;
    const first = t.w.split("-")[0]!;
    if (!ok(first)) continue;
    const next = tokens[k + 1];
    const after = text.slice(t.i + t.w.length);
    const before = text.slice(0, t.i);
    if (isPlaceWord(t.w, before, places)) continue;
    const adjacent = Boolean(next && /^\s+$/.test(text.slice(t.i + t.w.length, next.i)) && ok(next.w) && !inPlaces(next.w, places));
    const asName = adjacent || /^\s*([.,!;:—-]|$)/.test(after) || /^\s+(?:её|ее|его)?\s*(?:звали|зовут)/i.test(after) || /(?:звали|зовут|имя)\s*[—:-]?\s*$/i.test(before);
    if (!asName) return null;
    const name = t.w.replace(/-(апа|көке|аппади|омани)$/iu, "");
    return adjacent ? `${name} ${next!.w}` : name;
  }
  return null;
}

/** Ответ на «Правильно ли я поняла: Кулаш?»: «да» — оставить; назвали иначе («Нет, Күләш») — взять названное. */
export function confirmedSpelling(answer: string, value: string): string {
  if (/^\s*(да|ага|угу|верно|правильно|точно|конечно)(?![\p{L}])/iu.test(answer)) return value;
  return detectName(answer, true) ?? value;
}

const sameName = (a: string, b: string) => {
  const n = (s: string) => s.normalize("NFC").toLowerCase().replace(/ё/g, "е").split(/[\s-]+/)[0] ?? "";
  return n(a).length >= 2 && n(a) === n(b);
};

export interface NameStep {
  kind: "ask" | "confirm";
  /** Пункт костяка (R3, R4, L1) */
  item: string;
  /** Слот-имя */
  slot: string;
  text: string;
  /** Для переспроса: как записано */
  value?: string;
}

/**
 * Что спросить об имени близкого после ответа (правило имён, nameSlotAction): ясное или подтверждённое семьёй — ничего
 * (вплетаем в следующий вопрос); неуверенное — один переспрос; только «апа / көке / аппади / омани» или ничего — один
 * явный вопрос. null — спрашивать нечего (или уже спрашивали).
 */
export function nameStep(item: SpineItem | null, spine: SpineState, confirmed: readonly string[] = []): NameStep | null {
  if (!item || !PERSON[item.id]) return null;
  const slot = slotId(item.id, "name");
  const v = spine.slots?.[slot];
  const home = spine.slots?.[slotId(item.id, "home_name")]?.value ?? null;
  const action = nameSlotAction({
    value: v?.value ?? home,
    clear: v?.sure ?? false,
    confirmed: Boolean(v && confirmed.some((n) => sameName(n, v.value))),
  });
  if (action === "weave") return null;
  if (action === "confirm") {
    if (!v || (spine.name_confirmed ?? []).includes(item.id)) return null;
    return { kind: "confirm", item: item.id, slot, text: `Правильно ли я поняла: ${v.value}? ${CONFIRM_TAIL}`, value: v.value };
  }
  if ((spine.name_asked ?? []).includes(item.id)) return null;
  const word = home && !/^(мама|папа)$/i.test(home) ? home : null;
  return { kind: "ask", item: item.id, slot, text: PERSON[item.id]!.ask(word, spine.gender) };
}

/**
 * Уточнение спрашивает имя («А как её звали?») — в интервью по костяку имя спрашивает правило имён, а не модель.
 * Л3b (#1317, флаг interview_lang_full): и уточнение на kk / ko / en / uk («What was her name?», «Як її звали?»,
 * «Оның аты кім еді?», «성함이 어떻게 되셨어요?»).
 */
const ASKS_NAME = [
  /(?:как|какое)\s[^?]{0,40}(?:звали|зовут|имя)|назовите\s+имя/iu, // ru
  /what\s+(?:was|is|were)\s+(?:his|her|their|your\s+\p{L}+(?:['’]s)?)\s+names?|what\s+(?:was|were)\s+(?:he|she|they)\s+called|what\s+did\s+(?:you|they)\s+call\s+(?:him|her)|(?:tell\s+me|do\s+you\s+remember)\s+(?:his|her|their)\s+names?/iu, // en
  /як\s[^?]{0,40}(?:звали|звуть|ім['’ʼ]я)|назвіть\s+ім['’ʼ]я/iu, // uk
  /(?:аты|есімі|атын)\s[^?]{0,20}(?:кім|қалай)|(?:аты|есімі)\s+(?:кім|қалай)|атын\s+(?:айтыңыз|атаңыз|айтып)|кім\s+деп\s+ата/iu, // kk
  /(?:이름|성함)\S*\s*(?:이|은|는)?\s*(?:뭐|무엇|어떻게)|뭐라고\s*(?:부르|불렀)/u, // ko
];
export function asksName(followup: string): boolean {
  return ASKS_NAME.some((r) => r.test(followup));
}

/** Уточнение-шаблон про место («А где это было — какое это было место?»). Л3b: и на kk / ko / en / uk. */
const ASKS_PLACE = /где\s+это\s+было|какое\s+это\s+было\s+место|where\s+(?:was|did)\s+(?:that|this|it)\b|what\s+place\s+was\s+(?:that|it)|де\s+це\s+було|яке\s+це\s+було\s+місце|(?:бұл|ол)\s+қай\s+жер(?:де)?|어디(?:였|에서\s*있었)/iu;
export const asksPlace = (followup: string) => ASKS_PLACE.test(followup);

/** Место для этого рассказа уже известно: слот-место в той же главе заполнен или названо в самом ответе. */
export function placeKnown(packs: readonly string[], block: LifeBlock, spine: SpineState, answer: string): boolean {
  const filled = spine.slots ?? {};
  const places = slotDefs(packs).filter((d) => d.slot.kind === "place" && filled[d.id]);
  if (places.some((d) => d.item.block === block)) return true;
  const a = answer.toLowerCase().replace(/ё/g, "е");
  return places.some((d) => {
    const stem = filled[d.id]!.value.toLowerCase().replace(/ё/g, "е").split(/[\s,]+/)[0]!.slice(0, 5);
    return stem.length >= 4 && a.includes(stem);
  });
}

/** По этому вопросу уточнений не задаём: «детей нет» (CHILDREN_BRANCH.none.followups = false). */
export function noFollowups(questionId: string, spine: SpineState): boolean {
  const base = baseQuestionId(questionId);
  return spine.children === "none" && !CHILDREN_BRANCH.none.followups && CHILDREN_QUESTIONS.includes(base);
}

/** Рецепт (T3): хотя бы одно уточнение о том, как готовили (#419: «Рецепт борща — ни одного уточнения»). */
export const RECIPE_FOLLOWUP = "А как это готовили — что сначала, что потом?";
export const isRecipe = (ask: Ask | null) => Boolean(ask?.item?.notes?.some((n) => /рецепт/i.test(n)));

/** Как уточнять по вопросу — для проверки полноты (spine.note). */
export function followupNote(ask: Ask | null, questionId: string, spine: SpineState): string | undefined {
  const notes: string[] = [];
  if (noFollowups(questionId, spine)) notes.push("детей нет — без уточнений");
  if (ask?.gentle) notes.push("бережно: не давите, на отказ — без уточнений");
  if (ask?.window === "family") notes.push("память семьи: уточняйте только то, что рассказывали старшие");
  if (isRecipe(ask)) notes.push("рецепт — хотя бы одно уточнение о том, как готовили по шагам");
  return notes.length ? notes.join("; ").slice(0, 400) : undefined;
}

// ---------------- Формулировка вопроса ----------------

/** #486: формулировка ссылается на уже сказанное («Вы рассказывали…», «вы упоминали…»). */
const RECALLS_RU = /(рассказыв|упомина|говорил|вспомина|вы\s+уже|как\s+вы\s+сказ)/i;
const HAS_PERMISSION_RU = /можно\s+(не\s+отвечать|пропустить)|если\s+не\s+хочется|только\s+то,\s+чем\s+хочется/i;
/**
 * Ф2 (#1649): то же на языке рассказа — модель пишет вопрос сразу на нём (Л2a), и «вы рассказывали…» / «можно пропустить» нужно
 * узнавать и там (словарь lib/interview/phrases/recall.ts): иначе приписка пункта повторится, а отсылка модели удвоит нашу цитату.
 * Русский текст — прежние регулярки, результат для него тот же.
 */
const RECALLS = { test: (t: string) => RECALLS_RU.test(t) || RECALL_FOREIGN.test(t) };
const HAS_PERMISSION = { test: (t: string) => HAS_PERMISSION_RU.test(t) || hasPermission(t) };

/** #486: о чём тема — для уточнения без цитаты («Вы уже вспоминали о войне»). */
const TOPIC_ABOUT: Record<HeardTopic, string> = {
  war: "о войне",
  asharshylyk: "о голоде тридцатых",
  deportation_1937: "о переселении тридцать седьмого года",
  zheltoksan: "о Желтоқсане",
  nineties: "о девяностых",
  army: "о службе в армии",
};

/** #851 п. 3 (чат V): тема уточнения по пункту костяка — «о папе», «о маме»; нет — null. */
const TOPIC_OF: Record<string, string | ((g: SpineState["gender"]) => string)> = {
  R2: "о братьях и сёстрах",
  R3: "о маме",
  R4: "о папе",
  R5: "о бабушках и дедушках",
  C1: "о доме вашего детства",
  C3: "о самом близком человеке",
  Y1: "о школе",
  Y3: "об учителе",
  Y4: "о друзьях юности",
  L1: (g) => (g === "m" ? "о жене" : g === "f" ? "о муже" : "о вашей второй половине"),
};
export function followupTopic(itemId: string | null | undefined, spine: SpineState): string | null {
  const t = itemId ? TOPIC_OF[itemId] : undefined;
  return t === undefined ? null : typeof t === "function" ? t(spine.gender) : t;
}

/**
 * #486: тема уже прозвучала — уточнение вместо вопроса заново, без ИИ: «Вы рассказывали: «Отец с войны с осколком в ноге
 * пришёл». Что ещё об этом рассказывали в семье?». Хвост — по окну: застал сам / память семьи / детство после войны.
 */
export function recallText(ask: Ask): string | null {
  if (!ask.recall) return null;
  // #677 B1 (флаг multi_topic): углубление — «Вы рассказывали: «…». <вопрос о недостающем>»; память семьи — хвост окна
  if (ask.recall.missing !== undefined && ask.recall.cue) {
    const tail =
      ask.window === "family"
        ? "Что ещё об этом рассказывали в семье?"
        : ask.window === "postwar_childhood"
          ? postwarTail(ask, ask.recall.cue)
          : ("nameAsk" in ask.recall && ask.recall.nameAsk) || missingQuestion(ask.recall.missing);
    // #2020: без цитаты и без названия темы «А когда это было?» непонятно, о чём, — вопрос банка целиком
    const about = ask.recall.noQuote ? askAbout(ask) : null;
    if (ask.recall.noQuote && !about && !("nameAsk" in ask.recall && ask.recall.nameAsk)) return `${NO_QUOTE} ${genderText(ask)}`;
    return `${recallHead(ask)} ${tail}`;
  }
  const { topic, cue } = ask.recall;
  if (!topic) return null;
  const head = cue ? `Вы рассказывали: «${cue}».` : `Вы уже вспоминали ${TOPIC_ABOUT[topic]}.`;
  const tail =
    topic === "army"
      ? "Расскажите о службе подробнее — что запомнилось?"
      : ask.window === "family"
        ? "Что ещё об этом рассказывали в семье?"
        : ask.window === "postwar_childhood"
          ? postwarTail(ask, cue)
          : "Расскажите об этом подробнее — что вы сами помните о тех годах?";
  return `${head} ${tail}`;
}

/**
 * #2020: «детство после войны» — о годах самого рассказчика, а не о годах из цитаты («познакомились в сорок третьем» — это о
 * родителях, рассказчица родилась позже). Год цитаты раньше его рождения — спрашиваем, что рассказывали в семье.
 */
function postwarTail(ask: Ask, cue: string | null): string {
  const year = cue ? parseYear(cue) : null;
  if (year && ask.birthYear && year < ask.birthYear) return "Что ещё об этом рассказывали в семье?";
  return "А каким было ваше детство после войны?";
}

/** #2020: пункт, о котором уже говорили, а процитировать нечего — без темы. */
const NO_QUOTE = "Вы уже немного рассказывали об этом.";
/** «о маме», «о войне» — о чём вопрос без цитаты; нет — null. */
const askAbout = (ask: Ask): string | null =>
  followupTopic(ask.item?.id, { gender: ask.gender ?? null }) ?? (ask.recall?.topic ? TOPIC_ABOUT[ask.recall.topic] : null);
/** Начало углубления: цитата, а без проверенной расшифровки — только тема. */
function recallHead(ask: Ask): string {
  if (!ask.recall!.noQuote) return deepenPrefix(ask.recall!.cue!);
  const about = askAbout(ask);
  return about ? `Вы уже вспоминали ${about}.` : NO_QUOTE;
}

/**
 * #677 B1: вопрос о недостающем пункте минимума без ИИ (запасной путь: формулирует модель по note). Минимум написан
 * пометками для модели («кто готовил», «примерно какие годы», «живая деталь или чувство») — по виду пометки берём готовый
 * тёплый вопрос на «вы»; «кто …» звучит как есть («А кто готовил?»). Нет пометки — «расскажите подробнее».
 */
export function missingQuestion(missing: string | null | undefined): string {
  const m = (missing ?? "").replace(/\s+/g, " ").trim().replace(/[.?!…]+$/u, "");
  if (!m) return "Расскажите об этом подробнее — что вам особенно запомнилось?";
  if (/^кто\s+[\p{L}\s-]+$/iu.test(m) && m.split(" ").length <= 4) return `А ${m.toLowerCase()}?`;
  if (/^фамилия и год$/i.test(m)) return "А фамилию назовёте — и в каком году это было?";
  if (/(^|\s)(год|годы|когда|лет)(\s|$)/i.test(m)) return "А примерно когда это было?";
  if (/^(где|откуда)|место/i.test(m)) return "А где это было?";
  if (/^имя|звали/i.test(m)) return "А как звали этого человека?";
  if (/фамили/i.test(m)) return "А фамилию назовёте?";
  if (/праздник|каждый\s+день/i.test(m)) return "А это бывало по праздникам или каждый день?";
  if (/вкус|запах/i.test(m)) return "А вкус или запах помните — какими они были?";
  if (/случай|истори/i.test(m)) return "А можете вспомнить какой-нибудь один случай?";
  return "Расскажите об этом подробнее — что вам особенно запомнилось?";
}

/**
 * #555: тексты банка, где в вопросе «муж или жена», «дед или бабушка», — по полу рассказчика, без ИИ. Ключ — id вопроса
 * костяка; n — пол не указан: нейтрально, без «или». Только интервью по костяку (флаг book_assembler): сам банк и входы ИИ
 * (candidateQuestions → ключ ai_cache) не меняются — модель и так получает пол в spine.gender.
 * Пакеты, которые переформулируют эти вопросы, должны добавить сюда свой вариант (тест: вопросов с «или» по полу нет).
 */
export const GENDER_TEXTS: Record<string, { m: string; f: string; n: string }> = {
  "love-01": {
    m: "Как вы познакомились с вашей женой?",
    f: "Как вы познакомились с вашим мужем?",
    n: "Как вы встретили свою вторую половину?",
  },
  "legacy-05": {
    m: "Слова деда: что самое важное вы хотите сказать внукам? Скажите так, как сказали бы им сами.",
    f: "Слова бабушки: что самое важное вы хотите сказать внукам? Скажите так, как сказали бы им сами.",
    n: "Слова внукам: что самое важное вы хотите им сказать? Скажите так, как сказали бы им сами.",
  },
};

/** Вопрос банка по полу рассказчика: вариант есть только для текста общего банка (пакет переписал вопрос — его текст). */
function genderText(ask: Ask): string {
  const ru = ask.question.ru.trim();
  if (ask.gender === undefined) return ru;
  const v = GENDER_TEXTS[baseQuestionId(ask.question.id)];
  if (!v || !GENDER_OR.test(ru)) return ru;
  return ask.gender === "m" ? v.m : ask.gender === "f" ? v.f : v.n;
}
/** «мужем или женой», «деда или бабушки» — выбор по полу, который рассказчику слышать не нужно. */
export const GENDER_OR = /(муж\S*\s+или\s+жен|жен\S*\s+или\s+муж|дед\S*\s+или\s+баб|баб\S*\s+или\s+дед|супруг\S*\s+или\s+супруг|он\s+или\s+она|его\s+или\s+её)/i;

/** Текст вопроса без ИИ: вопрос банка (или уточнение уже прозвучавшей темы, #486) + бережная фраза пункта. */
export function bankText(ask: Ask): string {
  const q = recallText(ask) ?? genderText(ask);
  return ask.gentle && !HAS_PERMISSION.test(q) ? `${q} ${ask.gentle}` : q;
}

/**
 * Формулировка модели → текст на экран. Кривая (нет вопроса, слишком длинная, несколько вопросов подряд, служебный текст)
 * — берём вопрос банка. Бережную фразу пункта добавляем, если модель её потеряла.
 */
/** #677 B1: это углубление по разметке — есть цитата рассказчика и «чего не хватает». */
export const isDeepening = (ask: Ask): boolean => Boolean(ask.recall?.cue && ask.recall.missing !== undefined);

/** Начало углубления — дословная цитата рассказчика. Собирает код, а не модель. */
export const deepenPrefix = (cue: string): string => `Вы рассказывали: «${cue}».`;

/**
 * Из формулировки модели — только вопрос о недостающем: последний вопрос текста, без отсылки к сказанному («Вы
 * рассказывали: «…».», «Вы упоминали, что…») — её добавит код. null — годного вопроса нет: слишком короткий или
 * длинный, не один, с цитатой внутри или служебный текст.
 */
export function deepenTail(modelText: string | null | undefined): string | null {
  const t = (modelText ?? "").replace(/\s+/g, " ").trim();
  if (!t || /[{}[\]]|questionId|bridge/.test(t)) return null;
  // всё до закрывающей кавычки цитаты — отсылка модели; дальше — её вопрос
  const rest = t.includes("»") ? t.slice(t.lastIndexOf("»") + 1).replace(/^[\s.!?…,:;—-]+/u, "") : t;
  const sentences = rest.split(/(?<=[.!?…])\s+/u).filter(Boolean);
  const last = sentences.at(-1) ?? "";
  if (!last.endsWith("?") || (rest.match(/\?/g) ?? []).length !== 1) return null;
  // вопрос — последнее предложение; перед ним могла остаться отсылка без кавычек («Вы упоминали клуб.») — её не берём
  const q = last.charAt(0).toUpperCase() + last.slice(1);
  // отсылка к сказанному внутри самого вопроса («Вы упоминали клуб, а когда это было?») — вышла бы двойной: берём вопрос без ИИ
  if (q.length < 8 || q.length > 160 || /[«»"]/.test(q) || RECALLS.test(q)) return null;
  return q;
}

/**
 * #893: вопрос почти дословно повторяет вопрос банка — больше половины его слов (от 4 букв, по основе) есть в вопросе
 * банка, и таких слов не меньше двух. «Где вы ходили в школу в те годы и какой она вам запомнилась?» при вопросе банка
 * «Где вы ходили в школу? Какой она вам запомнилась?» — повтор; «А что вам больше всего запомнилось в той школе?» — нет.
 */
export function repeatsQuestion(text: string, bank: string): boolean {
  const stems = (t: string) => (t.toLowerCase().replace(/ё/g, "е").match(/\p{L}{4,}/gu) ?? []).map((w) => w.slice(0, 5));
  const own = [...new Set(stems(text))];
  const base = new Set(stems(bank));
  const hit = own.filter((w) => base.has(w)).length;
  return hit >= 2 && hit / Math.max(own.length, 1) > 0.5;
}

export function questionText(ask: Ask, modelText: string | null | undefined): string | null {
  // Решение Данила 04.12: у углубления префикс «Вы рассказывали: «cue».» собирает код, от модели — только вопрос о
  // недостающем. Углубление без цитаты невозможно: модель не может ни пропустить её, ни пересказать своими словами.
  if (isDeepening(ask)) {
    // историческая тема по окну года рождения («память семьи», «детство после войны») — вопрос всегда без ИИ
    // #851: углубление об имени — вопрос без ИИ («А как звали вашу маму?»)
    const nameAsk = "nameAsk" in ask.recall! ? ask.recall.nameAsk : undefined;
    let tail = ask.window === "family" || ask.window === "postwar_childhood" ? null : (nameAsk ?? deepenTail(modelText));
    // #893: после цитаты модель повторила вопрос банка целиком («Где вы ходили в школу в те годы…?»)
    // — для рассказчика это повтор: спрашиваем только о недостающем, без ИИ
    if (tail && !nameAsk && ask.noRepeat && repeatsQuestion(tail, genderText(ask))) tail = missingQuestion(ask.recall!.missing);
    if (!tail) return bankText(ask);
    // #2020: ни цитаты, ни названия темы — вопрос модели мог опереться на цитату, берём вопрос банка
    if (ask.recall!.noQuote && !nameAsk && !askAbout(ask)) return bankText(ask);
    const text = `${recallHead(ask)} ${tail}`;
    return ask.gentle && !HAS_PERMISSION.test(text) ? `${text} ${ask.gentle}` : text;
  }
  // Решение Данила 04.12 (ночь): рядом с темой прозвучало горе — вопрос только из банка: без формулировки модели и
  // без цитаты рассказчика (даже той, что знает словарь исторических тем), с припиской «можно пропустить»
  if (ask.tender && !ask.reword) {
    const q = genderText(ask);
    return ask.gentle && !HAS_PERMISSION.test(q) ? `${q} ${ask.gentle}` : q;
  }
  const t = (modelText ?? "").replace(/\s+/g, " ").trim();
  const bad = t.length < 12 || t.length > 260 || !t.includes("?") || (t.match(/\?/g) ?? []).length > 2 || /[{}[\]]|questionId|bridge/.test(t);
  if (bad) return ask.reword ? null : bankText(ask);
  // Решение Данила 04.12: модель сама сослалась на горе рассказчика («Вы говорили, что Галя умерла…»,
  // «…вам тяжело вспоминать») — такие слова в вопросе не звучат: берём вопрос банка
  if (ask.multi && !ask.reword && (griefPause(t) || saysDeath(t))) return bankText(ask);
  // #486: тема уже прозвучала, а модель спросила о ней заново, без отсылки к сказанному — уточнение без ИИ
  if (ask.recall && !RECALLS.test(t)) return bankText(ask);
  // #2020: чистой расшифровки ещё нет, а модель процитировала черновую
  if (ask.recall?.noQuote && /[«"„“]/.test(t)) return bankText(ask);
  return ask.gentle && !HAS_PERMISSION.test(t) ? `${t} ${ask.gentle}` : t;
}

/** Кандидаты → spine.questions входа next_question. */
export function nextSpineInput(asks: readonly Ask[], ctx: SpineCtx, block: LifeBlock) {
  const questions = asks.slice(0, 12).map((a) => {
    const k = a.item ? itemKnown(a.item, ctx.spine) : { known: [], empty: [] };
    return {
      id: a.question.id,
      item: a.item ? `${a.item.id} · ${a.item.title}`.slice(0, 200) : "вне костяка",
      level: a.level,
      ...(k.empty.length ? { empty: k.empty } : {}),
      ...(k.known.length ? { known: k.known } : {}),
      ...(a.note ? { note: a.note.slice(0, 400) } : {}),
    };
  });
  const facts = knownFacts(ctx.packs, ctx.spine, block);
  return { ...(ctx.spine.gender ? { gender: ctx.spine.gender } : {}), questions, ...(facts.length ? { facts } : {}) };
}

// ---------------- Пробелы (пустые must) ----------------

export interface SpineGap {
  item: string;
  block: LifeBlock;
  title: string;
  /** нет рассказа — вопрос ещё не задан или отложен; пропущен — рассказчик не захотел; нет имени — рассказ есть, имени нет */
  reason: "нет рассказа" | "пропущен" | "нет имени";
}

/** Обязательные пункты, которые относятся к этому рассказчику: без пунктов «другому полу» и, если детей нет, без детей и внуков. */
export function mustItems(packs: readonly string[], spine: SpineState = {}): FamilyItem[] {
  return spineFor(packs).filter((item) => {
    if (item.level !== "must") return false;
    if (item.when?.gender && spine.gender !== item.when.gender) return false;
    return !(spine.children === "none" && itemSkippedWithoutChildren(item));
  });
}

/**
 * Пустые must-пункты семьи (§3.4 «Пробелы»): для интервью (must-первыми и отложенные «позже») и для админки.
 * `blocks` — только эти главы (например, начатые); нет — все.
 */
export function spineGaps(input: {
  packs: readonly string[];
  spine?: SpineState | null;
  answered: readonly string[];
  skipped?: readonly string[];
  blocks?: readonly LifeBlock[];
}): SpineGap[] {
  const spine = input.spine ?? {};
  const done = new Set(input.answered.map(baseQuestionId));
  const skipped = new Set((input.skipped ?? []).map(baseQuestionId));
  const filled = spine.slots ?? {};
  const out: SpineGap[] = [];
  for (const item of mustItems(input.packs, spine)) {
    if (input.blocks && !input.blocks.includes(item.block)) continue;
    const base = { item: item.id, block: item.block, title: item.title };
    const told = done.has(item.questions[0]!) || item.slots.some((s) => filled[slotId(item.id, s.key)]);
    if (!told) {
      out.push({ ...base, reason: skipped.has(item.questions[0]!) ? "пропущен" : "нет рассказа" });
      continue;
    }
    if (PERSON[item.id] && nameSlotAction({ value: filled[slotId(item.id, "name")]?.value ?? null, clear: true }) === "ask") {
      out.push({ ...base, reason: "нет имени" });
    }
  }
  return out;
}

// ---------------- Бесплатная глава ----------------

/** Решение Данила 01.12 (#446, §3.8): бесплатно — вся глава «Корни»; дальше — демо-оплата. */
export const FREE_BLOCK: LifeBlock = "roots";

/** Все must-пункты бесплатной главы пройдены (ответ, пропуск или «уже рассказано»). */
export function freeMustDone(bank: QuestionBank, state: SessionState, packs: readonly string[]): boolean {
  const inBank = bank.inBlock(FREE_BLOCK);
  const must = spineFor(packs, FREE_BLOCK).filter((i) => i.level === "must");
  return must.every((i) => {
    const q = inBank.find((x) => x.id === i.questions[0] || baseQuestionId(x.id) === i.questions[0]);
    return !q || isClosed(state, q.id);
  });
}

export const PAYWALL = {
  // #489 (вычитка Влада): offer — разговор не останавливает, это сказано прямо; locked — под заголовком «Глава „Корни“ записана»
  // (RecordFlow), поэтому не повторяет его
  offer: "Глава «Корни» почти готова — это наш подарок вашей семье. Можно ответить ещё на пару вопросов о корнях, а чтобы записать остальные главы, выберите книгу.",
  locked: "Эта глава — наш подарок, она останется у вас. Чтобы записать остальные главы, выберите книгу.",
} as const;
