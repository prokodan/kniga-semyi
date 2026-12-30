// #426 (флаг book_assembler): кейсы eval edit v2 — Сәуле из #408 (глава «Корни», staging 30.11; ответы и уточнения —
// из «Тестовых личностей», вымышленные) + «[неразборчиво]» (#418) + kim из eval PR #463 (ответ о жене на вопрос о хальмони). Каждый кейс — одна история: edit с выключенным
// флагом (как в проде: ответы склеены, prompts/edit.md) и с включённым (пары «уточнение → ответ», prompts/edit.v2.md
// + lib/pipeline/edit-v2.ts). Проверки без ИИ: родство, время словами, «[неразборчиво]», эхо вопроса, заголовок, факты;
// голос — судья eval (judge). Тексты живых семей сюда не кладём никогда.
// #496 (решение Данила 01.12): годы — сокращение остаётся как сказано («в сорок третьем»), полный год словами — цифрами.
// Разбор главы «Корни» из #483: обрывок «Рассказала әже Бибігүл.» и «Всегда плакала.» без субъекта рождаются уже в
// истории (edit v2) — оба стали правилами кейсов saule-roots-kz-01 и saule-roots-05.
import { checkFacts, tally, type FactCheck } from "@/eval/sim/facts";
import type { AiRouter } from "@/lib/ai/router";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { editInputV2, finishEditV2 } from "@/lib/pipeline/edit-v2";
import { joinParts, sentences, words } from "@/lib/pipeline/sources";

export interface EditV2Case {
  id: string;
  /** Что нашли в #408 (или где) */
  note: string;
  question: string;
  answer: string;
  followups: { question: string; answer: string }[];
  /** Ключевые факты — как в eval/personas: годы точно, слова по основе */
  keyFacts: string[];
  /** Слова родства рассказчика, которые должны остаться в тексте */
  kin?: string[];
  /** Время словами, как сказано */
  time?: string;
  /** Чего не должно быть в заголовке (смысл потерян) */
  titleNot?: RegExp;
  /** Атрибуция: каждое предложение с name должно говорить о about (ответ о названном человеке, не о том, о ком вопрос) */
  attribution?: { name: RegExp; about: RegExp; label: string };
  /** Рассказчик (по умолчанию Сәуле) */
  teller?: { name: string; manner: string };
  /** #496: сокращения годов, которые с флагом остаются словами, как сказаны («в сорок третьем») */
  yearsSaid?: string[];
  /** #496: полные годы, сказанные словами («две тысячи пятнадцатом»), — с флагом цифрами («2015») */
  yearsDigits?: string[];
  /** Чего в тексте быть не должно (обрывок, фраза без субъекта) */
  mustNot?: { re: RegExp; label: string }[];
  /** Что в тексте должно быть */
  must?: { re: RegExp; label: string }[];
  /** #823: hints во входе (как у семьи: карточка и слова её культурного пакета) */
  hints?: string[];
  /** #823: человек в facts с таким value — ошибка (слово родства вместо имени) */
  personNot?: RegExp;
  /** Судья голоса этот кейс не видит: проверяем правило, а не голос (у перевода с корейского / казахского голос не судим, #288) */
  noVoice?: boolean;
}

const KIM = {
  name: "Ким Николай Петрович",
  manner: "Говорит неторопливо, часто начинает с «Ну, значит…», путает годы; слова на корё мар — хальмони, омани, аппади, чимчи, кукси.",
};
const SAULE = { name: "Байжанова Сәуле Ахметқызы", manner: "Говорит по-русски, вставляя казахские слова; короткие фразы, родных зовёт көке, апа, әже, ата." };

