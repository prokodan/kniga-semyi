// Л2b-2 (#1305, флаг book_any_lang; решение 16.12 «глава на языке рассказа»): правила проверок главы ПО ЯЗЫКУ.
//
// Проверки главы (checks.ts) делятся на две части:
//   • языконезависимые — числа и годы цифрами, имена из словаря семьи и facts, длина, «нет новых слов», «Голос»,
//     порядок историй, разорванное предложение, дословный повтор, скобки, «[неразборчиво]»: им нужен только текст;
//   • русские — морфология и словари русской речи: годы и время суток словами, «папа» вместо «көке», фраза без
//     подлежащего (окончания прилагательных и глаголов), повтор факта другими словами (профессии, глаголы), «Теперь
//     про…» с заменой на фразу рассказчика, подписи пунктов костяка.
// Русские правила работают только для ru. Для kk / ko / en / uk здесь лежат дешёвые аналоги — словари служебных слов,
// объявление темы голосом ведущего, группы слов родства, числительные; то, у чего дешёвого аналога нет, для этих языков
// ВЫКЛЮЧЕНО — в checks.ts у каждого такого места стоит пометка «Л2b-2: только ru».
//
// Язык правил задаёт вызывающий третьим аргументом compose / checkChapter. Без него (ru по умолчанию) всё работает как
// до Л2b-2 — в том числе для казахской главы #495 в проде: поведение меняется только там, где язык передан явно
// (eval «Языки двумя путями»; конвейер — за флагом book_any_lang, подключает Л2b-1). Чистые функции, без сервера.
import { fold } from "./metrics";

export const CHAPTER_LANGS = ["ru", "kk", "ko", "en", "uk", "tr"] as const;
export type ChapterLang = (typeof CHAPTER_LANGS)[number];
/** Языки, у которых правила — из этого файла (у русского — свои, в checks.ts и link.ts, как были). */
export type RuleLang = Exclude<ChapterLang, "ru">;

/**
 * Языки, на которых глава собирается из оригинала рассказа (поле `lang` шага assemble; контракт — Л2b-1: любой язык
 * книги, кроме ru). У каждого здесь есть дополнение prompts/assemble.<lang>.md и правила проверок.
 */
export const ASSEMBLE_LANGS = ["kk", "ko", "en", "uk", "tr"] as const satisfies readonly RuleLang[];
export type AssembleLang = RuleLang;

export const isChapterLang = (x: unknown): x is ChapterLang => typeof x === "string" && (CHAPTER_LANGS as readonly string[]).includes(x);

/** Слово родства: основа и сколько букв окончания допускаем («мам» + 2 = мама, мами, мамою — нет; «бабц» + 2 = бабця, бабці). */
interface KinForm {
  /** Как назвать слово в замечании */
  word: string;
  stem: string;
  extra: number;
}

export interface LangRules {
  /**
   * Основа слова (слово уже в нижнем регистре, после fold): первые 5 букв, как у русского; у корейского — без частицы и
   * окончания стиля речи, первые два слога (koStem)
   */
  stemOf: (token: string) => string;
  /** Значимое слово — от стольких букв (корейские слова короче) */
  minWord: number;
  /** Есть ли заглавные буквы: без них имена по регистру не найти (корейский) — сверяем только словарь семьи и facts */
  cased: boolean;
  /** Служебные слова связок — не «новое содержание» (по основе) */
  connectives: ReadonlySet<string>;
  /** Связка голосом ведущего: «Now about school.», «Тепер про школу.», «Енді мектеп туралы айтайын», «이제 학교 이야기를 하겠다» */
  announce: RegExp;
  /** Группы слов родства: слова одной группы называют одного человека, заменять одно другим нельзя */
  kin: readonly (readonly KinForm[])[];
  /** Числительные словами (по основе): «годы и числа как сказаны». Пусто — проверки нет (пометка у языка) */
  numerals: readonly string[];
  /**
   * Л4a: числительные словами, которые по одному слову не узнать (корейский: «네 살», «이백 명», «사십일 년» — числительное
   * вместе со счётным словом). Возвращает их в одном виде («네살», «이백명»); есть функция — numeralDiff сверяет по ней.
   */
  numeralPhrases?: (text: string) => string[];
  /** Строка-заголовок лесенки предков от первого лица («Жеті атамды білемін:») */
  ladderHeader: RegExp;
  /** Первое лицо рассказчика — для связки между главами */
  firstPerson: RegExp;
  /** Служебные слова связки между главами (шире, чем connectives: местоимения, слова времени) */
  linkWords: ReadonlySet<string>;
  /** Голос составителя книги: «глава», «читатель», «расскажу» */
  editorVoice: RegExp;
  /** Обращение к детям и внукам — для «Наказа внукам» */
  address: RegExp;
}

const slice5 = (token: string) => token.slice(0, 5);

