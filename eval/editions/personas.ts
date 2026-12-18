// В2c (#1507, флаг book_editions): вымышленные рассказчики eval версий книги — по одному на язык рассказа (ru, kk, ko, en, uk).
// Все имена, места и события выдуманы; совпадения случайны. Живые семьи в eval не попадают никогда (#193).
//
// Ответы — по шаблону, а не готовыми рассказами: версии меняют, КАКИЕ вопросы звучат и сколько уточнений, поэтому у каждого
// вопроса банка (любого пакета) должен быть ответ. У ответа — свои факты-якоря: год (у каждого вопроса свой) и число в каждом
// ответе на уточнение. По ним eval меряет потери: каждый якорь, прозвучавший в интервью, должен дойти до текста книги.
// Ответ короче 25 слов — заглушка ИИ (mock) просит уточнение, пока лимит версии позволяет (Короткая — 1, остальные — 3).
import type { EditionText } from "@/content/editions";
import type { Relation } from "@/lib/voices/core";
import type { StoryLang } from "../parity/dims";

export interface EditionPersona {
  id: string;
  lang: StoryLang;
  /** Пакеты традиций семьи (families.culture_packs) */
  packs: string[];
  gender: "f" | "m";
  /** Ответ на основной вопрос: i — номер вопроса в полном банке пакетов (один и тот же у всех версий) */
  answer(i: number): string;
  /** Ответ на уточнение k (0, 1, 2…) к вопросу i */
  followup(i: number, k: number): string;
  /** Вопросы родных (В2a): текст, кто спросил, возраст; verdict hard — трудная тема, сама не звучит */
  kin: { text: string; by: string; age: number | null; verdict: "ok" | "hard" }[];
  /** Ответ рассказчика на вопрос родных j — со своим якорем */
  kinAnswer(j: number): string;
  /** Голоса родных (В2b): кто, кем приходится, что сказал (текст после лёгкой правки) */
  voices: { name: string; relation: Exclude<Relation, "other">; text: string }[];
}

/** Год-якорь основного ответа i: у каждого вопроса свой. */
export const yearOf = (i: number): string => String(1930 + i);
/** Число-якорь уточнения k к вопросу i: у каждого ответа своё (не совпадает с годами — они четырёхзначные). */
export const numOf = (i: number, k: number): string => String(10 + i * 3 + k);
/** Год-якорь ответа на вопрос родных j. */
export const kinYearOf = (j: number): string => String(2001 + j);

const pick = <T>(xs: readonly T[], i: number): T => xs[i % xs.length]!;

interface Lexicon {
  names: readonly string[];
  places: readonly string[];
  main: (y: string, place: string, name: string) => string;
  fups: readonly ((n: string, place: string) => string)[];
  kinAnswer: (y: string, place: string) => string;
}

function persona(o: Omit<EditionPersona, "answer" | "followup" | "kinAnswer"> & { lex: Lexicon }): EditionPersona {
  const { lex, ...rest } = o;
  return {
    ...rest,
    answer: (i) => lex.main(yearOf(i), pick(lex.places, i), pick(lex.names, i * 7 + 3)),
    followup: (i, k) => pick(lex.fups, k)(numOf(i, k), pick(lex.places, i + k + 5)),
    kinAnswer: (j) => lex.kinAnswer(kinYearOf(j), pick(lex.places, j + 2)),
  };
}

