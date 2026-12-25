// Волна 5, чат E (#452, флаг book_assembler + подфлаг family_recipe): вставка «Рецепт семьи».
// Решения Данила 02.12: рецепт — из истории с блюдом (обычно «Традиции и кухня»): ингредиенты и шаги СЛОВАМИ РАССКАЗЧИКА,
// без выдумок; печатается на той же странице или развороте, что глава с блюдом; до двух рецептов в книге; рецепта в
// историях нет — блока нет. Перевод — на странице второго языка (lib/book/level/recipe-run.ts).
//
// Выбор — КОДОМ, без ИИ (как «Наказ внукам» и «Слова нашей семьи»):
//   • шаг — целое предложение истории, дословно (знак в знак), в котором есть слово готовки («месила», «варили», «тушила»)
//     или названы хотя бы два продукта;
//   • рецепт — только там, где рассказывают, как готовили: ответ на вопрос о рецепте или слова готовки рядом с продуктами (#2015);
//   • ингредиент — слово рассказчика из списка продуктов; печатается в начальной форме ТОГО ЖЕ слова («лапшу» → «лапша»),
//     уменьшительное остаётся уменьшительным («огурчик»); слова, которого рассказчик не говорил, в карточке быть не может;
//   • блюдо и «кто готовил» — как сказано в истории.
// Проверка кодом (recipeOutside) — отдельной функцией, а не тем же проходом: каждое слово карточки должно стоять в тексте
// истории (шаг — подстрокой, остальное — словом в любой его форме). Не прошёл — рецепт не показываем нигде.
// Чистые функции, без сервера: их читают страница семьи, страница книги, PDF, админка, ОТК и тесты.
import { sha256, stableStringify } from "@/lib/ai/util";
import { capitalIn } from "@/lib/i18n/case";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import type { BookLang, LifeBlock } from "@/lib/types";
import type { AssembleLang } from "../assemble/lang-rules";
import { fold, splitParagraphs, splitSentences } from "../assemble/metrics";
import { isKinWord } from "../assemble/source";
import { nativeLexicon } from "./recipe-native";

export const RECIPE_MAX: number = OTK_THRESHOLDS.recipe.max;
export const RECIPE_MAX_STEPS: number = OTK_THRESHOLDS.recipe.maxSteps;
export const RECIPE_MAX_INGREDIENTS: number = OTK_THRESHOLDS.recipe.maxIngredients;
export const RECIPE_MIN_INGREDIENTS: number = OTK_THRESHOLDS.recipe.minIngredients;
/** Шаг длиннее стольких слов — уже рассказ, а не шаг: в карточку не идёт. */
const STEP_MAX_WORDS: number = OTK_THRESHOLDS.recipe.stepMaxWords;

/** Версия правил выбора: меняется — сохранённые переводы рецептов считаются устаревшими. */
export const RECIPE_VERSION = 1;

/** Заголовок вставки на языках книги (ko / kk — на вычитку носителю, как остальные подписи книги). */
export const RECIPE_TITLE: Readonly<Record<BookLang, string>> = { ru: "Рецепт нашей семьи", ko: "우리 집 요리법", kk: "Біздің отбасымыздың рецепті", en: "Our family recipe", uk: "Рецепт нашої родини", tr: "Ailemizin tarifi" };
/** Д8b: заголовок раздела «Рецепты нашей семьи» (рецепты блока) на языках книги — ko / kk на вычитку носителю. */
export const RECIPES_TITLE: Readonly<Record<BookLang, string>> = { ru: "Рецепты нашей семьи", ko: "우리 집 요리법", kk: "Біздің отбасымыздың рецепттері", en: "Our family recipes", uk: "Рецепти нашої родини", tr: "Ailemizin tarifleri" };
/** Подписи карточки на языках книги. */
export const RECIPE_LABELS: Readonly<Record<BookLang, { cook: string; need: string; steps: string; said: string }>> = {
  ru: { cook: "Кто готовил", need: "Что нужно", steps: "Как готовили", said: "Словами рассказчика, как в рассказе" },
  ko: { cook: "만든 사람", need: "재료", steps: "만드는 법", said: "이야기 속 말 그대로" },
  kk: { cook: "Кім дайындаған", need: "Не керек", steps: "Қалай дайындаған", said: "Әңгімедегі сөздермен" },
  en: { cook: "Who cooked it", need: "What you need", steps: "How it was made", said: "In the storyteller's own words" },
  uk: { cook: "Хто готував", need: "Що потрібно", steps: "Як готували", said: "Словами оповідача, як у розповіді" },
  tr: { cook: "Kim pişirdi", need: "Malzemeler", steps: "Nasıl yapılırdı", said: "Anlatanın kendi sözleriyle, hikâyedeki gibi" },
};

export interface RecipeStory {
  id: string;
  block: LifeBlock | null;
  /** Вопрос банка, на который отвечает история (stories.question_id) */
  questionId?: string | null;
  title: string | null;
  /** Текст истории после редактора (text_ru) */
  text: string;
  /** Л6a (#1382, флаг book_any_lang): язык текста — история на языке рассказа (kk / ko / en / uk); нет — русский */
  lang?: BookLang;
}