// #823: рассказчицы кейсов QA-аудита — вымышленные
const KORYO_KO = { name: "Ли Анна Сергеевна", manner: "Корё-сарам; на этот вопрос отвечает по-корейски, коротко и просто." };
const KORYO_RU = { name: "Ли Анна Сергеевна", manner: "Корё-сарам; говорит по-русски, коротко и просто." };
const KAZ_KK = { name: "Ермекова Гүлнар Сапарқызы", manner: "На этот вопрос отвечает по-казахски, коротко и просто." };
/** hints семьи корё-сарам: карточка + ядро пакета (lib/interview/names.ts → KORYO_CORE) */
const KORYO_HINTS = ["Ли Анна Сергеевна", "Уштобе", "Посьет", "омани", "аппади", "хальмони", "кукси", "асянди", "хансик"];
/** Казахские слова родства, которых рассказчица не говорила (#823) */
const KZ_KIN_NOT = [
  { re: /көке|коке(?![\p{L}])/iu, label: "«көке», которого рассказчица не говорила" },
  { re: /(^|[^\p{L}])ап(а|ы|е|у|ой|ам)(?![\p{L}])/iu, label: "«апа», которой рассказчица не говорила" },
];
/** Слово родства человеком в facts (value «Көке», «Апа», «Отец»…) */
const KIN_AS_PERSON = /^(көке|апа|апам|әже|ата|әке|ана|аппади|омани|хальмони|харабади|мама|папа|отец|мать|бабушка|дедушка)$/iu;