// Корейский: частица и окончание приклеены к слову, а стиль речи главы меняет окончание сказуемого («갔어요» → «갔다»,
// «있었어요» → «있는»). Снимаем одно самое длинное окончание с конца и берём первые два слога: «학교에서» → «학교»,
// «갔어요» / «갔다» → «갔», «있었어요» / «있는» → «있», «태어났어요» / «태어났다» → «태어». Существительное на тот же слог
// («바다») укоротится тоже — одинаково в историях и в главе, сверке это не мешает.
const KO_ENDINGS = (
  "습니다 었습니다 았습니다 였습니다 이었습니다 입니다 니다 었어요 았어요 였어요 어요 아요 여요 에요 예요 이에요 었다 았다 였다 이었다 는다 이다 다 요 었고 았고 였고 고 며 면서 지만 는데 은데 었는데 았는데 " +
  "었을 았을 었던 았던 던 는 은 을 를 이 가 에서 에게 한테 에 의 도 와 과 로 으로 만 까지 부터 처럼 보다 이랑 랑 하고"
)
  .split(/\s+/)
  .sort((a, b) => b.length - a.length);

export function koStem(token: string): string {
  const ending = KO_ENDINGS.find((e) => token.length > e.length && token.endsWith(e));
  return (ending ? token.slice(0, -ending.length) : token).slice(0, 2);
}

const stems = (words: string, stemOf: (t: string) => string): ReadonlySet<string> => new Set(words.split(/\s+/).filter(Boolean).map((w) => stemOf(fold(w))));
const kin = (...groups: (readonly [word: string, extra?: number])[][]): KinForm[][] =>
  groups.map((g) => g.map(([word, extra]) => ({ word, stem: fold(word), extra: extra ?? 0 })));

// ---------------- казахский ----------------

const KK_CONNECTIVES =
  "ал сосын содан кейін кейіннен одан тағы және бірақ сол сонда сондай сонымен кезде кезінде уақытта жылдары жылы есімде есіме еді екен болды болған болатын " +
  "менің біздің өзім өзіміз маған бізге мені бізді олар оның олардың осы мына бұл өте тек қана ғой алдымен бұрын қазір әлі де дейін үшін туралы";

// ---------------- корейский ----------------

// Стиль речи главы — 한다체 (решение 25.11): «저는 … 태어났어요» → «나는 … 태어났다». Поэтому «나 / 내 / 우리» и окончания
// сказуемого — не новое содержание; основа в два слога (태어, 살았, 지으) окончание стиля не задевает.
const KO_CONNECTIVES =
  "그리고 그런데 그래서 그러나 하지만 그래도 그러다가 그때 그때는 그때부터 그 뒤 뒤에 그다음 그다음에 다음에 그 후 후에 무렵 무렵에 또 또한 먼저 나중에 " +
  "나는 내가 나의 나를 나에게 내 우리 우리는 우리가 우리의 기억 기억나는 기억난다 것은 것이 것을 있었다 없었다 했다 이었다 였다 그렇게 이렇게 아주 매우 참 정말 때 때는 때에";

// ---------------- английский ----------------

const EN_CONNECTIVES =
  "and then after afterwards later before first also too only just very really still again once soon back when while where which that this these those there here " +
  "was were been being have had has would could used with from into about over them they their theirs our ours mine myself ourselves remember remembered recall " +
  "years year time times days called named lived came went made said told know knew thing things always never often sometimes what because though";

// ---------------- украинский ----------------

const UK_CONNECTIVES =
  "потім тоді коли після пізніше раніше спочатку спершу також теж тільки лише просто дуже були була було буде цей цього цьому цієї цих того тому тієї такий така такі " +
  "який яка які яких якого звали жили жила жив пам'ятаю пам'ятається ще досі колись якось роки років році рік часи часів мене мені нас нам наш наша наше наші " +
  "мій моя моє мої моєї моїх свій своя своє свої завжди ніколи часто інколи іноді через бо хоча";

// ---------------- турецкий (ТР3) ----------------

// Турецкий агглютинативный, как казахский: основа — первые 5 букв (slice5), окончания и аффиксы после апострофа
// («Ahmet'in») отрезает разбор на слова (апостроф — не буква). Регистр — fold(): «İ» → «i» до toLowerCase (иначе «i̇» с
// отдельной точкой рвёт слово); «I» → «i» (не «ı») — одинаково в историях и в главе, сверке не мешает.
const TR_CONNECTIVES =
  "ve sonra daha önce ondan sonra ama fakat ancak yine hep her bazen çok bu şu o bunlar onlar bizim benim onun onların bana bize beni bizi ben biz " +
  "zaman zamanlar yıl yıllar yılı yılında gün günler hatırlıyorum hatırlarım hatırımda aklımda vardı yoktu oldu olmuştu idi diye gibi kadar için ile " +
  "hem hiç hâlâ artık bile yani işte şey zaten tabii böyle öyle şöyle orada burada";

