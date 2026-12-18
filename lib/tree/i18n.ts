// Л11b (#1452): подписи древа на языке интерфейса — родство (KinLabel), роли мест («мама», «сын»…) и названия рядов.
// Логика родства (lib/tree/labels.ts) по-прежнему считает по-русски; здесь — только показ. Русский интерфейс получает
// ровно прежние строки (label.ru, PLACE_ROLES.ru, rowTitle().ru) — без словаря и без изменений.
// Переводы писал Claude, носителем не вычитаны (kk / ko / uk — вместе с #1351). Нет перевода — русская подпись, как раньше.
import type { Locale } from "@/lib/i18n/locales";
import type { PlaceRole } from "./edit";
import type { KinLabel } from "./labels";
import type { RowTitle } from "./rows";

type Other = Exclude<Locale, "ru">;
// ТР1: tr — необязательный (родство tr — ТР3); нет перевода — русская подпись, как раньше
type Row = Record<Exclude<Other, "tr">, string> & { tr?: string };
const R = (en: string, kk: string, uk: string, ko: string): Row => ({ en, kk, uk, ko });

/** Родство по русской подписи (label.ru) — набор подписей закрытый, весь в lib/tree/labels.ts. */
const KIN: Record<string, Row> = {
  мама: R("mother", "анасы", "мама", "어머니"),
  папа: R("father", "әкесі", "тато", "아버지"),
  родитель: R("parent", "ата-анасы", "батько чи мати", "부모"),
  бабушка: R("grandmother", "әжесі", "бабуся", "할머니"),
  дедушка: R("grandfather", "атасы", "дідусь", "할아버지"),
  "дедушка или бабушка": R("grandparent", "атасы не әжесі", "дідусь чи бабуся", "조부모"),
  прабабушка: R("great-grandmother", "үлкен әжесі", "прабабуся", "증조할머니"),
  прадедушка: R("great-grandfather", "үлкен атасы", "прадідусь", "증조할아버지"),
  прадед: R("great-grandparent", "бабасы", "прадід", "증조부모"),
  прапрабабушка: R("great-great-grandmother", "арғы әжесі", "прапрабабуся", "고조할머니"),
  прапрадедушка: R("great-great-grandfather", "арғы атасы", "прапрадідусь", "고조할아버지"),
  предок: R("ancestor", "арғы бабасы", "предок", "선조"),
  дочь: R("daughter", "қызы", "донька", "딸"),
  сын: R("son", "ұлы", "син", "아들"),
  ребёнок: R("child", "баласы", "дитина", "자녀"),
  внучка: R("granddaughter", "немересі", "онука", "손녀"),
  внук: R("grandson", "немересі", "онук", "손자"),
  правнучка: R("great-granddaughter", "шөбересі", "правнучка", "증손녀"),
  правнук: R("great-grandson", "шөбересі", "правнук", "증손자"),
  жена: R("wife", "әйелі", "дружина", "아내"),
  муж: R("husband", "күйеуі", "чоловік", "남편"),
  супруг: R("spouse", "жұбайы", "подружжя", "배우자"),
  сестра: R("sister", "әпкесі не сіңлісі", "сестра", "자매"),
  брат: R("brother", "ағасы не інісі", "брат", "형제"),
  "брат или сестра": R("sibling", "бауыры", "брат чи сестра", "형제자매"),
  тётя: R("aunt", "апасы", "тітка", "고모·이모"),
  дядя: R("uncle", "ағасы", "дядько", "삼촌"),
  "дядя или тётя": R("uncle or aunt", "ағасы не апасы", "дядько чи тітка", "삼촌·고모"),
  племянница: R("niece", "жиені", "племінниця", "조카"),
  племянник: R("nephew", "жиені", "племінник", "조카"),
  "двоюродная сестра": R("cousin", "немере апасы", "двоюрідна сестра", "사촌"),
  "двоюродный брат": R("cousin", "немере ағасы", "двоюрідний брат", "사촌"),
  невестка: R("daughter-in-law", "келіні", "невістка", "며느리"),
  зять: R("son-in-law", "күйеу баласы", "зять", "사위"),
  "зять или невестка": R("child-in-law", "күйеу баласы не келіні", "зять чи невістка", "사위·며느리"),
  "жена брата": R("sister-in-law", "жеңгесі", "братова", "형수·제수"),
  "муж сестры": R("brother-in-law", "жездесі", "зять", "매형·매제"),
  "сестра супруга": R("sister-in-law", "жұбайының апасы", "сестра подружжя", "처제·시누이"),
  "брат супруга": R("brother-in-law", "жұбайының ағасы", "брат подружжя", "처남·시동생"),
  "жена отца": R("stepmother", "өгей шешесі", "мачуха", "새어머니"),
  "муж мамы": R("stepfather", "өгей әкесі", "вітчим", "새아버지"),
  "жена дяди": R("aunt by marriage", "ағасының әйелі", "дружина дядька", "숙모"),
  "муж тёти": R("uncle by marriage", "апасының күйеуі", "чоловік тітки", "고모부·이모부"),
  "внучатая племянница": R("grandniece", "жиеннің қызы", "внучата племінниця", "종손녀"),
  "внучатый племянник": R("grandnephew", "жиеннің ұлы", "внучатий племінник", "종손"),
  "двоюродная племянница": R("first cousin once removed", "немере жиені", "двоюрідна племінниця", "오촌 조카"),
  "двоюродный племянник": R("first cousin once removed", "немере жиені", "двоюрідний племінник", "오촌 조카"),
  "жена внука": R("grandson's wife", "немересінің әйелі", "дружина онука", "손부"),
  "муж внучки": R("granddaughter's husband", "немересінің күйеуі", "чоловік онуки", "손서"),
  сватья: R("co-mother-in-law", "құдағиы", "сваха", "사돈"),
  сват: R("co-father-in-law", "құдасы", "сват", "사돈"),
  свекровь: R("mother-in-law", "енесі", "свекруха", "시어머니"),
  свёкор: R("father-in-law", "қайын атасы", "свекор", "시아버지"),
  тёща: R("mother-in-law", "қайын енесі", "теща", "장모"),
  тесть: R("father-in-law", "қайын атасы", "тесть", "장인"),
  "родитель мужа": R("parent-in-law", "күйеуінің ата-анасы", "батьки чоловіка", "시부모"),
  "родитель жены": R("parent-in-law", "әйелінің ата-анасы", "батьки дружини", "처부모"),
  "мама супруга": R("mother-in-law", "жұбайының анасы", "мама подружжя", "배우자의 어머니"),
  "папа супруга": R("father-in-law", "жұбайының әкесі", "тато подружжя", "배우자의 아버지"),
  "родитель супруга": R("parent-in-law", "жұбайының ата-анасы", "батьки подружжя", "배우자의 부모"),
  рассказчица: R("storyteller", "әңгімеші", "оповідачка", "화자"),
  рассказчик: R("storyteller", "әңгімеші", "оповідач", "화자"),
  родня: R("relative", "туысы", "рідня", "친척"),
};

