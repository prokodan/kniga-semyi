// Правила интервью-агента. Чистые функции без базы и ИИ — их легко проверять тестами.
// Ожидаемое поведение на каждый профиль рассказчика — eval/behaviors.md.
import { followupsFor, profileOf, type Edition } from "@/content/editions";
import type { AiOutput } from "@/lib/ai/types";
import type { InterviewState, LifeBlock, Question } from "@/lib/types";
import type { QuestionBank } from "./bank";
import { textLang, wordsFor } from "./lang-words";
import { phrase, type PhraseLang } from "./phrases";
import type { SpineState } from "./spine";

/** Не больше 3 уточнений на один вопрос (без версии книги и в «Корнях»; версия — maxFollowupsOf). */
export const MAX_FOLLOWUPS = 3;

/**
 * В1a (флаг book_editions): сколько уточнений на историю по вопросу раздела `block` — из профиля версии сессии
 * (content/editions.ts: Короткая — 1, Стандарт и Полная — 3). Без версии и в «Корнях» — MAX_FOLLOWUPS, как сейчас.
 */
export function maxFollowupsOf(state: Pick<SessionState, "edition">, block: LifeBlock | null | undefined): number {
  return followupsFor(profileOf(state.edition), block) ?? MAX_FOLLOWUPS;
}
/** Сколько последних ответов отдаём в next_question (контракт: ≤ 5). */
export const RECENT_ANSWERS = 5;

/**
 * Полное состояние сессии в `sessions.state` (jsonb). Надмножество `InterviewState` из lib/types:
 * базовые поля те же, остальные — служебные поля агента. Контракт lib/types не меняем (это Z6).
 */
export interface SessionState extends InterviewState {
  answered_question_ids?: string[];
  /** История, в которую копятся ответ и уточнения по текущему вопросу */
  current_story_id?: string | null;
  /** Заданное и ещё не отвеченное уточнение */
  pending_followup?: string | null;
  /**
   * #296: когда задано текущее уточнение (ISO). Конвейер держит главу, пока уточнение свежее (FOLLOWUP_IDLE_MS):
   * семья закрыла вкладку на уточнении — глава не ждёт 20 минут. Нет (старые сессии) — держим до 20 мин, как раньше.
   */
  followup_at?: string | null;
  /** Последний ответ был на трудной теме — подряд уточнений не задаём */
  emotional_pause?: boolean;
  /** Последние ответы (обрезанные) — для фразы-связки next_question */
  recent_answers?: string[];
  /** Блоки, куда засчитаны рассказы «не по теме» (offTopicBlock) */
  offtopic_blocks?: LifeBlock[];
  finished?: boolean;
  /**
   * #233: культурные пакеты, по которым собран банк этой сессии (general + слои). Нет — банк V0 (как до #233).
   * Пишется при старте сессии и больше не меняется.
   */
  packs?: string[];
  /** Переспрос неуверенно распознанного имени / места («Правильно ли я поняла: Уштобе?») — ждём ответ */
  name_check?: { storyId: string; heard: string; guess: string } | null;
  /** Истории, по которым уже переспрашивали (один раз на историю) */
  name_checked?: string[];
  /** Вопросы, на которые рассказчик уже ответил раньше в других рассказах (#99 п. 2) — не задаём */
  covered_question_ids?: string[];
  /** Все уточнения сессии — не повторять ни дословно, ни по смыслу (#99 п. 3) */
  asked_followups?: string[];
  /** #140: рассказы, чьё отложенное уточнение (stories.deferred_followup) уже задано в этой сессии */
  deferred_asked?: string[];
  /**
   * #446 (флаг book_assembler на старте сессии): интервью по костяку — банк v2, слоты, пол, год рождения, дети, темы
   * (lib/interview/spine.ts). Нет — сессия идёт как до #446 (банк v1). Пишется при старте и живёт до конца сессии.
   */
  spine?: SpineState;
  /**
   * Л1a (флаг interview_lang_full на старте сессии): язык рассказа ≠ ru — фразы движка звучат на нём (каталог
   * lib/interview/phrases), мостики и уточнения модели заменяются шаблонами каталога. Нет — по-русски, как до Л1a.
   */
  phrase_lang?: PhraseLang;
  /**
   * В1a (флаг book_editions): версия книги, по которой идёт сессия (content/editions.ts) — из права на заказ после оплаты;
   * обновляется на каждом ходу (апгрейд посреди интервью). Нет — legacy: вопросы, уточнения и прогресс как до В1.
   */
  edition?: Edition;
  /** В1a: флаг book_editions включён у семьи (на последнем ходу) — версия. Нет — как до В1. (#1476 с В3a — у всех семей.) */
  book_editions?: true;
  /** В1a: апгрейд добавил вопросы в уже начатые главы — сказать один раз со следующим ответом движка. */
  edition_added?: { block: LifeBlock; count: number }[] | null;
  /**
   * В2a (#1487, «Внуки спрашивают»): вопрос родных, который звучит сейчас (его нет в банке — движок узнаёт его по id kin-…),
   * и id вопросов родных, уже прозвучавших в этой сессии (ответили, пропустили или отказались). Нет — как до В2a.
   */
  kin_q?: { id: string; ru: string; by: string; age: number | null } | null;
  kin_asked?: string[];
}

// ---------------- Фазы и порядок разделов (#99) ----------------

/**
 * Фазы интервью: разделы идут строго по порядку, текущий доводим до конца (или «позже» по всем вопросам).
 * Фаза 1 — Корни → Детство → Юность и учёба; фаза 2 — Работа и дело → Любовь и семья → Трудные времена;
 * фаза 3 — Традиции и кухня → Слова внукам. Совпадает с порядком карты жизни (LIFE_BLOCKS) — проверяет тест.
 */
export const BLOCK_PHASES: readonly (readonly LifeBlock[])[] = [
  ["roots", "childhood", "youth"],
  ["work", "love", "hardship"],
  ["traditions", "legacy"],
];
export const BLOCK_ORDER: readonly LifeBlock[] = BLOCK_PHASES.flat();

/**
 * Связка модели без висящего «А…» в конце: вопрос сам начинается с «А …» или с глагола, и получалось
 * «…про Уштобе. А А каким был ваш папа?» (sim 25.11). Оставляем законченную фразу с точкой.
 */
export function cleanBridge(bridge: string): string {
  let b = bridge.trim().replace(/[\s,—-]*(?:^|\s)[АаИи][.…]*$/u, "").trim();
  if (b && !/[.!…]$/.test(b)) b += ".";
  return b;
}

/** Мост при смене раздела. Похвала прошлой теме здесь не уместна (#99 п. 4). */
export function blockTransition(block: LifeBlock): string {
  return phrase(`transition:${block}`, "ru"); // Л1a: текст — в каталоге фраз (lib/interview/phrases)
}

/** #492: вернулись в раздел после вопроса по пробелу другой главы — раздел уже начат, «Теперь давайте…» не годится. */
export function blockResume(block: LifeBlock): string {
  return phrase(`resume:${block}`, "ru");
}

// ---------------- Сигналы в ответе (без ИИ, бесплатно) ----------------

export type AnswerSignal = "refuses" | "emotional" | null;