export const EDITION_PERSONAS: readonly EditionPersona[] = [
  persona({
    id: "lidia-ru",
    lang: "ru",
    packs: ["general", "koryo"],
    gender: "f",
    lex: {
      names: ["Нина", "Зоя", "Тамара", "Галя", "Люба", "Шура", "Рая", "Валя", "Маша", "Клава", "Дуся"],
      places: ["Заречное", "Ключи", "Берёзовка", "Каменка", "Озёрное", "Сосновка", "Луговое", "Красный Яр", "Ольховка"],
      main: (y, p, n) => `В ${y} году мы жили в посёлке ${p}. Соседка ${n} часто заходила к нам по вечерам.`,
      fups: [
        (n) => `Нас тогда было ${n} человек в доме.`,
        (n, p) => `До посёлка ${p} мы шли пешком ${n} км.`,
        (n) => `Мне тогда исполнилось ${n}.`,
      ],
      kinAnswer: (y, p) =>
        `Это было в ${y} году, мы тогда гостили в посёлке ${p}. Я пекла пирожки, а вы бегали по двору и смеялись. Я и сейчас это помню.`,
    },
    kin: [
      { text: "Бабушка, во что ты играла в детстве?", by: "Аня", age: 9, verdict: "ok" },
      { text: "Как ты познакомилась с дедушкой?", by: "Илья", age: 15, verdict: "ok" },
      { text: "Тебе было страшно, когда умирал твой отец?", by: "Соня", age: 12, verdict: "hard" },
      { text: "Какая у тебя была любимая песня?", by: "Петя", age: null, verdict: "ok" },
    ],
    voices: [
      { name: "Олег", relation: "son", text: "Мама всегда вставала раньше всех и пекла хлеб. Я помню её руки в муке и песню, которую она пела." },
      { name: "Аня", relation: "granddaughter", text: "Бабушка научила меня лепить пельмени. Когда я приезжаю, мы лепим их вместе." },
      { name: "Вера", relation: "niece", text: "Тётя Лида всегда находила доброе слово для каждого. У неё дома никто не уходил голодным." },
      { name: "Гоша", relation: "grandson", text: "Бабушка рассказывала мне сказки перед сном." },
    ],
  }),
  persona({
    id: "gulnaz-kk",
    lang: "kk",
    packs: ["general", "kz"],
    gender: "f",
    lex: {
      names: ["Сәуле", "Айгүл", "Мәдина", "Гүлжан", "Ақмарал", "Жанар", "Роза", "Бибігүл", "Ләйлә", "Қалима", "Нұржан"],
      places: ["Көктерек", "Ақсу", "Жаркент", "Сарыбел", "Талды", "Қызылжар", "Көлсай", "Ақбұлақ", "Шұбартау"],
      main: (y, p, n) => `${y} жылы біз ${p} ауылында тұрдық. Көршіміз ${n} кешке бізге жиі келетін.`,
      fups: [
        (n) => `Ол кезде үйде ${n} адам едік.`,
        (n, p) => `${p} ауылына дейін ${n} шақырым жаяу жүрдік.`,
        (n) => `Сол кезде маған ${n} жас еді.`,
      ],
      kinAnswer: (y, p) => `Бұл ${y} жылы болды, біз ${p} ауылында қонақта едік. Мен бауырсақ пісірдім, ал сендер аулада ойнап күлдіңдер. Мен оны әлі күнге есімде сақтаймын.`,
    },
    kin: [
      { text: "Әже, бала кезіңізде немен ойнадыңыз?", by: "Әлия", age: 10, verdict: "ok" },
      { text: "Атамен қалай таныстыңыз?", by: "Ерлан", age: 16, verdict: "ok" },
      { text: "Әкеңіз қайтыс болғанда қорықтыңыз ба?", by: "Дана", age: 12, verdict: "hard" },
      { text: "Сүйікті әніңіз қандай еді?", by: "Арман", age: null, verdict: "ok" },
    ],
    voices: [
      { name: "Бақыт", relation: "son", text: "Апам әрқашан бәрінен ерте тұрып нан пісіретін. Оның ұнға толы қолдары әлі есімде." },
      { name: "Әлия", relation: "granddaughter", text: "Әжем маған бауырсақ пісіруді үйретті. Келген сайын бірге пісіреміз." },
      { name: "Мәрия", relation: "niece", text: "Гүлназ апай әркімге жылы сөз табатын. Оның үйінен ешкім аш шықпайтын." },
      { name: "Тимур", relation: "grandson", text: "Әжем ұйықтар алдында ертегі айтып беретін." },
    ],
  }),
  persona({
    id: "sunhee-ko",
    lang: "ko",
    packs: ["general", "koryo"],
    gender: "f",
    lex: {
      names: ["영자", "순자", "정숙", "명희", "옥순", "말순", "춘자", "금순", "복희", "경자", "은숙"],
      places: ["푸른골", "새말", "버들목", "들꽃골", "솔밭", "냇가말", "큰고개", "작은내", "돌다리"],
      main: (y, p, n) => `${y}년에 우리는 ${p} 마을에 살았다. 이웃집 ${n} 아주머니가 저녁마다 자주 들르셨다.`,
      fups: [(n) => `그때 집에는 ${n}명이 살았다.`, (n, p) => `${p} 마을까지 ${n}킬로미터를 걸어서 갔다.`, (n) => `그때 나는 ${n}살이었다.`],
      kinAnswer: (y, p) => `그건 ${y}년이었다. 우리는 ${p} 마을에 손님으로 가 있었다. 나는 떡을 만들었고 너희는 마당에서 뛰어놀며 웃었다. 지금도 그날이 생생하다.`,
    },
    kin: [
      { text: "할머니, 어릴 때 무슨 놀이를 하셨어요?", by: "지우", age: 9, verdict: "ok" },
      { text: "할아버지를 어떻게 만나셨어요?", by: "민수", age: 15, verdict: "ok" },
      { text: "아버지가 돌아가셨을 때 무서우셨어요?", by: "서연", age: 12, verdict: "hard" },
      { text: "가장 좋아하셨던 노래는 뭐예요?", by: "하준", age: null, verdict: "ok" },
    ],
    voices: [
      { name: "철수", relation: "son", text: "어머니는 늘 누구보다 먼저 일어나 밥을 지으셨다. 밀가루 묻은 손이 아직도 기억난다." },
      { name: "지우", relation: "granddaughter", text: "할머니가 만두 빚는 법을 가르쳐 주셨다. 갈 때마다 같이 빚는다." },
      { name: "미영", relation: "niece", text: "순희 고모는 누구에게나 따뜻한 말을 건네셨다. 고모 집에서는 아무도 배고프게 나가지 않았다." },
      { name: "도윤", relation: "grandson", text: "할머니는 자기 전에 옛날이야기를 들려주셨다." },
    ],
  }),
  persona({
    id: "ruth-en",
    lang: "en",
    packs: ["general"],
    gender: "f",
    lex: {
      names: ["Mabel", "Edith", "Doris", "Agnes", "Hazel", "Irene", "Mildred", "Florence", "Gladys", "Bertha", "Pearl"],
      places: ["Millbrook", "Ashford", "Elm Hollow", "Stoneleigh", "Fairview", "Willowby", "Kettle Creek", "Pine Ridge", "Larkfield"],
      main: (y, p, n) => `In ${y} we lived in the village of ${p}. Our neighbour ${n} often dropped in after supper.`,
      fups: [(n) => `There were ${n} of us in the house then.`, (n, p) => `We walked ${n} km to ${p} and back.`, (n) => `I was ${n} years old at the time.`],
      kinAnswer: (y, p) => `That was in ${y}, when we were staying with friends in ${p}. I was baking scones and you were running around the yard laughing. I still remember it.`,
    },
    kin: [
      { text: "Grandma, what games did you play when you were little?", by: "Lily", age: 9, verdict: "ok" },
      { text: "How did you meet Grandpa?", by: "Sam", age: 15, verdict: "ok" },
      { text: "Were you scared when your father was dying?", by: "Zoe", age: 12, verdict: "hard" },
      { text: "What was your favourite song?", by: "Max", age: null, verdict: "ok" },
    ],
    voices: [
      { name: "Peter", relation: "son", text: "Mum was always the first one up, baking bread. I still remember her floury hands and the song she sang." },
      { name: "Lily", relation: "granddaughter", text: "Grandma taught me how to bake scones. Every time I visit, we bake them together." },
      { name: "Clare", relation: "niece", text: "Aunt Ruth always had a kind word for everyone. Nobody ever left her house hungry." },
      { name: "Toby", relation: "grandson", text: "Grandma used to tell me stories at bedtime." },
    ],
  }),
  persona({
    id: "oleksandra-uk",
    lang: "uk",
    packs: ["general", "ua"],
    gender: "f",
    lex: {
      names: ["Оксана", "Галина", "Марія", "Ганна", "Катерина", "Параска", "Ніна", "Олена", "Софія", "Тетяна", "Віра"],
      places: ["Вербівка", "Липове", "Зелений Гай", "Ставки", "Калинівка", "Яблунівка", "Тополі", "Дубки", "Озерне"],
      main: (y, p, n) => `У ${y} році ми жили в селі ${p}. Сусідка ${n} часто заходила до нас увечері.`,
      fups: [(n) => `Нас тоді було ${n} у хаті.`, (n, p) => `До села ${p} ми йшли пішки ${n} км.`, (n) => `Мені тоді виповнилося ${n}.`],
      kinAnswer: (y, p) => `Це було у ${y} році, ми тоді гостювали в селі ${p}. Я пекла пиріжки, а ви бігали подвір'ям і сміялися. Я й досі це пам'ятаю.`,
    },
    kin: [
      { text: "Бабусю, у що ти гралася в дитинстві?", by: "Марійка", age: 9, verdict: "ok" },
      { text: "Як ти познайомилася з дідусем?", by: "Тарас", age: 15, verdict: "ok" },
      { text: "Тобі було страшно, коли помирав твій батько?", by: "Даринка", age: 12, verdict: "hard" },
      { text: "Яка в тебе була улюблена пісня?", by: "Остап", age: null, verdict: "ok" },
    ],
    voices: [
      { name: "Андрій", relation: "son", text: "Мама завжди вставала раніше за всіх і пекла хліб. Я пам'ятаю її руки в борошні й пісню, яку вона співала." },
      { name: "Марійка", relation: "granddaughter", text: "Бабуся навчила мене ліпити вареники. Коли я приїжджаю, ми ліпимо їх разом." },
      { name: "Леся", relation: "niece", text: "Тітка Олександра завжди мала добре слово для кожного. Від неї ніхто не йшов голодним." },
      { name: "Богдан", relation: "grandson", text: "Бабуся розповідала мені казки перед сном." },
    ],
  }),
];

export const personaOf = (lang: StoryLang): EditionPersona => EDITION_PERSONAS.find((p) => p.lang === lang)!;

/** Подпись «спрашивает» — тип для отчёта (язык книги = язык рассказа). */
export type PersonaLang = keyof EditionText;