/** Числительные tr, которые берём только словом целиком: с окончанием они совпадают с другими словами (on → onu «его», altı → altında «под»). */
const TR_NUM_EXACT = new Set(["on", "altı", "yüz", "bin", "milyon"]);
/** Числительные tr, у которых окончание (kırk-ında, beş-i, üç-ü) числа не меняет: сверяем по корню. «bir» — ещё и «один какой-то», не берём. */
const TR_NUM_ROOTS = ["iki", "üç", "dört", "dörd", "beş", "yedi", "sekiz", "dokuz", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
/** Порядковые: ikinci, üçüncü, dördüncü, onuncu, altıncı, kırkıncı… */
const TR_ORDINAL = /^(iki|üç|dörd|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|yüz|bin)(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü)/u;

/**
 * ТР3: числительные словами в турецком тексте — по корню: «kırk birinde» → «kırk», «altmış beş yılında» → «altmış», «beş»,
 * «dördüncü» → «dört:sıra». Глава, где «kırk birinde» стало «1941'de», теряет «kırk» — это видно. Слова целиком — в
 * TR_NUM_EXACT, остальные — корень + любое окончание (до 6 букв).
 */
export function trNumeralPhrases(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.replace(/İ/g, "i").toLocaleLowerCase("tr").match(/[\p{L}]+/gu) ?? []) {
    const ord = raw.match(TR_ORDINAL);
    if (ord) {
      out.push(`${ord[1] === "dörd" ? "dört" : ord[1]}:sıra`);
      continue;
    }
    if (TR_NUM_EXACT.has(raw)) {
      out.push(raw);
      continue;
    }
    const root = TR_NUM_ROOTS.find((r) => raw.startsWith(r) && raw.length <= r.length + 6);
    // «yedi» — ещё и «съел»: «yedik», «yediler» — глагол; число — только слово целиком или с падежом
    if (root === "yedi" && raw !== "yedi" && !/^yedi(?:si|de|den|ye|yi|nin|şer)$/u.test(raw)) continue;
    if (root) out.push(root === "dörd" ? "dört" : root);
  }
  return out;
}

// Л4a (#1335): корейские числительные словами. Китайские («일 이 삼 … 십 백 천 만») — со своими счётными словами (년, 월, 세,
// 명, 원…), исконные («한 두 세 네 다섯 … 스무 서른») — со своими (살, 명, 번, 집, 칸…). Число и счётное слово — одна запись
// без пробела: «네 살이었어요» и «네 살이었다» дают «네살» — стиль речи главы (окончание сказуемого) её не меняет.
const KO_SINO_NUM = "[일이삼사오육칠팔구십백천만]{1,7}";
const KO_NATIVE_NUM = "(?:(?:열|스물|서른|마흔|쉰|예순|일흔|여든|아흔)?(?:한|두|세|석|네|넉|다섯|여섯|일곱|여덟|아홉)|열|스무|스물|서른|마흔|쉰|예순|일흔|여든|아흔)";
const KO_SINO_COUNTER = "(?:년대|년|개월|월|일|세|명|원|학년|주일|킬로|루블|톤|층)";
const KO_NATIVE_COUNTER = "(?:살|명|사람|번째|번|개|대|칸|집|달|해|권|시간|시|식구|마리|그루|줌|째|가지|차례|남매|형제|자매|말|되|가마니|가마|켤레|벌|채|척|포기|송이|끼|잔|병|쌍)";
const KO_NUM_PHRASE = new RegExp(`(?<![가-힣])(?:(${KO_SINO_NUM})(\\s?)(${KO_SINO_COUNTER})|(${KO_NATIVE_NUM})(\\s?)(${KO_NATIVE_COUNTER}))`, "gu");
/** Исконные числительные, которые ни с чем не спутать и без счётного слова: «다섯이었다», «스물에 시집갔다» */
const KO_BARE_NUM = /(?<![가-힣])(다섯|여섯|일곱|여덟|아홉|스물|서른|마흔|예순|일흔|여든|아흔)/gu;
/** Односложное китайское числительное слитно со счётным словом — число только здесь: «이년», «사월», «삼개월», «육학년» («사명», «구세», «만일» — слова) */
const KO_SINO_GLUED = new Set(["년", "월", "개월", "학년"]);
/** «이» перед словом — чаще «этот» («이 일», «이 세상», «이 층»): числом считаем только с этими счётными словами */
const KO_I_COUNTERS = new Set(["년", "년대", "월", "개월", "학년", "명", "원", "주일", "킬로", "루블", "톤"]);
/** Слитные слова, похожие на исконное числительное со счётным словом: «세대» — поколение, «한말», «한시» */
const KO_NOT_NUMERAL = new Set(["세대", "한말", "한시"]);

export function koNumeralPhrases(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(KO_NUM_PHRASE)) {
    if (m[1]) {
      const [num, glued, counter] = [m[1], !m[2], m[3]!];
      if (num.length === 1 && glued && !KO_SINO_GLUED.has(counter)) continue;
      if (num === "이" && !KO_I_COUNTERS.has(counter)) continue;
      out.push(`${num}${counter}`);
    } else {
      const [num, glued, counter] = [m[4]!, !m[5], m[6]!];
      if (glued && KO_NOT_NUMERAL.has(`${num}${counter}`)) continue;
      out.push(`${num}${counter}`);
    }
  }
  for (const m of text.matchAll(KO_BARE_NUM)) out.push(m[1]!);
  return out;
}

