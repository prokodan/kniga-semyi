// Л6a (#1382, флаг book_any_lang): «Рецепт семьи» у истории на языке рассказа — правила языка для выбора рецепта кодом
// (lib/book/level/recipe.ts: шаги — предложения истории дословно, продукты и блюдо — слова рассказчика, проверка
// recipeOutside). Русские правила там же, байт в байт; здесь — аналоги для kk / ko / en / uk / tr (ТР3):
//   • продукты и блюда — слова кухни семей наших пакетов на этом языке, со всеми формами слова (kk — аффиксы падежа,
//     принадлежности и множественного числа, с чередованием қ → ғ / к → г / п → б; ko — 조사 после слова; uk — падежи;
//     en — множественное число; tr — падежи, принадлежность и множественное число по гармонии, k → ğ / t → d / ç → c);
//   • слова готовки — основы глаголов («пісір-», «қуыр-», «끓-», «볶-», «вари-», «boil»…), без похожих слов не про еду;
//   • «кто готовил» — слово родства в начальной форме (kk «апам», ko «할머니» + частица подлежащего, en «grandma», uk «бабуся»,
//     tr «ninem», «anneannem»).
// Все сравнения — после fold (lib/book/assemble/metrics.ts: регистр, ё, казахские буквы → русские), как wordsOf рецепта.
// Чистый модуль. Списки — черновик для вычитки носителем (как подписи книги на этих языках).
import type { BookLang } from "@/lib/types";
import { lowerIn } from "@/lib/i18n/case";
import { fold } from "../assemble/metrics";
import type { RecipeLexicon, Term } from "./recipe";

type FormsOf = (word: string) => string[];

/** Термин: «соевый соус» — по формам каждого слова; «!» в конце — без форм. */
function termOf(entry: string, forms: FormsOf): Term {
  const exact = entry.endsWith("!");
  const name = entry.replace(/!$/, "");
  const words = name.split(" ");
  // в многословном названии формы меняет только последнее слово («соевый соус» → «soy sauces», «қой етін»)
  const parts = words.map((w, i) => new Set(exact || i < words.length - 1 ? [fold(w)] : forms(w).map(fold)));
  return { base: name, parts };
}

const terms = (list: readonly string[], forms: FormsOf): Term[] => list.map((e) => termOf(e, forms));

// ── kk ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Аффиксы после существительного: падежи, множественное число, принадлежность (оба ряда гармонии — без выбора). */
const KK_AFFIXES = [
  "", "ы", "і", "сы", "сі", "ын", "ін", "сын", "сін", "ны", "ні", "ды", "ді", "ты", "ті", "ға", "ге", "қа", "ке", "на", "не", "а", "е", "да", "де", "та", "те",
  "нда", "нде", "дан", "ден", "тан", "тен", "нан", "нен", "ның", "нің", "дың", "дің", "тың", "тің", "мен", "бен", "пен", "ым", "ім", "м", "мыз", "міз", "ымыз", "іміз",
  "лар", "лер", "дар", "дер", "тар", "тер", "лары", "лері", "дары", "дері", "тары", "тері", "ларды", "лерді", "дарды", "дерді", "тарды", "терді", "ларға", "лерге",
  "дарға", "дерге", "тарға", "терге", "менен", "бенен", "пенен", "сына", "сіне", "ына", "іне", "н", "нен", "нде",
];
const KK_SOFTEN: Record<string, string> = { қ: "ғ", к: "г", п: "б" };
const kkForms: FormsOf = (w) => {
  const out = KK_AFFIXES.map((a) => w + a);
  // тамақ → тамағы, кітап → кітабы: перед гласной глухой на конце озвончается
  const last = w.slice(-1);
  const soft = KK_SOFTEN[last];
  if (soft) for (const a of KK_AFFIXES) if (/^[аеыіуүұ]/u.test(a)) out.push(w.slice(0, -1) + soft + a);
  return out;
};

