// Костяк глав (#425, docs/v2/BOOK_ASSEMBLER.md §3.1–3.2, §3.8) — ДАННЫЕ, без логики интервью и сборки.
// Утверждено Данилом и Владом 01.12: документ «Костяк глав и шрифты сказок» (Claude Docs,
// https://claude.ai/artifact/DMrq5V9PyMhk3btnJXTrn3) — разделы «Костяк по главам», «Расширение банка», «Грумминг».
// Пункты перенесены оттуда как есть; не придумывать заново — правка костяка = правка документа + этого файла.
//
// Кто читает (всё — за флагом book_assembler, lib/flags/registry.ts):
// — волна 2c, интервью: сначала пустые must текущей главы, потом nice (§3.2); слоты; окна по году рождения; ветка «детей нет»;
// — волна 2a, сборщик: порядок историй в главе = порядок пунктов; подписи-подзаголовки (§3.8 «Ритм»); пустой must → пробел;
// — eval «Связность» (eval/assembler.ts): главы по блокам в порядке костяка.
// Банк v1 у живых семей не меняется: новые вопросы и правки минимума — только в resolveBankV2 (ниже).
import { applyPacks, CULTURE_PACKS, PACK_SUFFIX, resolveBank } from "@/content/packs";
import { GENERAL_QUESTIONS_V2 } from "@/content/packs/general/questions";
import { LIFE_BLOCKS, type LifeBlock, type Question, type SpokenLang } from "@/lib/types";

export type SpineLevel = "must" | "nice";
/** Слои культурных пакетов, которые меняют костяк (content/packs/<id>). */
export type SpinePack = "kz" | "koryo" | "ua" | "tr";
/** Пол рассказчика (поле на /start — #415): для подписей и вопроса про армию. */
export type StorytellerGender = "f" | "m";

/** Вид слота: имя человека подчиняется правилу имён (NOT_A_NAME), год и место — фактам древа и хронологии. */
export type SlotKind = "name" | "home_name" | "text" | "year" | "place" | "list";

export interface SpineSlot {
  key: string;
  kind: SlotKind;
  /** Что это, по-русски — для админки «пробелов» и для промпта 2c. */
  label: string;
}

/** Историческая тема с окном по году рождения (таблица «Исторические темы — окна по году рождения»). */
export type HistoryTopic = "war" | "asharshylyk" | "deportation_1937" | "zheltoksan" | "nineties";

export interface SpineItem {
  /**
   * R1…G6 — как в документе. Порядок в массиве = порядок в главе для историй без года и второй ключ после хронологии
   * (#499: lib/book/assemble/source.ts orderStories). 01.12 переставлены: Y3 перед Y2, W3 перед W2, L5 перед L4 — номера те же.
   */
  id: string;
  block: LifeBlock;
  title: string;
  level: SpineLevel;
  /** Уровень в пакете, если отличается от общего (R6 и T4 — must у kz, T4 — must у koryo). */
  packLevel?: Partial<Record<SpinePack, SpineLevel>>;
  /** Пункт есть только у этих пакетов (R6, R7, C6, H5 — только kz). Нет поля — у всех. */
  onlyPacks?: SpinePack[];
  /** Вопросы банка, которые закрывают пункт (id из resolveBankV2; у пакетных — id слоя). Первый — основной. */
  questions: string[];
  /** Новый вопрос v2 (V2_NEW_QUESTIONS) — есть только в банке за флагом book_assembler. */
  newQuestion?: boolean;
  /** Что заполняем из любого ответа или уточнения (не только из вопроса пункта) — «Грумминг: Имена — слоты». */
  slots: SpineSlot[];
  /** Подзаголовок для сборщика — от первого лица рассказчика, с учётом пола (§3.8 «Ритм»). */
  caption: { f: string; m: string };
  /** Подпись берём из слова рассказчика, если оно известно («Апа» вместо «Мама»). */
  captionFromSlot?: string;
  /** Кому пункт задаём: пол рассказчика, есть ли дети (ветка «детей нет»). */
  when?: { gender?: StorytellerGender; hasChildren?: boolean };
  /** Историческая тема — спрашиваем по окну года рождения (HISTORY_WINDOWS). */
  history?: HistoryTopic;
  /** Бережная фраза ДЛЯ РАССКАЗЧИКА — дописывается к вопросу и звучит вслух (#582). Правила для движка — в notes. */
  gentle?: string;
  /** Заметки из документа: пакеты, ветвления, «не переспрашивать», #419. */
  notes?: string[];
  /**
   * В1a (флаг book_editions, решение Данила 18.12): один из «~10 лучших дополнительных» — nice-пункт, который задаём в версии
   * «Стандарт» (content/editions.ts, глубина must+top). Только пометка: в «Корнях» и без версии ничего не меняет. Список —
   * на утверждении у Влада (#1486).
   */
  standardPick?: true;
  /** Что пакет добавляет к пункту (в документе — колонка «Пакеты и заметки»). */
  packNotes?: Partial<Record<SpinePack, string>>;
}

const slot = (key: string, kind: SlotKind, label: string): SpineSlot => ({ key, kind, label });
const same = (s: string) => ({ f: s, m: s });