export const LANG_RULES: Record<RuleLang, LangRules> = {
  kk: {
    stemOf: slice5,
    minWord: 4,
    cased: true,
    connectives: stems(KK_CONNECTIVES, slice5),
    announce: /^(?:ал\s+)?енді\s+(?:[\p{L}-]+\s+){1,4}(?:туралы|жайында|жайлы|жөнінде)(?:\s|[.:—–,]|$)|^(?:[\p{L}-]+\s+){1,3}(?:туралы|жайында|жайлы|жөнінде)\s+айт(?:айын|амын|ып\s+берейін)/iu,
    kin: kin(
      [["апа", 5], ["ана", 5], ["шеше", 5], ["мама", 3]],
      [["әке", 5], ["көке", 5], ["папа", 3]],
      [["әже", 5]],
      [["ата", 5], ["атай", 4]],
    ),
    // «бір» (ещё и «один какой-то») и «жүз» (ещё и «лицо») многозначны — не берём. Л4a: «үш», «он», «мың» — только словом
    // целиком (короткие сверяются без окончаний); порядковые и собирательные — «екінші», «үшінші», «екеуміз», «алтауы»
    numerals: ["екі", "үш", "төрт", "бес", "алты", "жеті", "сегіз", "тоғыз", "он", "жиырма", "отыз", "қырық", "елу", "алпыс", "жетпіс", "сексен", "тоқсан", "мың", "бірінш", "екінш", "үшінш", "оныншы", "екеу", "үшеу", "алтау", "жетеу"].map((w) => fold(w)),
    ladderHeader: /(?<![\p{L}])(мен|менің|есімде|білемін|жаттап)(?![\p{L}])/iu,
    firstPerson: /(?<![\p{L}])(мен|менің|маған|мені|біз|біздің|бізге|бізді|өзім|өзіміз)(?![\p{L}])|[\p{L}]{2,}(?:дым|дім|тым|тім|дық|дік|тық|тік)(?![\p{L}])/iu,
    linkWords: stems(`${KK_CONNECTIVES} солай осылай сөйтіп басталды өтті келді кейінгі өмір өмірім өмірде жылдар кез заман сол жерде сол үйден`, slice5),
    editorVoice: /(?<![\p{L}])(тарау\p{L}*|бөлім\p{L}*|оқырман\p{L}*|кітап\p{L}*|айтайын|айтып\s+берейін|әңгімелейін)(?![\p{L}])/iu,
    address: /(?<![\p{L}])(балаларым|немерелерім|қарақтарым|қарағым|шөберелерім|ұрпағым)(?![\p{L}])|(?<![\p{L}])(?:[\p{L}]{2,}(?:ңдар|ңдер|ңыздар|ңіздер)|[\p{L}]{4,}(?:па|пе|ба|бе|ма|ме))(?![\p{L}])/iu,
  },
  ko: {
    stemOf: koStem,
    minWord: 2,
    cased: false,
    connectives: stems(KO_CONNECTIVES, koStem),
    announce:
      /^(?:이제|다음은|다음으로|이번에는)\s*[^.!?]{0,30}(?:이야기를?\s*(?:하겠다|해\s*보겠다|하자면|해\s*보자|하려고\s*한다|이다)|에\s*대해(?:서)?\s*(?:말하겠다|이야기하겠다|말하자면))|^[^.!?]{0,30}에\s*대해(?:서)?\s*말하자면/u,
    // частицы приклеены к слову (어머니는, 어머니가) — допускаем хвост; «할아버지» не начинается с «아버지»
    kin: kin(
      // Л4a: «마마», «어마이», «오마이» — мать на корё мар (персонаж oksun-ko): слово семьи не «нормализуется» в «어머니» / «오마니»
      [["어머니", 4], ["엄마", 4], ["어머님", 4], ["오마니", 4], ["어무이", 4], ["마마", 4], ["어마이", 4], ["오마이", 4]],
      [["아버지", 4], ["아빠", 4], ["아버님", 4], ["아바이", 4], ["아부지", 4]],
      [["할머니", 4], ["할매", 4], ["할머님", 4], ["할마이", 4]],
      [["할아버지", 4], ["할배", 4], ["할아버님", 4], ["할아바이", 4]],
    ),
    // Односложные «이», «사», «오», «일» совпадают с частицами и обычными словами, а составные («사십일 년») пишутся слитно —
    // списком слов корейские числительные не сверить. Л4a (#1335): сверяем числительное вместе со счётным словом
    // (koNumeralPhrases: «네 살», «이백 명», «사십일 년») и однозначные исконные слова («다섯», «스물»).
    numerals: [],
    numeralPhrases: koNumeralPhrases,
    ladderHeader: /(나는|내가|기억|안다|외운다|외우고)/u,
    firstPerson: /(?<![\p{L}])(나는|내가|나의|나를|나에게|나도|내|우리|우리는|우리가|우리의|저는|제가|저희)(?![가-힣])|(?<![\p{L}])(나|우리)(?=[는가의를도와])/u,
    linkWords: stems(`${KO_CONNECTIVES} 그렇게 그곳에서 그 집에서 거기서 시작되었다 시작됐다 지나갔다 지났다 자랐다 살았다 떠났다 왔다 갔다 되었다 됐다 시절 세월 삶 인생 해 년`, koStem),
    editorVoice: /(이\s*장|다음\s*장|독자|이\s*책|이야기하겠다|말하겠다|말해\s*보겠다|넘어가)/u,
    address: /(얘들아|손주들아|손자들아|아이들아|애들아|내\s*새끼들)|[가-힣]{1,}(?:해라|하거라|마라|말아라|[아어]라|거라|너라)(?![가-힣])/u,
  },
  en: {
    stemOf: slice5,
    minWord: 4,
    cased: true,
    connectives: stems(EN_CONNECTIVES, slice5),
    announce:
      /^(?:and\s+|so\s+)?now,?\s+(?:about|on\s+to|for|let\s+me\s+tell\s+you\s+about|i(?:'ll|\s+will)\s+tell\s+you\s+about|i\s+want\s+to\s+talk\s+about)\s|^(?:as\s+for|as\s+to|moving\s+on\s+to|let'?s\s+(?:move\s+on|turn|talk)|turning\s+to|speaking\s+of|next,?\s+(?:about|up)|when\s+it\s+comes\s+to)\s/iu,
    // английское слово не склоняется: само слово и множественное число («mums»)
    kin: kin(
      // Л4a: «Mam», «Mammy», «Da» — Hiberno-English (персонаж james-en): слово говора не «нормализуется» в «Mum» / «Dad»
      [["mum", 1], ["mom", 1], ["mother", 1], ["mama", 1], ["mamma", 1], ["ma", 0], ["mummy", 0], ["mommy", 0], ["mam", 1], ["mammy", 0]],
      [["dad", 1], ["father", 1], ["papa", 1], ["pa", 0], ["daddy", 0], ["pop", 0], ["da", 0]],
      [["grandma", 1], ["granny", 0], ["grandmother", 1], ["nana", 1], ["gran", 0], ["nan", 0]],
      [["grandpa", 1], ["grandfather", 1], ["granddad", 1], ["grandad", 1], ["gramps", 0]],
    ),
    // «one», «first», «second» — ещё и обычные слова связки («one day», «first we…»): не берём
    numerals: ["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirt", "fourt", "fift", "sixt", "sevent", "ninet", "twent", "forty", "forti", "hundred", "thousand", "third", "ninth", "tenth", "twelf", "million", "dozen"],
    ladderHeader: /(?<![\p{L}])(I|my|remember|know)(?![\p{L}])/u,
    firstPerson: /(?<![\p{L}])(I|me|my|mine|myself|we|us|our|ours)(?![\p{L}])/iu,
    linkWords: stems(`${EN_CONNECTIVES} began begun started start passed went came grew grown left stayed life lives childhood school house home place town city next till until since during through`, slice5),
    editorVoice: /(?<![\p{L}])(chapter|section|reader|readers|book|i(?:'ll|\s+will)\s+tell|let\s+me\s+tell|let'?s\s+(?:move|turn|talk)|moving\s+on)(?![\p{L}])/iu,
    address:
      /(?<![\p{L}])(my\s+dears?|grandchildren|grandkids|kids|children|little\s+ones|all\s+of\s+you)(?![\p{L}])|(?:^|[.!;,—–]\s*)(?:always\s+|never\s+|please\s+|do\s+not\s+|don'?t\s+)?(?:remember|keep|look\s+after|take\s+care|be\s+kind|be\s+good|love|stay|hold|learn|forget|respect|help|cherish|stick)(?![\p{L}])/iu,
  },
  uk: {
    stemOf: slice5,
    minWord: 4,
    cased: true,
    connectives: stems(UK_CONNECTIVES, slice5),
    announce: /^(?:а\s+)?(?:тепер|далі)\s+(?:розповім\s+|розкажу\s+|скажу\s+)?(?:про|о|об)\s|^(?:далі\s*[—–-]\s*про|перейдемо\s+до|поговоримо\s+про|що\s+стосується|щодо)\s/iu,
    kin: kin(
      [["мам", 3], ["мат", 4], ["неньк", 3], ["матус", 3]],
      [["тат", 3], ["татк", 3], ["батьк", 3], ["пап", 3]],
      [["баб", 2], ["бабус", 3], ["бабц", 3], ["бабун", 3], ["бабушк", 3]],
      [["дід", 3], ["дідус", 4], ["дідун", 3], ["дедушк", 3]],
    ),
    // «один», «перший», «другий» — ещё и обычные слова связки («одного разу», «друг»): не берём
    // Л4a: «два / дві / три / сім» — только словом целиком; косвенные формы — «двох», «двома», «трьох», «трьома», «сьомому»;
    // апостроф при сверке снимается (numeralTokens): «п'ять» → «пять», «дев'ятого» → «девятого»
    numerals: ["два", "дві", "двох", "двома", "три", "трьох", "трьома", "чотир", "пять", "пяти", "пято", "пятий", "шіст", "шост", "сім", "сьом", "вісім", "восьм", "девят", "десят", "дцят", "сорок", "сорков", "сот", "тисяч", "третій", "третьо", "четверт"].map((w) => fold(w)),
    ladderHeader: /(?<![\p{L}])(я|мені|пам['’ʼ]ятаю|знаю)(?![\p{L}])/iu,
    firstPerson: /(?<![\p{L}'’ʼ])(я|мені|мене|мною|ми|нас|нам|нами|мій|моя|моє|мої|мого|моєї|моїх|моїм|мою|наш|наша|наше|наші|нашого|нашої|наших|нашим|нашу)(?![\p{L}'’ʼ])/iu,
    linkWords: stems(`${UK_CONNECTIVES} тепер далі вже от так там тут туди звідти почалася почалося почався минуло минули минула прийшло прийшла виросла виріс виросли життя життям дитинство школа хата дім`, slice5),
    editorVoice: /(?<![\p{L}])(розділ\p{L}*|глав[аиіу]|читач\p{L}*|книг[аиіу]|книжк\p{L}*|розповім|розкажу|поговоримо|перейдемо)(?![\p{L}])/iu,
    address: /(?<![\p{L}])(онук[иів]{0,2}|онуки|онуч\p{L}*|внуки|діти\s+мої|діточки|дітки|правнуки)(?![\p{L}])|(?<![\p{L}])[\p{L}]{2,}(?:йте|йтеся|іть|іться|ьте|ьтеся|айте|яйте)(?![\p{L}])/iu,
  },
  // ТР3: турецкий. Регулярки с флагом i не сводят İ ↔ i и I ↔ ı — где слово может начинать фразу, обе формы явно.
  tr: {
    stemOf: slice5,
    minWord: 4,
    cased: true,
    connectives: stems(TR_CONNECTIVES, slice5),
    // «Şimdi okuldan bahsedeyim.», «Şimdi de işimi anlatayım.», «Okula gelince, …», «Gelelim çocuklara.», «Sırada düğün var.»
    announce:
      /^(?:ve\s+|peki\s+)?[şŞ]imdi(?:\s+de)?\s+(?:[\p{L}'’-]+\s+){0,4}(?:anlatay[ıI]m|bahsedeyim|s[öÖ]yleyeyim|ge[çÇ]elim|gelelim|ge[çÇ]eyim)|^(?:[\p{L}'’-]+\s+){0,3}[\p{L}'’-]+(?:a|e|ya|ye)\s+gelince(?:\s|[,.:—–]|$)|^(?:gelelim|ge[çÇ]elim|s[ıI]rada|s[ıI]ra\s+geldi)\s|^(?:[\p{L}'’-]+\s+){1,3}(?:hakk[ıI]nda|konusunda)\s+(?:anlatay[ıI]m|bahsedeyim|konu[şŞ]al[ıI]m)/iu,
    // слова одной группы — один человек (или старшинство одной ветви): «annem» не становится «anam» или «validem»,
    // «abim» — «ağabeyim» или «kardeşim», «amca» (брат отца) — «dayı» (брат матери). «hala» не берём: без знака это ещё и «всё ещё».
    kin: kin(
      [["anne", 6], ["ana", 3], ["valide", 3]],
      [["baba", 5], ["peder", 3]],
      [["babaanne", 4], ["anneanne", 4], ["nine", 5], ["nene", 4], ["büyükanne", 4]],
      [["dede", 5], ["büyükbaba", 4]],
      [["abi", 4], ["ağabey", 4], ["abla", 4], ["kardeş", 5], ["bacı", 4]],
      [["amca", 4], ["dayı", 4], ["teyze", 4]],
    ),
    // числительные — по корню (trNumeralPhrases), список не нужен
    numerals: [],
    numeralPhrases: trNumeralPhrases,
    ladderHeader: /(?<![\p{L}])(ben|benim|biliyorum|bilirim|hat[ıI]rl[ıI]yorum|sayay[ıI]m|sayar[ıI]m|ezbere)(?![\p{L}])/iu,
    firstPerson:
      /(?<![\p{L}])(ben|beni|bana|benim|bende|benden|biz|bizi|bize|bizim|bizde|bizden|kendim|kendimiz)(?![\p{L}])|[\p{L}]{2,}(?:d[ıI]m|dim|dum|düm|t[ıI]m|tim|tum|d[ıI]k|dik|duk|dük|t[ıI]k|tik|tuk|tük|yordum|yorduk|m[ıI][şŞ]t[ıI]m|mi[şŞ]tim)(?![\p{L}])/iu,
    linkWords: stems(`${TR_CONNECTIVES} başladı geçti geldi büyüdü yaşadık hayat hayatım çocukluk okul ev köy şehir oradan yıllar sonra ilk`, slice5),
    editorVoice: /(?<![\p{L}])(b[öÖ]l[üÜ]m\p{L}*|okuyucu\p{L}*|okur(?:lar)?\p{L}*|kitap\p{L}*|anlatay[ıI]m|bahsedeyim|anlataca[ğĞ][ıI]m|ge[çÇ]elim|gelelim)(?![\p{L}])/iu,
    // обращение к внукам и детям; наставление во множественном «Siz» («unutmayın», «koruyun», «birbirinizi sevin»)
    address:
      /(?<![\p{L}])(torunlar[ıI]m\p{L}*|torunum|[çÇ]ocuklar[ıI]m\p{L}*|evlatlar[ıI]m\p{L}*|yavrular[ıI]m|canlar[ıI]m|kuzular[ıI]m|birbirinizi|birbirinize)(?![\p{L}])|(?<![\p{L}])[\p{L}]{2,}(?:may[ıI]n|meyin|may[ıI]n[ıI]z|meyiniz)(?![\p{L}])|(?<![\p{L}])(?:koruyun|sevin|okuyun|[çÇ]al[ıI][şŞ][ıI]n|hat[ıI]rlay[ıI]n|olun|ya[şŞ]ay[ıI]n|sahip\s+[çÇ][ıI]k[ıI]n|sayg[ıI]\s+g[öÖ]sterin|yard[ıI]m\s+edin|unutmay[ıI]n)(?![\p{L}])/iu,
  },
};

/** Правила языка: null — русский (его правила живут в checks.ts и link.ts, как до Л2b-2). */
export const rulesOf = (lang: ChapterLang | string | undefined): LangRules | null => (lang && lang !== "ru" && isChapterLang(lang) ? LANG_RULES[lang as RuleLang] : null);

const foldedTokens = (s: string): string[] => fold(s).match(/[\p{L}\p{N}]+/gu) ?? [];

/** К какому слову родства относится слово текста: сначала длинные основы («бабц» раньше «баб»). */
function kinFormOf(token: string, group: readonly KinForm[]): KinForm | undefined {
  return [...group].sort((a, b) => b.stem.length - a.stem.length).find((f) => token.startsWith(f.stem) && token.length <= f.stem.length + f.extra);
}

/**
 * «Родство как сказано»: слово родства, которое появилось в главе, хотя рассказчик его не говорил, — при том, что
 * другое слово о том же человеке в историях есть («апам» → «анам», «Mum» → «Mother», «어머니» → «엄마», «тато» →
 * «батько»). Аналог русской проверки «көке → папа». Возвращает слова, как они названы в правилах языка.
 */
export function kinSwaps(sourceText: string, chapterText: string, rules: LangRules): string[] {
  const src = foldedTokens(sourceText);
  const ch = foldedTokens(chapterText);
  const out: string[] = [];
  for (const group of rules.kin) {
    const count = (toks: string[]) => {
      const n = new Map<string, number>();
      for (const t of toks) {
        const f = kinFormOf(t, group);
        if (f) n.set(f.word, (n.get(f.word) ?? 0) + 1);
      }
      return n;
    };
    const [said, got] = [count(src), count(ch)];
    if (!said.size) continue;
    for (const word of got.keys()) if (!said.has(word)) out.push(word);
  }
  return out;
}

const isNumeral = (token: string, rules: LangRules) => rules.numerals.some((n) => (n.length <= 3 ? token === n : token.includes(n) && token.length <= n.length + 6));

/** Слова для сверки числительных: апостроф внутри слова снимается («п'ятдесят» → «пятдесят», «дев'ять» → «девять»). */
const numeralTokens = (s: string): string[] => fold(s).replace(/(?<=\p{L})['’ʼ`](?=\p{L})/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * «Числа как сказаны» словами: числительные историй, которых нет в главе (lost), и числительные главы, которых нет в
 * историях (extra). Сверка по основе; слово, похожее на числительное («бесік» рядом с «бес»), тоже должно быть в главе —
 * это не ошибка: глава переносит слова рассказчика. Язык без списка числительных — пустой ответ.
 * Л4a: у языка с numeralPhrases (корейский) сверяются записи «числительное + счётное слово» целиком.
 */
export function numeralDiff(sourceText: string, chapterText: string, rules: LangRules): { lost: string[]; extra: string[] } {
  if (rules.numeralPhrases) {
    const [src, ch] = [new Set(rules.numeralPhrases(sourceText)), new Set(rules.numeralPhrases(chapterText))];
    return { lost: [...src].filter((x) => !ch.has(x)), extra: [...ch].filter((x) => !src.has(x)) };
  }
  if (!rules.numerals.length) return { lost: [], extra: [] };
  const key = rules.stemOf;
  const pick = (text: string) => numeralTokens(text).filter((t) => isNumeral(t, rules));
  const [src, ch] = [pick(sourceText), pick(chapterText)];
  const [srcKeys, chKeys] = [new Set(src.map(key)), new Set(ch.map(key))];
  return { lost: [...new Set(src.filter((t) => !chKeys.has(key(t))))], extra: [...new Set(ch.filter((t) => !srcKeys.has(key(t))))] };
}

/** Л4a: слова родства рассказчика (по правилам языка), которых нет в тексте: «마마» сказано — «마마» должно остаться. */
export function kinLost(sourceText: string, text: string, rules: LangRules): string[] {
  const forms = (s: string) => {
    const out = new Set<string>();
    for (const t of foldedTokens(s)) for (const group of rules.kin) {
      const f = kinFormOf(t, group);
      if (f) out.add(f.word);
    }
    return out;
  };
  const have = forms(text);
  return [...forms(sourceText)].filter((w) => !have.has(w));
}

// ---------------- письмо: слова другим письмом ----------------

type Script = "latin" | "cyrillic" | "hangul";
const SCRIPT_RE: Record<Script, RegExp> = { latin: /[a-z]/i, cyrillic: /[\u0400-\u04ff]/, hangul: /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/ };
const SCRIPT_RU: Record<Script, string> = { latin: "латиница", cyrillic: "кириллица", hangul: "хангыль" };
const scriptsOf = (s: string): Script[] => (Object.keys(SCRIPT_RE) as Script[]).filter((k) => SCRIPT_RE[k].test(s));

/**
 * Л4a: слова текста, написанные письмом, которого у рассказчика нет вовсе (кириллица в корейском или английском рассказе:
 * «омани» на месте «마마», русская фраза на месте английского ответа), и слова из двух писем сразу («오мани»), которых
 * рассказчик не говорил. Так выглядит «нормализация» слова семьи и перевод куска рассказа. Письмо, которое в словах
 * рассказчика есть (русское «колхоз» в казахской речи, «kolkhoz» латиницей), — не в счёт. Возвращает «слово (письмо)».
 */
export function foreignScriptWords(sourceText: string, text: string): string[] {
  const known = new Set(scriptsOf(sourceText));
  const said = new Set(sourceText.toLowerCase().match(/[\p{L}]+/gu) ?? []);
  const out = new Set<string>();
  for (const w of text.match(/[\p{L}]+/gu) ?? []) {
    const own = scriptsOf(w);
    const alien = own.find((k) => !known.has(k));
    if (alien) out.add(`${w} (${SCRIPT_RU[alien]})`);
    else if (own.length > 1 && !said.has(w.toLowerCase())) out.add(`${w} (смешанное письмо)`);
  }
  return [...out];
}

/** Союз между именами в facts истории: «Ербол и Гүлнар», «Ербол және Гүлнар», «Tom and Mary», «Іван та Марія», «영희와 철수». */
export const FACT_SPLIT = /\s+(?:и|і|й|та|және|мен|бен|пен|and|ve|ile|및)\s+|(?<=[가-힣])(?:와|과|하고)\s+|,|\/|·/u;

const DIGIT_YEAR = /(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g;

/**
 * Годы цифрами — на любом языке. Л2b-2: годы СЛОВАМИ («в сорок третьем» = 1943) умеет читать только русский разбор
 * (lib/pipeline/years.ts); у остальных языков год словами сверяется как слова (numeralDiff и «нет новых слов»), а не как число.
 */
export function digitYears(text: string): Set<number> {
  return new Set([...text.matchAll(DIGIT_YEAR)].map((m) => Number(m[1])));
}

// ---------------- корейский: стиль речи главы ----------------

const KO_POLITE_END = /(?:요|니다|니까|세요|시오|죠)[.!?…~]*$/u;
const KO_QUOTED = /"[^"]*"|“[^”]*”|'[^']*'|‘[^’]*’|「[^」]*」|『[^』]*』/gu;

/**
 * Стиль речи корейской главы (решение 25.11): повествование — 한다체. Возвращает фразы, которые кончаются вежливым
 * окончанием 해요체 / 합쇼체 («태어났어요.», «살았습니다.») — модель оставила окончание рассказчика. Прямая речь в кавычках не
 * в счёт; обращение к внукам (해라체: «잊지 마라») вежливым окончанием не кончается.
 */
export function koPoliteSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((x) => x.trim())
    .filter((x) => /[가-힣]/.test(x))
    .filter((x) => KO_POLITE_END.test(x.replace(KO_QUOTED, " ").trim()));
}

const KO_HUMBLE = /(?<![가-힣])(저는|제가|저의|저를|저도|저에게|저한테|저희)(?![가-힣])/gu;

/** Вежливое «저 / 제 / 저희» в повествовании корейской главы (вне прямой речи): в 한다체 рассказчик — «나 / 내 / 우리». */
export function koHumblePronouns(text: string): string[] {
  return [...text.replace(KO_QUOTED, " ").matchAll(KO_HUMBLE)].map((m) => m[1]!);
}

/** Пометка «не разобрали слово» — на языках рассказа (расшифровка ставит русскую; модель может её перевести). */
export const UNCLEAR_ANY = /\[\s*(неразборчиво|нерозбірливо|түсініксіз|анық\s+емес|inaudible|unclear|unintelligible|알아들을\s*수\s*없음|잘\s*안\s*들림|anlaşılmıyor|anlaşılmayan|anlaşılamadı|duyulmuyor)[^\]]*\]/i;