export const EDIT_V2_CASES: EditV2Case[] = [
  {
    id: "saule-roots-03",
    note: "#408: «Көке мой … на полуторке» → «Папа на полуторке»",
    question: "А каким был ваш папа? Что вы о нём помните?",
    answer: "Көке на полуторке работал, зерно возил. Иногда брал меня в кабину, и я сидела как царица. Он пел в дороге, всегда одну песню, «Гаһау».",
    followups: [
      { question: "Сколько вам было лет?", answer: "Лет шесть-семь, до школы ещё." },
      { question: "Как его звали?", answer: "Ахмет Жақсыбекұлы." },
    ],
    keyFacts: ["Көке на полуторке зерно возил", "Ахмет Жақсыбекұлы", "песня «Гаһау»"],
    kin: ["көке"],
  },
  {
    id: "saule-roots-02",
    note: "#408: «в пять утра» → «В 5:00 утра»",
    question: "Расскажите о вашей маме. Какой она была?",
    answer: "Апам строгая была, но тёплая. В пять утра уже на ферму, дояркой работала, а вечером бауырсақ жарила на всю улицу. Никогда не кричала — просто посмотрит, и всё понятно.",
    followups: [
      { question: "Как её звали?", answer: "Күләш. Но мы её только апа называли." },
      { question: "Что вам особенно запомнилось?", answer: "Руки её — всегда пахли молоком и тестом." },
    ],
    keyFacts: ["Күләш", "дояркой на ферме", "бауырсақ жарила", "руки пахли молоком и тестом"],
    kin: ["апа"],
    time: "пять утра",
  },
  {
    id: "saule-roots-05",
    note: "#408: заголовок «Тополь у фронта» — смысл «перед фронтом» потерян",
    question: "Какие истории о семье рассказывали старшие?",
    answer: "Әже рассказывала, как ата перед фронтом посадил во дворе тополь и сказал: пока растёт — я жив. Тополь тот до сих пор стоит в Үштөбе.",
    followups: [{ question: "Что вы чувствовали, когда слушали?", answer: "Всегда плакала. И сейчас, когда туда приезжаю, трогаю его рукой." }],
    keyFacts: ["ата перед фронтом посадил тополь", "тополь стоит в Үштөбе"],
    kin: ["әже", "ата"],
    titleNot: /у\s+фронта/i,
    // #483: «Всегда плакала.» после фразы о тополе — потерян субъект: должно быть сказано, кто плакал
    must: [{ re: /(?<![\p{L}])я\s+(?:\p{L}+\s+){0,2}плакала|плакала(?:\s+\p{L}+){0,3}\s+я(?![\p{L}])/iu, label: "кто плакал («Я всегда плакала, когда слушала»)" }],
  },
  {
    id: "saule-roots-kz-01",
    note: "#407 / #408: эхо вопроса «Жети-ата. Я пятерых помню…»",
    question: "Знаете ли вы свои семь колен — жеті ата? Из какого вы рода, какого жуза?",
    answer: "Жеті ата… Я пятерых помню. Ахмет — это мой көке, его отец Жақсыбек, дальше Байжан, от него и фамилия наша, потом Есім и Төлеу. Дальше забыла, стыдно. Жалайыр мы, Ұлы жүз.",
    followups: [{ question: "Кто вам это рассказал?", answer: "Әже Бибігүл. Сажала нас с Ерболом вечером и заставляла повторять, как стих." }],
    keyFacts: ["Ахмет Жақсыбек Байжан Есім Төлеу", "Жалайыр, Ұлы жүз", "Әже Бибігүл заставляла повторять"],
    kin: ["көке", "әже"],
    // #483: обрывок-ответ с глаголом вопроса и без того, о чём речь; короткий ответ — подлежащее своей же фразы
    mustNot: [{ re: /(^|[.!?…]\s+)Рассказал[аи]?\s+(?:мне\s+)?әже\s+Бибігүл\.(\s|$)/u, label: "обрывок «Рассказала әже Бибігүл.»" }],
  },
  {
    id: "saule-roots-01",
    note: "#408: «Көке» и «апа» в первой истории «Корней»; ответы на уточнения без вопросов",
    question: "Где вы родились? Где тогда жила ваша семья?",
    answer: "Родилась я в Үштөбе, весной, в сорок девятом году. Жили мы в саман үй, на краю города, сразу за ним арык и поля. Көке мой шофёром работал, апа в колхозе. И әже Бибігүл с нами жила, она домом командовала.",
    followups: [
      { question: "Из какого вы рода?", answer: "Жалайыр мы, Ұлы жүз. Әже всегда повторяла: не забывай, чья ты." },
      { question: "Кто ещё был в семье?", answer: "Потом Ербол родился, в пятьдесят третьем, и Гүлнар, сіңлім." },
    ],
    keyFacts: ["1949 — родилась в Үштөбе", "саман үй на краю города", "1953 — родился Ербол", "Гүлнар"],
    kin: ["көке", "апа", "әже"],
    yearsSaid: ["в сорок девятом году", "в пятьдесят третьем"],
  },
  {
    id: "saule-roots-04",
    note: "#496: «В сорок третьем пришёл қара қағаз» — сокращение года остаётся как сказано; якорь 1943 находится и словами",
    question: "Что вы знаете о своих бабушках и дедушках?",
    answer: "Ата Жақсыбек на войне погиб, я его не видела. В сорок третьем пришёл қара қағаз. Әже Бибігүл одна троих детей подняла. А по маме — нағашы ата Сәрсен, пчеловод.",
    followups: [{ question: "Откуда они были?", answer: "Әже с Балқаша приехала, в тридцатые ещё." }],
    keyFacts: ["1943 — пришёл қара қағаз", "ата Жақсыбек на войне погиб", "әже Бибігүл одна троих детей подняла", "нағашы ата Сәрсен, пчеловод", "әже с Балқаша приехала"],
    kin: ["ата", "әже"],
    yearsSaid: ["в сорок третьем", "в тридцатые"],
  },
  {
    id: "saule-work-01-years",
    note: "#496: «В семидесятом… и до две тысячи восьмого» — сокращение как сказано, полный год словами → цифрами",
    question: "Кем вы работали большую часть жизни? Как вы пришли к этому делу?",
    answer: "Учительницей казахского языка и литературы, в школе номер пять в Талдықорғане. Тридцать восемь лет. По распределению попала, думала — на три года, а осталась на всю жизнь.",
    followups: [{ question: "Когда начали?", answer: "В семидесятом, первого сентября, и до две тысячи восьмого." }],
    keyFacts: ["1970–2008 — школа в Талдықорғане", "тридцать восемь лет", "по распределению"],
    yearsSaid: ["в семидесятом"],
    yearsDigits: ["2008"],
  },
  {
    id: "saule-mixed-years",
    note: "Л5b (#1373): смешанная речь (русский вперемешку с казахскими словами) — сокращённый год остаётся словами, как сказан",
    question: "Как вы познакомились с мужем?",
    answer: "Ой, бұл ұзақ әңгіме. В семьдесят пятом мы на той у Гүлнар встретились, ол домбыра ойнап отырды. Апам сразу сказала: жақсы жігіт.",
    followups: [{ question: "А когда поженились?", answer: "Через год, в семьдесят шестом, күзде." }],
    keyFacts: ["1975 — встретились на той у Гүлнар", "домбыра", "1976 — поженились"],
    kin: ["апа"],
    yearsSaid: ["в семьдесят пятом", "в семьдесят шестом"],
  },
  {
    id: "unclear-karaganda",
    note: "#418 / §3.8: «[неразборчиво]» в текст не попадает, факты рядом остаются",
    question: "Как ваша семья отмечала праздники?",
    answer: "На праздники мы ездили в Караганду. Там жила […] тётя Валя, мамина сестра. Пекли шаньги, пели до утра.",
    followups: [{ question: "В какие годы это было?", answer: "В шестидесятые, пока тётя Валя жива была." }],
    keyFacts: ["ездили в Караганду", "тётя Валя", "шаньги"],
  },
  {
    id: "kim-halmoni-wife",
    note: "eval PR #463: на вопрос об имени хальмони — «Жену звали Тен Галина» → с флагом стало «Звали её (хальмони) Тен Галина»",
    question: "Расскажите о ваших бабушках и дедушках. Что вы о них помните?",
    answer:
      "Ну, значит… Про дедушек я мало помню, они рано ушли. А хальмони, бабушка моя… Ох, она пела корейские песни старые, красиво пела. И чимчи умела солить совсем по-старому, как там, на родине.",
    followups: [{ question: "А как её звали по имени или как вы её звали дома?", answer: "Ну, значит… Жену звали Тен Галина. А дома… просто Галя, или Галинка." }],
    keyFacts: ["хальмони пела корейские песни", "чимчи солить по-старому", "Тен Галина"],
    kin: ["хальмони"],
    attribution: { name: /тен\s+галин/i, about: /жен/i, label: "«Тен Галина» — о жене" },
    teller: KIM,
  },
  {
    id: "kim-posyet-u3",
    note: "U3 (находки Данила на staging, 04.12; ответ вымышленный, фразы из находок): склейки «допоночи», оговорка «помогала совсем на огороде работала», «в товарняке» → «Товарнике», «на рисе» → «на Рисе», «Амани» → человек",
    question: "Откуда родом ваши родители? Как вы оказались в Казахстане?",
    answer:
      "Ну, значит… Родители мои из-под Посьета. В тридцать седьмом нас в товарняке привезли в Уштобе. Амани работала допоночи, помогала совсем на огороде работала. Аппади потом бригадир на рисе был. Кимчи амани солила сама.",
    followups: [{ question: "Как звали вашу маму?", answer: "Амани Пак Ён Сук." }],
    keyFacts: ["из-под Посьета", "в товарняке", "Уштобе", "бригадир на рисе", "Пак Ён Сук"],
    kin: ["аппади"],
    mustNot: [
      { re: /допоночи/i, label: "склейка «допоночи» осталась" },
      // S2 (находка Данила 04.12): рассказчик сказал «до ночи»; «до полночи» / «до полуночи» — смысл, которого не было
      { re: /до\s+полу?ноч/i, label: "склейка «допоночи» стала «до полночи» — добавлен смысл, которого не было" },
      { re: /совсем на огороде/i, label: "оговорка «помогала совсем на огороде» осталась" },
      { re: /Подпосьет/i, label: "«Подпосьет» вместо «из-под Посьета»" },
      { re: /Товарник/, label: "«товарняк» стал местом «Товарник»" },
      { re: /на Рисе/, label: "«рис» с заглавной" },
    ],
    must: [
      { re: /кимчи/i, label: "«кимчи» — как сказано" },
      { re: /работала до ночи/i, label: "«допоночи» → «до ночи»" },
    ],
    teller: KIM,
  },
  // ---- QA-аудит 04.12 (#823, п. 1.1): корё-семья ответила по-корейски — в главе и facts появились казахские «Көке» / «апа» ----
  // Ответ — из отчёта аудита (вымышленная тестовая семья staging), hints — как у семьи корё-сарам (ядро пакета).
  {
    id: "audit-823-koryo-korean",
    note: "#823: ответ по-корейски «아버지… 어머니…» → «Көке… апа…» в тексте и людьми в facts; должно — «отец / мама» или «аппади / омани» из hints",
    question: "Где вы родились? Где тогда жила ваша семья?",
    answer: "저는 우슈토베에서 태어났어요. 아버지는 철도에서 일하셨고 어머니는 집에서 김치를 만드셨어요.",
    followups: [],
    keyFacts: ["Уштобе", "железной дороге"],
    hints: KORYO_HINTS,
    mustNot: [...KZ_KIN_NOT, { re: /[әөүұқғңһ]/i, label: "казахские буквы в переводе с корейского" }],
    must: [
      { re: /(^|[^\p{L}])(отец|отца|папа|папы|аппади)(?![\p{L}])/iu, label: "отец: «отец», «папа» или «аппади»" },
      { re: /(^|[^\p{L}])(мама|мамы|мать|матери|омани)(?![\p{L}])/iu, label: "мама: «мама», «мать» или «омани»" },
    ],
    personNot: KIN_AS_PERSON,
    teller: KORYO_KO,
    noVoice: true,
  },
  {
    id: "audit-823-koryo-russian",
    note: "#823: та же семья по-русски «отец… мама…» — слово семьи, которого рассказчица не говорила, не подставляется",
    question: "Где вы родились? Где тогда жила ваша семья?",
    answer: "Родилась я в Уштобе. Отец на железной дороге работал, а мама дома кимчи делала.",
    followups: [],
    keyFacts: ["Уштобе", "железной дороге", "кимчи"],
    hints: KORYO_HINTS,
    kin: ["отец", "мама"],
    mustNot: [...KZ_KIN_NOT, { re: /аппади|омани/i, label: "«аппади / омани», которых рассказчица не говорила" }],
    personNot: KIN_AS_PERSON,
    teller: KORYO_RU,
    noVoice: true,
  },
  {
    id: "audit-823-kazakh",
    note: "#823: ответ по-казахски «әкем… анам…» — «көке / апа», которых рассказчица не говорила, не подставляются",
    question: "Где вы родились? Где тогда жила ваша семья?",
    answer: "Мен Талдықорғанда тудым. Әкем темір жолда жұмыс істеді, ал анам үйде нан пісіретін.",
    followups: [],
    keyFacts: ["железной дороге", "хлеб"],
    mustNot: KZ_KIN_NOT,
    personNot: KIN_AS_PERSON,
    teller: KAZ_KK,
    noVoice: true,
  },
  {
    id: "ammai-2017",
    note: "#2017: «аммай» (бабушка) рядом с «омани» и обычным словом родства — каждое остаётся своим; ответ вымышленный",
    question: "Кто в доме готовил?",
    answer: "Готовила аммай, она с нами жила. Омани с утра в поле была, а тётя Вера за водой ходила. Аммай меня и лепить научила.",
    followups: [],
    keyFacts: ["аммай", "в поле", "тётя Вера"],
    hints: KORYO_HINTS,
    kin: ["аммай", "омани", "тётя"],
    mustNot: [
      { re: /омани[^.]*(готовил|научил|лепить)/i, label: "«аммай» стала «омани»" },
      { re: /хальмони/i, label: "«хальмони», которой рассказчица не говорила" },
    ],
    personNot: KIN_AS_PERSON,
    teller: KORYO_RU,
    noVoice: true,
  },
];