export interface FamilyRecipe {
  storyId: string;
  block: LifeBlock | null;
  /** Заголовок истории, из которой рецепт */
  storyTitle: string | null;
  /** Блюдо — как его называют в семье (слово рассказчика); не названо — null */
  dish: string | null;
  /** Кто готовил — как сказал рассказчик («омани», «бабка Пелагея»); не ясно — null */
  cook: string | null;
  /** Продукты в порядке рассказа, начальная форма слова рассказчика */
  ingredients: string[];
  /** Шаги — предложения истории дословно, в порядке рассказа */
  steps: string[];
  /** Л6a (#1382): язык слов карточки — рецепт из истории на языке рассказа; нет — русский. ТР3: правила tr — recipe-native.ts (тип — из lang-rules) */
  lang?: AssembleLang;
}

// ---------------- слова: формы без ИИ ----------------

const squeeze = (s: string) => s.replace(/\s+/g, " ").trim();
// ТР3: fold («İ».toLowerCase() → «i» + U+0307) оставлял точку отдельным знаком, и «İçli» делилось на два слова; у других
// языков U+0307 в тексте нет — для них ничего не меняется
const wordsOf = (s: string) => fold(s).replace(/\u0307/gu, "").match(/[\p{L}]+/gu) ?? [];

/** Падежные окончания существительного по последней букве начальной формы (после fold: ё → е). */
function nounForms(base: string): string[] {
  const b = fold(base);
  const last = b.at(-1)!;
  const stem = b.slice(0, -1);
  if (last === "а") return ["а", "ы", "и", "е", "у", "ой", "ою", "", "ам", "ами", "ах", "ек", "ок"].map((e) => stem + e);
  if (last === "я") return ["я", "и", "е", "ю", "ей", "ею", "й", "ь", "ям", "ями", "ях"].map((e) => stem + e);
  if (last === "ь") return ["ь", "я", "и", "ю", "ью", "ем", "е", "ей", "ям", "ями", "ях"].map((e) => stem + e);
  if (last === "о") return ["о", "а", "у", "ом", "е", "", "ам", "ами", "ах", "и", "ов"].map((e) => stem + e);
  if (last === "е") return ["е", "я", "ю", "ем", "и", "й", "ям", "ями", "ях"].map((e) => stem + e);
  if (last === "й") return ["й", "я", "ю", "ем", "е", "и", "ев", "ям", "ями", "ях"].map((e) => stem + e);
  if (last === "ы" || last === "и") return [last, "", "ов", "ей", "ам", "ям", "ами", "ями", "ах", "ях"].map((e) => stem + e); // мн. число: «пельмени»
  // согласная: «рис», «лук», «айран»
  return ["", "а", "у", "ом", "ем", "е", "ы", "и", "ов", "ей", "ам", "ами", "ах"].map((e) => b + e);
}

const ADJ_ENDINGS = ["ый", "ий", "ой", "ая", "яя", "ое", "ее", "ого", "его", "ому", "ему", "ым", "им", "ом", "ем", "ую", "юю", "ей", "ые", "ие", "ых", "их", "ыми", "ими"];
const adjForms = (base: string): string[] => {
  const b = fold(base);
  const stem = b.slice(0, -2);
  return ADJ_ENDINGS.map((e) => stem + e);
};

export interface Term {
  /** Как печатаем: начальная форма */
  base: string;
  /** Слова названия; у каждого — набор форм (после fold) */
  parts: Set<string>[];
}

/**
 * Термин из записи: «лапша» · «соевый соус» (прилагательное + существительное) · «огурец|огурц» (после «|» — вторая
 * основа: беглая гласная) · «кукси!» (не склоняется).
 */
function term(entry: string): Term {
  const exact = entry.endsWith("!");
  const [name, ...alts] = entry.replace(/!$/, "").split("|");
  const words = name!.split(" ");
  const parts = words.map((w, i) => {
    if (exact) return new Set([fold(w)]);
    const adjective = i < words.length - 1 && /(ый|ий|ой|ая|яя|ое|ее)$/.test(fold(w));
    const forms = new Set(adjective ? adjForms(w) : nounForms(w));
    // вторая основа — только у последнего слова: «огурц» + окончания согласной основы
    if (i === words.length - 1) for (const alt of alts) for (const f of nounForms(alt)) forms.add(f);
    return forms;
  });
  return { base: name!, parts };
}

/**
 * Продукты. Только то, что кладут в блюдо; общие слова («еда», «продукты») и посуда сюда не входят. Уменьшительные —
 * отдельными словами: рассказчик сказал «огурчик» — в карточке «огурчик».
 */
const FOOD_WORDS = [
  "соевый соус", "растительное масло", "сливочное масло", "топлёное масло", "подсолнечное масло", "квашеная капуста", "красный перец", "чёрный перец", "острый перец",
  "лавровый лист", "рисовая мука", "сушёные яблоки", "луковая шелуха", "курдючный жир", "конина", "баранина", "говядина", "свинина", "курица|куриц",
  "мука", "вода", "соль", "сахар", "масло", "жир", "сало", "мясо", "рыба", "молоко", "айран", "кефир", "сметана", "сливки", "творог", "сыр", "қаймақ", "каймак",
  "құрт", "курт", "қазы", "казы", "яйцо|яиц", "яичко", "дрожжи|дрожж", "закваска", "тесто", "лапша", "рис", "пшено", "пшеница", "ячмень|ячмен", "гречка", "крупа",
  "картошка", "картофель|картофел", "лук", "лучок|лучк", "чеснок", "чесночок|чесночк", "морковь|морков", "морковка", "капуста", "свёкла", "свеколка", "редька", "тыква",
  "огурец|огурц", "огурчик", "помидор", "перец|перц", "баклажан", "кабачок|кабачк", "фасоль|фасол", "горох", "соя", "кунжут", "папоротник", "зелень|зелен",
  "укроп", "петрушка", "кинза", "уксус", "мёд", "мак", "изюм", "курага", "орех", "яблоко", "груша", "вишня", "ягода", "бульон", "сорпа", "шурпа", "кипяток|кипятк",
  "хлеб", "чай", "кислое молоко", "простокваша", "сыворотка", "кость|кост", "печень|печен", "сердце|сердец", "требуха", "кишка", "голова", "хвост",
].map(term);