const KK_FOODS = [
  "қой еті", "сиыр еті", "жылқы еті", "тауық еті", "өсімдік майы", "сары май", "ұн", "су", "тұз", "қант", "май", "тауық", "балық", "сүт", "айран", "қаймақ", "құрт",
  "ірімшік", "жұмыртқа", "ашытқы", "қамыр", "күріш", "тары", "бидай", "пияз", "сарымсақ", "сәбіз", "қырыққабат", "картоп", "бұрыш", "қияр", "қызанақ",
  "бұршақ", "сорпа", "жуа", "қазы", "шұжық", "өрік", "мейіз", "жаңғақ", "алма", "сүзбе", "қатық", "сірке су",
];
const KK_DISHES = [
  "наурыз көже", "бесбармақ", "бешбармақ", "бауырсақ", "қуырдақ", "көже", "шелпек", "палау", "манты!", "самса", "лағман", "құймақ", "тоқаш", "нан", "кукси!", "чимчи!",
  "кимчи!", "пигоди!", "жент", "шұбат", "қымыз", "тұшпара", "сорпа",
];
/** Основы глаголов готовки (после fold: ә→а, қ→к, ұ→у, і→и…). «сал-», «қос-», «құй-» — только формы глагола (салт, қосымша — не готовка). */
const KK_COOKING =
  /^(писир|куыр|кайна|илеп|илед|илейм|илеу|илеги|илеге|илеск|араластыр|турад|турап|турай|тураг|турап|кесип|кести|кесем|кесед|кесетин|салды|салып|салам|салад|салатын|салдык|салгын|косты|косып|косам|косад|косатын|костык|куйды|куйып|куям|куяд|куятын|жайды|жайып|жаям|жаяд|жаятын|ашыт|тузда|кептир|буктыр|жуып|жудык|тазала|сузип|сузди|согып|сокты|суыт|орад|орап|ораг|туйип|туйди)/u;
/** #2015: только о готовке / дело не у плиты — как HEAT и ERRAND русских правил (recipe.ts) */
const KK_HEAT = /^(писир|куыр|кайна|илеп|илед|илейм|илеу|илеги|илеге|илеск|турад|турап|турай|тураг|ашыт|тузда|буктыр)/u;
const KK_ERRAND = /^(акел|апар|екти|егип|еккен|егет|сатып|саты|сатт|келди|келип|кетти|кетип|кошти|кошип)/u;
const KK_MADE = /^(дайында|писиретин|писирген|писирди|писиретин|жасайтын|жасаган|жасады|истейтин|истеген)/u;
/** «Кто готовил» — слово родства в начальной форме (с принадлежностью: «апам»), после fold. */
const KK_KIN = new Set(["апа", "апам", "ана", "анам", "шеше", "шешем", "аже", "ажем", "ата", "атам", "аке", "акем", "апай", "женге", "женгем", "ене", "енем", "коке", "кокем", "нагашы", "апке", "апкем", "омани", "хальмони"]);

