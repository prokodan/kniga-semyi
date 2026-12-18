// Л4b (#1347): значения слов глоссариев пакетов для английской и украинской части книги («Слова нашей семьи»).
// Те же слова, у которых в глоссарии есть meaning_kk / meaning_ko (#545), — иначе вставка en / uk была бы короче kk / ko.
// Глоссарии (content/packs/*) не трогаем: значения на языках книги — текст книги (зона Z3), ключ — слово глоссария.
// en: `term` — написание слова латиницей (в английской книге слово кириллицей читатель не прочтёт), как эквивалент ko.
// Черновик Claude — на вычитку носителям (#1339). Нет строки — слова во вставке en / uk нет (русское не подставляем).
// ТР3: tr — значение по-турецки и trTerm — написание турецкими буквами (как term у en); тоже на вычитку носителю.
import type { BookLang } from "@/lib/types";

export interface WordMeaningTr {
  /** Как слово пишется латиницей — в английской части книги */
  term: string;
  en: string;
  uk: string;
  /** ТР3: как слово пишется турецкими буквами — в турецкой части книги (как term у en) */
  trTerm: string;
  /** ТР3: значение по-турецки */
  tr: string;
}

/** Ключ: `kz:<kk глоссария>` / `koryo:<первое ru глоссария>` */
export const WORD_MEANINGS: Readonly<Record<string, WordMeaningTr>> = {
  // ── kz: родство ──
  "kz:саман үй": { term: "saman üi", en: "a house of adobe — bricks of clay and straw", uk: "хата з самана — цегли з глини й соломи", trTerm: "saman üy", tr: "kerpiçten ev, kil ve samandan yapılmış tuğlalarla" },
  "kz:әке": { term: "äke", en: "father", uk: "батько", trTerm: "äke", tr: "baba" },
  "kz:ана": { term: "ana", en: "mother (in many families mother is called “apa”)", uk: "мати (у багатьох родинах маму звуть «апа»)", trTerm: "ana", tr: "anne (birçok ailede anneye “apa” denir)" },
  "kz:әже": { term: "äzhe", en: "grandmother, the mother of one's father or mother", uk: "бабуся, мати батька або матері", trTerm: "äje", tr: "babaanne ya da anneanne" },
  "kz:ата": { term: "ata", en: "grandfather, the father of one's father or mother", uk: "дідусь, батько батька або матері", trTerm: "ata", tr: "dede, babanın ya da annenin babası" },
  "kz:нағашы ата": { term: "nağashy ata", en: "grandfather on the mother's side", uk: "дідусь по матері", trTerm: "nağaşı ata", tr: "anne tarafından dede" },
  "kz:нағашы әже": { term: "nağashy äzhe", en: "grandmother on the mother's side", uk: "бабуся по матері", trTerm: "nağaşı äje", tr: "anne tarafından nine, anneanne" },
  "kz:нағашы": { term: "nağashy", en: "relatives on the mother's side", uk: "родичі по матері", trTerm: "nağaşı", tr: "anne tarafından akrabalar" },
  "kz:аға": { term: "ağa", en: "older brother; said with respect to any older man", uk: "старший брат; з повагою — будь-який старший чоловік", trTerm: "ağa", tr: "ağabey; saygıyla her büyük erkeğe de böyle denir" },
  "kz:көке": { term: "köke", en: "uncle, the father's older brother (some families call the father so)", uk: "дядько, старший брат батька (у деяких родинах так звуть і батька)", trTerm: "köke", tr: "amca, babanın ağabeyi (bazı ailelerde babaya da böyle denir)" },
  "kz:апа": { term: "apa", en: "older sister, aunt; in some families — mother", uk: "старша сестра, тітка; у деяких родинах — мама", trTerm: "apa", tr: "abla, teyze ya da hala; bazı ailelerde anne" },
  "kz:сіңлі": { term: "siñli", en: "a girl's younger sister", uk: "молодша сестра дівчини", trTerm: "siñli", tr: "bir kızın küçük kız kardeşi" },
  "kz:келін": { term: "kelin", en: "daughter-in-law, the wife of a son or younger brother", uk: "невістка, дружина сина або молодшого брата", trTerm: "kelin", tr: "gelin, oğlun ya da küçük erkek kardeşin eşi" },
  "kz:немере": { term: "nemere", en: "grandchild", uk: "онук, онука", trTerm: "nemere", tr: "torun" },
  // ── kz: быт и праздники ──
  "kz:бесбармақ": { term: "beshbarmak", en: "boiled meat on wide sheets of dough — the main dish for guests", uk: "варене м’ясо на широких пластах тіста — головна страва для гостей", trTerm: "beşbarmak", tr: "geniş hamur yaprakları üzerinde haşlanmış et, misafire yapılan baş yemek" },
  "kz:бауырсақ": { term: "baursak", en: "pieces of dough fried in oil", uk: "пампушки, смажені в олії", trTerm: "bauırsak", tr: "yağda kızartılmış hamur parçaları" },
  "kz:наурыз көже": { term: "Nauryz kozhe", en: "a festive soup of seven ingredients made for Nauryz", uk: "святкова юшка із семи продуктів на Науриз", trTerm: "Nauruz köje", tr: "Nauruz bayramında yedi malzemeyle yapılan bayram çorbası" },
  "kz:Наурыз": { term: "Nauryz", en: "the spring holiday on March 22", uk: "свято весни 22 березня", trTerm: "Nauruz", tr: "22 Mart'taki bahar bayramı" },
  "kz:тұсаукесер": { term: "tusaukeser", en: "“cutting the ties” — a celebration of a child's first steps", uk: "«перерізання пут» — свято перших кроків дитини", trTerm: "tusaukeser", tr: "“bağ kesme”, çocuğun ilk adımlarının kutlaması" },
  "kz:жайлау": { term: "zhailau", en: "summer pasture in the mountains", uk: "літнє пасовище в горах", trTerm: "jaylau", tr: "dağlardaki yaz otlağı, yayla" },
  "kz:текемет": { term: "tekemet", en: "a pressed felt rug with a pattern", uk: "валяний повстяний килим із візерунком", trTerm: "tekemet", tr: "desenli, dövülmüş keçe halı" },
  "kz:сырмақ": { term: "syrmak", en: "a quilted felt rug with sewn-on patterns", uk: "стьобаний повстяний килим з аплікацією", trTerm: "sırmak", tr: "üstüne desen dikilmiş, kapitone keçe halı" },
  "kz:құрт": { term: "kurt", en: "small balls of dried salted curd", uk: "кульки сушеного солоного сиру", trTerm: "kurut", tr: "kurutulmuş tuzlu süzme yoğurt topları" },
  "kz:қымыз": { term: "kumys", en: "fermented mare's milk", uk: "кумис, сквашене кобиляче молоко", trTerm: "kımız", tr: "mayalanmış kısrak sütü" },
  "kz:киіз үй": { term: "kiiz üi", en: "a yurt, the nomads' felt house", uk: "юрта, повстяний дім кочівників", trTerm: "kiyiz üy", tr: "yurt, göçebelerin keçe evi" },
  "kz:дастарқан": { term: "dastarkhan", en: "a table laid with food for guests", uk: "накритий стіл, частування для гостей", trTerm: "dastarhan", tr: "misafir için yemeklerle donatılmış sofra" },
  // ── koryo: корё мар ──
  "koryo:кукси": { term: "kuksi", en: "cold noodles the Koryo-saram way, the main dish of a feast", uk: "холодна локшина по-корьосарамськи, головна страва застілля", trTerm: "kuksi", tr: "Koryo-saram usulü soğuk erişte, ziyafetin baş yemeği" },
  "koryo:чимчи": { term: "chimchi", en: "pickled vegetables, Koryo-saram kimchi", uk: "квашені овочі, кімчі корьо-сарам", trTerm: "çimçi", tr: "turşu sebzeler, Koryo-saram kimçisi" },
  "koryo:пигоди": { term: "pigodi", en: "steamed buns with meat and cabbage", uk: "парові пиріжки з м’ясом і капустою", trTerm: "pigodi", tr: "etli ve lahanalı buharda pişmiş çörekler" },
  "koryo:хансик": { term: "hansik", en: "the spring day of remembrance, when families visit the graves", uk: "весняний день пам’яті, коли родина їде на кладовище", trTerm: "hansik", tr: "ailelerin mezarları ziyaret ettiği bahar anma günü" },
  "koryo:асянди": { term: "asyandi", en: "the celebration of a child's first birthday", uk: "свято першого дня народження дитини", trTerm: "asyandi", tr: "çocuğun ilk doğum günü kutlaması" },
  "koryo:хвангаб": { term: "hwangab", en: "the 60th birthday celebration", uk: "60-річний ювілей", trTerm: "hvangab", tr: "60. yaş günü kutlaması" },
  "koryo:аппади": { term: "appadi", en: "father", uk: "батько", trTerm: "appadi", tr: "baba" },
  "koryo:омани": { term: "omani", en: "mother", uk: "мати", trTerm: "omani", tr: "anne" },
  "koryo:хальмони": { term: "halmoni", en: "grandmother", uk: "бабуся", trTerm: "halmoni", tr: "büyükanne" },
  "koryo:харабоджи": { term: "haraboji", en: "grandfather", uk: "дідусь", trTerm: "haraboci", tr: "büyükbaba" },
  "koryo:чальтоги": { term: "chaltogi", en: "sticky rice cakes", uk: "клейкі рисові коржики", trTerm: "çaltogi", tr: "yapışkan pirinç kekleri" },
  "koryo:панчан": { term: "panchan", en: "side dishes served with rice", uk: "закуски до рису", trTerm: "pançan", tr: "pilavın yanında sunulan mezeler" },
  "koryo:тенджан": { term: "tenjan", en: "soybean paste", uk: "соєва паста", trTerm: "tencan", tr: "soya fasulyesi ezmesi" },
  "koryo:кадича": { term: "kadicha", en: "eggplant salad", uk: "салат із баклажанів", trTerm: "kadiça", tr: "patlıcan salatası" },
  "koryo:сирэги": { term: "siregi", en: "soup of dried greens", uk: "суп із сушеної зелені", trTerm: "siregi", tr: "kurutulmuş yeşilliklerden çorba" },
  "koryo:кхынсан": { term: "khynsan", en: "the big festive table for a wedding or a 60th birthday", uk: "великий святковий стіл на весілля чи ювілей", trTerm: "kınsan", tr: "düğün ya da 60. yaş günü için kurulan büyük bayram sofrası" },
  "koryo:аджимай": { term: "ajimai", en: "aunt; a grown woman", uk: "тітка; доросла жінка", trTerm: "acimay", tr: "teyze, hala; yetişkin kadın" },
  "koryo:аджибай": { term: "ajibai", en: "uncle; a grown man", uk: "дядько; дорослий чоловік", trTerm: "acibay", tr: "amca, dayı; yetişkin erkek" },
  "koryo:морковча": { term: "morkovcha", en: "“Korean carrot salad”, a Koryo-saram dish", uk: "«морква по-корейськи» — страва корьо-сарам", trTerm: "morkovça", tr: "“Kore usulü havuç salatası”, bir Koryo-saram yemeği" },
  "koryo:корё мар": { term: "Koryo mar", en: "the language of the Koryo-saram", uk: "мова корьо-сарам", trTerm: "Koryo mar", tr: "Koryo-saram'ın dili" },
  "koryo:корё-сарам": { term: "Koryo-saram", en: "Soviet Koreans and their descendants", uk: "радянські корейці та їхні нащадки", trTerm: "Koryo-saram", tr: "Sovyet Korelileri ve onların torunları" },
};

/** Значения и написание en / uk / tr для слова глоссария: { meanings, equivalents } — для FamilyWord. */
export function wordTr(key: string): { meanings: Partial<Record<Exclude<BookLang, "ru">, string>>; equivalents: Partial<Record<Exclude<BookLang, "ru">, string>> } {
  const t = WORD_MEANINGS[key];
  return t ? { meanings: { en: t.en, uk: t.uk, tr: t.tr }, equivalents: { en: t.term, tr: t.trTerm } } : { meanings: {}, equivalents: {} };
}