/** Блюда — как их называют в семьях наших пакетов. Название печатаем начальной формой слова рассказчика. */
const DISH_WORDS = [
  "наурыз көже", "наурыз коже", "кукси!", "куксу!", "чимчи!", "кимчи!", "хе!", "хве!", "панчан", "морковча", "кадича", "пигоди!", "чартоги!", "чальтоги!", "тямури",
  "сирягтямури", "пуктяй", "тяй", "сундя", "кимпаб", "бесбармақ", "бесбармак", "бешбармак", "бауырсақ", "бауырсак", "баурсак", "құймақ", "куырдак", "қуырдақ", "курдак",
  "көже", "коже", "шелпек", "плов", "манты!", "лагман", "самса", "чебуреки", "беляши", "борщ", "щи!", "вареники", "галушки", "пампушки", "кутя", "узвар", "голубцы",
  "пельмени", "шаньги", "блины", "оладьи", "пироги", "пирожки", "пирог", "лепёшки", "лепёшка", "каша", "суп", "окрошка", "холодец|холодц", "уха", "котлеты", "драники",
  "сырники", "квас", "компот", "кисель|кисел", "варенье", "соленья", "хлеб", "каравай", "кулич", "пасха",
].map(term);

/** Слова готовки — по основе глагола (после fold). Слова с той же основой, но не про еду, — в NOT_COOKING. */
const COOKING = /^(?:(?:за|по|от|с|на|при|вы|пере|раз|рас|до|про|об|под|из|ис)?(?:вар[иеяюё]|жар[иеяю]|туш[иеау]|пек[лу]|печ[ьеё]|мес[ияюл]|меш[аи]|леп[ил]|лепл|реза[лт]|реж[еу]|руб[ия]|крош[иа]|шинк|т[её]р[лт]|трут|натира|натер[лт]|толк|толч|сол[ияю][лтшм]|квас[ия]|мочи[лт]|мариновал|копти[лт]|суши[лт]|томи[лт]|пари[лт]|кипят|чист[ия]|мыл[аи]?$|мыть|промыва|промы[лт]|смаз|маза[лт]|мажу|мажь|тяну[лт]|катал|раскат|сып[аел]|лил[аи]?$|лить|лью|зали|доли|клал|кладу|клад[её]|класть|положи|добавл|добави|став[ия]|настаива|настоя|постоя[тл]|остуд|остужа|охлажд|взби|процеж|процед|начиня|заверн|заворачива|обвалива|обжар|запека|запеч|отбива|отбил))/u;
const NOT_COOKING = /^(мешал[аи]?сь|мешать(ся)?$|печал|печат|печк|ставк|ставн|толк[аун]|толком|толку$|заверн[уе]т[ыоауе]|сыпь|лепет|вареж|чисто|чист[ыао][йяегм]?$|солдат|солнц|солом|жарк|жара$|тушь|катался|каталась|катались)/u;
/** «Готовил» — не шаг, а указание на повара. */
const MADE = /^(?:при|на)?(?:готов[ия][лт]|готовк|стряпа|пекл[аи]?$|делал[аи]?$|варил[аи]?$)/u;

/**
 * #2015: слово, которое говорят только о готовке («варила», «месила», «резала»). «Завернула», «поставила», «мыла», «сушила», «клала»
 * говорят и о платке, и о стульях: шагом они бывают, но рассказа о готовке из них одних не выходит.
 */
const HEAT =
  /^(?:(?:за|по|от|с|на|при|вы|пере|раз|рас|до|про|об|под|из|ис)?(?:вар[иеяюё]|жар[иеяю]|туш[иеау]|пек[лу]|печ[ьеё]|мес[ияюл]|лепи|лепл|реза[лт]|реж[еу]|крош[иа]|шинк|т[её]р[лт]|натира|натер[лт]|толкл|толч[её]|сол[ияю][лтшм]|квас[ия]|мариновал|копти[лт]|томи[лт]|кипят|раскат|взби|процеж|обвалива|обжар|запека|запеч))/u;
/** #2015: дело не у плиты — продукты в таком предложении несут, сеют, покупают: «принесла лепёшки и молоко», «посеял рис, воды не было» */
const ERRAND =
  /^(?:при|за|от|у|по|вы|раз|до|пере)?(?:нес(?:л[аи]?|ем|ут)?|нос(?:ил|ят)\p{L}*|вез(?:л[аи]?|ем|ут)?|вози[лт]\p{L}*|сея[лт]\p{L}*|сеял\p{L}*|сади[лт]\p{L}*|саж(?:ал|ат)\p{L}*|ехал[аи]?|шл[аи]|ш[её]л|купи[лт]\p{L}*|куп(?:ал|ат)\p{L}*|прода[вл]\p{L}*|меня[лт]\p{L}*|дал[аи]?|дава[лт]\p{L}*|раст[иу]\p{L}*|росл?[аио]?|лежит|лежал\p{L}*|вернул\p{L}*|убира[лт]\p{L}*|собира[лт]\p{L}*|хвата[лт]\p{L}*)$|^(?:голод\p{L}*|карточк\p{L}*|посе[яв]\p{L}*|приш[её]?л[аи]?|приехал[аи]?)$/u;