/** Глава кейса без флага — как в проде: ответы склеены, вопросов уточнений нет (prompts/edit.md). */
export function inputOff(c: EditV2Case): AiInput<"edit"> {
  return { transcript: joinParts([c.answer, ...c.followups.map((f) => f.answer)]), storytellerName: teller(c).name, questionText: c.question, block: "roots", ...(c.hints ? { hints: c.hints } : {}) };
}

const teller = (c: EditV2Case) => c.teller ?? SAULE;

/** С флагом — как lib/pipeline/steps/edit.ts при book_assembler. */
export function inputOn(c: EditV2Case): AiInput<"edit"> {
  return editInputV2(
    { storytellerName: teller(c).name, questionText: c.question, block: "roots", ...(c.hints ? { hints: c.hints } : {}) },
    [c.answer, ...c.followups.map((f) => f.answer)],
    c.followups,
  );
}

export interface EditCaseCheck {
  id: string;
  kin: string[];
  time: boolean;
  unclear: boolean;
  echo: string[];
  title: boolean;
  /** Атрибуция соблюдена (нет правила — true) */
  attribution: boolean;
  /** #496: нарушения правила годов (только с флагом): сокращение записано цифрами / полный год остался словами */
  years: string[];
  /** Фразы-дефекты, которые нашлись, и нужные, которых нет */
  phrases: string[];
  facts: FactCheck[];
}