// ── uk ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Падежи существительного по последней букве (после fold: «і» → «и»). */
const ukForms: FormsOf = (base) => {
  const b = fold(base);
  const last = b.at(-1)!;
  const stem = b.slice(0, -1);
  if (last === "а") return ["а", "и", "у", "ою", "ам", "ами", "ах", ""].map((e) => stem + e);
  if (last === "я") return ["я", "и", "ю", "ею", "ям", "ями", "ях", "ь", ""].map((e) => stem + e);
  if (last === "о") return ["о", "а", "у", "ом", "и", "ови", "", "ам", "ами", "ах"].map((e) => stem + e);
  if (last === "е") return ["е", "я", "ю", "ем", "и", "ям", "ями", "ях"].map((e) => stem + e);
  if (last === "ь") return ["ь", "и", "ю", "ем", "ею", "я", "ям", "ями", "ях"].map((e) => stem + e);
  if (last === "и" || last === "ї") return [last, "ив", "ям", "ями", "ами", "ах", "ях", "ам", ""].map((e) => stem + e); // мн. ч.: «дріжджі», «вареники»
  return ["", "а", "у", "ом", "и", "ови", "ив", "ам", "ами", "ах", "ем"].map((e) => b + e);
};
const UK_FOODS = [
  "соняшникова олія", "вершкове масло", "квашена капуста", "лавровий лист", "чорний перець", "борошно", "вода", "сіль", "цукор", "олія", "масло", "сало", "свинина",
  "яловичина", "баранина", "курка", "курятина", "риба", "молоко", "сметана", "вершки", "сир", "кефір", "яйце", "яйця", "дріжджі", "тісто", "рис", "пшоно", "гречка",
  "крупа", "картопля", "цибуля", "часник", "морква", "капуста", "буряк", "гарбуз", "огірок", "помідор", "перець", "квасоля", "горох", "мак", "мед", "кріп", "петрушка",
  "оцет", "зелень", "яблуко", "вишня", "сливи", "ягоди", "родзинки", "горіхи", "бульйон", "хліб", "сироватка", "печінка", "кістка",
];
const UK_DISHES = [
  "борщ", "вареники", "галушки", "пампушки", "голубці", "кутя", "узвар", "деруни", "млинці", "пиріжки", "пиріг", "паска", "каша", "суп", "юшка", "холодець", "сирники",
  "вушка", "капусняк", "плов", "кукси!", "чимчі!", "кімчі!", "налисники", "банош", "куліш", "книші", "бабка", "коровай", "калач", "пельмені", "компот", "кисіль",
];
/** Основы глаголов готовки (после fold: «і» → «и»); без «с» в приставках — «склад» не «клад». */
const UK_COOKING =
  /^(?:(?:за|по|вид|з|на|при|ви|пере|роз|до|про|об|пид|из)?(?:вар[июе]|смаж|печ[еу]|пекл|пект|мисил|мисит|мисять|мисимо|мишал|мишат|мишаю|лип[иил]|риза|риж|руба|криш|терл|терт|тер[уе]$|сол[июя]л|солит|солим|квас|марин|суши|чист[ия]л|клал|клад|дода|став[ия]л|ставим|ставл|зали|лил|сип[аел]|розкач|загорт|загорн|начин|туш[ия]|запи?ка|обсмаж|видвар))/u;
const UK_NOT_COOKING = /^(солом|сонц|солдат|печал|печат|пичк|ставк|ставок|пекло$|лип[аеу]$|липн|липов|рубан|рубл$|кладов|кладк|заклад|чист[аеоий]$|чистот|залиш|зализ|сипл$|квасол|рижий|рижа$|рижого)/u;
const UK_HEAT =
  /^(?:за|по|вид|з|на|при|ви|пере|роз|до|про|об|пид|из)?(?:вар[июе]|смаж|печ[еу]|пекл|пект|мисил|мисит|мисять|мисимо|лип[ил][лтиаея]|риза|криш|терл|терт|сол[июя]л|солит|солим|квас|марин|туш[ик]|запика|розкач|обсмаж)/u;
const UK_ERRAND = /^(?:при|за|вид|по|ви|пере)?(?:нес(?:ла|ли)?|нис|нос(?:ила|или|ив)|вез(?:ла|ли)?|вози(?:ла|ли|в)|сия(?:ла|ли|в)|сади(?:ла|ли|в)|саджа(?:ла|ли|в)|купи(?:ла|ли|в)|купува(?:ла|ли|в)|прода(?:ла|ли|в|вала|вали|вав)|ихал[аи]|ихав|йшл[аио]|йшов|повернул(?:ася|ися)|повернувся|лежить|лежал[аи])$/u;
const UK_MADE = /^(?:при|на)?(?:готува|готовил|пекла|пекли|робила|робили|варила|варили)/u;
const UK_KIN = new Set(["мама", "мати", "мамо", "бабуся", "баба", "бабця", "бабуня", "тато", "батько", "дид", "дидусь", "титка", "свекруха", "теща", "сестра", "брат", "дружина", "чоловик", "прабабуся"]);
/** Именительный падеж слова родства: «баба», «мати», «дідусь», не «бабусі / бабусю / бабусею». */
const ukNominative = (w: string) => ["мати", "мамо"].includes(w) || !/(у|ю|и|ою|ею|ови|еви|ом|ем)$/u.test(w);