const isCooking = (w: string) => COOKING.test(w) && !NOT_COOKING.test(w);

/**
 * Л6a (#1382): правила рецепта одного языка — списки продуктов и блюд, слова готовки, «кто готовил». Русские — прежние
 * (байт в байт); kk / ko / en / uk / tr — ./recipe-native.ts. Все слова сравниваются после fold (как wordsOf).
 */
export interface RecipeLexicon {
  foods: readonly Term[];
  dishes: readonly Term[];
  /** Слово готовки (после fold) */
  cooking(w: string): boolean;
  /** #2015: слово только о готовке («варила»), а не «поставила / завернула» (после fold) */
  heat(w: string): boolean;
  /** #2015: дело не у плиты — «принесла», «посеял», «купила» (после fold) */
  errand(w: string): boolean;
  /** «Готовила / пекла» — указание на повара, не шаг */
  made: RegExp;
  /** Язык с заглавными буквами: шаг — с заглавной (у корейского заглавных нет) */
  cased: boolean;
  /** Слово как стоит в предложении → «кто готовил», если это слово родства в именительном; иначе null */
  kin(raw: string): string | null;
  /** Формы слова карточки, которого нет в списках (после fold) */
  forms(word: string): Set<string>;
}

/** Русские правила (как до Л6a). */
const RU: RecipeLexicon = {
  foods: FOOD_WORDS,
  dishes: DISH_WORDS,
  cooking: isCooking,
  heat: (w) => HEAT.test(w) && isCooking(w),
  errand: (w) => ERRAND.test(w),
  made: MADE,
  cased: true,
  // слово родства — со строчной («Мама солила…» → «мама»)
  kin: (w) => (isKinLike(w) && isNominative(w) ? w[0]!.toLowerCase() + w.slice(1) : null),
  forms: (w) => new Set([w]),
};

/** Правила языка рецепта: ru и неизвестный язык — русские (как было). */
export function recipeLexicon(lang: BookLang | undefined): RecipeLexicon {
  return (lang && lang !== "ru" && nativeLexicon(lang)) || RU;
}

interface Hit {
  term: Term;
  /** Номер первого слова в предложении */
  at: number;
  size: number;
}

/** Термины списка в словах предложения: длинные названия закрывают свои слова («соевый соус» — не «соус» отдельно). */
function findTerms(words: readonly string[], list: readonly Term[]): Hit[] {
  const hits: Hit[] = [];
  const taken = new Set<number>();
  const byLength = [...list].sort((a, b) => b.parts.length - a.parts.length);
  for (const t of byLength) {
    for (let i = 0; i + t.parts.length <= words.length; i++) {
      if (!t.parts.every((forms, j) => forms.has(words[i + j]!) && !taken.has(i + j))) continue;
      for (let j = 0; j < t.parts.length; j++) taken.add(i + j);
      hits.push({ term: t, at: i, size: t.parts.length });
    }
  }
  return hits.sort((a, b) => a.at - b.at);
}

// ---------------- выбор ----------------

/** Вопросы банка о рецепте (пункт костяка T3 «Лучший повар и рецепт»): «traditions-02» и варианты пакетов. */
export const isRecipeQuestion = (questionId: string | null | undefined) => /^traditions-02(?:-|$)/.test(questionId ?? "");

interface Sentence {
  text: string;
  words: string[];
  foods: Hit[];
  dishes: Hit[];
  cooking: boolean;
  /** #2015: сколько в предложении слов только о готовке */
  heat: number;
  errand: boolean;
}

function sentencesOf(text: string, lx: RecipeLexicon = RU): Sentence[] {
  return splitParagraphs(text)
    .flatMap(splitSentences)
    .map(squeeze)
    .filter(Boolean)
    .map((s) => {
      const words = wordsOf(s);
      return { text: s, words, foods: findTerms(words, lx.foods), dishes: findTerms(words, lx.dishes), cooking: words.some((w) => lx.cooking(w)), heat: words.filter((w) => lx.heat(w)).length, errand: words.some((w) => lx.errand(w)) };
    });
}

/** Годный шаг: целое предложение, не вопрос, без «[неразборчиво]», не длиннее порога; слово готовки или два продукта. */
function isStep(s: Sentence, lx: RecipeLexicon = RU): boolean {
  if (/[?]/.test(s.text) || /\[\s*(неразборчиво|…|\.\.\.)\s*\]/i.test(s.text)) return false;
  if (s.words.length < 2 || s.words.length > STEP_MAX_WORDS) return false;
  if (!(lx.cased ? /^[\p{Lu}\d«"—–-]/u : /^[\p{L}\d«"“—–-]/u).test(s.text)) return false;
  const things = new Set([...s.foods, ...s.dishes].map((h) => h.term.base)).size;
  return (s.cooking && things >= 1) || new Set(s.foods.map((h) => h.term.base)).size >= 2 || (s.cooking && s.words.length <= 8);
}

/** Предложения рядом с готовкой: столько предложений в обе стороны — ещё про то же блюдо. */
const NEAR = 2;