/** Слоты человека: имя, домашнее обращение, дело, черта, живая деталь (R3 «Мама» — из issue #425). */
const PERSON_SLOTS = (who: string): SpineSlot[] => [
  slot("name", "name", `имя ${who}`),
  slot("home_name", "home_name", `как звали дома (${who})`),
  slot("occupation", "text", "чем занимался(-ась)"),
  slot("trait", "text", "черта или случай"),
  slot("detail", "text", "живая деталь"),
];

export const SPINE: SpineItem[] = [
  // ── 1. Корни — 5 must ──
  {
    id: "R1", block: "roots", title: "Место и год рождения", level: "must", questions: ["roots-01"],
    slots: [slot("place", "place", "место рождения"), slot("year", "year", "год рождения")],
    caption: { f: "Где я родилась", m: "Где я родился" },
    packNotes: { kz: "+ род (ру) в минимуме" },
  },
  {
    id: "R2", block: "roots", title: "Кто был в семье: родители, братья и сёстры, кто жил с вами", level: "must",
    questions: ["roots-06", "roots-01"], newQuestion: true,
    slots: [slot("household", "list", "кто жил с вами"), slot("siblings", "list", "имена братьев и сестёр"), slot("sibling_order", "text", "кто старше, кто младше"), slot("detail", "text", "один случай или черта")],
    caption: same("Наша семья"),
    notes: ["roots-01 — частично, новый roots-06", "Братья и сёстры нужны древу и сказке", "Братья, сёстры — одна фраза-сцена, а не таблица (§3.8)"],
  },
  {
    id: "R3", block: "roots", title: "Мама: имя, чем занималась, какой была", level: "must", questions: ["roots-02"],
    slots: PERSON_SLOTS("мамы"), caption: same("Мама"), captionFromSlot: "home_name",
    notes: ["Имя обязательно; «апа», «омани» — не имя"],
  },
  {
    id: "R4", block: "roots", title: "Папа: имя, чем занимался, случай", level: "must", questions: ["roots-03"],
    slots: PERSON_SLOTS("папы"), caption: same("Папа"), captionFromSlot: "home_name",
    notes: ["Имя обязательно; «көке», «аппади» — не имя"],
  },
  {
    id: "R5", block: "roots", title: "Бабушки и дедушки: имена или как звали дома, откуда", level: "must", questions: ["roots-04"],
    slots: [slot("names", "list", "имена или как звали дома"), slot("origin", "place", "откуда"), slot("story", "text", "что о них рассказывали")],
    caption: same("Бабушки и дедушки"),
    notes: ["В общем банке родня по маме — внутри R5"],
    packNotes: { koryo: "откуда из Приморья / Кореи — в минимуме" },
  },
  {
    id: "R6", block: "roots", title: "Жеті ата, род, жуз", level: "nice", packLevel: { kz: "must" }, onlyPacks: ["kz"], questions: ["roots-kz-01"],
    slots: [slot("chain", "list", "цепочка предков по порядку"), slot("ru", "text", "род (ру)"), slot("zhuz", "text", "жуз"), slot("teller", "text", "кто учил")],
    caption: same("Жеті ата"),
    notes: ["Только kz", "Цепочка предков — вставка-«лесенка», не проза (§3.8)"],
  },
  {
    id: "R7", block: "roots", title: "Родня по маме — нағашы", level: "nice", onlyPacks: ["kz"], questions: ["roots-kz-02"],
    slots: [slot("place", "place", "где жили"), slot("people", "list", "кто"), slot("detail", "text", "что помнит")],
    caption: same("Нағашы"),
    notes: ["Только kz; в общем банке — внутри R5"],
  },
  {
    id: "R8", block: "roots", title: "Семейная легенда, история старших", level: "nice", questions: ["roots-05"],
    slots: [slot("teller", "text", "кто рассказывал"), slot("story", "text", "одна история целиком")],
    caption: same("Что рассказывали старшие"),
  },

  // ── 2. Детство — 2 must ──
  {
    id: "C1", block: "childhood", title: "Дом: где, какие годы, кто жил", level: "must", questions: ["childhood-01"],
    slots: [slot("place", "place", "где был дом"), slot("years", "year", "какие годы"), slot("household", "list", "кто жил в доме"), slot("detail", "text", "живая деталь")],
    caption: same("Наш дом"),
    notes: ["Место из «Корней» не переспрашивать — уточнение-мост"],
  },
  {
    id: "C2", block: "childhood", title: "Самый яркий случай", level: "must", questions: ["childhood-04"],
    slots: [slot("event", "text", "что произошло"), slot("age", "text", "сколько было лет"), slot("people", "list", "кто был рядом"), slot("detail", "text", "живая деталь")],
    caption: same("Случай из детства"),
  },
  {
    id: "C3", block: "childhood", title: "Самый близкий человек", level: "nice", standardPick: true, questions: ["childhood-05"],
    slots: [slot("person", "name", "кто это был"), slot("story", "text", "один случай вместе")],
    caption: same("Самый близкий человек"),
  },
  {
    id: "C4", block: "childhood", title: "Игры, с кем", level: "nice", questions: ["childhood-02"],
    slots: [slot("games", "text", "во что играли"), slot("people", "list", "с кем"), slot("place", "place", "где")],
    caption: same("Во что мы играли"),
  },
  {
    id: "C5", block: "childhood", title: "Помощь по дому и хозяйству", level: "nice", questions: ["childhood-03"],
    slots: [slot("chores", "text", "что делал(а)"), slot("age", "text", "сколько было лет")],
    caption: { f: "Как я помогала дома", m: "Как я помогал дома" },
  },
  {
    id: "C6", block: "childhood", title: "Жайлау", level: "nice", onlyPacks: ["kz"], questions: ["childhood-kz-01"],
    slots: [slot("place", "place", "где"), slot("when", "year", "когда"), slot("detail", "text", "что запомнилось")],
    caption: same("Жайлау"),
    notes: ["Только kz; честное «не была» — без уточнений"],
  },

  // ── 3. Юность и учёба — 2 must ──
  {
    id: "Y1", block: "youth", title: "Школа: где, годы, язык обучения", level: "must", questions: ["youth-01"],
    slots: [slot("place", "place", "где была школа"), slot("years", "year", "какие годы"), slot("language", "text", "язык обучения"), slot("detail", "text", "живая деталь")],
    caption: same("Школа"),
  },
  {
    // #499 (решение Данила 01.12): «Учитель» — перед «Выбором пути»: «буду как Зейнеп Қасымқызы» читается после рассказа, кто она.
    id: "Y3", block: "youth", title: "Учитель", level: "nice", standardPick: true, questions: ["youth-02"],
    slots: [slot("teacher", "name", "имя или предмет учителя"), slot("words", "text", "случай или его слова")],
    caption: same("Мой учитель"),
  },
  {
    id: "Y2", block: "youth", title: "Выбор пути: кем стать, где учился дальше", level: "must", questions: ["youth-04"],
    slots: [slot("choice", "text", "что выбрал(а)"), slot("place", "place", "где учился дальше"), slot("year", "year", "когда"), slot("influence", "name", "кто повлиял")],
    caption: { f: "Кем я решила стать", m: "Кем я решил стать" },
  },
  {
    id: "Y4", block: "youth", title: "Друзья юности", level: "nice", questions: ["youth-03"],
    slots: [slot("friends", "list", "имена друзей"), slot("met", "text", "где познакомились"), slot("together", "text", "что делали вместе")],
    caption: same("Друзья юности"),
    notes: ["«Где познакомились?» — один раз (#419)"],
  },
  {
    id: "Y5", block: "youth", title: "Мечта и сбылась ли", level: "nice", standardPick: true, questions: ["youth-05"],
    slots: [slot("dream", "text", "о чём мечтал(а)"), slot("came_true", "text", "сбылось ли и когда")],
    caption: { f: "О чём я мечтала", m: "О чём я мечтал" },
    notes: ["Желание ≠ факт"],
  },
  {
    // Решение Данила (issue #425, документ — «Армия»): nice, только мужчинам и если в «Юности» ещё есть место.
    id: "Y6", block: "youth", title: "Армия", level: "nice", questions: ["youth-06"], newQuestion: true,
    when: { gender: "m" },
    slots: [slot("where", "place", "где служил"), slot("years", "year", "какие годы"), slot("story", "text", "случай или армейский друг")],
    caption: { f: "Служба", m: "Как я служил" },
    notes: [
      "Только мужчине и если в «Юности» ещё есть место; уточнение — про армейского друга или случай",
      "Женщине не задаём, если она сама не заговорила об армии",
      "Николай: «после армии…» — армия звучит и без вопроса",
    ],
  },

  // ── 4. Работа и дело — 2 must ──
  {
    id: "W1", block: "work", title: "Профессия: где, с какого года, как пришёл", level: "must", questions: ["work-01"],
    slots: [slot("profession", "text", "профессия или дело"), slot("place", "place", "где"), slot("since", "year", "с какого года"), slot("how", "text", "как пришёл(-ла)")],
    caption: { f: "Кем я работала", m: "Кем я работал" },
  },
  {
    // #499 (решение Данила 01.12): «Первый рабочий день» — перед «Чем горжусь»: итог работы не раньше её начала.
    id: "W3", block: "work", title: "Первый рабочий день", level: "nice", questions: ["work-02"],
    slots: [slot("age", "text", "сколько было лет"), slot("detail", "text", "что было в тот день")],
    caption: same("Первый рабочий день"),
    notes: ["Место работы уже названо — не переспрашивать (#419)"],
  },
  {
    id: "W2", block: "work", title: "Чем гордится в работе", level: "must", questions: ["work-05"],
    slots: [slot("pride", "text", "чем гордится"), slot("when", "year", "когда"), slot("why", "text", "почему это важно")],
    caption: same("Чем я горжусь"),
  },
  {
    id: "W4", block: "work", title: "Трудный случай", level: "nice", standardPick: true, questions: ["work-04"],
    slots: [slot("event", "text", "что произошло"), slot("when", "year", "когда"), slot("helper", "name", "кто помог")],
    caption: same("Трудный случай"),
  },
  {
    id: "W5", block: "work", title: "Коллега", level: "nice", questions: ["work-03"],
    slots: [slot("colleague", "name", "кто это"), slot("story", "text", "случай вместе")],
    caption: same("Коллега"),
  },

  // ── 5. Любовь и семья — 2 must ──
  {
    id: "L1", block: "love", title: "Муж или жена: имя, когда и где познакомились", level: "must", questions: ["love-01"],
    slots: [slot("name", "name", "имя мужа или жены"), slot("when", "year", "когда познакомились"), slot("where", "place", "где познакомились"), slot("detail", "text", "живая деталь")],
    caption: { f: "Как я встретила мужа", m: "Как я встретил жену" },
    gentle: "Если не хочется — можно пропустить",
    notes: ["В минимум — «имя»; подпись в главе — «Знакомство с мужем» с учётом пола (#419)", "Вопросы про супруга — бережно (вдовство, развод)"],
  },
  {
    id: "L2", block: "love", title: "Дети: сколько, имена, годы рождения", level: "must", questions: ["love-06"], newQuestion: true,
    slots: [slot("count", "text", "сколько детей"), slot("names", "list", "имена детей"), slot("years", "year", "годы рождения"), slot("now", "text", "где они сейчас")],
    caption: same("Наши дети"),
    notes: ["Ветвление: нет детей → L4 пропустить; один / несколько (CHILDREN_BRANCH)", "Дети — одна фраза-сцена, а не таблица (§3.8)"],
  },
  {
    id: "L3", block: "love", title: "Свадьба", level: "nice", standardPick: true, questions: ["love-03"],
    slots: [slot("when", "year", "когда"), slot("where", "place", "где"), slot("people", "list", "кто был"), slot("custom", "text", "обычай или блюдо")],
    caption: same("Наша свадьба"),
    packNotes: { kz: "«той»" },
  },
  {
    // #499 (решение Данила 01.12): «Что понравилось в супруге» — перед «Именами детей».
    id: "L5", block: "love", title: "Что понравилось в супруге", level: "nice", questions: ["love-02"],
    slots: [slot("trait", "text", "какая черта"), slot("story", "text", "случай, когда это стало видно")],
    caption: { f: "Чем он мне понравился", m: "Чем она мне понравилась" },
    gentle: "Если не хочется — можно пропустить",
  },
  {
    id: "L4", block: "love", title: "Как выбирали имена детям", level: "nice", questions: ["love-04"],
    when: { hasChildren: true },
    slots: [slot("names", "list", "имена детей"), slot("who", "name", "кто выбирал"), slot("why", "text", "почему так назвали")],
    caption: same("Как мы выбирали имена"),
    notes: ["Подпись: «Как выбирали имена детям»"],
  },
  {
    id: "L6", block: "love", title: "Самый счастливый день", level: "nice", standardPick: true, questions: ["love-05"],
    slots: [slot("when", "year", "когда"), slot("event", "text", "что произошло"), slot("people", "list", "кто был рядом")],
    caption: same("Самый счастливый день"),
  },

  // ── 6. Трудные времена — 1 must ──
  {
    id: "H1", block: "hardship", title: "Что давало силы", level: "must", questions: ["hardship-05"],
    slots: [slot("time", "text", "какое это было время"), slot("strength", "text", "что или кто давал силы")],
    caption: same("Что давало мне силы"),
    notes: ["Единственный must: не травмирующий"],
  },
  {
    id: "H2", block: "hardship", title: "Кто помогал", level: "nice", questions: ["hardship-01"],
    slots: [slot("helper", "name", "кто помог"), slot("when", "year", "когда"), slot("how", "text", "чем помог")],
    caption: same("Кто нам помогал"),
  },
  {
    id: "H3", block: "hardship", title: "Война и после", level: "nice", standardPick: true, questions: ["hardship-02"], history: "war",
    slots: [slot("where", "place", "где жили"), slot("people", "list", "кто был рядом"), slot("how", "text", "как выживали")],
    caption: same("Война и после"),
    gentle: "Можно не отвечать",
  },
  {
    id: "H4", block: "hardship", title: "Переезд / 1937", level: "nice", standardPick: true, questions: ["hardship-03"],
    slots: [slot("who", "list", "кто переезжал"), slot("from_to", "place", "откуда и куда"), slot("memory", "text", "что помнит или что рассказывали")],
    caption: same("Как мы переезжали"),
    gentle: "Расскажите только то, чем хочется поделиться",
    packNotes: { koryo: "1937 — бережно (окно deportation_1937)" },
  },
  {
    // Л2d (#1309): Голодомор слоя ua (hardship-ua-01) — тот же пункт и то же окно asharshylyk, что ашаршылық
    id: "H5", block: "hardship", title: "Голод 1930-х, Желтоқсан", level: "nice", onlyPacks: ["kz", "ua"], questions: ["hardship-kz-01", "hardship-kz-02", "hardship-ua-01"],
    slots: [slot("memory", "text", "что помнит или что рассказывали в семье")],
    caption: same("Что рассказывали в семье"),
    // #582: gentle звучит рассказчику (приписка к вопросу) — правило для движка живёт в notes
    gentle: "Если не хочется — можно пропустить",
    notes: ["Только kz и ua; ашаршылық и Голодомор (ua) — окно asharshylyk, Желтоқсан — окно zheltoksan", "Не первыми; отказ — без уточнений"],
  },
  {
    // Грумминг 01.12, «Исторические темы»: hardship-06 (nice) для родившихся ≤ 1975. В таблицу «Костяк по главам» не вписан —
    // встаёт после H5 по хронологии (H7 — новый номер, чтобы не сдвигать утверждённые H1–H6).
    id: "H7", block: "hardship", title: "Девяностые", level: "nice", questions: ["hardship-06"], newQuestion: true, history: "nineties",
    slots: [slot("how", "text", "как жила семья"), slot("help", "text", "что или кто помогал")],
    caption: same("Девяностые"),
  },
  {
    id: "H6", block: "hardship", title: "О ком скучаете", level: "nice", questions: ["hardship-04"],
    slots: [slot("person", "name", "кто этот человек"), slot("memory", "text", "одно светлое воспоминание")],
    caption: same("О ком я скучаю"),
    gentle: "Если не хочется говорить — можно пропустить",
  },

  // ── 7. Традиции и кухня — 2 must ──
  {
    id: "T1", block: "traditions", title: "Блюда дома", level: "must", questions: ["traditions-01"],
    slots: [slot("dishes", "list", "какие блюда"), slot("cook", "name", "кто готовил")],
    caption: same("Что готовили у нас дома"),
    notes: ["Пакеты переформулируют"],
  },
  {
    id: "T2", block: "traditions", title: "Праздники", level: "must", questions: ["traditions-03"],
    slots: [slot("holiday", "text", "какой праздник"), slot("people", "list", "кто собирался"), slot("food", "text", "что делали или готовили")],
    caption: same("Наши праздники"),
    packNotes: { kz: "Наурыз", koryo: "асянди, хвангаб, Ханщи" },
  },
  {
    id: "T3", block: "traditions", title: "Лучший повар и рецепт", level: "nice", standardPick: true, questions: ["traditions-02"],
    slots: [slot("cook", "name", "кто готовил"), slot("dish", "text", "какое блюдо (как называли в семье)"), slot("steps", "list", "как готовили по шагам")],
    caption: same("Рецепт нашей семьи"),
    notes: ["Рецепт — минимум одно уточнение (#419)", "Рецепт — карточка блока «Решения» (позже, не в 1c)"],
  },
  {
    id: "T4", block: "traditions", title: "Слова семьи", level: "nice", standardPick: true, packLevel: { kz: "must", koryo: "must" }, questions: ["traditions-04"],
    slots: [slot("words", "list", "какие слова"), slot("meaning", "text", "что значат"), slot("from", "name", "от кого слышал(а)")],
    caption: same("Слова нашей семьи"),
    notes: ["Кормит словарь и глоссарий"],
  },
  {
    id: "T5", block: "traditions", title: "Обычай, который сохранить", level: "nice", questions: ["traditions-05"],
    slots: [slot("custom", "text", "какой обычай"), slot("from", "name", "от кого пришёл"), slot("why", "text", "почему сохранить")],
    caption: same("Что я хочу сохранить"),
  },

  // ── 8. Слова внукам — 2 must ──
  {
    id: "G1", block: "legacy", title: "Внуки и правнуки: как зовут, сколько", level: "must", questions: ["legacy-06"], newQuestion: true,
    slots: [slot("grandchildren", "list", "имена внуков"), slot("parents", "text", "чьи это дети"), slot("great", "list", "правнуки, если есть")],
    caption: same("Наши внуки"),
    notes: ["Нужен древу и обеим сказкам (#405)"],
  },
  {
    id: "G2", block: "legacy", title: "Чем гордится в детях и внуках", level: "nice", standardPick: true, questions: ["legacy-03"],
    slots: [slot("who", "list", "кем гордится"), slot("what", "text", "чем именно"), slot("story", "text", "случай или деталь")],
    caption: same("Чем я горжусь в детях и внуках"),
    notes: ["Нет детей — часть «по детям» пропускается (CHILDREN_BRANCH)"],
  },
  {
    id: "G3", block: "legacy", title: "Что радует сегодня", level: "nice", questions: ["legacy-01"],
    slots: [slot("joy", "text", "что радует"), slot("people", "list", "кто рядом")],
    caption: same("Что радует меня сегодня"),
  },
  {
    id: "G4", block: "legacy", title: "Урок жизни", level: "nice", standardPick: true, questions: ["legacy-02"],
    slots: [slot("lesson", "text", "главный урок"), slot("story", "text", "случай, после которого понял(а)")],
    caption: same("Чему меня научила жизнь"),
  },
  {
    id: "G5", block: "legacy", title: "Что знать о корнях", level: "nice", questions: ["legacy-04"],
    slots: [slot("what", "text", "что важно знать"), slot("pass_on", "text", "слово, блюдо или обычай")],
    caption: same("Что знать о наших корнях"),
  },
  {
    id: "G6", block: "legacy", title: "Наказ внукам", level: "must", questions: ["legacy-05"],
    slots: [slot("address", "text", "обращение — как сказал рассказчик"), slot("message", "text", "главная мысль или наказ"), slot("why", "text", "почему это важно")],
    caption: same("Наказ внукам"),
    notes: ["Последний в книге; обращение — как сказал рассказчик", "Отдельная страница книги — позже (блок «Наказ внукам»)"],
  },
];