// ── en ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const enForms: FormsOf = (w) => {
  const out = [w, `${w}s`, `${w}es`];
  if (/[^aeiou]y$/i.test(w)) out.push(`${w.slice(0, -1)}ies`);
  if (/f$/i.test(w)) out.push(`${w.slice(0, -1)}ves`);
  return out;
};
const EN_FOODS = [
  "soy sauce", "sour cream", "green onion", "black pepper", "red pepper", "bay leaf", "sunflower oil", "flour", "water", "salt", "sugar", "oil", "butter", "lard", "meat",
  "beef", "lamb", "mutton", "pork", "chicken", "fish", "milk", "cream", "cheese", "egg", "yeast", "dough", "rice", "millet", "buckwheat", "potato", "onion", "garlic",
  "carrot", "cabbage", "beet", "pumpkin", "cucumber", "tomato", "pepper", "bean", "pea", "poppy seed", "honey", "dill", "parsley", "cilantro", "vinegar", "sesame",
  "apple", "raisin", "walnut", "broth", "noodle", "radish", "ginger", "tofu", "seaweed", "mushroom",
];
const EN_DISHES = [
  "kimchi!", "kuksi!", "pigodi!", "plov", "pilaf", "borscht", "borsch", "beshbarmak", "baursak", "manti!", "samsa", "lagman", "dumpling", "pelmeni!", "varenyky!",
  "pie", "bread", "soup", "stew", "pancake", "porridge", "cake", "cookie", "bun", "flatbread", "noodle soup", "salad", "kompot!",
];
const EN_COOKING =
  /^(boil(s|ed|ing)?|fr(y|ies|ied|ying)|bak(e|es|ed|ing)|knead(s|ed|ing)?|mix(es|ed|ing)?|stir(s|red|ring)?|chop(s|ped|ping)?|cut(s|ting)?|slic(e|es|ed|ing)|add(s|ed|ing)?|pour(s|ed|ing)?|put(s|ting)?|roll(s|ed|ing)?|steam(s|ed|ing)?|simmer(s|ed|ing)?|stew(s|ed|ing)?|grat(e|es|ed|ing)|peel(s|ed|ing)?|wash(es|ed|ing)?|soak(s|ed|ing)?|marinat(e|es|ed|ing)|ferment(s|ed|ing)?|pickl(e|es|ed|ing)|wrap(s|ped|ping)?|shap(e|es|ed|ing)|season(s|ed|ing)?|sprinkl(e|es|ed|ing)|spread(s|ing)?|fold(s|ed|ing)?|pinch(es|ed|ing)?|rins(e|es|ed|ing)|drain(s|ed|ing)?|squeez(e|es|ed|ing)|whisk(s|ed|ing)?|beat(s|ing)?|fill(s|ed|ing)?|stuff(ed|ing)|salted)$/u;
const EN_HEAT =
  /^(boil(s|ed|ing)?|fr(y|ies|ied|ying)|bak(e|es|ed|ing)|knead(s|ed|ing)?|stir(s|red|ring)?|chop(s|ped|ping)?|slic(e|es|ed|ing)|simmer(s|ed|ing)?|steam(s|ed|ing)?|stew(ed|ing)|grat(ed|ing)|marinat(e|es|ed|ing)|ferment(s|ed|ing)?|pickl(e|es|ed|ing)|whisk(s|ed|ing)?|season(ed|ing)|sprinkl(e|es|ed|ing)|salted|mix(es|ed|ing)?|rins(e|es|ed|ing)|cook(s|ed|ing)?)$/u;
