// Д8b (#1263, флаг family_recipe_v2): блок «Рецепт семьи» — ДАННЫЕ, без логики (логика — lib/interview/recipe.ts).
// Решение Данила 14.12: рецепт не угадываем из историй, а записываем отдельным блоком, когда книга записана.
// Блок — 4 вопроса с минимумом: блюдо и кто готовил; что нужно (продукты, сколько — как сказано); как готовили по шагам;
// когда готовили (праздник, традиция). Уточнение — одно и только по недостающему пункту минимума.
// Тексты kk, ko, en, uk, tr — «вычитать носителем» (как остальные переводы банка), ru — основной: звучит голосом (библиотека голоса).

export const RECIPE_ITEMS = ["dish", "need", "steps", "when"] as const;
export type RecipeItem = (typeof RECIPE_ITEMS)[number];

/** Сколько рецептов можно записать одному рассказчику («Записать ещё рецепт» — до трёх). */
export const RECIPES_MAX = 3;

export interface RecipeLine {
  ru: string;
  /** Вычитать носителем */
  kk: string;
  /** Вычитать носителем (строка для семей корё-сарам) */
  ko: string;
  /** Л4b (#1353): английский и украинский — черновик Claude, вычитать носителем; показ — lib/interview/recipe-lang.ts (Л5a) */
  en: string;
  uk: string;
  /** Турецкий (волна ТР) — черновик Claude на «Siz», вычитать носителем */
  tr: string;
}

export interface RecipeQuestion {
  item: RecipeItem;
  text: RecipeLine;
  /** Минимум ответа — для уточнения и для админки */
  minimum: string[];
}

export const RECIPE_QUESTIONS: Readonly<Record<RecipeItem, RecipeQuestion>> = {
  dish: {
    item: "dish",
    text: {
      ru: "Какое блюдо в вашей семье готовили по-особенному? Как оно называется и кто его готовил?",
      kk: "Сіздің отбасыңызда қандай тағамды ерекше дайындайтын еді? Ол қалай аталады және оны кім дайындайтын?",
      ko: "집에서 특별하게 만들던 음식이 있으세요? 이름이 무엇이고 누가 만드셨어요?",
      en: "Was there a dish your family made in its own special way? What is it called, and who made it?",
      uk: "Яку страву у вашій родині готували по-особливому? Як вона називається і хто її готував?",
      tr: "Ailenizde hangi yemek kendine özgü bir şekilde yapılırdı? Adı ne, kim yapardı?",
    },
    minimum: ["название блюда", "кто готовил"],
  },
  need: {
    item: "need",
    text: {
      ru: "Что для него нужно? Назовите продукты и сколько брали — как привыкли говорить: стакан, горсть, на глаз.",
      kk: "Оған не керек? Қандай өнімдер және қанша алатын — өзіңіз үйреніп қалғандай айтыңыз: бір стақан, бір уыс, көзмөлшермен.",
      ko: "무엇이 필요했어요? 재료와 양을 평소 말씀하시던 대로 알려 주세요. 한 컵, 한 줌, 눈대중처럼요.",
      en: "What goes into it? Name the ingredients and how much you used — the way you're used to saying it: a glass, a handful, by eye.",
      uk: "Що для неї потрібно? Назвіть продукти і скільки брали — як звикли казати: склянка, жменя, на око.",
      tr: "Bunun için neler gerekir? Malzemeleri ve ne kadar konduğunu alıştığınız gibi söyleyin: bir bardak, bir avuç, göz kararı.",
    },
    minimum: ["продукты", "сколько — как сказано"],
  },
  steps: {
    item: "steps",
    text: {
      ru: "Как его готовили? Расскажите по шагам: что делали сначала, что потом.",
      kk: "Оны қалай дайындайтын? Біртіндеп айтып беріңізші: алдымен не істейтін, содан кейін не.",
      ko: "어떻게 만드셨어요? 먼저 무엇을 하고 그다음에 무엇을 했는지 차례대로 말씀해 주세요.",
      en: "How was it made? Tell it step by step: what came first, and what came next.",
      uk: "Як її готували? Розкажіть крок за кроком: що робили спочатку, а що потім.",
      tr: "Nasıl yapılırdı? Adım adım anlatır mısınız: önce ne yapılırdı, sonra ne?",
    },
    minimum: ["шаги по порядку"],
  },
  when: {
    item: "when",
    text: {
      ru: "Когда его готовили — на какой праздник или по какому случаю? Есть ли у вас такая традиция?",
      kk: "Оны қашан дайындайтын — қай мерекеге немесе қандай жағдайда? Отбасыңызда осындай дәстүр бар ма?",
      ko: "언제 만드셨어요? 어떤 명절이나 특별한 날이었어요? 집안에 그런 전통이 있으세요?",
      en: "When was it made — for which holiday or occasion? Is it a tradition in your family?",
      uk: "Коли її готували — на яке свято чи з якої нагоди? Чи є у вас така традиція?",
      tr: "Ne zaman yapılırdı — hangi bayramda ya da özel günde? Ailenizde böyle bir gelenek var mı?",
    },
    minimum: ["праздник или случай"],
  },
};

