// Правила интервью-агента. Чистые функции без базы и ИИ — их легко проверять тестами.
// Ожидаемое поведение на каждый профиль рассказчика — eval/behaviors.md.
import type { AiOutput } from "@/lib/ai/types";
import type { InterviewState, LifeBlock, Question } from "@/lib/types";
import type { QuestionBank } from "./bank";
import { phrase, type PhraseLang } from "./phrases";
import type { SpineState } from "./spine";

/** Не больше 3 уточнений на один вопрос. */
export const MAX_FOLLOWUPS = 3;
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
const REFUSE = [
  /не\s+(хочу|буду|стану)\s+(на\s+(это|этот\s+вопрос)\s+|об\s+этом\s+|про\s+(это|неё|нее|него|них)\s+|это\s+|тут\s+)?(отвечать|говорить|вспоминать|рассказывать)/i,
  /не\s+(хочу|буду|стану)\s+(об\s+этом|про\s+это|на\s+это|про\s+(неё|нее|него|них))(?![а-яё])/i,
  /(об\s+этом|про\s+это)\s+(я\s+)?(не\s+(хочу|буду)|говорить\s+не\s+(хочу|буду))/i,
  /(об\s+[а-яё]+|про\s+[а-яё]+)\s+(я\s+)?не\s+(хочу|буду)\s*([.!…,]|$)/i,
  /^[\s.,…!-]*(нет[,.!\s]+)?(не\s+хочу|не\s+буду|не\s+надо)[\s.!…]*$/i,
  /давайте\s+(дальше|другое|о\s+другом|другой\s+вопрос|пропустим)/i,
  /(^|[\s,.])(пропустите|пропустим)(?![а-яё])/i,
  /не\s+спрашивайте/i,
  /без\s+комментариев/i,
];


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
  // «өткізіп жіберейік», «өткізіп жіберіңіз(ші)» — только повелительное / «давайте»: «сабақты өткізіп жіберді» — рассказ
  kk(String.raw`(?<![\p{L}])өткізіп\s+жібер(?:ейік|ейікші|іңіз|іңізші|ші|сек|сеңіз|сеңізші)(?![\p{L}])`),
];
const REFUSE_KK = [...REFUSE_KK_TOPIC, ...REFUSE_KK_NEXT];
/** Прямой отказ говорить о теме по-казахски (без «давайте дальше») — для зон отказа в multi.ts. */
export const kkTopicRefusal = (text: string): boolean => kkMatch(REFUSE_KK_TOPIC, text);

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

/** Слов в ответе (для правил «короткий ответ» и «длинный рассказ с отказом в конце»). */
export function wordCount(text: string): number {
  // Казахские буквы ә ғ қ ң ө ұ ү һ і — тоже буквы слова: без них «Бұл туралы айтқым келмейді» считалось ~10 «словами»
  return (text.match(/[а-яёәғқңөұүһіa-z0-9]+/gi) ?? []).length;
}

/** Длинный рассказ, где отказ — только про часть («…а про войну не хочу»): рассказ засчитываем, не давим. */
export const REFUSE_STORY_WORDS = 25;
const EMOTIONAL = [
  /\((плачет|плач|пауза|молчит|всхлип\w*)\)/i,
  /не\s+могу\s+(об\s+этом\s+|про\s+это\s+)?(говорить|вспоминать)/i,
  /тяжело\s+(вспоминать|говорить)/i,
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
export const griefPause = (text: string): boolean => GRIEF.some((r) => r.test(text)) || kkMatch(GRIEF_KK, text);

/**
 * Смерть близкого в словах рассказчика (уже, чем LOSS в gaps.ts: без голода, развода и репрессий — о них углубления
 * остаются). По фразе о смерти углублений «Вы рассказывали: «…»» нет вообще — вопрос пункта звучит как есть, бережно.
 */
const DEATH = /(?<![\p{L}])(умер(?:ла|ли|ш\p{L}*)?(?![\p{L}])|умира\p{L}*|помер\p{L}*|погиб\p{L}*|похорон\p{L}*|хорони\p{L}*|схорони\p{L}*|скончал\p{L}*|не\s+стало|уш(?:ла|[её]л|ли)\s+(?:от\s+нас|из\s+жизни)|овдове\p{L}*|вдов\p{L}*|қайтыс\p{L}*|қаза\s+бол\p{L}*)/iu;
export const saysDeath = (text: string): boolean => DEATH.test(text) || DEATH.test(text.replace(/ё/g, "е")) || kkMatch([DEATH_KK], text);

/** Отказ важнее эмоций: на отказ — сразу дальше, без уточнений. */
export function detectSignal(answer: string): AnswerSignal {
  const text = answer.trim();
  if (REFUSE.some((r) => r.test(text)) || kkMatch(REFUSE_KK, text)) return "refuses";
  if (EMOTIONAL.some((r) => r.test(text)) || kkMatch(EMOTIONAL_KK, text)) return "emotional";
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

function stems(text: string): Set<string> {
  const words = text.toLowerCase().replace(/ё/g, "е").match(/[а-яa-z]+/g) ?? [];
  return new Set(words.filter((w) => w.length >= 4).map((w) => w.slice(0, 5)).filter((w) => !STOP_STEMS.has(w)));
}

const norm = (t: string) => t.toLowerCase().replace(/ё/g, "е").replace(/[^а-яa-z0-9]+/g, " ").trim();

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
  const canAsk = asked < MAX_FOLLOWUPS && !ctx.state.emotional_pause;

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
  if (canAsk && asked === 0 && !ctx.answeringFollowup && ctx.answer !== undefined && wordCount(ctx.answer) < SHORT_ANSWER_WORDS) {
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