// Только 1-е лицо настоящего («не хочу», «не буду»): «мама не хотела об этом говорить» — рассказ, не отказ.
// 2В (#2016): между «не хочу» и глаголом живая речь ставит что угодно из короткого списка («не хочу я об этом говорить», «не буду
// я сейчас это вспоминать»), поэтому порядок слов не важен, а сами слова — только из списка: «не хочу, чтобы дети забыли» — рассказ.
const RU_ABOUT = String.raw`(?:об\s+этом|об\s+том|про\s+(?:это|то|неё|нее|него|них)|на\s+(?:это|этот\s+вопрос)|о\s+(?:нём|нем|ней|них))`;
const RU_FILL = String.raw`(?:${RU_ABOUT}|я|мы|это|этого|тут|здесь|сейчас|сегодня|больше|вообще|совсем|даже|пока|ничего|и)`;
const RU_SPEAK = String.raw`(?:отвечать|говорить|вспоминать|рассказывать|обсуждать)`;
const RU_WONT = String.raw`не\s+(?:хочу|буду|стану|хотим|будем|станем)`;
/** «Не хочется» безлично: своё — в начале фразы или после «мне / нам»; «отцу не хочется об этом говорить» — рассказ. */
const RU_WONT_IMPERSONAL = String.raw`(?:^|[.!?…,:;—–-]\s*|(?<![\p{L}])(?:мне|нам|что-то|чего-то|как-то|ой|нет|ну|а|но|и)\s+)(?:(?:мне|нам|что-то|чего-то|как-то|сейчас|больше|${RU_ABOUT})\s+)*не\s+хочется`;
const REFUSE = [
  new RegExp(String.raw`(?<![\p{L}])${RU_WONT}\s+(?:${RU_FILL}\s+){0,4}${RU_SPEAK}(?![\p{L}])`, "iu"),
  new RegExp(String.raw`(?<![\p{L}])${RU_WONT}\s+(?:(?:я|мы|больше|сейчас)\s+)?(?:об\s+этом|про\s+это|на\s+это|про\s+(?:неё|нее|него|них))(?![\p{L}])`, "iu"),
  new RegExp(String.raw`${RU_WONT_IMPERSONAL}\s+(?:${RU_FILL}\s+){0,4}(?:${RU_SPEAK}(?![\p{L}])|${RU_ABOUT}\s*(?:[.!…,]|$))`, "iu"),
  new RegExp(String.raw`(?<![\p{L}])(?:мне|нам)\s+${RU_ABOUT}\s+(?:${RU_SPEAK}\s+)?не\s+хочется(?![\p{L}])`, "iu"),
  /(об\s+этом|про\s+это)\s+(я\s+)?(не\s+(хочу|буду)|говорить\s+не\s+(хочу|буду))/i,
  /(об\s+[а-яё]+|про\s+[а-яё]+)\s+(я\s+)?не\s+(хочу|буду)\s*([.!…,]|$)/i,
  /^[\s.,…!-]*(?:(?:нет|ой|ну|ох)[,.!…\s]+)*(не\s+хочу|не\s+буду|не\s+хочется|не\s+надо)(?:\s+(?:я|больше|об\s+этом|про\s+это)){0,2}[\s.!…]*$/i,
  // «Давайте про другое», «давайте лучше о другом», «давайте не будем (об этом)», «давайте сменим тему»
  /давай(?:те)?\s+(?:(?:лучше|уже|мы|просто)\s+)*(дальше|другое|(?:поговорим\s+)?(?:о|про)\s+(?:что-нибудь\s+|чём-нибудь\s+|чем-нибудь\s+)?друго(?:м|е)(?![а-яё])|другой\s+вопрос|другую\s+тему|сменим\s+тему|пропустим|не\s+об\s+этом|не\s+про\s+это|не\s+будем\s*(?:об\s+этом|про\s+это|это|[.!…,]|$))/i,
  // Л8c (A-13, #1405) «Следующий вопрос, пожалуйста.», «Давайте следующий вопрос.» — [Л11a] #1464: в NEXT_QUESTION ниже
  /(^|[\s,.])(пропустите|пропустим)(?![а-яё])/i,
  /не\s+спрашивайте/i,
  /без\s+комментариев/i,
];
/** «Мне тяжело об этом говорить, не надо» — боль и просьба не продолжать: отказ. Одно «не надо» в рассказе («мама сказала, не надо») — нет. */
const RU_NO_NEED = /(?:^|[.!?…,—–-]\s*)(?:(?:нет|пожалуйста)[,\s]+)*не\s+(?:надо|нужно)(?:\s+(?:об\s+этом|про\s+это|пожалуйста))?\s*(?=[.!?…,]|$)/iu;


// ---------------- Казахский и смешанная речь ru + kk (Д7a, #281) ----------------
//
// Расшифровка (особенно смешанной речи) часто пишет казахские слова без ә ғ қ ң ө ұ ү һ і: «айткым келмейди». Поэтому
// казахские шаблоны пишем по-казахски, а сверяем со «свёрнутым» текстом: ә→а ғ→г қ→к ң→н ө→о ұ→у ү→у һ→х і→и ы→и э→а ё→е
// (ы→и: расшифровка путает ы / і). Свёртка применяется и к шаблону, и к тексту — правая и левая части сходятся.
// Правило как в русском: только 1-е лицо настоящего («айтқым келмейді», «айтпаймын»). «Әжем айтқысы келмейтін» (-сы — 3-е лицо),
// «айтпайды», «жылап тұр» — рассказ, не отказ. Список фраз — на вычитку носителем (PR Д7a, файл для проверяющих).

const KK_FOLD: Record<string, string> = { ә: "а", ғ: "г", қ: "к", ң: "н", ө: "о", ұ: "у", ү: "у", һ: "х", і: "и", ы: "и", э: "а", ё: "е" };
/** Нижний регистр + свёртка казахских букв (см. выше). Для казахских шаблонов; русские работают по исходному тексту. */
export const foldKk = (text: string): string => text.toLowerCase().replace(/[әғқңөұүһіыэё]/g, (c) => KK_FOLD[c]!);
/** Шаблон, написанный по-казахски (с ә ғ қ…), → регулярка по свёрнутому тексту. */
// В шаблоне регистр не трогаем (\p{L}, \s): сворачиваем только казахские буквы, они там строчные.
const kk = (source: string): RegExp => new RegExp(source.replace(/[әғқңөұүһіыэё]/g, (c) => KK_FOLD[c]!), "iu");
/** Тот же шаблон по-казахски → регулярка по свёрнутому тексту — для модулей правил lang-* (Л8c). */
export const kkRegex = kk;
const kkMatch = (list: readonly RegExp[], text: string): boolean => {
  const folded = foldKk(text);
  return list.some((r) => r.test(folded));
};

/** Глаголы «сказать / рассказать / вспомнить / ответить» в основе перед -қым / -гім: айт-қым, сөйле-гім, еске ал-ғым, жауап бер-гім. */
const KK_SPEAK = String.raw`(?:айт|айтып\s+бер|сөйле|сөйлес|әңгімеле|әңгіме\s+айт|еске\s+ал|есіме\s+ал|есте\s+сақта|талқыла|бөліс|жауап\s+бер)`;
/** Бұл туралы / осы жайлы / оны — «об этом». */
const KK_ABOUT = String.raw`(?:(?:бұл|осы|ол|мұны|оны)\s+(?:туралы|жайлы|жөнінде|жайында)\s+)`;
/** Начало ответа целиком: «жоқ,», «нет,», «ой,» — отказ ровно в этой фразе, без рассказа. */
const KK_LEAD = String.raw`^[\s.,…!-]*(?:(?:жоқ|нет|ой|иә|жок)[\s,.!…-]+)*`;
const KK_END = String.raw`[\s.!…,)-]*$`;