/**
 * #2015: из каких предложений собирать карточку. Ответ на вопрос о рецепте — весь рассказ о блюде. Любой другой рассказ — только
 * если в нём и правда рассказано, как готовили: два слова готовки рядом с продуктами («тушила… толкла») или одно и перечень
 * продуктов («Воду, мясо, соль, пшено»); берём лишь предложения рядом с готовкой. Продукты, которые несли, сеяли или покупали, — не
 * шаг нигде. null — рецепта в рассказе нет.
 */
function cookingPart(sentences: readonly Sentence[], asked: boolean, made: RegExp): Sentence[] | null {
  const idle = (s: Sentence) => s.errand && !s.heat;
  if (asked) return sentences.filter((s) => !idle(s) || (!s.cooking && s.foods.length < 2));
  const things = (s: Sentence) => new Set([...s.foods, ...s.dishes].map((h) => h.term.base)).size;
  const core = sentences.map((s) => s.heat > 0 && things(s) > 0 && !/[?]/.test(s.text));
  const heat = sentences.reduce((n, s, i) => n + (core[i] ? s.heat : 0), 0);
  const listed = sentences.some((s) => new Set(s.foods.map((h) => h.term.base)).size >= 3 && s.foods.reduce((n, h) => n + h.size, 0) * 2 >= s.words.length);
  if (!heat || (heat < 2 && !listed)) return null;
  // «Кукси омани делала» в начале рассказа — тоже о нём: оттуда блюдо и кто готовил
  const about = (s: Sentence) => s.dishes.length > 0 && s.words.some((w) => made.test(w));
  return sentences.filter((s, i) => !idle(s) && (about(s) || core.some((c, k) => c && Math.abs(k - i) <= NEAR)));
}

/** Слово в том виде, как оно стоит в предложении (с регистром и казахскими буквами). */
function original(sentence: string, at: number, size = 1): string {
  const raw = sentence.match(/[\p{L}]+/gu) ?? [];
  return raw.slice(at, at + size).join(" ");
}

/**
 * Кто готовил — только когда это сказано прямо: слово родства (с именем, если оно названо следом) в начале предложения
 * («Апам.», «Бабка Пелагея, шаньги.»), после тире («Кукси — омани.») или рядом со словом «готовила / пекла / делала».
 * Слово печатаем как сказано; косвенный падеж («у мамы», «маму») не берём — нет прямого ответа, строки «кто готовил» нет.
 */
function cookOf(sentences: readonly Sentence[], lx: RecipeLexicon = RU): string | null {
  for (const s of sentences.slice(0, 3)) {
    const raw = s.text.match(/[\p{L}]+/gu) ?? [];
    for (let i = 0; i < raw.length; i++) {
      const w = raw[i]!;
      // слово родства (ru: в любом падеже, kk / ko / en / uk — форма из правил языка)
      if (lx === RU ? !isKinLike(w) : lx.kin(w) === null) continue;
      const first = i === 0;
      const afterDash = new RegExp(`[—–-]\\s*${escapeRe(w)}(?![\\p{L}])`, "u").test(s.text);
      const nearMade = [s.words[i - 1], s.words[i + 1], s.words[i + 2]].some((x) => x && lx.made.test(x));
      if (!first && !afterDash && !nearMade) continue;
      // ru: только именительный; слово родства — со строчной («Мама солила…» → «мама»), имя — как сказано
      const kin = lx.kin(w);
      if (kin === null) continue;
      const next = raw[i + 1];
      const named = next && /^\p{Lu}/u.test(next) && !findTerms([fold(next)], lx.dishes).length && !findTerms([fold(next)], lx.foods).length;
      return named ? `${kin} ${next}` : kin;
    }
  }
  return null;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const KIN_RU = new Set(["мама", "папа", "мать", "отец", "бабушка", "дедушка", "бабка", "баба", "дед", "тётя", "тетя", "дядя", "свекровь", "тёща", "теща", "сестра", "брат", "жена", "муж", "прабабушка", "мамо", "бабуся", "ене", "апа", "апам", "әже", "әжем", "ана", "анам", "омани", "хальмони", "аджимай"]);
const isKinLike = (w: string) => KIN_RU.has(w.toLowerCase()) || KIN_RU.has(fold(w)) || isKinWord(w);
/** Именительный падеж слова родства: не «маму / мамы / маме / мамой», не «бабушку»… */
const isNominative = (w: string) => !/(у|ю|ы|ой|ою|ей|ею|е)$/u.test(w.toLowerCase()) || /^(ене|мамо|әже|аже|көке|коке|әке|аке|хальмони|аппади|омани|харабоджи|харабади)$/u.test(w.toLowerCase());

/** Начальная форма названия: «Кукси» из «кукси», «Бауырсақ» — как в истории, если там именительный, иначе из списка. */
const cap = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1) : s);

