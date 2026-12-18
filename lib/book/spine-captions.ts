// Л3a (#1334, флаг book_any_lang): подписи пунктов костяка («Мама», «Школа» — content/questions/spine.ts) на языках
// главы. Русские подписи — в самом костяке (captionFor); kk / ko — прежняя таблица #550 (lib/book/narrator.ts,
// ITEM_CAPTIONS); здесь — en / uk / tr для главы, собранной на языке рассказа. Тексты en / uk / tr — Claude, на вычитку носителям
// (#1339), как названия глав. Пункта нет в таблице — подписи на этом языке нет
// (русскую в главу на другом языке не ставим). Слово рассказчика из слота («Апа») — как есть, на любом языке.
import { captionFor, type SpineItem, type StorytellerGender } from "@/content/questions/spine";
import type { BookLang } from "@/lib/types";
import { capitalIn } from "@/lib/i18n/case";
import { itemCaptionIn as kkKoCaption } from "./narrator";

// ТР3: n — подпись, когда пол рассказчика неизвестен (tr L1 «Eşimle…»; как n у kk / ko в narrator.ts); у en / uk её нет
type Cap = string | { f: string; m: string; n?: string };
// ТР3: tr — у всех пунктов; рода в турецком нет, по полу разнятся только L1 (муж / жена) и Y6 (служба)
type Lang = "en" | "uk" | "tr";

export const SPINE_CAPTIONS: Readonly<Record<string, Readonly<Record<Lang, Cap>>>> = {
  R1: { en: "Where I was born", uk: { f: "Де я народилася", m: "Де я народився" }, tr: "Doğduğum yer" },
  R2: { en: "Our family", uk: "Наша родина", tr: "Ailemiz" },
  R3: { en: "Mother", uk: "Мама", tr: "Annem" },
  R4: { en: "Father", uk: "Тато", tr: "Babam" },
  R5: { en: "Grandparents", uk: "Бабусі й дідусі", tr: "Büyükannelerim ve büyükbabalarım" },
  R6: { en: "Seven generations", uk: "Сім поколінь", tr: "Yedi kuşak" },
  R7: { en: "Mother's kin", uk: "Родина по матері", tr: "Annemin tarafı" },
  R8: { en: "What the elders told", uk: "Що розповідали старші", tr: "Büyüklerin anlattıkları" },
  C1: { en: "Our home", uk: "Наш дім", tr: "Evimiz" },
  C2: { en: "A childhood story", uk: "Випадок із дитинства", tr: "Çocukluğumdan bir olay" },
  C3: { en: "The person closest to me", uk: "Найближча людина", tr: "Bana en yakın insan" },
  C4: { en: "The games we played", uk: "У що ми гралися", tr: "Oynadığımız oyunlar" },
  C5: { en: "How I helped at home", uk: { f: "Як я допомагала вдома", m: "Як я допомагав удома" }, tr: "Evde nasıl yardım ederdim" },
  C6: { en: "Summer pastures", uk: "Літні пасовища", tr: "Yaylalar" },
  Y1: { en: "School", uk: "Школа", tr: "Okul" },
  Y3: { en: "My teacher", uk: "Мій учитель", tr: "Öğretmenim" },
  Y2: { en: "What I chose to become", uk: { f: "Ким я вирішила стати", m: "Ким я вирішив стати" }, tr: "Ne olmaya karar verdim" },
  Y4: { en: "Friends of my youth", uk: "Друзі юності", tr: "Gençlik arkadaşlarım" },
  Y5: { en: "What I dreamed of", uk: { f: "Про що я мріяла", m: "Про що я мріяв" }, tr: "Neyin hayalini kurardım" },
  Y6: { en: "Service", uk: { f: "Служба", m: "Як я служив" }, tr: { f: "Hizmet yıllarım", m: "Askerlik yıllarım" } },
  W1: { en: "My work", uk: { f: "Ким я працювала", m: "Ким я працював" }, tr: "Mesleğim" },
  W3: { en: "My first day at work", uk: "Перший робочий день", tr: "İşteki ilk günüm" },
  W2: { en: "What I am proud of", uk: "Чим я пишаюся", tr: "Neyle gurur duyuyorum" },
  W4: { en: "A hard time at work", uk: "Важкий випадок", tr: "İşte zor bir olay" },
  W5: { en: "A colleague", uk: "Колега", tr: "Bir iş arkadaşım" },
  L1: { en: { f: "How I met my husband", m: "How I met my wife" }, uk: { f: "Як я зустріла чоловіка", m: "Як я зустрів дружину" }, tr: { f: "Kocamla nasıl tanıştım", m: "Karımla nasıl tanıştım", n: "Eşimle nasıl tanıştım" } },
  L2: { en: "Our children", uk: "Наші діти", tr: "Çocuklarımız" },
  L3: { en: "Our wedding", uk: "Наше весілля", tr: "Düğünümüz" },
  L5: { en: { f: "What drew me to him", m: "What drew me to her" }, uk: { f: "Чим він мені сподобався", m: "Чим вона мені сподобалася" }, tr: "Onda beni ne etkiledi" },
  L4: { en: "How we chose the names", uk: "Як ми обирали імена", tr: "İsimleri nasıl seçtik" },
  L6: { en: "The happiest day", uk: "Найщасливіший день", tr: "En mutlu günüm" },
  H1: { en: "What gave me strength", uk: "Що давало мені сили", tr: "Bana güç veren şeyler" },
  H2: { en: "Who helped us", uk: "Хто нам допомагав", tr: "Bize kimler yardım etti" },
  H3: { en: "The war and after", uk: "Війна і після", tr: "Savaş ve sonrası" },
  H4: { en: "How we moved", uk: "Як ми переїжджали", tr: "Nasıl taşındık" },
  H5: { en: "What the family told", uk: "Що розповідали в родині", tr: "Ailede anlatılanlar" },
  H7: { en: "The nineties", uk: "Дев'яності", tr: "Doksanlı yıllar" },
  H6: { en: "Who I miss", uk: "За ким я сумую", tr: "Özlediğim insanlar" },
  T1: { en: "What we cooked at home", uk: "Що готували в нас удома", tr: "Evde ne pişirirdik" },
  T2: { en: "Our holidays", uk: "Наші свята", tr: "Bayramlarımız" },
  T3: { en: "Our family recipe", uk: "Рецепт нашої родини", tr: "Ailemizin tarifi" },
  T4: { en: "Our family words", uk: "Слова нашої родини", tr: "Ailemizin kelimeleri" },
  T5: { en: "What I want to keep", uk: "Що я хочу зберегти", tr: "Korumak istediklerim" },
  G1: { en: "Our grandchildren", uk: "Наші онуки", tr: "Torunlarımız" },
  G2: { en: "What I am proud of in my children and grandchildren", uk: "Чим я пишаюся в дітях і онуках", tr: "Çocuklarımla ve torunlarımla neden gurur duyuyorum" },
  G3: { en: "What makes me happy today", uk: "Що тішить мене сьогодні", tr: "Bugün beni ne mutlu ediyor" },
  G4: { en: "What life has taught me", uk: "Чого мене навчило життя", tr: "Hayat bana ne öğretti" },
  G5: { en: "What to know about our roots", uk: "Що знати про наше коріння", tr: "Köklerimiz hakkında bilinmesi gerekenler" },
  G6: { en: "A word to the grandchildren", uk: "Наказ онукам", tr: "Torunlarıma sözlerim" },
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
  return cap.n ?? (cap.f === cap.m ? cap.f : null);
}