/** Итого must в общем банке — 18 (5 + 2 + 2 + 2 + 2 + 1 + 2 + 2). У kz +2 (R6, T4), у koryo +1 (T4). */
export const MUST_TOTAL = { general: 18, kz: 20, koryo: 19, ua: 18, tr: 18 } as const;

/** Пакеты семьи → id слоёв, которые меняют костяк. */
function spinePacks(packs: readonly string[] | null | undefined): SpinePack[] {
  return (packs ?? []).filter((p): p is SpinePack => p === "kz" || p === "koryo" || p === "ua" || p === "tr");
}

/** Уровень пункта для семьи: must, если must в общем банке или в любом её пакете. */
export function levelFor(item: SpineItem, packs: readonly string[] | null | undefined): SpineLevel {
  if (item.level === "must") return "must";
  return spinePacks(packs).some((p) => item.packLevel?.[p] === "must") ? "must" : "nice";
}

/** Пункты костяка для семьи (без чужих пакетных пунктов), в порядке повествования; `block` — только одна глава. */
export function spineFor(packs: readonly string[] | null | undefined, block?: LifeBlock): (SpineItem & { level: SpineLevel })[] {
  const own = spinePacks(packs);
  return SPINE.filter((i) => (!block || i.block === block) && (!i.onlyPacks || i.onlyPacks.some((p) => own.includes(p)))).map((i) => ({
    ...i,
    level: levelFor(i, packs),
  }));
}