/** Рецепт одной истории или null: нужны хотя бы один шаг и не меньше двух продуктов. */
export function recipeOf(story: RecipeStory): FamilyRecipe | null {
  const text = story.text ?? "";
  if (!text.trim()) return null;
  // Л6a (#1382): история на языке рассказа — правила её языка; русская — как было
  const lang = story.lang && story.lang !== "ru" && nativeLexicon(story.lang) ? (story.lang as AssembleLang) : undefined;
  const lx = recipeLexicon(lang);
  const sentences = cookingPart(sentencesOf(text, lx), isRecipeQuestion(story.questionId), lx.made);
  if (!sentences) return null;
  const steps = sentences.filter((s) => isStep(s, lx));
  if (!steps.length) return null;
  // продукты — из шагов и из остальных предложений истории о блюде (рассказчик перечисляет их и отдельной фразой)
  const ingredients: string[] = [];
  for (const s of sentences) {
    if (!isStep(s, lx) && s.foods.length < 2 && !s.dishes.length) continue;
    for (const h of s.foods) if (!ingredients.includes(h.term.base)) ingredients.push(h.term.base);
  }
  if (ingredients.length < RECIPE_MIN_INGREDIENTS) return null;
  // блюдо: первое название блюда в истории; слово, которое стоит в именительном, печатаем как сказано (с буквами рассказчика)
  let dish: string | null = null;
  for (const s of sentences) {
    const h = s.dishes[0];
    if (!h) continue;
    const said = original(s.text, h.at, h.size);
    // ТР3: у турецкого заглавная — по правилам tr («içli köfte» → «İçli köfte»)
    dish = (String(lang) === "tr" ? (x: string) => capitalIn(x, "tr") : cap)(fold(said) === fold(h.term.base) ? said : h.term.base);
    break;
  }
  const recipe: FamilyRecipe = {
    storyId: story.id,
    block: story.block,
    storyTitle: story.title?.trim() || null,
    dish,
    cook: cookOf(sentences, lx),
    // блюдо — не продукт самого себя («хлеб» в рецепте хлеба)
    ingredients: ingredients.filter((x) => !dish || fold(x) !== fold(dish)).slice(0, RECIPE_MAX_INGREDIENTS),
    steps: steps.slice(0, RECIPE_MAX_STEPS).map((s) => s.text),
    ...(lang ? { lang } : {}),
  };
  if (recipe.ingredients.length < RECIPE_MIN_INGREDIENTS) return null;
  // проверка кодом — та же, что у ОТК: слово не из истории → рецепта нет (лучше без карточки, чем с выдумкой)
  return recipeOutside(recipe, text).length ? null : recipe;
}

/**
 * Рецепты книги: не больше двух. Первыми — истории-ответы на вопрос о рецепте (пункт костяка T3), потом остальные
 * истории «Традиций и кухни», потом другие разделы — в порядке, в каком переданы (порядок книги). Одно блюдо — один раз.
 */
export function familyRecipes(stories: readonly RecipeStory[], max = RECIPE_MAX): FamilyRecipe[] {
  const rank = (s: RecipeStory) => (isRecipeQuestion(s.questionId) ? 0 : s.block === "traditions" ? 1 : 2);
  const ordered = stories.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i);
  const out: FamilyRecipe[] = [];
  for (const { s } of ordered) {
    if (out.length >= max) break;
    const r = recipeOf(s);
    if (!r) continue;
    // вне «Традиций» берём только историю, где блюдо названо: иначе любой рассказ про огород стал бы «рецептом»
    if (rank(s) === 2 && !r.dish) continue;
    if (r.dish && out.some((x) => x.dish && fold(x.dish) === fold(r.dish!))) continue;
    out.push(r);
  }
  return out;
}

// ---------------- проверка кодом ----------------

/** Формы слова карточки, которые ищем в истории: само слово и, если оно из списков, все формы этого слова. */
function formsOfCardWord(words: readonly string[], lx: RecipeLexicon = RU): Set<string>[] {
  const lists = [...lx.foods, ...lx.dishes];
  const t = lists.find((x) => x.parts.length === words.length && x.parts.every((forms, i) => forms.has(words[i]!)));
  return t ? t.parts : words.map((w) => lx.forms(w));
}

/**
 * Слова рецепта, которых НЕТ в истории (пусто — рецепт чист). Шаг — подстрока текста истории (пробелы и переводы строк
 * не различаем, остальное — знак в знак); блюдо, «кто готовил» и каждый продукт — слово истории (в любой его форме,
 * несколько слов — подряд). Независимо от выбора: функция смотрит только на карточку и на текст.
 */
export function recipeOutside(recipe: Pick<FamilyRecipe, "dish" | "cook" | "ingredients" | "steps"> & Partial<Pick<FamilyRecipe, "lang">>, storyText: string): string[] {
  const flat = squeeze(storyText);
  const story = wordsOf(storyText);
  const out: string[] = [];
  const lx = recipeLexicon(recipe.lang);
  const has = (phrase: string): boolean => {
    const parts = formsOfCardWord(wordsOf(phrase), lx);
    if (!parts.length) return true;
    for (let i = 0; i + parts.length <= story.length; i++) if (parts.every((forms, j) => forms.has(story[i + j]!))) return true;
    return false;
  };
  for (const step of recipe.steps) if (!squeeze(step) || !flat.includes(squeeze(step))) out.push(step);
  for (const phrase of [recipe.dish, recipe.cook, ...recipe.ingredients]) if (phrase?.trim() && !has(phrase)) out.push(phrase);
  return out;
}

// ---------------- перевод (хранение и показ) ----------------

/** Рецепт на другом языке книги — те же поля, перевод главы (lib/book/level/recipe-run.ts). */
export interface RecipeTr {
  dish: string | null;
  cook: string | null;
  ingredients: string[];
  steps: string[];
}

export type RecipeLang = "ko" | "kk" | "en" | "uk" | "tr" | "ru";
/**
 * Л4b (#1353): языки перевода рецепта — все языки книги, кроме языка самого рецепта (en / uk — для книги на любом языке).
 * Л8b (#1386): и русский — у рецепта из истории на языке рассказа (книга kk, ru): перевод на ru одним переводом с оригинала,
 * как на остальные языки. У русского рецепта русского перевода нет (свой язык) — как раньше.
 */