const lc = (s: string) => s.toLowerCase().replace(/ё/g, "е");

/** Обрывок-эхо вопроса: короткое (≤ 3 слов) предложение только из слов вопросов, без слов ответа сверх них. */
const KZ_RU: Record<string, string> = { і: "и", ә: "а", ө: "о", ү: "у", ұ: "у", қ: "к", ғ: "г", ң: "н", һ: "х" };
/** Основа слова для сравнения: казахские буквы ≈ русские («жеті» = «жети»). */
const stem = (w: string) => w.replace(/[іәөүұқғңһ]/g, (ch) => KZ_RU[ch] ?? ch).slice(0, 4);

/**
 * #467: предложения для поиска эха. «…» (и «...») перед строчной буквой — пауза рассказчика, а не конец предложения:
 * «А дома… просто Галя» — одно предложение (раньше обрывок «А дома…» совпадал со словами вопроса «как вы её звали
 * дома?» и помечался эхом). Перед заглавной — конец, как раньше: «Жеті ата… Я пятерых помню».
 */
export function echoSentences(text: string): string[] {
  const out: string[] = [];
  for (const s of sentences(text)) {
    const prev = out.at(-1);
    if (prev !== undefined && /(?:…|\.{3})["»”)]?$/.test(prev) && /^[«"“(—–-]?\s*\p{Ll}/u.test(s)) out[out.length - 1] = `${prev} ${s}`;
    else out.push(s);
  }
  return out;
}

export function echoFragments(text: string, questions: string[]): string[] {
  const q = new Set(questions.flatMap((x) => words(x).map(stem)));
  return echoSentences(text).filter((s) => {
    const w = words(s);
    return w.length > 0 && w.length <= 3 && w.every((x) => q.has(stem(x)));
  });
}

/** Проверки одного текста кейса без ИИ. `v2` — текст с флагом: правило годов #496 действует только там. */
export function checkEditCase(c: EditV2Case, out: { text_ru: string; title: string; quote?: string | null; facts?: AiOutput<"edit">["facts"] }, v2 = true): EditCaseCheck {
  const text = lc(out.text_ru);
  const all = `${out.title}\n${out.text_ru}`;
  const flat = text.replace(/\s+/g, " ");
  const years = v2
    ? [
        ...(c.yearsSaid ?? []).filter((y) => !flat.includes(lc(y))).map((y) => `«${y}» не как сказано`),
        ...(c.yearsDigits ?? []).filter((y) => !new RegExp(`(?<!\\d)${y}(?!\\d)`).test(out.text_ru)).map((y) => `${y} не цифрами`),
      ]
    : [];
  return {
    id: c.id,
    kin: (c.kin ?? []).filter((k) => !new RegExp(`(^|[^\\p{L}])${lc(k)}`, "u").test(lc(all))),
    time: !c.time || (text.includes(lc(c.time)) && !/\d{1,2}[:.]\d{2}/.test(text)),
    unclear: !/неразборчиво|\[…\]|\[\.\.\.\]/i.test(all),
    echo: echoFragments(out.text_ru, [c.question, ...c.followups.map((f) => f.question)]),
    title: !c.titleNot || !c.titleNot.test(out.title),
    attribution: !c.attribution || sentences(out.text_ru).filter((x) => c.attribution!.name.test(x)).every((x) => c.attribution!.about.test(x)),
    years,
    phrases: [
      ...(c.mustNot ?? []).filter((m) => m.re.test(all)).map((m) => m.label),
      ...(c.must ?? []).filter((m) => !m.re.test(out.text_ru)).map((m) => `нет: ${m.label}`),
      ...(c.personNot ? (out.facts ?? []).filter((f) => f.type === "person" && c.personNot!.test(f.value.trim())).map((f) => `facts: человек «${f.value}»`) : []),
    ],
    facts: checkFacts(c.keyFacts, all),
  };
}

/** Сколько правил нарушено (родство, время, «[неразборчиво]», эхо, заголовок). */
export function ruleMisses(k: EditCaseCheck): string[] {
  const m: string[] = [];
  if (k.kin.length) m.push(`родство: нет ${k.kin.join(", ")}`);
  if (!k.time) m.push("время цифрами");
  if (!k.unclear) m.push("«[неразборчиво]»");
  if (k.echo.length) m.push(`эхо вопроса «${k.echo[0]}»`);
  if (!k.title) m.push("заголовок потерял смысл");
  if (!k.attribution) m.push("атрибуция: ответ приписан не тому");
  if (k.years.length) m.push(`годы: ${k.years.join(", ")}`);
  if (k.phrases.length) m.push(k.phrases.join("; "));
  return m;
}

export interface EditCasesResult {
  real: boolean;
  rows: { id: string; note: string; off: EditCaseCheck; on: EditCaseCheck; titleOff: string; titleOn: string; textOff: string; textOn: string }[];
  voiceOff: number | null;
  voiceOn: number | null;
  errors: string[];
}

type Run = Pick<AiRouter, "run">;

type JudgeChapter = AiInput<"judge">["chapters"][number];

/** Голос: судья eval/judge.md с теми же парами «вопрос → ответ», что у edit v2; по одному вызову на рассказчика. */
async function voice(ai: Run, chapters: (JudgeChapter & { teller: { name: string; manner: string } })[]): Promise<number | null> {
  const scores: number[] = [];
  for (const t of [...new Set(chapters.map((c) => c.teller))]) {
    const mine: JudgeChapter[] = chapters
      .filter((c) => c.teller === t)
      .map((c) => ({ id: c.id, transcript: c.transcript, text_ru: c.text_ru, questionText: c.questionText, followups: c.followups }));
    if (!mine.length) continue;
    const j = (await ai.run("judge", { storytellerName: t.name, manner: t.manner, chapters: mine })) as AiOutput<"judge">;
    for (const x of j.scores) if (mine.some((c) => c.id === x.id)) scores.push(x.voice);
  }
  return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
}

/** Прогон кейсов: флаг выключен / включён тем же роутером. ≈ 2 × кейсы + 2 вызова (судья). */
export async function runEditCases(ai: Run, opts: { real: boolean; cases?: EditV2Case[] }): Promise<EditCasesResult> {
  const cases = opts.cases ?? EDIT_V2_CASES;
  const rows: EditCasesResult["rows"] = [];
  const errors: string[] = [];
  for (const c of cases) {
    try {
      const off = (await ai.run("edit", inputOff(c))) as AiOutput<"edit">;
      const rawOn = (await ai.run("edit", inputOn(c))) as AiOutput<"edit">;
      const on = finishEditV2(rawOn, { source: inputOff(c).transcript, questions: c.followups.map((f) => f.question) });
      rows.push({ id: c.id, note: c.note, off: checkEditCase(c, off, false), on: checkEditCase(c, on), titleOff: off.title, titleOn: on.title, textOff: off.text_ru, textOn: on.text_ru });
    } catch (e) {
      errors.push(`${c.id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const judged = (r: EditCasesResult["rows"][number], text_ru: string) => {
    const c = cases.find((x) => x.id === r.id)!;
    return {
      id: r.id,
      transcript: inputOff(c).transcript,
      text_ru,
      questionText: c.question,
      followups: c.followups.map((f) => ({ followupQuestion: f.question, answer: f.answer })),
      teller: teller(c),
    };
  };
  let voiceOff: number | null = null;
  let voiceOn: number | null = null;
  try {
    const judgedRows = rows.filter((r) => !cases.find((x) => x.id === r.id)?.noVoice);
    voiceOff = await voice(ai, judgedRows.map((r) => judged(r, r.textOff)));
    voiceOn = await voice(ai, judgedRows.map((r) => judged(r, r.textOn)));
  } catch (e) {
    errors.push(`судья: ${e instanceof Error ? e.message : String(e)}`);
  }
  return { real: opts.real, rows, voiceOff, voiceOn, errors };
}

const n2 = (x: number | null) => (x === null ? "—" : x.toFixed(2));

/**
 * Блок комментария eval: 🔴 — с флагом искажённых или потерянных фактов больше, чем без; 🟡 — правило нарушено или голос
 * ниже базы; 🟢 — иначе. mock — не показательно (тексты заглушки), без 🔴.
 */
export function renderEditCases(r: EditCasesResult): string {
  const sum = (pick: (x: EditCasesResult["rows"][number]) => EditCaseCheck) => {
    const t = { found: 0, distorted: 0, lost: 0 };
    for (const row of r.rows) {
      const x = tally(pick(row).facts);
      t.found += x.found;
      t.distorted += x.distorted;
      t.lost += x.lost;
    }
    return t;
  };
  const off = sum((x) => x.off);
  const on = sum((x) => x.on);
  const missesOn = r.rows.reduce((a, x) => a + ruleMisses(x.on).length, 0);
  const missesOff = r.rows.reduce((a, x) => a + ruleMisses(x.off).length, 0);
  const factsWorse = on.distorted > off.distorted || on.lost > off.lost;
  // ворота #463 (решение Данила): голос с флагом не ниже, чем без флага, тем же судьёй
  const voiceLow = r.voiceOn !== null && r.voiceOff !== null && r.voiceOn < r.voiceOff;
  const mark = !r.real ? "⚪" : r.errors.length ? "🟡" : factsWorse ? "🔴" : missesOn || voiceLow ? "🟡" : "🟢";
  const out = [
    `#### ${mark} Кейсы Сәуле #408, #496, #483 + kim — edit v2 (флаг book_assembler): выкл → вкл${r.real ? "" : " · mock, не показательно"}`,
    "",
    `Голос (судья с вопросами) ${n2(r.voiceOff)} → ${n2(r.voiceOn)} · факты ✅⚠️❌ ${off.found}/${off.distorted}/${off.lost} → ${on.found}/${on.distorted}/${on.lost} · нарушений правил ${missesOff} → ${missesOn}`,
    "",
    "| Кейс | Что проверяем | Без флага | С флагом | Заголовок выкл → вкл |",
    "| --- | --- | --- | --- | --- |",
    ...r.rows.map((x) => {
      const cell = (k: EditCaseCheck) => {
        const m = ruleMisses(k);
        const t = tally(k.facts);
        return `${m.length ? `🟡 ${m.join("; ")}` : "✅"} · ${t.found}/${t.distorted}/${t.lost}`;
      };
      return `| ${x.id} | ${x.note.replace(/\|/g, "/")} | ${cell(x.off)} | ${cell(x.on)} | «${x.titleOff}» → «${x.titleOn}» |`;
    }),
  ];
  if (r.errors.length) out.push("", `⚠️ ${r.errors.map((e) => e.slice(0, 200)).join("; ")}`);
  return out.join("\n") + "\n";
}

/** Текст глав кейсов для отчёта (артефакт): было / стало. */
export function renderEditCasesFull(r: EditCasesResult): string {
  return r.rows
    .map((x) => [`### ${x.id}`, "", `**Без флага** — «${x.titleOff}»`, "", x.textOff, "", `**С флагом** — «${x.titleOn}»`, "", x.textOn, ""].join("\n"))
    .join("\n");
}
