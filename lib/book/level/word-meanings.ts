// Л4b (#1347): значения слов глоссариев пакетов для английской и украинской части книги («Слова нашей семьи»).
// Те же слова, у которых в глоссарии есть meaning_kk / meaning_ko (#545), — иначе вставка en / uk была бы короче kk / ko.
// Глоссарии (content/packs/*) не трогаем: значения на языках книги — текст книги (зона Z3), ключ — слово глоссария.
// en: `term` — написание слова латиницей (в английской книге слово кириллицей читатель не прочтёт), как эквивалент ko.
// Черновик Claude — на вычитку носителям (#1339). Нет строки — слова во вставке en / uk нет (русское не подставляем).
import type { BookLang } from "@/lib/types";

export interface WordMeaningTr {
  /** Как слово пишется латиницей — в английской части книги */
  term: string;
  en: string;
  uk: string;
}

/** Ключ: `kz:<kk глоссария>` / `koryo:<первое ru глоссария>` */
export const WORD_MEANINGS: Readonly<Record<string, WordMeaningTr>> = {
  // ── kz: родство ──
  "kz:саман үй": { term: "saman üi", en: "a house of adobe — bricks of clay and straw", uk: "хата з самана — цегли з глини й соломи" },
  "kz:әке": { term: "äke", en: "father", uk: "батько" },
  "kz:ана": { term: "ana", en: "mother (in many families mother is called “apa”)", uk: "мати (у багатьох родинах маму звуть «апа»)" },
  "kz:әже": { term: "äzhe", en: "grandmother, the mother of one's father or mother", uk: "бабуся, мати батька або матері" },
  "kz:ата": { term: "ata", en: "grandfather, the father of one's father or mother", uk: "дідусь, батько батька або матері" },
  "kz:нағашы ата": { term: "nağashy ata", en: "grandfather on the mother's side", uk: "дідусь по матері" },
  "kz:нағашы әже": { term: "nağashy äzhe", en: "grandmother on the mother's side", uk: "бабуся по матері" },
  "kz:нағашы": { term: "nağashy", en: "relatives on the mother's side", uk: "родичі по матері" },
  "kz:аға": { term: "ağa", en: "older brother; said with respect to any older man", uk: "старший брат; з повагою — будь-який старший чоловік" },
  "kz:көке": { term: "köke", en: "uncle, the father's older brother (some families call the father so)", uk: "дядько, старший брат батька (у деяких родинах так звуть і батька)" },
  "kz:апа": { term: "apa", en: "older sister, aunt; in some families — mother", uk: "старша сестра, тітка; у деяких родинах — мама" },
  "kz:сіңлі": { term: "siñli", en: "a girl's younger sister", uk: "молодша сестра дівчини" },
  "kz:келін": { term: "kelin", en: "daughter-in-law, the wife of a son or younger brother", uk: "невістка, дружина сина або молодшого брата" },
  "kz:немере": { term: "nemere", en: "grandchild", uk: "онук, онука" },
  // ── kz: быт и праздники ──
  "kz:бесбармақ": { term: "beshbarmak", en: "boiled meat on wide sheets of dough — the main dish for guests", uk: "варене м’ясо на широких пластах тіста — головна страва для гостей" },
  "kz:бауырсақ": { term: "baursak", en: "pieces of dough fried in oil", uk: "пампушки, смажені в олії" },
  "kz:наурыз көже": { term: "Nauryz kozhe", en: "a festive soup of seven ingredients made for Nauryz", uk: "святкова юшка із семи продуктів на Науриз" },
  "kz:Наурыз": { term: "Nauryz", en: "the spring holiday on March 22", uk: "свято весни 22 березня" },
  "kz:тұсаукесер": { term: "tusaukeser", en: "“cutting the ties” — a celebration of a child's first steps", uk: "«перерізання пут» — свято перших кроків дитини" },
  "kz:жайлау": { term: "zhailau", en: "summer pasture in the mountains", uk: "літнє пасовище в горах" },
  "kz:текемет": { term: "tekemet", en: "a pressed felt rug with a pattern", uk: "валяний повстяний килим із візерунком" },
  "kz:сырмақ": { term: "syrmak", en: "a quilted felt rug with sewn-on patterns", uk: "стьобаний повстяний килим з аплікацією" },
  "kz:құрт": { term: "kurt", en: "small balls of dried salted curd", uk: "кульки сушеного солоного сиру" },
  "kz:қымыз": { term: "kumys", en: "fermented mare's milk", uk: "кумис, сквашене кобиляче молоко" },
  "kz:киіз үй": { term: "kiiz üi", en: "a yurt, the nomads' felt house", uk: "юрта, повстяний дім кочівників" },
  "kz:дастарқан": { term: "dastarkhan", en: "a table laid with food for guests", uk: "накритий стіл, частування для гостей" },
  // ── koryo: корё мар ──
  "koryo:кукси": { term: "kuksi", en: "cold noodles the Koryo-saram way, the main dish of a feast", uk: "холодна локшина по-корьосарамськи, головна страва застілля" },
  "koryo:чимчи": { term: "chimchi", en: "pickled vegetables, Koryo-saram kimchi", uk: "квашені овочі, кімчі корьо-сарам" },
  "koryo:пигоди": { term: "pigodi", en: "steamed buns with meat and cabbage", uk: "парові пиріжки з м’ясом і капустою" },
  "koryo:хансик": { term: "hansik", en: "the spring day of remembrance, when families visit the graves", uk: "весняний день пам’яті, коли родина їде на кладовище" },
  "koryo:асянди": { term: "asyandi", en: "the celebration of a child's first birthday", uk: "свято першого дня народження дитини" },
  "koryo:хвангаб": { term: "hwangab", en: "the 60th birthday celebration", uk: "60-річний ювілей" },
  "koryo:аппади": { term: "appadi", en: "father", uk: "батько" },
  "koryo:омани": { term: "omani", en: "mother", uk: "мати" },
  "koryo:хальмони": { term: "halmoni", en: "grandmother", uk: "бабуся" },
  "koryo:харабоджи": { term: "haraboji", en: "grandfather", uk: "дідусь" },
  "koryo:чальтоги": { term: "chaltogi", en: "sticky rice cakes", uk: "клейкі рисові коржики" },
  "koryo:панчан": { term: "panchan", en: "side dishes served with rice", uk: "закуски до рису" },
  "koryo:тенджан": { term: "tenjan", en: "soybean paste", uk: "соєва паста" },
  "koryo:кадича": { term: "kadicha", en: "eggplant salad", uk: "салат із баклажанів" },
  "koryo:сирэги": { term: "siregi", en: "soup of dried greens", uk: "суп із сушеної зелені" },
  "koryo:кхынсан": { term: "khynsan", en: "the big festive table for a wedding or a 60th birthday", uk: "великий святковий стіл на весілля чи ювілей" },
  "koryo:аджимай": { term: "ajimai", en: "aunt; a grown woman", uk: "тітка; доросла жінка" },
  "koryo:аджибай": { term: "ajibai", en: "uncle; a grown man", uk: "дядько; дорослий чоловік" },
  "koryo:морковча": { term: "morkovcha", en: "“Korean carrot salad”, a Koryo-saram dish", uk: "«морква по-корейськи» — страва корьо-сарам" },
  "koryo:корё мар": { term: "Koryo mar", en: "the language of the Koryo-saram", uk: "мова корьо-сарам" },
  "koryo:корё-сарам": { term: "Koryo-saram", en: "Soviet Koreans and their descendants", uk: "радянські корейці та їхні нащадки" },
};

/** Значения и написание en / uk для слова глоссария: { meanings, equivalents } — для FamilyWord. */
export function wordTr(key: string): { meanings: Partial<Record<Exclude<BookLang, "ru">, string>>; equivalents: Partial<Record<Exclude<BookLang, "ru">, string>> } {
  const t = WORD_MEANINGS[key];
  return t ? { meanings: { en: t.en, uk: t.uk }, equivalents: { en: t.term } } : { meanings: {}, equivalents: {} };
}