/** Уточнения — по недостающему пункту минимума (одно на вопрос). */
export const RECIPE_CLARIFY = {
  dishName: { ru: "А как это блюдо называли у вас дома?", kk: "Бұл тағамды үйде қалай атайтын еді?", ko: "집에서는 이 음식을 뭐라고 부르셨어요?", en: "And what did you call this dish at home?", uk: "А як цю страву називали у вас удома?", tr: "Peki bu yemeğe evde ne derdiniz?" },
  cook: { ru: "А кто его готовил у вас дома?", kk: "Оны үйде кім дайындайтын?", ko: "집에서는 누가 만드셨어요?", en: "And who made it at home?", uk: "А хто її готував у вас удома?", tr: "Peki evde bu yemeği kim yapardı?" },
  foods: { ru: "А что ещё в него клали? И сколько — как обычно брали?", kk: "Оған тағы не салатын? Қанша — әдетте қанша алатын?", ko: "그 밖에 무엇을 넣으셨어요? 보통 얼마나 넣으셨어요?", en: "What else went into it? And how much did you usually use?", uk: "А що ще до неї клали? І скільки — як зазвичай брали?", tr: "Peki içine başka neler koyardınız? Genelde ne kadar koyardınız?" },
  amounts: { ru: "А сколько чего брали — хоть примерно, как привыкли?", kk: "Әрқайсысынан қанша алатын — шамамен, үйреншікті түрде?", ko: "각각 얼마나 넣으셨어요? 대략이라도 괜찮아요.", en: "How much of each did you use — even roughly, the way you're used to?", uk: "А скільки чого брали — хоч приблизно, як звикли?", tr: "Peki her birinden ne kadar koyardınız — aşağı yukarı, alıştığınız gibi?" },
  steps: { ru: "А что делали сначала, а что потом?", kk: "Алдымен не істейтін, содан кейін не?", ko: "먼저 무엇을 하고, 그다음에 무엇을 하셨어요?", en: "What did you do first, and what next?", uk: "А що робили спочатку, а що потім?", tr: "Peki önce ne yapardınız, sonra ne?" },
  when: { ru: "А по какому случаю его готовили — на праздник или в обычный день?", kk: "Оны қандай жағдайда дайындайтын — мерекеге ме, әлде күнделікті ме?", ko: "어떤 날에 만드셨어요? 명절이었어요, 평소였어요?", en: "And when was it made — for a holiday or on an ordinary day?", uk: "А з якої нагоди її готували — на свято чи в звичайний день?", tr: "Peki bu yemek ne zaman yapılırdı — bayramda mı, sıradan bir günde mi?" },
} as const satisfies Record<string, RecipeLine>;

export type RecipeClarifyKey = keyof typeof RECIPE_CLARIFY;

/** Фразы блока: приглашение (звучит голосом), мостики, конец. */
export const RECIPE_PHRASES = {
  invite: {
    ru: "У многих семей есть блюдо, которое готовили по-своему. Запишите рецепт семьи? Это несколько коротких вопросов.",
    kk: "Көп отбасының өз тәсілімен дайындайтын тағамы бар. Отбасы рецептін жазып аласыз ба? Бұл бірнеше қысқа сұрақ.",
    ko: "많은 가족에게는 자기만의 방식으로 만들던 음식이 있어요. 가족의 요리법을 녹음해 볼까요? 짧은 질문 몇 개예요.",
    en: "Many families have a dish they make their own way. Shall we record your family recipe? Just a few short questions.",
    uk: "У багатьох родинах є страва, яку готували по-своєму. Запишемо рецепт родини? Це кілька коротких запитань.",
    tr: "Pek çok ailenin kendine özgü bir şekilde yaptığı bir yemek vardır. Ailenizin tarifini kaydedelim mi? Sadece birkaç kısa soru.",
  },
  refused: {
    ru: "Хорошо, не будем об этом — это ваше право. Давайте дальше.",
    kk: "Жарайды, бұл туралы айтпайық — бұл сіздің құқығыңыз. Әрі қарай жалғастырайық.",
    ko: "네, 그 이야기는 하지 않을게요. 다음으로 넘어가요.",
    en: "All right, we'll leave that — it's up to you. Let's go on.",
    uk: "Добре, не будемо про це — це ваше право. Ходімо далі.",
    tr: "Peki, bunu konuşmayalım — bu sizin hakkınız. Devam edelim.",
  },
  skip: { ru: "Хорошо, давайте дальше.", kk: "Жарайды, әрі қарай жалғастырайық.", ko: "네, 다음으로 넘어가요.", en: "All right, let's go on.", uk: "Добре, ходімо далі.", tr: "Peki, devam edelim." },
  done: {
    ru: "Спасибо! Рецепт записан — мы разложим его по шагам вашими словами.",
    kk: "Рақмет! Рецепт жазылды — оны сіздің сөздеріңізбен қадамдарға бөлеміз.",
    ko: "감사합니다! 요리법이 녹음되었어요. 말씀하신 그대로 순서를 정리할게요.",
    en: "Thank you! The recipe is recorded — we'll lay it out step by step in your own words.",
    uk: "Дякуємо! Рецепт записано — ми розкладемо його по кроках вашими словами.",
    tr: "Teşekkür ederiz! Tarif kaydedildi — onu sizin sözlerinizle adım adım yazacağız.",
  },
} as const satisfies Record<string, RecipeLine>;

/** Вопрос блока для рецепта n: id ответа-истории (stories.question_id). Уточнение — с хвостом «-more». */
export const recipeQuestionId = (n: number, item: RecipeItem, more = false): string => `recipe-${n}-${item}${more ? "-more" : ""}`;

const QID = /^recipe-([1-9])-(dish|need|steps|when)(-more)?$/;

/** Ответ блока «Рецепт семьи» (а не рассказ книги): в главы, древо, словарь и сказки не идёт. */
export const isRecipeAnswer = (questionId: string | null | undefined): boolean => QID.test(questionId ?? "");

export function parseRecipeQuestionId(questionId: string | null | undefined): { n: number; item: RecipeItem; more: boolean } | null {
  const m = QID.exec(questionId ?? "");
  return m ? { n: Number(m[1]), item: m[2] as RecipeItem, more: Boolean(m[3]) } : null;
}