const ROLES: Record<PlaceRole, Row> = {
  mother: KIN["мама"]!,
  father: KIN["папа"]!,
  wife: KIN["жена"]!,
  husband: KIN["муж"]!,
  daughter: KIN["дочь"]!,
  son: KIN["сын"]!,
  sister: KIN["сестра"]!,
  brother: KIN["брат"]!,
};

/** Ряды древа (rel −4…4), как RU в lib/tree/rows.ts; «0» у рассказчицы — отдельно. */
const ROWS: Record<string, Row> = {
  "-4": R("Ancestors", "Арғы бабалар", "Предки", "선조"),
  "-3": R("Great-grandparents", "Бабалар", "Прадіди", "증조부모"),
  "-2": R("Grandparents", "Ата-әже", "Бабусі й дідусі", "조부모"),
  "-1": R("Parents", "Ата-ана", "Батьки", "부모"),
  "0": R("Storyteller and family", "Әңгімеші және отбасы", "Оповідач і родина", "화자와 가족"),
  "0f": R("Storyteller and family", "Әңгімеші және отбасы", "Оповідачка і родина", "화자와 가족"),
  "1": R("Children", "Балалар", "Діти", "자녀"),
  "2": R("Grandchildren", "Немерелер", "Онуки", "손주"),
  "3": R("Great-grandchildren", "Шөберелер", "Правнуки", "증손주"),
  "4": R("Great-great-grandchildren", "Шөпшектер", "Праправнуки", "고손주"),
};

/** Подпись родства на языке интерфейса; ru — label.ru как раньше. */
export function kinText(label: Pick<KinLabel, "ru"> | null | undefined, locale: Locale): string | undefined {
  if (!label) return undefined;
  if (locale === "ru") return label.ru;
  return KIN[label.ru]?.[locale] ?? label.ru;
}

/** Роль места («мама», «сын»…) на языке интерфейса; ru — PLACE_ROLES.ru как раньше. */
export function placeRoleText(role: { role: PlaceRole; ru: string }, locale: Locale): string {
  return locale === "ru" ? role.ru : (ROLES[role.role]?.[locale] ?? role.ru);
}

/** Название ряда на языке интерфейса; ru — rowTitle().ru как раньше. */
export function rowText(title: RowTitle, rel: number | null, locale: Locale, viewerFemale = false): string {
  if (locale === "ru" || rel === null) return title.ru;
  const k = String(Math.max(-4, Math.min(4, rel)));
  return ROWS[k === "0" && viewerFemale ? "0f" : k]?.[locale] ?? title.ru;
}

/** Второй язык ряда (ko / kk по языкам книги) — не повторять, если интерфейс уже на нём. */
export function rowSecond(title: RowTitle, locale: Locale): string | null {
  return title.lang && title.lang === locale ? null : title.second;
}

/** Для тестов: все русские подписи, у которых есть перевод. */
export const KIN_KEYS = Object.keys(KIN);