/**
 * Подпись пункта для сборщика: слово рассказчика из слота («Апа»), иначе по полу. Пол неизвестен (#415 ещё не у всех
 * семей) и подписи по полу разные — заголовок пункта, без угадывания рода глагола.
 */
export function captionFor(
  item: Pick<SpineItem, "caption" | "captionFromSlot" | "title">,
  gender: StorytellerGender | null,
  slots: Record<string, string | undefined> = {},
): string {
  const word = item.captionFromSlot ? slots[item.captionFromSlot]?.trim() : undefined;
  if (word) return word.charAt(0).toUpperCase() + word.slice(1);
  if (gender) return item.caption[gender];
  return item.caption.f === item.caption.m ? item.caption.f : item.title;
}

// ── Правило слотов (для 2c; здесь — данные и тест) ──
// Документ, «Грумминг: Имена — слоты»: слот заполняется из любого ответа и уточнения. Имя прозвучало ясно или подтверждено
// семьёй в словаре → об имени не спрашиваем, а вплетаем в следующий вопрос («А чем занималась ваша мама, Күләш-апа?»).
// Прозвучало, но распознавание не уверено → один переспрос «Правильно ли я поняла: Күләш?». Только домашнее обращение
// («апа», «көке», «аппади», «омани») или ничего → один явный вопрос: «Вы называли её апа, а как её звали по имени?» (#489).