/** Отказ говорить о теме («айтқым келмейді», «айтпаймын», «сұрамаңызшы») — как «не хочу об этом»: относится и к сказанному перед ним. */
const REFUSE_KK_TOPIC = [
  // «айтқым келмейді», «бұл туралы айтқым келмейді», «жауап бергім келмейді», «еске алғым келмейді» (+ -ымыз: «біз айтқымыз келмейді»)
  kk(String.raw`(?<![\p{L}])${KK_SPEAK}\s*[қгк]?[ыі]м(?:ыз)?\s+(?:келмейді|келмей\s+(?:тұр|отыр)|жоқ)(?![\p{L}])`),
  // «айтпаймын», «жауап бермеймін», «әңгімелемеймін», «бұл туралы сөйлемеймін» (+ мн. ч. -мыз)
  kk(String.raw`(?<![\p{L}])(?:айтпайм[ыі][нз]|жауап\s+бермейм[іі][нз]|әңгімелемейм[іі][нз]|талқыламайм[ыі][нз])(?![\p{L}])`),
  kk(String.raw`${KK_ABOUT}(?:[\p{L}]+\s+){0,2}сөйлемейм[іі][нз](?![\p{L}])`),
  // «сұрамаңызшы», «сұрамаңыз», «сұрамаңдаршы»
  kk(String.raw`(?<![\p{L}])сұрама(?:ңыз|ңыздар|ңдар)(?:шы)?(?![\p{L}])`),
];
/** Просьба идти дальше («келесіге өтейік», «басқа сұрақ») — как «давайте дальше»: предыдущее предложение не трогаем. */
const REFUSE_KK_NEXT = [
  // «керек емес», «қажет емес» — только как весь ответ («Жоқ, керек емес.»): «ақша керек емес еді» — рассказ
  kk(String.raw`${KK_LEAD}(?:(?:бұл|ол|мұны|оны)\s+)?(?:керек|қажет)\s+емес${KK_END}`),
  // «келесіге өтейік», «келесі сұраққа көшейік», «басқа сұрақ қойыңызшы», «басқа сұраққа өтейік»
  kk(String.raw`(?<![\p{L}])келесі(?:ге|н|сіне)?\s+(?:сұраққа\s+)?(?:өтейік|өтейікші|өтсек|көшейік|көшсек|өтіңіз|өтіңізші|көшіңіз)(?![\p{L}])`),
  kk(String.raw`(?<![\p{L}])басқа\s+сұрақ(?:ты|қа)?\s+(?:қойыңыз|қойыңызшы|беріңіз|беріңізші|қойшы|өтейік|көшейік|көшсек|өтсек|керек)`),
  kk(String.raw`${KK_LEAD}басқа\s+сұрақ${KK_END}`),
  // Л8c (A-13, #1405) «Келесі сұрақ, өтінемін.», «Келесі сұрақ.» — [Л11a] #1464: в NEXT_QUESTION ниже
  // «өткізіп жіберейік», «өткізіп жіберіңіз(ші)» — только повелительное / «давайте»: «сабақты өткізіп жіберді» — рассказ
  kk(String.raw`(?<![\p{L}])өткізіп\s+жібер(?:ейік|ейікші|іңіз|іңізші|ші|сек|сеңіз|сеңізші)(?![\p{L}])`),
];
const REFUSE_KK = [...REFUSE_KK_TOPIC, ...REFUSE_KK_NEXT];
/**
 * Прямой отказ говорить о теме не по-русски (без «давайте дальше») — для зон отказа в multi.ts: казахский, с Л2a (#1278) —
 * ещё корейский, английский, украинский, с ТР2 — турецкий (имя прежнее, чтобы не трогать multi.ts).
 */
export const kkTopicRefusal = (text: string): boolean =>
  kkMatch(REFUSE_KK_TOPIC, text) || anyMatch(REFUSE_OTHER_TOPIC, text) || trMatch(REFUSE_TR_TOPIC, text);

/**
 * Горе и эмоции по-казахски. Только 1-е лицо настоящего: «жылап тұрмын», «көз жасым», «маған ауыр», «айту қиын».
 * «Айту қиын» / «еске алу қиын» без «маған» и без «бұл туралы» — это и оценка («қанша адам екенін айту қиын» — трудно
 * сказать, сколько было): берём их только как короткий ответ целиком или рядом с «бұл туралы».
 */
const HARD = String.raw`(?:қиын|ауыр)`;
const EMOTIONAL_KK = [
  // «(жылайды)», «(үнсіздік)», «(кідіріс)» — пометки расшифровки
  kk(String.raw`\((?:жылайды|жылап|жылап\s+жатыр|жылауда|үнсіз\p{L}*|тыныштық|кідіріс\p{L}*|пауза|толқиды)\)`),
  // «жылап тұрмын / отырмын / жатырмын»
  kk(String.raw`(?<![\p{L}])жылап\s+(?:тұр|отыр|жатыр)(?:мын|мыз)(?![\p{L}])`),
  // «көз жасым», «көз жасымды тыя алмаймын», «көзіме жас келді»
  kk(String.raw`(?<![\p{L}])көз\s+жасым(?:ды|да|нан)?(?![\p{L}])`),
  kk(String.raw`(?<![\p{L}])көзіме\s+жас(?![\p{L}])`),
  // «маған ауыр», «маған қиын» — настоящее; «маған ауыр болды» (было тяжело тогда) и «маған қиын емес» — не оно
  kk(String.raw`(?<![\p{L}])маған\s+(?:тым\s+|өте\s+|өте\s+де\s+|қатты\s+)?${HARD}(?![\p{L}])(?!\s+(?:болды|болған|емес|еді))`),
  // «бұл туралы айту қиын», «маған еске алу ауыр», «есіме алу қиын» (+ «ол туралы» ...)
  kk(String.raw`(?:(?:бұл|ол|осы|мұны|оны)\s+(?:туралы\s+)?|маған\s+(?:бұл\s+)?(?:туралы\s+)?)(?:айту(?:ға)?|сөйлеу(?:ге)?|еске\s+алу|есіме\s+алу|еске\s+түсіру|айтып\s+беру)\s+(?:маған\s+)?(?:тым\s+|өте\s+|қатты\s+)?${HARD}(?![\p{L}])(?!\s+емес)`),
  // «Айту қиын.», «Есіме алу қиын.», «Жоқ, айту ауыр.» — весь ответ
  kk(String.raw`${KK_LEAD}(?:айту(?:ға)?|еске\s+алу|есіме\s+алу|сөйлеу(?:ге)?)\s+(?:маған\s+)?(?:тым\s+|өте\s+|қатты\s+)?${HARD}${KK_END}`),
  // «кешіріңіз… сәл тоқтайық», «сәл тоқтайық, кешіріңіз», «бір минут, кешіріңіз», «кешіріңіз…»
  kk(String.raw`(?<![\p{L}])кешір(?:іңіз|іңіздер|ші|ініз)[\s,.…—-]*(?:мен\s+)?(?:сәл|біраз(?:ға)?|бір\s+минут(?:қа)?|минут(?:қа)?)?\s*(?:тоқтайық|тоқтап\s+алайын|тоқтала\s+тұрайық|демалайын|дем\s+алайын|үнсіз\s+қалайын)`),
  kk(String.raw`(?<![\p{L}])сәл\s+(?:тоқтайық|тоқтап\s+алайын|демалайын|дем\s+алайын)`),
  kk(String.raw`(?<![\p{L}])(?:бір\s+)?(?:минут|секунд)\p{L}*[\s,.…—-]*кешір\p{L}*`),
  kk(String.raw`(?<![\p{L}])кешір(?:іңіз|іңіздер)\s*(?:…|\.{3})`),
];

/** Горе или пауза по-казахски — шире EMOTIONAL_KK (как GRIEF к EMOTIONAL): ещё «жылаймын», «тамағыма өксік тірелді». */
const GRIEF_KK = [
  ...EMOTIONAL_KK,
  kk(String.raw`(?<![\p{L}])жылайм[ыі][нз](?![\p{L}])`),
  kk(String.raw`(?<![\p{L}])(?:тоқтап|дем\s+алып|демалып)\s+алайын(?![\p{L}])`),
];

/** Смерть по-казахски (на свёрнутом тексте): қайтыс болды, қаза болды / тапты, өлді, дүниеден өтті, көз жұмды, жерледік, жесір, марқұм. */
const DEATH_KK = kk(
  String.raw`(?<![\p{L}])(?:(?:қайтыс|қаза\s+(?:бол|тап)|өлді|өлген|өліп|дүниеден\s+өт|дүние\s+сал|көз\s+жұмд|марқұм|жерле(?:дік|ді|ген|нді|у)|жесір|қазасы)\p{L}*|өлім(?:і|ін|ге|нен|ді|дер)?(?![\p{L}]))`,
);

// ---------------- Корейский, английский, украинский (Л2a, #1278) ----------------
//
// Тот же принцип, что у русского и казахского: отказ — только 1-е лицо настоящего («말하고 싶지 않아요», «I don't want to talk
// about it», «не хочу про це говорити»); «엄마는 말하고 싶어하지 않으셨어요», «she didn't want to talk», «мама не хотіла про це
// говорити» — рассказ, не отказ. Шаблоны работают всегда, как казахские: русских слов они не задевают (тест). Список — на
// вычитку носителем (PR Л2a).