// ТР3: tr — как en / uk (перевод без обратного, рецепт из турецкой истории — на языки книги)
export const RECIPE_LANGS: readonly RecipeLang[] = ["ko", "kk", "en", "uk", "tr", "ru"];
/** Язык рецепта: слова рассказчика; нет пометки — русский (рецепты до Л6a). */
const langOf = (r: Pick<FamilyRecipe, "lang">): BookLang => r.lang ?? "ru";
const isRecipeLang = (l: string): l is RecipeLang => (RECIPE_LANGS as readonly string[]).includes(l);

/** Что хранится о рецепте истории (family_decisions.payload, kind = recipe). */
export interface StoredRecipe {
  /** Из чего сделан перевод: поля рецепта + версия правил */
  hash: string;
  /** Годные переводы по языкам */
  tr: Partial<Record<RecipeLang, RecipeTr>>;
  /** Языки, на которые перевод уже пробовали (годного нет — рецепт на этом языке только по-русски) */
  tried: string[];
  /** Почему перевода нет — по языку (для /admin/chapters) */
  reasons?: Record<string, string>;
}

export const recipeHash = (r: Pick<FamilyRecipe, "dish" | "cook" | "ingredients" | "steps">): string =>
  sha256(stableStringify({ v: RECIPE_VERSION, dish: r.dish, cook: r.cook, ingredients: r.ingredients, steps: r.steps })).slice(0, 16);

const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string" && Boolean(v.trim())) : []);
const text = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x.trim() : null);

/** Прочитать сохранённое о рецепте (осторожно: форма из базы). */
export function readStoredRecipe(payload: unknown): StoredRecipe | null {
  if (!payload || typeof payload !== "object") return null;
  const o = payload as Record<string, unknown>;
  if (typeof o.hash !== "string") return null;
  const tr: StoredRecipe["tr"] = {};
  for (const l of RECIPE_LANGS) {
    const t = (o.tr as Record<string, unknown> | undefined)?.[l];
    if (!t || typeof t !== "object") continue;
    const v = t as Record<string, unknown>;
    const one: RecipeTr = { dish: text(v.dish), cook: text(v.cook), ingredients: strings(v.ingredients), steps: strings(v.steps) };
    if (one.steps.length) tr[l] = one;
  }
  const reasons = o.reasons && typeof o.reasons === "object" ? Object.fromEntries(Object.entries(o.reasons as Record<string, unknown>).filter(([, v]) => typeof v === "string")) : undefined;
  return { hash: o.hash, tr, tried: strings(o.tried), ...(reasons && Object.keys(reasons).length ? { reasons: reasons as Record<string, string> } : {}) };
}

/**
 * Перевод рецепта для показа: только сделанный с ЭТОГО рецепта (hash) и той же формы (столько же продуктов и шагов).
 * Иначе — null: рецепт на этом языке печатается только по-русски.
 */
export function recipeTranslation(recipe: FamilyRecipe, stored: StoredRecipe | null | undefined, lang: RecipeLang): RecipeTr | null {
  if (!stored || stored.hash !== recipeHash(recipe)) return null;
  const t = stored.tr[lang];
  if (!t || t.steps.length !== recipe.steps.length || t.ingredients.length !== recipe.ingredients.length) return null;
  return t;
}

/** Рецепт для книги: карточка и её годные переводы на языки книги. */
export interface RecipeCard extends FamilyRecipe {
  tr: Partial<Record<RecipeLang, RecipeTr>>;
}

/**
 * Рецепты, которые идут в книгу: те, что семья не сняла в «Решениях» (choice = hide), с годными переводами на языки
 * книги. stored — строки family_decisions вида recipe (key = история рецепта).
 */
export function recipeCards(recipes: readonly FamilyRecipe[], stored: readonly { kind: string; key: string; choice: string | null; payload?: unknown }[], langs: readonly BookLang[]): RecipeCard[] {
  const out: RecipeCard[] = [];
  for (const r of recipes) {
    const row = stored.find((d) => d.kind === "recipe" && d.key === r.storyId);
    if (row?.choice === "hide") continue;
    const saved = readStoredRecipe(row?.payload);
    const tr: RecipeCard["tr"] = {};
    for (const l of langs) {
      // Л6a: рецепт на языке рассказа на свой язык не переводится (Л8b: русский рецепт — на русский тоже)
      if (!isRecipeLang(l) || l === langOf(r)) continue;
      const t = recipeTranslation(r, saved, l);
      if (t) tr[l] = t;
    }
    out.push({ ...r, tr });
  }
  return out;
}

/** Каким рецептам и на какие языки ещё не пробовали сделать перевод. */
export function recipesToTranslate(recipes: readonly FamilyRecipe[], stored: readonly { kind: string; key: string; choice: string | null; payload?: unknown }[], langs: readonly BookLang[]): { recipe: FamilyRecipe; lang: RecipeLang }[] {
  const out: { recipe: FamilyRecipe; lang: RecipeLang }[] = [];
  for (const r of recipes) {
    const row = stored.find((d) => d.kind === "recipe" && d.key === r.storyId);
    if (row?.choice === "hide") continue;
    const saved = readStoredRecipe(row?.payload);
    const fresh = saved?.hash === recipeHash(r) ? saved : null;
    for (const l of langs) if (isRecipeLang(l) && l !== langOf(r) && !fresh?.tried.includes(l)) out.push({ recipe: r, lang: l });
  }
  return out;
}