const EN_ERRAND = /^(brought|bring(s|ing)?|carr(y|ied|ies|ying)|plant(s|ed|ing)?|sow(s|ed|ing|n)?|grew|bought|buy(s|ing)?|sold|sell(s|ing)?|came|went|gave|returned|left)$/u;
const EN_MADE = /^(cook(s|ed|ing)?|made|makes?|making|baked)$/u;
const EN_KIN = new Set(["mom", "mum", "mother", "mama", "grandma", "granny", "grandmother", "nana", "dad", "father", "papa", "grandpa", "grandfather", "aunt", "auntie", "uncle", "sister", "brother", "wife", "husband", "omani", "halmoni"]);

// ── ko ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** 조사 после существительного. */
const KO_PARTICLES = ["", "을", "를", "이", "가", "은", "는", "와", "과", "도", "에", "에서", "으로", "로", "의", "만", "하고", "랑", "이랑", "까지", "부터", "에다", "에다가", "이나", "나", "처럼", "이며", "며"];
const koForms: FormsOf = (w) => KO_PARTICLES.map((p) => w + p);
const KO_FOODS = [
  "밀가루", "물", "소금", "설탕", "기름", "참기름", "들기름", "간장", "고춧가루", "마늘", "대파", "양파", "당근", "배추", "무", "오이", "고기", "돼지고기", "소고기", "닭고기",
  "닭", "생선", "달걀", "계란", "쌀", "찹쌀", "콩", "두부", "참깨", "식초", "고추", "감자", "우유", "된장", "고추장", "젓갈", "새우젓", "멸치", "다시마", "미역", "버섯",
  "호박", "시금치", "숙주", "부추", "생강", "꿀", "팥", "반죽", "육수", "쪽파",
];
const KO_DISHES = [
  "김치", "국수", "국시", "만두", "떡", "떡국", "송편", "잡채", "불고기", "비빔밥", "김밥", "된장국", "미역국", "냉면", "부침개", "장아찌", "깍두기", "나물", "찌개", "수제비",
  "칼국수", "쿡시", "피고지", "빵", "수프",
];
/** 어간 глаголов готовки (끓이다, 볶다, 굽다, 반죽하다, 섞다, 썰다, 넣다, 붓다, 절이다, 무치다, 빚다…) — начало слова. */
const KO_COOKING = /^(끓|볶|구워|구웠|굽|반죽|섞|썰|잘라|잘랐|자르|넣|부어|부었|붓|절여|절였|절이|버무|쪄|쪘|찌고|찐|담가|담갔|담그|무쳐|무쳤|무치|씻|빚어|빚었|빚고|빚는|말아|말았|양념|데쳐|데치|튀기|튀겨|부쳐|부치|다져|다지|갈아|빻|으깨|졸여|졸이|삶아|삶았|삶고|삶은|재워|재우)/u;
const KO_HEAT = /^(끓|볶|구워|구웠|굽|반죽|썰|절여|절였|절이|버무|쪄|쪘|찌고|찐|담가|담갔|담그|무쳐|무쳤|무치|빚어|빚었|빚고|빚는|양념|데쳐|데치|튀기|튀겨|부쳐|부치|다져|다지|졸여|졸이|삶아|삶았|삶고|삶은|재워|재우)/u;
const KO_ERRAND = /^(가져|갖다|심었|심고|심어|뿌렸|사\s?왔|사왔|팔았|팔아|돌아왔|돌아와|떠났|갔다|왔다)/u;
const KO_MADE = /^(만들|만드|만든|하셨|해\s?주)/u;
const KO_KIN = ["외할머니", "할머니", "어머니", "어머님", "엄마", "할아버지", "아버지", "아빠", "이모", "고모", "시어머니", "언니", "누나", "아내", "남편", "오마니", "오마이"];
/** Частицы подлежащего и темы: «할머니가 만드셨다» — повар; «할머니께» — нет. */
const KO_SUBJECT = ["", "가", "이", "께서", "는", "은", "도"];