/** Апострофы распознавания (’ ʼ `) → ' — «don’t», «пам’ятаю». */
const apos = (t: string) => t.replace(/[’ʼ`]/g, "'");
const anyMatch = (list: readonly RegExp[], text: string): boolean => {
  const t = apos(text);
  return list.some((r) => r.test(t));
};

/** «Не хочу говорить об этом» по-английски: I + don't / do not / won't + (want to) + talk / speak / answer / remember / discuss. */
const EN_SPEAK = String.raw`(?:talk|speak|answer|discuss|go\s+into|get\s+into)`;
const REFUSE_EN_TOPIC = [
  new RegExp(String.raw`\bI\s+(?:really\s+|just\s+|honestly\s+)?(?:don't|do\s+not|won't|will\s+not)\s+(?:want\s+to\s+|wanna\s+)?${EN_SPEAK}\b`, "i"),
  // «remember / think» — только с «want to»: «I don't remember the year» — память, а не отказ
  /\bI\s+(?:really\s+|just\s+)?(?:don't|do\s+not)\s+(?:want\s+to|wanna)\s+(?:remember|think\s+about)\b/i,
  new RegExp(String.raw`\bI(?:'d|\s+would)\s+(?:really\s+)?(?:rather\s+not|prefer\s+not\s+to)\b`, "i"),
  /\bI\s+don't\s+want\s+to\s*(?:[.!…]|$)/i,
  /^[\s.,…!-]*(?:no[\s,.!…-]+)*(?:I\s+)?(?:don't|do\s+not)\s+want\s+to[\s.!…]*$/i,
  /\bplease\s+don't\s+ask\b|^[\s.,…!-]*don't\s+ask\b/i,
  /\bno\s+comment\b/i,
];
const REFUSE_EN_NEXT = [
  /\blet's\s+(?:move\s+on|skip|go\s+on\s+to|talk\s+about\s+something\s+else|leave\s+it|not\s+talk)\b/i,
  /\b(?:can|could)\s+we\s+(?:skip|move\s+on|talk\s+about\s+something\s+else)\b/i,
  /^[\s.,…!-]*(?:no[\s,.!…-]+)*(?:please\s+)?(?:skip(?:\s+(?:it|this|this\s+one|this\s+question))?|pass)[\s.!…]*$/i,
  // «next question, please» — [Л11a] #1464: в NEXT_QUESTION ниже
];

/** Корейский (해요체 и прочие окончания 1-го лица): 말하고 싶지 않아요, 얘기하기 싫어요, 말 안 할래요, 넘어가요, 묻지 마세요. */
const KO_SPEAK = String.raw`(?:말|말씀|얘기|이야기|대답|생각|기억|언급)`;
const REFUSE_KO_TOPIC = [
  // «말하고 싶지 않아요», «그 얘기는 하고 싶지 않습니다», «기억하고 싶지 않아요» — настоящее; «싶지 않았어요» (не хотел тогда)
  // и 3-е лицо «싶어하지» — не оно. После слова «говорить» — до двух слогов частицы («얘기는», «말도»).
  new RegExp(String.raw`${KO_SPEAK}[가-힣]{0,2}\s*(?:하고|해)\s*싶지\s*(?:않(?!았)|안\s*(?:해요|합니다|해))`, "u"),
  // «말하기 싫어요», «얘기하기 싫습니다» (3-е лицо «싫어하셨어요» и прошедшее «싫었어요» — не оно)
  new RegExp(String.raw`${KO_SPEAK}[가-힣]{0,2}\s*하기\s*(?:싫어(?!하)|싫습니다|싫다)`, "u"),
  // «말 안 할래요», «얘기 안 할게요», «말하지 않을래요»
  new RegExp(String.raw`${KO_SPEAK}[가-힣]{0,2}\s*안\s*(?:할래|할게|하고\s*싶)|${KO_SPEAK}\s*하지\s*않(?:을래|을게|겠)`, "u"),
  // «묻지 마세요», «물어보지 마세요», «묻지 말아 주세요»
  /(?:묻지|물어보지)\s*(?:마세요|마십시오|말아\s*주세요|마)/u,
];
const REFUSE_KO_NEXT = [
  // «넘어가요», «넘어갈게요», «넘어갑시다», «다음으로 넘어가죠» — просьба, не рассказ «넘어갔어요»
  /넘어(?:가요|갈게요|갑시다|가죠|가자|가세요|가 ?주세요)/u,
  /건너뛰(?:어요|어\s*주세요|세요|죠|자|겠습니다)|건너뛸(?:게요|래요)/u,
  // Л3c: «그 얘기는 그만해요», «이 이야기는 그만합시다» — просьба оставить тему («그만했어요» — рассказ, не оно)
  /(?:얘기|이야기)[가-힣]{0,1}\s*그만\s*(?:해요|하죠|합시다|할게요|할래요)/u,
  /다른\s*(?:얘기|이야기|질문)\s*(?:해요|하죠|합시다|해\s*주세요|하자|주세요)/u,
  /^[\s.,…!-]*(?:아니요?|아뇨)?[\s,.…!-]*패스(?:\s*(?:이요|요|해\s*주세요))?[\s.!…]*$/u,
  // «다음 질문(으로 가요)» — [Л11a] #1464: в NEXT_QUESTION ниже
];

/** Украинский: «не хочу про це говорити», «не буду відповідати», «давайте далі», «пропустимо», «не питайте». */
const UK_SPEAK = String.raw`(?:говорити|розповідати|згадувати|відповідати|казати)`;
const REFUSE_UK_TOPIC = [
  new RegExp(String.raw`(?<![\p{L}])не\s+(?:хочу|буду|стану|хочеться)\s+(?:(?:на\s+це(?:\s+питання)?|про\s+це|про\s+(?:нього|неї|них)|це|тут|я|зараз|більше)\s+){0,4}${UK_SPEAK}(?![\p{L}])`, "iu"),
  /(?<![\p{L}])не\s+(?:хочу|буду)\s+(?:про\s+це|на\s+це|про\s+(?:нього|неї|них))(?![\p{L}])/iu,
  /(?<![\p{L}])про\s+це\s+(?:я\s+)?(?:не\s+(?:хочу|буду)|говорити\s+не\s+(?:хочу|буду))(?![\p{L}])/iu,
  /(?<![\p{L}])не\s+питайте(?![\p{L}])/iu,
  // Л8c (A-13, #1405): «Про це не розповідатиму», «не говоритиму» — 1-е лицо будущего (-тиму / -тимемо); «мама не
  // розповідатиме» (3-е лицо) — рассказ, не отказ
  /(?<![\p{L}])не\s+(?:розповідати|говорити|казати|згадувати|відповідати)м(?:у|емо)(?![\p{L}])/iu,
  /(?<![\p{L}])без\s+коментарів(?![\p{L}])/iu,
];
const REFUSE_UK_NEXT = [
  /(?<![\p{L}])давайте\s+(?:краще\s+)?(?:далі|інше|про\s+інше|інше\s+питання|пропустимо)(?![\p{L}])/iu,
  /(?<![\p{L}])(?:пропустіть|пропустимо|пропускаємо)(?![\p{L}])/iu,
  // Л3c: «давайте не будемо (про це)» — самая частая вежливая форма отказа
  /(?<![\p{L}])давайте\s+не\s+будемо(?![\p{L}])/iu,
  // Л8c (A-13, #1405) «Наступне питання, будь ласка.», «Наступне питання.» — [Л11a] #1464: в NEXT_QUESTION ниже
];
const REFUSE_OTHER = [...REFUSE_EN_TOPIC, ...REFUSE_EN_NEXT, ...REFUSE_KO_TOPIC, ...REFUSE_KO_NEXT, ...REFUSE_UK_TOPIC, ...REFUSE_UK_NEXT];
const REFUSE_OTHER_TOPIC = [...REFUSE_EN_TOPIC, ...REFUSE_KO_TOPIC, ...REFUSE_UK_TOPIC];

// ---------------- Турецкий (ТР2, #1540) ----------------
//
// Тот же принцип: отказ — 1-е лицо настоящего или будущего («bunu anlatmak istemiyorum», «anlatmayacağım»); «annem
// anlatmak istemiyordu», «babam konuşmak istemezdi» — рассказ, не отказ. Шаблоны — в нижнем регистре и работают по тексту,
// приведённому к нижнему регистру только с локалью tr (trLow: «İstemiyorum» → «istemiyorum», «I» → «ı»), — русских,
// английских и казахских фраз не задевают (тест). Список — на вычитку носителем.

/** Текст для турецких шаблонов: апострофы распознавания → ', нижний регистр с локалью tr. */
const trLow = (t: string) => apos(t).toLocaleLowerCase("tr");
const trMatch = (list: readonly RegExp[], text: string): boolean => {
  const t = trLow(text);
  return list.some((r) => r.test(t));
};
const TR_SPEAK = String.raw`(?:anlatmak|konuşmak|bahsetmek|söylemek|cevap\s+vermek|yanıt\s+vermek|hatırlamak|düşünmek|açmak)`;
const REFUSE_TR_TOPIC = [
  // «bunu anlatmak istemiyorum», «bu konuda konuşmak istemiyoruz» (не «istemiyordu» — рассказ о другом)
  new RegExp(String.raw`(?<![\p{L}])${TR_SPEAK}\s+(?:hiç\s+)?istemiyor(?:um|uz)(?![\p{L}])`, "u"),
  // Х2 (#1573): «Anlatmak istemem.», «bunu konuşmak istemeyiz» — отрицательный широкий 1-го лица
  new RegExp(String.raw`(?<![\p{L}])${TR_SPEAK}\s+(?:hiç\s+)?(?:istemem|istemeyiz)(?![\p{L}])`, "u"),
  // «anlatmayacağım», «anlatmayayım», «konuşmayacağım», «söylemeyeceğim» — 1-е лицо будущего / желательного
  /(?<![\p{L}])(?:anlatmaya(?:cağım|yım)|konuşmaya(?:cağım|yım)|söylemeye(?:ceğim|yim)|bahsetmeye(?:ceğim|yim)|cevap\s+vermeye(?:ceğim|yim))(?![\p{L}])/u,
  // «o konuya girmeyelim», «oraya girmek istemiyorum»
  /(?<![\p{L}])(?:konuya|konulara|oraya)\s+girme(?:yelim|yeyim|k\s+istemiyorum)(?![\p{L}])/u,
  /(?<![\p{L}])(?:lütfen\s+)?sormayın(?:ız)?(?![\p{L}])/u,
  /(?<![\p{L}])yorum\s+yok(?![\p{L}])/u,
];
const REFUSE_TR_NEXT = [
  // «bu soruyu geçelim», «bunu atlayalım», «bu konuyu pas geçelim»
  /(?<![\p{L}])(?:bunu|bu\s+soruyu|bu\s+konuyu|onu)\s+(?:geçelim|atlayalım|pas\s+geçelim|geçebilir\s+miyiz|atlayabilir\s+miyiz)(?![\p{L}])/u,
  /(?<![\p{L}])başka\s+(?:bir\s+)?(?:şey|konu|soru)(?:dan|ya)?\s+(?:konuşalım|geçelim|sorun|sorabilir\s+misiniz)(?![\p{L}])/u,
  // «Pas.», «Geçelim.», «Atlayalım.» — целым ответом
  /^[\s.,…!-]*(?:hayır[\s,.!…-]+)?(?:pas(?:\s+geçelim)?|geçelim|atlayalım)[\s.!…]*$/u,
  // «sonraki soru, lütfen» — в NEXT_QUESTION ниже (NQ_TR)
];
const REFUSE_TR = [...REFUSE_TR_TOPIC, ...REFUSE_TR_NEXT];
/** Эмоции сейчас по-турецки: пометки расшифровки, «anlatamıyorum», «hatırlamak çok zor», «gözlerim doldu», «özür dilerim, bir dakika». */
const EMOTIONAL_TR = [
  /\((?:ağlıyor|ağlama|ağlar|hıçkırık|hıçkırıyor|sessizlik|duraklama|duraksama|susuyor|gözyaşları)\)/u,
  /(?<![\p{L}])(?:anlatamıyorum|konuşamıyorum|anlatamayacağım)(?![\p{L}])/u,
  /(?<![\p{L}])(?:anlatmak|hatırlamak|konuşmak|düşünmek)\s+(?:(?:çok|hâlâ|hala|bana|benim\s+için)\s+)*(?:zor|ağır|acı)(?![\p{L}])/u,
  /(?<![\p{L}])gözlerim\s+(?:doldu|doluyor|yaşardı)|(?<![\p{L}])ağlıyorum(?![\p{L}])/u,
  /(?<![\p{L}])(?:özür\s+dilerim|kusura\s+bakmayın|affedersiniz)[\s,.…—-]*(?:bir\s+)?(?:dakika|saniye|biraz|azıcık)(?![\p{L}])/u,
];
/** Горе или пауза по-турецки — шире EMOTIONAL_TR: ещё «biraz durayım», «ara verelim», «boğazım düğümlendi». */
const GRIEF_TR = [
  ...EMOTIONAL_TR,
  /(?<![\p{L}])(?:biraz\s+)?(?:durayım|soluklanayım|ara\s+vereyim|ara\s+verelim)(?![\p{L}])|boğazım\s+düğümlen\p{L}*/u,
];
/** Смерть близкого по-турецки: öldü, vefat etti, rahmetli, hayatını kaybetti, toprağa verdik, cenaze, dul kaldı, şehit düştü. */
const DEATH_TR = [
  /(?<![\p{L}])(?:öldü|ölmüş|öldüler|ölünce|öldükten|vefat\s+et\p{L}*|vefatı\p{L}*|rahmetli\p{L}*|hayatını\s+kaybet\p{L}*|toprağa\s+verdi\p{L}*|gömdük|cenaze\p{L}*|dul\s+kal\p{L}*|şehit\s+düş\p{L}*|aramızdan\s+ayrıl\p{L}*)(?![\p{L}])/u,
];

/** Эмоции сейчас: пометки расшифровки, «не могу об этом говорить», «тяжело вспоминать», «плачу» — 1-е лицо настоящего. */
const EMOTIONAL_OTHER = [
  // en
  /\((?:crying|cries|sobbing|sobs|pause|pauses|silence|tearful|weeping)\)/i,
  /\bI\s+can(?:'t|not)\s+(?:talk|speak)\s+about\s+(?:it|this|that|him|her|them)\b/i,
  /\bit(?:'s|\s+is)\s+(?:too\s+|so\s+|very\s+|still\s+)?(?:hard|painful|difficult)\s+(?:for\s+me\s+)?to\s+(?:talk|remember|think|speak)\b/i,
  /\bI'm\s+(?:crying|in\s+tears)\b|\btears\s+(?:are\s+)?(?:coming|running|in\s+my\s+eyes)\b/i,
  /\b(?:sorry|excuse\s+me)[\s,.…—-]*(?:I\s+need\s+)?(?:a\s+)?(?:minute|moment|second)\b/i,
  // ko
  /\((?:울음|울면서|우심|흐느낌|침묵|한숨|잠시\s*침묵|눈물)\)/u,
  /(?:말하기|얘기하기|이야기하기|생각하기|기억하기)\s*(?:너무\s*)?(?:힘들어요|힘드네요|힘듭니다|괴로워요|어려워요)/u,
  /눈물이\s*(?:나요|나네요|납니다|나서)|울고\s*있어요|목이\s*메(?:어요|네요)/u,
  /(?:죄송해요|미안해요|죄송합니다)[\s,.…—-]*(?:잠깐만|잠시만)/u,
  // uk
  /\((?:плаче|плач|пауза|мовчить|схлипує|схлип\p{L}*)\)/iu,
  /(?<![\p{L}])не\s+можу\s+(?:про\s+це\s+)?(?:говорити|згадувати|розповідати)(?![\p{L}])/iu,
  /(?<![\p{L}])важко\s+(?:мені\s+)?(?:згадувати|говорити|розповідати)(?![\p{L}])/iu,
  /(?<![\p{L}])сльози\s+(?:течуть|навертаються|душать)(?![\p{L}])/iu,
  /(?<![\p{L}])вибачте,?\s+(?:я\s+)?(?:зараз|трохи|хвилинку)(?![\p{L}])/iu,
];
/** Горе или пауза — шире EMOTIONAL_OTHER (как GRIEF к EMOTIONAL): ещё «I'm crying», «울어요», «плачу», «помовчу». */
const GRIEF_OTHER = [
  ...EMOTIONAL_OTHER,
  /\b(?:let\s+me|I\s+need\s+to)\s+(?:pause|stop|take\s+a\s+(?:moment|minute|breath))\b|\blump\s+in\s+my\s+throat\b/i,
  /(?:잠깐|잠시)\s*(?:쉴게요|쉬어요|쉬었다\s*할게요|멈출게요)|울어요|울게\s*돼요/u,
  /(?<![\p{L}])(?:передихну|помовчу|перерву|перервуся|клубок\s+у\s+горлі)(?![\p{L}])/iu,
];

/** Смерть близкого: died, passed away; 돌아가셨 (не «고향으로 돌아가셨» — вернулись), 세상을 떠나; помер, загинув, не стало. */
const DEATH_OTHER = [
  /\b(?:died|passed\s+(?:away|on)|was\s+killed|were\s+killed|funeral|buried|widow(?:ed|er)?|lost\s+(?:my|our)\s+(?:mother|mom|mum|father|dad|husband|wife|son|daughter|brother|sister|baby|child))\b/i,
  // «돌아가셨어요» — умер; «고향으로 / 집에 돌아가셨어요» — вернулся (место перед «돌아가») — не смерть
  /(?<!(?:고향|집|한국|러시아|조선|조국|마을|시골|나라|도시|학교|직장)(?:으로|로|에|에서)?\s*)돌아가(?:셨|신|시)|세상을\s*(?:떠나|떠났|떠난)|사망|장례|전사(?:하|했)|죽었|죽은|과부/u,
  /(?<![\p{L}])(?:загинув|загинула|загинули|загиблий|поховал\p{L}*|овдові\p{L}*|вдівець|відійшла\s+у\s+вічність|відійшов\s+у\s+вічність)(?![\p{L}])/iu,
];

/**
 * Л2a (#1278): «да / нет» на переспрос догадки («Правильно ли я поняла: Уштобе?») по-казахски, по-корейски, по-английски,
 * по-украински; ТР2 — по-турецки. Русское «да / нет» — в names.ts, как было; эти — дополнительно.
 */
const YES_OTHER = /^[\s.,…!-]*(?:иә|ия|иа|йә|yes|yeah|yep|yup|right|correct|exactly|that's\s+(?:right|correct)|네|예|맞아요|맞습니다|그래요|그렇습니다|그럼요|так|авжеж|саме\s+так|правильно|точно)(?![\p{L}'])/iu;
const NO_OTHER = /(?:^|[\s,.!])(?:жоқ|жок|олай\s+емес|дұрыс\s+емес|no|nope|not\s+quite|wrong|아니요|아뇨|아니에요|아니|틀렸어요|ні|не\s+так|неправильно)(?![\p{L}'])/iu;
/** ТР2 (#1540): турецкие «да / нет» — по тексту в нижнем регистре с локалью tr; «öyle değil», «doğru değil» — нет, не да. */
const YES_TR = /^[\s.,…!-]*(?:evet|aynen|tabii|tabi|elbette|kesinlikle|öyle(?!\s+değil)|doğru(?!\s+değil))(?![\p{L}'])/u;
const NO_TR = /(?:^|[\s,.!])(?:hayır|yok|yanlış|öyle\s+değil|doğru\s+değil)(?![\p{L}'])/u;
export const saysYesOther = (text: string): boolean => YES_OTHER.test(apos(text).trim()) || YES_TR.test(trLow(text).trim());
export const saysNoOther = (text: string): boolean => NO_OTHER.test(apos(text).trim()) || NO_TR.test(trLow(text).trim());

/** Слов в ответе (для правил «короткий ответ» и «длинный рассказ с отказом в конце»). */
export function wordCount(text: string): number {
  // Казахские буквы ә ғ қ ң ө ұ ү һ і — тоже буквы слова: без них «Бұл туралы айтқым келмейді» считалось ~10 «словами»
  // Л2a: украинские є ї ґ и апостроф внутри слова («пам'ятаю» — одно слово); хангыль — слово между пробелами (어절)
  // ТР2 (#1540): турецкие ç ğ ı ş ö ü İ — буквы слова, суффикс после апострофа («Uştobe'de») — то же слово
  return (apos(text).match(/[а-яёәғқңөұүһієїґa-z0-9çğışöüİ\uac00-\ud7a3\u1100-\u11ff\u3130-\u318f]+(?:'[а-яієїґa-zçğışöü]+)*/gi) ?? []).length;
}

/** Длинный рассказ, где отказ — только про часть («…а про войну не хочу»): рассказ засчитываем, не давим. */
export const REFUSE_STORY_WORDS = 25;
const EMOTIONAL = [
  /\((плачет|плач|пауза|молчит|всхлип\w*)\)/i,
  /не\s+могу\s+(об\s+этом\s+|про\s+это\s+)?(говорить|вспоминать)/i,
  /тяжело\s+(вспоминать|говорить)/i,
  // 2В (#2016): «тяжело (мне) об этом говорить», «больно это вспоминать»; «тяжело было об этом говорить» — рассказ о прошлом
  /(?<![а-яё])(?:тяжело|больно|трудно|горько)\s+(?:мне\s+)?(?:об\s+этом|про\s+это|это|о\s+н[её]м|о\s+ней)\s+(?:вспоминать|говорить|рассказывать)(?![а-яё])/i,
  /сл[её]зы\s+(текут|наворачиваются|душат)/i,
  /простите,?\s+(я\s+)?(сейчас|немного)/i,
];

/**
 * Горе или пауза в словах рассказчика (решение Данила 04.12, блокер talkers 47196862644: углубление с цитатой «Галя моя
 * умерла… прервусь я на минутку, извините… тяжело это вспом…»). Шире, чем EMOTIONAL: ловит и оборванное слово
 * («тяжело это вспом…»), и просьбу прерваться. Для разметки (флаг multi_topic) такая фраза — отказ от темы: пункт не
 * углубляем и к нему не возвращаемся, в «Вы рассказывали: «…»» она не звучит никогда.
 * Не горе: «не могу вспомнить, как его звали», «извините, забыл» — это память, а не боль.
 */
const GRIEF = [
  /\((плачет|плач|пауза|молчит|всхлип\p{L}*)\)/iu,
  /(тяжело|трудно|больно|горько)\s+((мне|это|об\s+этом|про\s+это|о\s+н[её]м|о\s+ней|до\s+сих\s+пор)\s+){0,2}(вспом|говор|рассказ)/iu,
  /не\s+могу\s+((я|об\s+этом|про\s+это|о\s+н[её]м|о\s+ней|дальше|больше|спокойно)\s+){0,2}(говорить|вспоминать|рассказывать)/iu,
  /не\s+могу\s*(дальше|больше)?\s*([.!…]|$)/iu,
  /(?<![\p{L}])(прервусь|прерв[её]мся|передохну|помолчу)(?![\p{L}])/iu,
  /сл[её]з(ы|ами|\s)|(?<![\p{L}])(плачу|заплак\p{L}*|расплак\p{L}*|всхлип\p{L}*)(?![\p{L}])|ком\s+в\s+горле/iu,
  /(извините|простите)[\s,.…—-]*((я|меня)\s+)?(сейчас|немного|минут\p{L}*|секунд\p{L}*|не\s+могу|прерв\p{L}*|отвлек\p{L}*)/iu,
  /(минут\p{L}*|секунд\p{L}*|сейчас)[\s,.…—-]*(извините|простите)/iu,
  /(извините|простите)\s*…/iu,
];
export const griefPause = (text: string): boolean =>
  GRIEF.some((r) => r.test(text)) || kkMatch(GRIEF_KK, text) || anyMatch(GRIEF_OTHER, text) || trMatch(GRIEF_TR, text);

/**
 * Смерть близкого в словах рассказчика (уже, чем LOSS в gaps.ts: без голода, развода и репрессий — о них углубления
 * остаются). По фразе о смерти углублений «Вы рассказывали: «…»» нет вообще — вопрос пункта звучит как есть, бережно.
 */
const DEATH = /(?<![\p{L}])(умер(?:ла|ли|ш\p{L}*)?(?![\p{L}])|умира\p{L}*|помер\p{L}*|погиб\p{L}*|похорон\p{L}*|хорони\p{L}*|схорони\p{L}*|скончал\p{L}*|не\s+стало|уш(?:ла|[её]л|ли)\s+(?:от\s+нас|из\s+жизни)|овдове\p{L}*|вдов\p{L}*|қайтыс\p{L}*|қаза\s+бол\p{L}*)/iu;
export const saysDeath = (text: string): boolean =>
  DEATH.test(text) || DEATH.test(text.replace(/ё/g, "е")) || kkMatch([DEATH_KK], text) || anyMatch(DEATH_OTHER, text) || trMatch(DEATH_TR, text);

// ---------------- «Следующий вопрос» на шести языках ([Л11a] #1464; ТР2 — tr) ----------------
//
// Просьба «следующий вопрос» (Л8c, A-13) — отказ только как короткий самостоятельный ответ: фраза — целое предложение
// («Следующий вопрос, пожалуйста.», «Хорошо. Давайте следующий вопрос.»), а весь ответ — не длиннее REFUSE_STORY_WORDS
// «русских слов» (answerWords → wordsFor). Внутри рассказа («Давайте следующий вопрос обсудим позже, сначала расскажу про
// маму.», «Учитель задал следующий вопрос…») и в длинном рассказе — не отказ: ru-путь как до Л8c.

/** Вводные слова перед просьбой: «нет», «ну», «хорошо», «пожалуйста»… */
const NQ_RU = /^(?:(?:нет|ну|хорошо|ладно|ой|пожалуйста)[\s,]+)*(?:давайте\s+|можно\s+|задайте\s+)?(?:на\s+)?следующий\s+вопрос(?:[\s,]+пожалуйста)?$/iu;
const NQ_UK = /^(?:(?:ні|ну|добре|гаразд|ой|будь\s+ласка)[\s,]+)*(?:давайте\s+|можна\s+)?(?:на\s+)?наступне\s+питання(?:[\s,]+будь\s+ласка)?$/iu;
const NQ_EN = /^(?:(?:no|ok|okay|well|please)[\s,]+)*(?:let's\s+(?:go\s+(?:on\s+)?to\s+)?(?:the\s+)?|(?:the\s+)?)next\s+question(?:[\s,]+please)?$/iu;
const NQ_KO = /^(?:(?:아니요?|아뇨|네)[\s,]*)?다음\s*질문(?:\s*(?:이요|요|해\s*주세요|으로\s*(?:가요|해요|넘어가요)))?$/u;
/** ТР2 (#1540): «Sonraki soru, lütfen», «Tamam. Bir sonraki soru», «Hayır, sonraki soruya geçelim» — по trLow. */
const NQ_TR = /^(?:(?:hayır|yok|tamam|peki|lütfen)[\s,]+)*(?:bir\s+)?(?:sonraki|diğer|sıradaki)\s+soru(?:ya(?:\s+geçelim)?)?(?:[\s,]+lütfen)?$/u;
const nqAny = (x: string): boolean => NQ_RU.test(x) || NQ_UK.test(x) || NQ_EN.test(x) || NQ_KO.test(x) || NQ_KK.test(foldKk(x)) || NQ_TR.test(trLow(x));
/** Казахский — по свёрнутому тексту, как остальные казахские шаблоны. */
const NQ_KK = kk(
  String.raw`^(?:(?:жоқ|жок|нет|ой|иә|жарайды)[\s,]+)*келесі\s+сұрақ(?:қа)?(?:[\s,]+(?:өтінемін|өтінем|өтінеміз|қойыңызшы|беріңізші|болсын))?$`,
);

/** Предложения ответа без начальных и конечных знаков (вопросительный знак оставляем: «А какой следующий вопрос?» — вопрос). */
const sentencesOf = (text: string): string[] =>
  apos(text)
    .split(/(?<=[.!…])\s+/u)
    .map((x) => x.replace(/^[\s.,…!—–-]+|[\s.!…—–-]+$/gu, ""))
    .filter(Boolean);

/** «Следующий вопрос» — самостоятельным предложением в коротком ответе (≤ REFUSE_STORY_WORDS «русских слов»). */
export function asksNextQuestion(text: string): boolean {
  if (answerWords(text) > REFUSE_STORY_WORDS) return false;
  return sentencesOf(text).some(nqAny);
}

/**
 * #1476 (решение Данила 18.12; с В3a — у всех семей, без флага): длинный рассказ (> REFUSE_STORY_WORDS «русских слов»), который кончается
 * самостоятельной просьбой «Следующий вопрос, пожалуйста» на любом из пяти языков, — история принимается, уточнение не
 * задаём, сразу следующий вопрос. Короткий ответ — это отказ (asksNextQuestion), внутри рассказа — обычный рассказ.
 */
export function endsWithNextQuestion(text: string): boolean {
  if (answerWords(text) <= REFUSE_STORY_WORDS) return false;
  const last = sentencesOf(text).at(-1);
  return Boolean(last && nqAny(last));
}

/** Отказ важнее эмоций: на отказ — сразу дальше, без уточнений. */
export function detectSignal(answer: string): AnswerSignal {
  const text = answer.trim();
  if (REFUSE.some((r) => r.test(text)) || kkMatch(REFUSE_KK, text) || anyMatch(REFUSE_OTHER, text) || trMatch(REFUSE_TR, text) || asksNextQuestion(text))
    return "refuses";
  if (RU_NO_NEED.test(text) && (EMOTIONAL.some((r) => r.test(text)) || griefPause(text))) return "refuses";
  if (EMOTIONAL.some((r) => r.test(text)) || kkMatch(EMOTIONAL_KK, text) || anyMatch(EMOTIONAL_OTHER, text) || trMatch(EMOTIONAL_TR, text)) return "emotional";
  return null;
}

// ---------------- Решение после проверки полноты ----------------

export type Decision =
  | { kind: "followup"; text: string }
  | { kind: "offtopic"; block: LifeBlock; returnText: string | null }
  | { kind: "accept" };

/**
 * Короче этого (слов) ответ без единого уточнения не считается полным, даже если модель сказала done:
 * «Жили в Уштобе» (3 слова) сразу становилось главой (пункт 4). Минимум — хотя бы одно уточнение.
 */
export const SHORT_ANSWER_WORDS = 15;

/**
 * Л8c (A-12, #1404): слов в ответе — в «русских словах» для порогов (SHORT_ANSWER_WORDS, REFUSE_STORY_WORDS, TOUCH_MIN_WORDS):
 * коэффициент языка текста (lang-words.ts — та же функция wordsFor для сборки, origin.ts). Русский текст — wordCount как был.
 */
export const answerWords = (text: string): number => wordsFor(wordCount(text), textLang(text));

/** Уточнение без ИИ — по первому пункту минимума, которого нет в ответе. Один вопрос, на «вы», без «подробнее». */
export function fallbackFollowup(question: Question, covered: string[]): string {
  return phrase(fallbackFollowupId(question, covered), "ru");
}

/** Л1a: id уточнения без ИИ в каталоге фраз — тот же выбор, что у fallbackFollowup (по первому пункту минимума, которого нет). */
export function fallbackFollowupId(question: Question, covered: string[]): string {
  const item = question.minimum.find((m) => !covered.includes(m)) ?? question.minimum[0] ?? "";
  if (/год|когда|лет\b|возраст/i.test(item)) return "followup:year";
  if (/где|место|город|село/i.test(item)) return "followup:place";
  if (/звали|имя/i.test(item)) return "followup:name";
  if (/кто/i.test(item)) return "followup:who";
  if (/чем\s+занима|работ/i.test(item)) return "followup:occupation";
  return "followup:detail";
}

/** Запасные уточнения без ИИ: сначала по пробелам минимума, потом общие. Для выбора неповторяющегося. */
export function fallbackFollowups(question: Question, covered: string[]): string[] {
  const missing = question.minimum.filter((m) => !covered.includes(m));
  const out = [...missing, ...question.minimum].map((m) => fallbackFollowup({ ...question, minimum: [m] }, []));
  out.push(phrase("followup:detail", "ru"), phrase("followup:who", "ru"), phrase("followup:feeling", "ru"));
  return [...new Set(out)];
}

// Слова, которые не несут смысла уточнения: «А помните ли вы какую-нибудь…» ≈ «А какая у него была…».
const STOP_STEMS = new Set([
  "помни", "какой", "какая", "какую", "какие", "каким", "какое", "нибуд", "может", "тогда", "было", "была",
  "были", "него", "неё", "нее", "этот", "этого", "этом", "этой", "этим", "расск", "вспом", "запом", "особе",
  "очень", "сейча", "прост", "скажи", "помнит", "вашей", "ваших", "вашем", "ваша", "ваше", "ваши", "вашим",
  "вспоминаете", "много", "чтобы", "котор",
].map((w) => w.slice(0, 5)));

// Л2a: уточнения на языке рассказа (kk, ko, uk) — буквы любого алфавита. Раньше хангыль и ә ғ қ … выкидывались, и два разных
// корейских уточнения сводились к пустой строке — «повтор». Хангыль: слово (어절) от 2 слогов, основа — первые 2 слога.
const HANGUL_WORD = /^[\uac00-\ud7a3]+$/u;
function stems(text: string): Set<string> {
  const words = text.toLowerCase().replace(/ё/g, "е").match(/[\p{L}]+/gu) ?? [];
  return new Set(
    words
      .filter((w) => (HANGUL_WORD.test(w) ? w.length >= 2 : w.length >= 4))
      .map((w) => (HANGUL_WORD.test(w) ? w.slice(0, 2) : w.slice(0, 5)))
      .filter((w) => !STOP_STEMS.has(w)),
  );
}

const norm = (t: string) => t.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}0-9]+/gu, " ").trim();

/**
 * Уточнение уже звучало — дословно или по смыслу (те же значимые слова). Грубо, но бесплатно и без ИИ:
 * «А помните ли вы какую-нибудь его привычку?» и «А какая у него была привычка?» — повтор.
 */
export function isRepeatFollowup(text: string, asked: readonly string[]): boolean {
  const n = norm(text);
  const a = stems(text);
  return asked.some((prev) => {
    if (norm(prev) === n) return true;
    const b = stems(prev);
    if (a.size === 0 || b.size === 0) return false;
    let common = 0;
    for (const w of a) if (b.has(w)) common += 1;
    return common / Math.min(a.size, b.size) >= 0.6;
  });
}

/** Первое уточнение, которого ещё не было: от модели, иначе запасные. null — все варианты уже звучали. */
export function freshFollowup(proposed: string | null | undefined, question: Question, covered: string[], asked: readonly string[]): string | null {
  const options = [proposed?.trim() ?? "", ...fallbackFollowups(question, covered)].filter(Boolean);
  return options.find((t) => !isRepeatFollowup(t, asked)) ?? null;
}

export function decideAfterCompleteness(
  res: AiOutput<"completeness">,
  ctx: { question: Question; state: SessionState; answeringFollowup: boolean; bank: QuestionBank; answer?: string },
): Decision {
  const asked = ctx.state.followups_asked ?? 0;
  const canAsk = asked < maxFollowupsOf(ctx.state, ctx.question.block) && !ctx.state.emotional_pause;

  // Ушёл в другую тему: рассказ засчитываем в его блок, мягко возвращаем к вопросу.
  if (res.offTopicBlock && res.offTopicBlock !== ctx.question.block && !ctx.answeringFollowup) {
    const title = ctx.bank.blockTitle(res.offTopicBlock).ru;
    return {
      kind: "offtopic",
      block: res.offTopicBlock,
      returnText: canAsk ? phrase("followup:offtopic", "ru", { title, question: ctx.question.ru }) : null,
    };
  }
  const already = ctx.state.asked_followups ?? [];
  // Совсем короткий первый ответ — хотя бы одно уточнение, даже если модель решила, что хватит или ИИ недоступен.
  if (canAsk && asked === 0 && !ctx.answeringFollowup && ctx.answer !== undefined && answerWords(ctx.answer) < SHORT_ANSWER_WORDS) {
    const text = freshFollowup(res.followup, ctx.question, res.covered, already);
    if (text) return { kind: "followup", text };
  }
  // Минимум собран (или модель решила не давить) — не перебиваем.
  if (res.done || res.missing.length === 0) return { kind: "accept" };
  if (canAsk && res.followup && res.followup.trim()) {
    // Модель повторила уже заданное уточнение — берём другое по пробелу, а если всё уже звучало — не давим.
    const text = isRepeatFollowup(res.followup, already) ? freshFollowup(null, ctx.question, res.covered, already) : res.followup.trim();
    if (text) return { kind: "followup", text };
  }
  return { kind: "accept" };
}

// ---------------- Блоки и следующий вопрос ----------------

/**
 * Вопрос считается «пройденным», если на него ответили, его пропустили или ответ уже прозвучал раньше
 * в других рассказах (covered_question_ids). «Позже» — нет.
 */
export function isClosed(state: SessionState, id: string): boolean {
  return (
    (state.answered_question_ids ?? []).includes(id) ||
    (state.skipped_question_ids ?? []).includes(id) ||
    (state.covered_question_ids ?? []).includes(id)
  );
}

/** Блок закрыт, когда пройдены все его вопросы. */
export function isBlockDone(bank: QuestionBank, state: SessionState, block: LifeBlock): boolean {
  const qs = bank.inBlock(block);
  return qs.length > 0 && qs.every((q) => isClosed(state, q.id));
}

export function coveredBlocks(bank: QuestionBank, state: SessionState): LifeBlock[] {
  const blocks = new Set(bank.all().map((q) => q.block));
  return [...blocks].filter((b) => isBlockDone(bank, state, b));
}

/**
 * Кандидаты для next_question — только вопросы ОДНОГО раздела (#99): текущего, пока в нём есть открытые
 * вопросы, иначе следующего по порядку фаз. Порядок внутри — как в банке (от лёгкого к личному).
 * Когда всё пройдено — отложенные «позже», тоже по разделам.
 */
export function candidateQuestions(bank: QuestionBank, state: SessionState, excludeId?: string, currentBlock?: LifeBlock): Question[] {
  const later = new Set(state.later_question_ids ?? []);
  const open = bank.all().filter((q) => q.id !== excludeId && !isClosed(state, q.id) && !later.has(q.id));
  const pool = open.length > 0 ? open : bank.all().filter((q) => later.has(q.id) && q.id !== excludeId && !isClosed(state, q.id));
  if (pool.length === 0) return [];
  const rank = (b: LifeBlock) => {
    const i = BLOCK_ORDER.indexOf(b);
    return i < 0 ? BLOCK_ORDER.length : i;
  };
  const block =
    currentBlock && pool.some((q) => q.block === currentBlock)
      ? currentBlock
      : [...pool].sort((a, b) => rank(a.block) - rank(b.block))[0]!.block;
  return pool.filter((q) => q.block === block);
}

/** Ответы прошлых рассказов (обрезанные) для проверки «уже отвечено» и уточнений без повторов. */
export const KNOWN_ANSWERS = 30;
export const KNOWN_ANSWER_CHARS = 300;

export function pushAsked(state: SessionState, text: string): string[] {
  return [...(state.asked_followups ?? []), text.trim()].slice(-30);
}

export function pushRecent(state: SessionState, answer: string): string[] {
  const trimmed = answer.trim().slice(0, 500);
  if (!trimmed) return state.recent_answers ?? [];
  return [...(state.recent_answers ?? []), trimmed].slice(-RECENT_ANSWERS);
}

export function addUnique<T>(list: T[] | undefined, value: T): T[] {
  const l = list ?? [];
  return l.includes(value) ? l : [...l, value];
}

export function removeValue<T>(list: T[] | undefined, value: T): T[] {
  return (list ?? []).filter((v) => v !== value);
}
