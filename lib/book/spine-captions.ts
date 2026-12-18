// Л3a (#1334, флаг book_any_lang): подписи пунктов костяка («Мама», «Школа» — content/questions/spine.ts) на языках
// главы. Русские подписи — в самом костяке (captionFor); kk / ko — прежняя таблица #550 (lib/book/narrator.ts,
// ITEM_CAPTIONS); здесь — en / uk для главы, собранной на языке рассказа. Тексты en / uk — Claude, на вычитку носителям
// (#1339), как названия глав. Пункта нет в таблице — подписи на этом языке нет
// (русскую в главу на другом языке не ставим). Слово рассказчика из слота («Апа») — как есть, на любом языке.
import { captionFor, type SpineItem, type StorytellerGender } from "@/content/questions/spine";
import type { BookLang } from "@/lib/types";
import { capitalIn } from "@/lib/i18n/case";
import { itemCaptionIn as kkKoCaption } from "./narrator";

type Cap = string | { f: string; m: string };
type Lang = "en" | "uk";
// ТР1: tr — необязательный, подписи на турецком — ТР3; нет подписи — null, как у пункта без таблицы

export const SPINE_CAPTIONS: Readonly<Record<string, Readonly<Record<Lang, Cap> & { tr?: Cap }>>> = {
  R1: { en: "Where I was born", uk: { f: "Де я народилася", m: "Де я народився" } },
  R2: { en: "Our family", uk: "Наша родина" },
  R3: { en: "Mother", uk: "Мама" },
  R4: { en: "Father", uk: "Тато" },
  R5: { en: "Grandparents", uk: "Бабусі й дідусі" },
  R6: { en: "Seven generations", uk: "Сім поколінь" },
  R7: { en: "Mother's kin", uk: "Родина по матері" },
  R8: { en: "What the elders told", uk: "Що розповідали старші" },
  C1: { en: "Our home", uk: "Наш дім" },
  C2: { en: "A childhood story", uk: "Випадок із дитинства" },
  C3: { en: "The person closest to me", uk: "Найближча людина" },
  C4: { en: "The games we played", uk: "У що ми гралися" },
  C5: { en: "How I helped at home", uk: { f: "Як я допомагала вдома", m: "Як я допомагав удома" } },
  C6: { en: "Summer pastures", uk: "Літні пасовища" },
  Y1: { en: "School", uk: "Школа" },
  Y3: { en: "My teacher", uk: "Мій учитель" },
  Y2: { en: "What I chose to become", uk: { f: "Ким я вирішила стати", m: "Ким я вирішив стати" } },
  Y4: { en: "Friends of my youth", uk: "Друзі юності" },
  Y5: { en: "What I dreamed of", uk: { f: "Про що я мріяла", m: "Про що я мріяв" } },
  Y6: { en: "Service", uk: { f: "Служба", m: "Як я служив" } },
  W1: { en: "My work", uk: { f: "Ким я працювала", m: "Ким я працював" } },
  W3: { en: "My first day at work", uk: "Перший робочий день" },
  W2: { en: "What I am proud of", uk: "Чим я пишаюся" },
  W4: { en: "A hard time at work", uk: "Важкий випадок" },
  W5: { en: "A colleague", uk: "Колега" },
  L1: { en: { f: "How I met my husband", m: "How I met my wife" }, uk: { f: "Як я зустріла чоловіка", m: "Як я зустрів дружину" } },
  L2: { en: "Our children", uk: "Наші діти" },
  L3: { en: "Our wedding", uk: "Наше весілля" },
  L5: { en: { f: "What drew me to him", m: "What drew me to her" }, uk: { f: "Чим він мені сподобався", m: "Чим вона мені сподобалася" } },
  L4: { en: "How we chose the names", uk: "Як ми обирали імена" },
  L6: { en: "The happiest day", uk: "Найщасливіший день" },
  H1: { en: "What gave me strength", uk: "Що давало мені сили" },
  H2: { en: "Who helped us", uk: "Хто нам допомагав" },
  H3: { en: "The war and after", uk: "Війна і після" },
  H4: { en: "How we moved", uk: "Як ми переїжджали" },
  H5: { en: "What the family told", uk: "Що розповідали в родині" },
  H7: { en: "The nineties", uk: "Дев'яності" },
  H6: { en: "Who I miss", uk: "За ким я сумую" },
  T1: { en: "What we cooked at home", uk: "Що готували в нас удома" },
  T2: { en: "Our holidays", uk: "Наші свята" },
  T3: { en: "Our family recipe", uk: "Рецепт нашої родини" },
  T4: { en: "Our family words", uk: "Слова нашої родини" },
  T5: { en: "What I want to keep", uk: "Що я хочу зберегти" },
  G1: { en: "Our grandchildren", uk: "Наші онуки" },
  G2: { en: "What I am proud of in my children and grandchildren", uk: "Чим я пишаюся в дітях і онуках" },
  G3: { en: "What makes me happy today", uk: "Що тішить мене сьогодні" },
  G4: { en: "What life has taught me", uk: "Чого мене навчило життя" },
  G5: { en: "What to know about our roots", uk: "Що знати про наше коріння" },
  G6: { en: "A word to the grandchildren", uk: "Наказ онукам" },
};

/**
 * Подпись пункта костяка на языке главы: ru — как всегда (captionFor); kk / ko / en / uk — из таблицы, слово рассказчика из
 * слота — как есть. Пол неизвестен и подписи по полу разные — null (род не угадываем, а заголовок пункта есть только
 * по-русски). Пункта нет в таблице — null.
 */
export function captionIn(
  item: Pick<SpineItem, "id" | "caption" | "captionFromSlot" | "title">,
  lang: BookLang,
  gender: StorytellerGender | null,
  slots: Record<string, string | undefined> = {},
): string | null {
  if (lang === "ru") return captionFor(item, gender, slots);
  const word = item.captionFromSlot ? slots[item.captionFromSlot]?.trim() : undefined;
  if (word) return capitalIn(word, lang); // ТР1: tr — «i» → «İ»
  if (lang === "kk" || lang === "ko") return kkKoCaption(item.id, lang, gender);
  const cap = SPINE_CAPTIONS[item.id]?.[lang];
  if (!cap) return null;
  if (typeof cap === "string") return cap;
  if (gender) return cap[gender];
  return cap.f === cap.m ? cap.f : null;
}