function koKin(raw: string): string | null {
  for (const k of KO_KIN) if (raw.startsWith(k) && KO_SUBJECT.includes(raw.slice(k.length))) return k;
  return null;
}

// ── tr (ТР3) ───────────────────────────────────────────────────────────────────────────────────────────────────────
// Слова после fold (toLowerCase без локали): «I» → «i», а «İ» → «i» + точка (точку снимает wordsOf рецепта). Поэтому у слов
// на «ı» есть и вариант на «i» («Isıttık» в начале фразы → «isıttık»).
/** Суффиксы после существительного: падежи, принадлежность, множественное число (все ряды гармонии — без выбора). */
const TR_AFFIXES = [
  "", "lar", "ler", "ı", "i", "u", "ü", "yı", "yi", "yu", "yü", "a", "e", "ya", "ye", "da", "de", "ta", "te", "dan", "den", "tan", "ten", "ın", "in", "un", "ün",
  "nın", "nin", "nun", "nün", "la", "le", "yla", "yle", "sı", "si", "su", "sü", "nı", "ni", "nu", "nü", "na", "ne", "nda", "nde", "ndan", "nden", "ım", "im", "um",
  "üm", "m", "mı", "mi", "ımız", "imiz", "umuz", "ümüz", "ını", "ini", "unu", "ünü", "sını", "sini", "sunu", "sünü", "ına", "ine", "una", "üne", "sına", "sine",
  "suna", "süne", "ında", "inde", "unda", "ünde", "sında", "sinde", "sunda", "sünde", "ından", "inden", "undan", "ünden", "ıyla", "iyle", "uyla", "üyle", "ları",
  "leri", "lara", "lere", "larda", "lerde", "lardan", "lerden", "ların", "lerin", "larla", "lerle", "larını", "lerini", "ımı", "imi", "umu", "ümü", "mı", "mi",
];
const TR_SOFTEN: Record<string, string> = { k: "ğ", p: "b", t: "d", ç: "c" };
const trForms: FormsOf = (w) => {
  const out = TR_AFFIXES.map((a) => w + a);
  // yoğurt → yoğurdu, sarımsak → sarımsağı, havuç → havucu: перед гласной глухой на конце озвончается
  const soft = TR_SOFTEN[w.slice(-1)];
  if (soft) for (const a of TR_AFFIXES) if (/^[aeıioöuü]/u.test(a)) out.push(w.slice(0, -1) + soft + a);
  // «Isırgan» в начале фразы после fold — «isırgan»
  return w.startsWith("ı") ? [...out, ...out.map((x) => `i${x.slice(1)}`)] : out;
};

const TR_FOODS = [
  "kuzu eti", "dana eti", "koyun eti", "at eti", "tavuk eti", "et suyu", "soya sosu", "kuru üzüm", "pul biber", "toz şeker", "un", "su", "tuz", "şeker", "yağ",
  "tereyağı", "zeytinyağı", "süt", "yumurta", "et", "kıyma", "soğan", "sarımsak", "pirinç", "bulgur", "mercimek", "domates", "biber", "karabiber", "patates", "maya",
  "yoğurt", "hamur", "peynir", "kaymak", "bal", "nohut", "fasulye", "havuç", "lahana", "salatalık", "maydanoz", "dereotu", "nane", "kekik", "sirke", "limon",
  "salça", "tavuk", "balık", "ceviz", "elma", "turp", "zencefil", "susam", "kabak", "patlıcan", "ıspanak", "mantar", "erişte", "kurut", "kımız", "irmik", "tarçın",
];
const TR_DISHES = [
  "içli köfte", "mantı", "pilav", "börek", "dolma", "sarma", "çorba", "köfte", "baklava", "gözleme", "yufka", "ekmek", "beşbarmak", "bauırsak", "bavırsak",
  "baursak", "kuksi!", "kimçi", "çimçi", "pigodi", "plov", "lağman", "samsa", "pide", "lavaş", "bazlama", "aşure", "helva", "kurabiye", "tarhana", "kısır", "cacık",
  "turşu", "reçel", "komposto", "hoşaf", "sütlaç", "kebap", "güveç", "kavurma", "poğaça", "pişi",
];
/**
 * Основы глаголов готовки (после fold) и что может стоять после основы: время, деепричастие, повелительное, залог
 * (pişirdi, pişirirdi, pişiriyor, pişirip, pişirerek, pişirilir, yoğrulur). «bekle-» — только «beklet-» (дать постоять):
 * «beklemek» — обычное «ждать».
 */