// ---------------- место в главе ----------------

/**
 * После какого абзаца главы ставить карточку: абзац, в котором стоит последний шаг рецепта (глава ≥ 55 % дословна, шаг
 * обычно цел); нет такого — абзац с названием блюда; нет и его — последний абзац. Карточка печатается сразу за этим
 * абзацем и не отрывается от него: та же страница, что рассказ о блюде. −1 — абзацев нет.
 */
export function recipeAnchor(paragraphs: readonly string[], recipe: Pick<FamilyRecipe, "dish" | "steps">): number {
  if (!paragraphs.length) return -1;
  const flat = paragraphs.map(squeeze);
  for (const step of [...recipe.steps].reverse()) {
    const i = flat.findIndex((p) => p.includes(squeeze(step)));
    if (i >= 0) return i;
  }
  if (recipe.dish) {
    const forms = formsOfCardWord(wordsOf(recipe.dish));
    for (let i = flat.length - 1; i >= 0; i--) {
      const w = wordsOf(flat[i]!);
      for (let k = 0; k + forms.length <= w.length; k++) if (forms.every((f, j) => f.has(w[k + j]!))) return i;
    }
  }
  return flat.length - 1;
}

// ---------------- Д8b (флаг family_recipe_v2): рецепт, записанный отдельным блоком ----------------

/** Рецепт блока «Рецепт семьи» — шагов и продуктов больше, чем у вставки в главу: у него своя страница. */
export const RECIPE_V2_MAX_STEPS = 10;
export const RECIPE_V2_MAX_INGREDIENTS = 15;

const AMOUNT =
  /\d|стакан|ложк|ложечк|горст|щепот|щепоть|кило|\bкг\b|грамм|литр|пачк|банк|ведр|кастрюл|чашк|пиал|на глаз|столько|половин|штук|пару\b|пара\b|несколько|немного|чуть|по вкусу|сколько|один|одна|одну|два|две|три|четыре|пять|десят|уыс|шөкім|кесе|қасық/iu;
const OCCASION =
  /праздник|наурыз|нового?\s+года|новый год|новогод|рождеств|пасх|свадьб|юбиле|день рождени|дни рождени|именин|помин|хансик|ханщик|ханшик|чусок|чхусок|пэкиль|тольчанчи|сабантуй|айт|ораз|курбан|мереке|дәстүр|той\b|традиц|воскресень|выходн|суббот|пятниц|зим|летом|осен|весн|кажд|всегда|гост|обычн|по случаю|когда/iu;
const SELF_COOK = /(?:^|[^\p{L}])(?:я|сама|сам|мы)(?=[^\p{L}]|$)/iu;

/**
 * Что есть в ответе блока (для уточнения по недостающему минимуму): продукты, количество «как сказано», блюдо, кто
 * готовил, предложения-шаги, праздник / случай. Кодом, без ИИ; только русский — ответы по-казахски не разбираем.
 */
export function recipeSignals(text: string): { foods: number; amount: boolean; dish: boolean; cook: boolean; steps: number; occasion: boolean } {
  const sentences = sentencesOf(text ?? "");
  const foods = new Set(sentences.flatMap((s) => s.foods.map((h) => h.term.base))).size;
  const anyKin = (text.match(/[\p{L}]+/gu) ?? []).some((w) => isKinLike(w));
  const made = sentences.some((s) => s.words.some((w) => MADE.test(w) || isCooking(w)));
  return {
    foods,
    amount: AMOUNT.test(text),
    dish: sentences.some((s) => s.dishes.length > 0),
    cook: Boolean(cookOf(sentences)) || anyKin || (made && SELF_COOK.test(text)),
    steps: sentences.filter((s) => s.cooking && !/[?]/.test(s.text)).length,
    occasion: OCCASION.test(text),
  };
}

/**
 * Слова карточки, которых НЕТ в рассказе (пусто — карточка чиста), — проверка рецепта блока «Рецепт семьи»: каждое слово
 * блюда, «кто готовил», продукта и шага стоит в ответах рассказчика. Шаг может быть сокращён (слова выпущены), но нового
 * слова в нём нет; слово сверяем в той же форме или в другой форме того же слова (продукт в начальной форме: «муки» →
 * «мука»). Числа и знаки не слова — не проверяем. Отдельно от выбора: смотрит только на карточку и на текст.
 */
export function recipeOutsideWords(recipe: Pick<FamilyRecipe, "dish" | "cook" | "ingredients" | "steps">, storyText: string): string[] {
  const story = new Set(wordsOf(storyText));
  const lists = [...FOOD_WORDS, ...DISH_WORDS];
  const known = (w: string): boolean => {
    if (story.has(w)) return true;
    // форма слова списка: «мука» на карточке, «муки» в рассказе
    if (lists.some((t) => t.parts.length === 1 && t.parts[0]!.has(w) && [...t.parts[0]!].some((f) => story.has(f)))) return true;
    // другая форма того же слова: окончания существительного (рассказчик сказал «лука» — на карточке «лук»)
    return nounForms(w).some((f) => story.has(f));
  };
  const out: string[] = [];
  for (const phrase of [recipe.dish, recipe.cook, ...recipe.ingredients, ...recipe.steps]) {
    if (!phrase?.trim()) continue;
    if (wordsOf(phrase).some((w) => !known(w))) out.push(phrase);
  }
  return out;
}