/** Домашние обращения, которые НЕ имя (документ: «апа», «көке», «аппади», «омани»; в правках минимума — и «мама», «папа»). */
export const NOT_A_NAME = ["апа", "апам", "көке", "көкем", "аппади", "омани", "мама", "папа"] as const;

const yo = (s: string) => s.trim().toLowerCase().replace(/ё/g, "е");

/** «апа», «Көкем», «омани» — обращение, а не имя. «Күләш-апа» — имя есть (Күләш). */
export function isHomeWordOnly(value: string | null | undefined): boolean {
  const v = yo(value ?? "").replace(/[«»"'.,!?]/g, "");
  if (!v) return true;
  return v.split(/[\s-]+/).filter(Boolean).every((w) => (NOT_A_NAME as readonly string[]).includes(w));
}

export type NameSlotState = {
  /** Что прозвучало (имя или обращение); нет — null */
  value: string | null;
  /** Расшифровка уверена (нет пометки распознавания и это не обрывок) */
  clear: boolean;
  /** Семья подтвердила имя в словаре (#414 «Имя верное») */
  confirmed?: boolean;
};

/** Что делать интервью со слотом-именем: не спрашивать (и вплетать), переспросить, или спросить один раз. */
export function nameSlotAction(s: NameSlotState): "weave" | "confirm" | "ask" {
  if (s.confirmed && !isHomeWordOnly(s.value)) return "weave";
  if (isHomeWordOnly(s.value)) return "ask";
  return s.clear ? "weave" : "confirm";
}

// ── Окна по году рождения (документ, «Исторические темы — окна по году рождения») ──
// Правило для всех поколений v2: своя память — спрашиваем о себе; не застал — только «что рассказывали старшие» и только если
// тема уже прозвучала в рассказе; иначе не спрашиваем. Год рождения — на /start и в R1.

export type WindowMode =
  /** своя память — спрашиваем о себе */
  | "own"
  /** война, родившиеся 1938–1950: «детство после войны» — своя память, но о послевоенном детстве */
  | "postwar_childhood"
  /** память семьи: «что рассказывали старшие» (если `ifHeard` — только если тема уже звучала) */
  | "family"
  | "skip";

export interface HistoryWindow {
  topic: HistoryTopic;
  title: string;
  /** Вопросы банка темы (у пакетных — id слоя). */
  questions: string[];
  /** Только у этих пакетов; нет — у всех. */
  packs?: SpinePack[];
  /** А5: не для семей, у которых есть слои и все они отсюда (кореец в Турции с корейскими традициями — спрашиваем). */
  notPacks?: SpinePack[];
  /** Своя память, если родился не позже (null — «практически никто»). */
  ownMaxYear: number | null;
  /** «Детство после войны» для родившихся в этом диапазоне (только война). */
  postwar?: [number, number];
  /** Память семьи: кому (всем после окна / не задаём) и при каком условии. */
  family: null | { ifHeard?: { cue: string; keywords?: string[]; block?: LifeBlock } };
  /** Как спрашивать про память семьи — формулировка из документа (смысл, а не реплика). */
  familyAsk?: string;
  /** А5: своя формулировка для слоя — у его семей тема была другой. */
  familyAskIn?: Partial<Record<SpinePack, string>>;
  note?: string;
}

export const HISTORY_WINDOWS: HistoryWindow[] = [
  {
    topic: "war", title: "Война 1941–1945", questions: ["hardship-02"], ownMaxYear: 1937, postwar: [1938, 1950],
    family: { ifHeard: { cue: "в рассказе уже был фронт, похоронка, трудармия", keywords: ["фронт", "похоронк", "трудармия", "трудармии", "қара қағаз"] } },
    familyAsk: "Кто из родных воевал или работал в тылу, что рассказывали?",
    // Турция в войну почти не воевала: мобилизация и хлеб по карточкам с января 1942 (источник — docs/status/А5.md)
    familyAskIn: { tr: "Как семья жила в годы войны, когда мужчин призывали в армию, а хлеб давали по карточкам, — что рассказывали?" },
  },
  {
    // Л2d (#1309, решение Данила 16.12): Голодомор слоя ua — по тому же окну: только «что рассказывали в семье» и только
    // если в «Корнях» звучали переезд или потеря предков (эвристика lib/interview/spine.ts знает и «голодомор»)
    topic: "asharshylyk", title: "Голод 1930-х: ашаршылық, Голодомор", questions: ["hardship-kz-01", "hardship-ua-01"], packs: ["kz", "ua"], ownMaxYear: null,
    family: { ifHeard: { cue: "в «Корнях» был переезд или потеря предков", block: "roots" } },
    familyAsk: "Рассказывали ли в семье?",
  },
  {
    topic: "deportation_1937", title: "Переселение 1937", questions: ["hardship-03"], packs: ["koryo"], ownMaxYear: 1932,
    family: {},
    familyAsk: "Что рассказывали старшие? — мягко, отказ без уточнений",
    note: "Всем koryo: не застал — «что рассказывали старшие», без условия «тема уже звучала»",
  },
  { topic: "zheltoksan", title: "Желтоқсан 1986", questions: ["hardship-kz-02"], packs: ["kz"], ownMaxYear: 1970, family: null },
  { topic: "nineties", title: "Девяностые", questions: ["hardship-06"], notPacks: ["tr"], ownMaxYear: 1975, family: null },
];

/**
 * Как спрашивать историческую тему: по году рождения и по тому, звучала ли тема. Год неизвестен — как «не застал»
 * (самое бережное: тема только если уже звучала). Тема чужого пакета — skip.
 */
export function historyWindow(
  topic: HistoryTopic,
  ctx: { birthYear: number | null | undefined; packs?: readonly string[] | null; topicHeard?: boolean },
): WindowMode {
  const w = HISTORY_WINDOWS.find((x) => x.topic === topic);
  if (!w) return "skip";
  if (w.packs && !w.packs.some((p) => (ctx.packs ?? []).includes(p))) return "skip";
  const layers = (ctx.packs ?? []).filter((p) => p !== "general");
  if (w.notPacks && layers.length > 0 && layers.every((p) => (w.notPacks as readonly string[]).includes(p))) return "skip";
  const y = ctx.birthYear ?? null;
  if (y !== null && w.ownMaxYear !== null && y <= w.ownMaxYear) return "own";
  if (y !== null && w.postwar && y >= w.postwar[0] && y <= w.postwar[1]) return "postwar_childhood";
  if (!w.family) return "skip";
  if (w.family.ifHeard && !ctx.topicHeard) return "skip";
  return "family";
}

/** Как спросить семью о том, чего рассказчик не застал: формулировка первого слоя семьи, у которого она своя, иначе общая. */
export function familyAskFor(w: HistoryWindow, packs: readonly string[] | null | undefined): string {
  const layers = (packs ?? []).filter((p) => p !== "general");
  const own = layers.length === 1 ? w.familyAskIn?.[layers[0] as SpinePack] : undefined;
  return own ?? w.familyAsk ?? "Что рассказывали старшие?";
}

/** Звучала ли тема в рассказе — по ключевым словам окна (для войны). Без ключевых слов — решает 2c (смысл, ИИ). */
export function topicHeardByKeywords(topic: HistoryTopic, text: string): boolean | null {
  const kw = HISTORY_WINDOWS.find((x) => x.topic === topic)?.family?.ifHeard?.keywords;
  if (!kw) return null;
  const t = yo(text);
  return kw.some((k) => t.includes(yo(k)));
}

// ── Ветвление по детям (документ: «детей нет» → love-04 и G2 по детям пропускаются, без уточнений) ──
// #654: «детей нет» уже известно → не задаём и сам вопрос о детях (love-06, L2), и вопрос о внуках (legacy-06, G1 —
// решение 2c, Данил 01.12, #484). Один список на всё: очередь вопросов, пробелы, уточнения по слотам.
export const CHILDREN_BRANCH = {
  /** Ответ «детей нет» (или так в анкете) */
  none: { skipQuestions: ["love-06", "love-04", "legacy-06"], partial: [{ question: "legacy-03", part: "по детям" }], followups: false },
  /** Один ребёнок — формулировки в единственном числе (2c) */
  one: { singular: true },
} as const;

/** Вопросы, которые не задаём семье без детей. */
export function skippedWithoutChildren(): readonly string[] {
  return CHILDREN_BRANCH.none.skipQuestions;
}

/** Пункт костяка, который семье без детей не задаём совсем (L2 дети, L4 имена детей, G1 внуки) — и слоты его не уточняем. */
export function itemSkippedWithoutChildren(item: Pick<SpineItem, "questions" | "when">): boolean {
  return Boolean(item.when?.hasChildren) || item.questions.some((q) => skippedWithoutChildren().includes(q));
}

// ── Банк v2 (за флагом book_assembler) ──

/**
 * Банк семьи по пакетам — v2: костяк GENERAL_QUESTIONS_V2 (новые вопросы и правки минимума) + те же слои пакетов.
 * Флаг выключен — resolveBank (v1) как раньше; новые вопросы и правки минимума видны только здесь.
 */
export function resolveBankV2(packs: readonly string[], spokenLang: SpokenLang): Question[] {
  return resolveBank(packs, spokenLang, CULTURE_PACKS, GENERAL_QUESTIONS_V2);
}

/** Банк семьи с учётом флага book_assembler (вызывает 2c: `flag("book_assembler", ctx)` → bookAssembler). */
export function bankFor(packs: readonly string[], spokenLang: SpokenLang, o: { bookAssembler: boolean }): Question[] {
  return o.bookAssembler ? resolveBankV2(packs, spokenLang) : resolveBank(packs, spokenLang);
}

/** Пункты костяка, которые закрывает вопрос (у вопроса второго слоя «<id>-<слой>» — пункты исходного). */
export function spineItemsForQuestion(questionId: string): SpineItem[] {
  const base = questionId.replace(PACK_SUFFIX, "");
  return SPINE.filter((i) => i.questions.includes(questionId) || i.questions.includes(base));
}

/** Порядок историй главы по костяку: индекс первого пункта, который закрывает вопрос; вне костяка — в конец. */
export function spineOrder(questionId: string | null | undefined): number {
  if (!questionId) return Number.MAX_SAFE_INTEGER;
  const items = spineItemsForQuestion(questionId);
  return items.length ? Math.min(...items.map((i) => SPINE.indexOf(i))) : Number.MAX_SAFE_INTEGER;
}

/**
 * #525 (решения Данила 02.12) — данные для порядка историй в главе (lib/book/assemble/source.ts orderStories).
 *
 * «Портретные» пункты: описание человека, а не событие. Стоят на своём месте по костяку — год из уточнения
 * («познакомились в 1990-м» в рассказе «что понравилось в супруге») их не двигает. Место в костяке: love-02 (L5) прямо
 * перед love-04 (L4), youth-02 (Y3) — перед youth-04 (Y2), work-02 (W3) — перед work-05 (W2).
 */
export const PORTRAIT_ITEMS: readonly string[] = [
  "R3", // мама
  "R4", // папа
  "C3", // самый близкий человек
  "Y3", // учитель
  "Y4", // друзья юности
  "W3", // первый рабочий день
  "W5", // коллега
  "L5", // что понравилось в супруге
  "T3", // лучший повар
  "H6", // о ком скучаете
];

/**
 * Пункты «Корней» о предках и о том, что было до рождения рассказчика: мама и папа, бабушки и дедушки, жеті ата, нағашы,
 * истории старших. Их истории идут блоком сразу за рассказом о рождении (R1): портреты мамы и папы — на своих местах по
 * костяку (первыми), остальное — по годам. Мама и папа — в блоке (eval 02.12: оценщик отметил «Корни», где отец и мама
 * шли уже после жеті ата и нағашы, — «глава собрана как ряд карточек», ось «порядок» 2 из 5).
 */
export const ANCESTOR_ITEMS: readonly string[] = ["R3", "R4", "R5", "R6", "R7", "R8"];

/** Для тестов и админки: все id вопросов v2 по пакетам (без проверки текста языка). */
export function bankIdsV2(packs: readonly string[]): string[] {
  const layers = packs.filter((p) => p !== "general" && CULTURE_PACKS[p]).map((p) => CULTURE_PACKS[p]!);
  return applyPacks(GENERAL_QUESTIONS_V2, layers).map((q) => q.id);
}

export const SPINE_BLOCKS: readonly LifeBlock[] = LIFE_BLOCKS;