const TR_STEMS =
  "yoğur|yoğr|doğra|kaynat|kayna|pişir|piş|kızart|kızar|haşla|karıştır|ekle|koy|dök|aç|sar|demle|beklet|kavur|katla|kat|rendele|soy|yıka|süz|[ıi]slat|mayala|tuzla|serp|çırp|ez|kıy|buğula|yuvarla|doldur|dinlendir|kes|ser|ov|[ıi]sıt|ufala|sık";
const TR_COOKING = new RegExp(
  `^(?:${TR_STEMS})(?:$|r|[dt][ıiuü]|[ıiuü]?yor|[aeıiuü]r|m[ıiuü]ş|[ıiuü]?p|[ae]r[ae]k|[ıiuü]nc[ae]|[ae]l[ıi]m|s[ıi]n|[ıiuü]n|[ıiuü]n[ıi]z|[ae]c[ae]k|m[ae]k|[ae]bil|[ıiuü]?l[ıiuü]?)`,
  "u",
);
/** Основа на гласную перед -yor сужается: ekle → ekliyor, doğra → doğruyor, haşla → haşlıyor. */
const TR_COOKING_YOR = /^(?:ekli|doğru|haşlı|kaynı|demli|katlı|rendeli|mayalı|tuzlu|buğulu|yuvarlı|ufalı|yıkı)yor/u;
/** Слова, которые начинаются как глагол готовки, но не про готовку: «koyun» (овца), «kesin» (точно), «serin» (прохладно)… */
const TR_NOT_COOKING = /^(koyun|kesin$|kesinlik|serin|kat$|katı$|katıl|açık|açıl|açlık|sarı$|sarıya|sarısı|sarıl|soyu$|soyun|soyad|ezan|ezber|ova|kaynak|kaynan|pişman|sıkıntı|sık$|sıkı$|sıkıl|tuzla$|kıyı|kıyafet)/u;
const TR_HEAT = /^(?:yoğur|yoğr|yoğuru|doğra|doğru(?=yor)|kaynat|kayna[mrt]|kaynı(?=yor)|pişir|kızart|haşla|haşlı(?=yor)|karıştır|kavur|rendele|rendeli(?=yor)|mayala|mayalı(?=yor)|çırp|buğula|buğulı(?=yor))/u;
const TR_ERRAND = /^(?:getir|götür|ekti|ekerdi|ekmişti|satın|sattı|satardı|geldi|gitti|döndü|taşı(?:dı|rdı))/u;
const TR_MADE = /^(?:yap(?:ar|tı|ardı|mış|ıyor|ardık|tık|ar[dl]ı)|hazırla(?:r|dı|rdı|mış|ardı)|pişirirdi|pişirdi|pişirir)$/u;
const TR_KIN = new Set([
  "anne", "annem", "anneciğim", "ana", "anam", "babaanne", "babaannem", "anneanne", "anneannem", "nine", "ninem", "büyükanne", "büyükannem", "baba", "babam", "dede",
  "dedem", "büyükbaba", "büyükbabam", "teyze", "teyzem", "hala", "halam", "abla", "ablam", "kayınvalide", "kayınvalidem", "kaynana", "kaynanam", "eşim", "karım",
  "kocam", "omani", "halmoni",
]);
/** «Кто готовил» на tr — слово родства как есть (именительный; «annemin», «nineme» в списке нет), строчными по правилам tr. */
const trKin = (w: string): string | null => {
  const low = lowerIn(w, "tr");
  return TR_KIN.has(low) ? low : null;
};

// ── правила по языку ───────────────────────────────────────────────────────────────────────────────────────────────
const lower1 = (w: string) => w[0]!.toLowerCase() + w.slice(1);

function build(lang: BookLang): RecipeLexicon | null {
  if (lang === "kk")
    return {
      foods: terms(KK_FOODS, kkForms),
      dishes: terms(KK_DISHES, kkForms),
      cooking: (w) => KK_COOKING.test(w),
      heat: (w) => KK_HEAT.test(w),
      errand: (w) => KK_ERRAND.test(w),
      made: KK_MADE,
      cased: true,
      kin: (w) => (KK_KIN.has(fold(w)) ? lower1(w) : null),
      forms: (w) => new Set(kkForms(w).map(fold)),
    };
  if (lang === "uk")
    return {
      foods: terms(UK_FOODS, ukForms),
      dishes: terms(UK_DISHES, ukForms),
      cooking: (w) => UK_COOKING.test(w) && !UK_NOT_COOKING.test(w),
      heat: (w) => UK_HEAT.test(w) && !UK_NOT_COOKING.test(w),
      errand: (w) => UK_ERRAND.test(w),
      made: UK_MADE,
      cased: true,
      kin: (w) => (UK_KIN.has(fold(w)) && ukNominative(fold(w)) ? lower1(w) : null),
      forms: (w) => new Set(ukForms(w).map(fold)),
    };
  if (lang === "en")
    return {
      foods: terms(EN_FOODS, enForms),
      dishes: terms(EN_DISHES, enForms),
      cooking: (w) => EN_COOKING.test(w),
      heat: (w) => EN_HEAT.test(w),
      errand: (w) => EN_ERRAND.test(w),
      made: EN_MADE,
      cased: true,
      kin: (w) => (EN_KIN.has(fold(w)) ? lower1(w) : null),
      forms: (w) => new Set(enForms(w).map(fold)),
    };
  if (lang === "tr")
    // ТР3: те же правила, что у en / uk: продукты и блюда — со всеми формами, слово готовки — основа глагола
    return {
      foods: terms(TR_FOODS, trForms),
      dishes: terms(TR_DISHES, trForms),
      cooking: (w) => (TR_COOKING.test(w) || TR_COOKING_YOR.test(w)) && !TR_NOT_COOKING.test(w),
      heat: (w) => TR_HEAT.test(w) && !TR_NOT_COOKING.test(w),
      errand: (w) => TR_ERRAND.test(w),
      made: TR_MADE,
      cased: true,
      kin: trKin,
      forms: (w) => new Set(trForms(w).map(fold)),
    };
  if (lang === "ko")
    return {
      foods: terms(KO_FOODS, koForms),
      dishes: terms(KO_DISHES, koForms),
      cooking: (w) => KO_COOKING.test(w),
      heat: (w) => KO_HEAT.test(w),
      errand: (w) => KO_ERRAND.test(w),
      made: KO_MADE,
      cased: false,
      kin: koKin,
      forms: (w) => new Set(koForms(w)),
    };
  return null;
}

const cache = new Map<BookLang, RecipeLexicon | null>();

/** Правила рецепта языка рассказа; языка нет в списке (ru и прочие) — null. */
export function nativeLexicon(lang: BookLang): RecipeLexicon | null {
  if (!cache.has(lang)) cache.set(lang, build(lang));
  return cache.get(lang) ?? null;
}
