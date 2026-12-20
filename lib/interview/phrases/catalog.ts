// Л1a: каталог фраз движка интервью (ru, kk, ko, en, uk; ТР2 — tr) — решение Данила 16.12, эпик Л.
//
// Русский текст каждой фразы — дословно тот, что движок говорит сейчас: тест `phrases.test.ts` сверяет его с исходниками
// (engine.ts, policy.ts, gaps.ts, names.ts, spine.ts), поэтому без флага interview_lang_full ничего не меняется.
// kk — литературная норма на «Сіз» (как content/packs/kz); ko — вежливый стандартный корейский (해요체), ko-рассказ — корё мар;
// uk — на «ви», интервьюер — женского рода (как в русском: «поняла», «спросила»).
// tr — на «Siz», тепло и просто; суффикс после подстановки — через апостроф («{name}'in»), форму выбирает fillTr.
//
// Грамматика подстановок: имя и год стоят там, где не нужен падеж или суффикс — казахские окончания к имени не клеим
// («{home} деп», ««{title}» тарауы»), в корейском частица после подстановки выбирается по 받침 (Л5a, `lib/interview/ko-josa.ts → fillKo`).
// Тексты kk / ko / en / uk / tr написал Claude (reviewed: false) — дальше их вычитают носители через систему Н.
import { fillKo } from "../ko-josa";
import { fillTr } from "@/lib/i18n/tr-suffix";
import { BLOCKS } from "@/content/questions/blocks";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import type { PhraseDef, PhraseKind, PhraseLang } from "./types";

type T = Record<PhraseLang, string>;

const def = (id: string, kind: PhraseKind, note: string, text: T, extra: Partial<Pick<PhraseDef, "reviewed" | "short">> = {}): PhraseDef => ({
  id,
  kind,
  note,
  text,
  reviewed: extra.reviewed ?? {},
  ...(extra.short ? { short: extra.short } : {}),
});

/** Подставить `{name}` → значение (для генерации фраз по главам). */
const fillT = (t: T, vars: Record<string, string>): T =>
  Object.fromEntries(
    Object.entries(t).map(([l, s]) => [l, l === "ko" ? fillKo(s, vars) : l === "tr" ? fillTr(s, vars) : s.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m)]),
  ) as T;

// ---------------- главы ----------------

/**
 * Названия глав — ровно BLOCKS (content/questions/blocks.ts), один источник: фраза «Глава «…»» называет главу так же,
 * как книга и интерфейс (Л3c: раньше здесь был свой список, и kk / en / uk расходились с книгой).
 */
export const BLOCK_NAMES: Record<LifeBlock, T> = Object.fromEntries(
  BLOCKS.map((b) => [b.id, { ru: b.ru, kk: b.kk, ko: b.ko, en: b.en, uk: b.uk, tr: b.tr }]),
) as Record<LifeBlock, T>;

/** «Теперь давайте поговорим о …» — о чём глава, в нужной форме языка (ru — предложный падеж, как BLOCK_ABOUT в policy.ts). */
const BLOCK_ABOUT: Record<LifeBlock, T> = {
  roots: { ru: "корнях вашей семьи", kk: "әулетіңіздің тамыры", ko: "가족의 뿌리", en: "your family's roots", uk: "коріння вашої родини", tr: "ailenizin köklerinden" },
  childhood: { ru: "вашем детстве", kk: "балалық шағыңыз", ko: "어린 시절", en: "your childhood", uk: "ваше дитинство", tr: "çocukluğunuzdan" },
  youth: { ru: "юности и учёбе", kk: "жастық шағыңыз бен оқуыңыз", ko: "청춘과 배움", en: "your youth and studies", uk: "юність і навчання", tr: "gençliğinizden ve okul yıllarınızdan" },
  work: { ru: "работе и деле", kk: "еңбегіңіз бен кәсібіңіз", ko: "일과 보람", en: "your work", uk: "роботу і справу", tr: "işinizden ve mesleğinizden" },
  love: { ru: "любви и семье", kk: "махаббат пен отбасы", ko: "사랑과 가족", en: "love and family", uk: "кохання і родину", tr: "aşktan ve aileden" },
  hardship: { ru: "трудных временах", kk: "қиын кезеңдер", ko: "힘들었던 시절", en: "the hard times", uk: "важкі часи", tr: "zor zamanlardan" },
  traditions: { ru: "традициях и кухне", kk: "салт-дәстүр мен ас", ko: "전통과 음식", en: "traditions and cooking", uk: "традиції і кухню", tr: "geleneklerden ve mutfaktan" },
  legacy: {
    ru: "том, что вы хотели бы сказать внукам",
    kk: "немерелеріңізге айтқыңыз келетін сөз",
    ko: "손주들에게 전하고 싶은 말",
    en: "what you would like to tell your grandchildren",
    uk: "те, що ви хотіли б сказати онукам",
    tr: "torunlarınıza söylemek istediklerinizden",
  },
};

const TRANSITION: T = {
  ru: "Спасибо! Теперь давайте поговорим о {about}.",
  kk: "Рақмет! Енді {about} туралы сөйлесейік.",
  ko: "감사합니다! 이제 {about}에 대해 이야기해 볼까요?",
  en: "Thank you! Now let's talk about {about}.",
  uk: "Дякую! Тепер давайте поговоримо про {about}.",
  tr: "Teşekkür ederim! Şimdi {about} konuşalım.",
};
const RESUME: T = {
  ru: "Спасибо! Продолжим разговор о {about}.",
  kk: "Рақмет! {about} туралы әңгімемізді жалғастырайық.",
  ko: "감사합니다! {about}에 대한 이야기를 이어서 해 볼게요.",
  en: "Thank you! Let's go on talking about {about}.",
  uk: "Дякую! Продовжимо розмову про {about}.",
  tr: "Teşekkür ederim! Yine {about} konuşmaya devam edelim.",
};
const BLOCK_DONE: T = {
  ru: "Глава «{title}» собрана. Можно собрать её сейчас или продолжить разговор.",
  kk: "«{title}» тарауы жиналды. Оны қазір құрастыруға немесе әңгімені жалғастыруға болады.",
  ko: "“{title}” 장의 이야기가 모였어요. 지금 장을 엮을 수도 있고, 이야기를 더 하셔도 돼요.",
  en: "The “{title}” chapter is ready. We can put it together now or keep talking.",
  uk: "Розділ «{title}» зібрано. Можна зібрати його зараз або продовжити розмову.",
  tr: "“{title}” bölümü hazır. Bölümü şimdi oluşturabiliriz ya da sohbete devam edebiliriz.",
};
const GAP_BACK: T = {
  ru: "Давайте ненадолго вернёмся к главе «{title}» — там осталось место, о котором я ещё не спросила.",
  kk: "«{title}» тарауына сәл оралайық — онда мен әлі сұрамаған бір нәрсе қалды.",
  ko: "잠깐 “{title}” 장으로 돌아가 볼게요. 아직 여쭤보지 못한 부분이 있어요.",
  en: "Let's briefly return to the “{title}” chapter — there's something I haven't asked yet.",
  uk: "Давайте ненадовго повернемося до розділу «{title}» — там лишилося те, про що я ще не спитала.",
  tr: "“{title}” bölümüne kısaca dönelim — orada henüz sormadığım bir şey kaldı.",
};
const GAP_DETAIL: T = {
  ru: "Давайте ненадолго вернёмся к главе «{title}» — хочу уточнить одну деталь.",
  kk: "«{title}» тарауына сәл оралайық — бір нәрсені нақтылағым келеді.",
  ko: "잠깐 “{title}” 장으로 돌아가 볼게요. 한 가지만 확인하고 싶어요.",
  en: "Let's briefly return to the “{title}” chapter — I'd like to check one detail.",
  uk: "Давайте ненадовго повернемося до розділу «{title}» — хочу уточнити одну деталь.",
  tr: "“{title}” bölümüne kısaca dönelim — bir ayrıntıyı netleştirmek istiyorum.",
};

/** Фраза на каждую главу: шаблон с `{about}` / `{title}`, подставленный на каждом языке своей формой названия главы. */
const perBlock = (prefix: string, kind: PhraseKind, note: string, tpl: T, by: "about" | "title"): PhraseDef[] =>
  LIFE_BLOCKS.map((b) => {
    const src = by === "about" ? BLOCK_ABOUT[b] : BLOCK_NAMES[b];
    const text = Object.fromEntries(Object.entries(tpl).map(([l, s]) => [l, fillT({ [l]: s } as T, { [by]: src[l as PhraseLang] })[l as PhraseLang]])) as T;
    return def(`${prefix}:${b}`, kind, `${note} (глава ${b})`, text);
  });

// ---------------- фразы ----------------

const ENGINE: PhraseDef[] = [
  def("engine:greeting", "bridge", "Приветствие в начале первой сессии", {
    ru: "Здравствуйте! Мы будем просто разговаривать — отвечайте, как вам удобно. Любой вопрос можно пропустить.",
    kk: "Сәлеметсіз бе! Біз жай ғана әңгімелесеміз — өзіңізге ыңғайлы түрде жауап беріңіз. Кез келген сұрақты өткізіп жіберуге болады.",
    ko: "안녕하세요! 그냥 편하게 이야기를 나눠요. 편하신 대로 대답해 주세요. 어떤 질문이든 건너뛰셔도 괜찮아요.",
    en: "Hello! We'll simply have a conversation — answer in whatever way feels comfortable. You can skip any question.",
    uk: "Вітаю! Ми просто розмовлятимемо — відповідайте, як вам зручно. Будь-яке запитання можна пропустити.",
    tr: "Merhaba! Sadece sohbet edeceğiz — nasıl rahat ederseniz öyle cevap verin. İstediğiniz soruyu geçebilirsiniz.",
  }),
  def("engine:welcomeBack", "bridge", "#108: рассказчик уже отвечал раньше — продолжаем с первого неотвеченного", {
    ru: "Здравствуйте! Рады снова вас слышать. Продолжим с того места, где остановились. Любой вопрос можно пропустить.",
    kk: "Сәлеметсіз бе! Сізді қайта естігенімізге қуаныштымыз. Тоқтаған жерімізден жалғастырайық. Кез келген сұрақты өткізіп жіберуге болады.",
    ko: "안녕하세요! 다시 목소리를 들으니 반가워요. 지난번에 멈춘 곳부터 이어서 할게요. 어떤 질문이든 건너뛰셔도 괜찮아요.",
    en: "Hello! Lovely to hear you again. Let's pick up where we stopped. You can skip any question.",
    uk: "Вітаю! Раді знову вас чути. Продовжимо з того місця, де зупинилися. Будь-яке запитання можна пропустити.",
    tr: "Merhaba! Sesinizi yeniden duyduğumuza çok sevindik. Kaldığımız yerden devam edelim. İstediğiniz soruyu geçebilirsiniz.",
  }),
  def("engine:refused", "bridge", "Рассказчик отказался говорить о теме — сразу дальше, без уточнений", {
    ru: "Хорошо, не будем об этом — это ваше право, и спасибо, что сказали. Давайте о другом.",
    kk: "Жарайды, бұл туралы айтпайық — бұл сіздің құқығыңыз, айтқаныңызға рақмет. Басқа нәрсе туралы сөйлесейік.",
    ko: "네, 그 이야기는 하지 않을게요. 그건 당연한 권리예요. 말씀해 주셔서 감사합니다. 다른 이야기를 해 볼까요?",
    en: "All right, we'll leave that — it's your right, and thank you for saying so. Let's move on.",
    uk: "Добре, не будемо про це — це ваше право, і дякую, що сказали. Давайте про інше.",
    tr: "Peki, bunu konuşmayalım — bu sizin hakkınız, söylediğiniz için teşekkür ederim. Başka bir şeyden konuşalım.",
  }),
  def("engine:kinAsk", "bridge", "В2a (#1487): перед вопросом родных («Внуки спрашивают») — его задаёт родственник, не интервьюер", {
    ru: "У ваших родных есть к вам вопрос.",
    kk: "Туыстарыңыздың сізге сұрағы бар.",
    ko: "가족분들이 궁금한 게 있대요.",
    en: "Your family has a question for you.",
    uk: "У ваших рідних є до вас запитання.",
    tr: "Ailenizin size bir sorusu var.",
  }),
  def("engine:skip", "bridge", "Кнопка «Пропустить»", {
    ru: "Хорошо, давайте о другом.",
    kk: "Жарайды, басқа нәрсе туралы сөйлесейік.",
    ko: "네, 다른 이야기를 해 볼까요?",
    en: "All right, let's talk about something else.",
    uk: "Добре, давайте про інше.",
    tr: "Peki, başka bir konudan konuşalım.",
  }),
  def("engine:later", "bridge", "Кнопка «Вернуться позже»", {
    ru: "Хорошо, вернёмся к этому, когда захотите.",
    kk: "Жарайды, қаласаңыз, бұған кейінірек ораламыз.",
    ko: "네, 원하실 때 다시 이야기해요.",
    en: "All right, we'll come back to this whenever you like.",
    uk: "Добре, повернемося до цього, коли захочете.",
    tr: "Peki, ne zaman isterseniz buna geri döneriz.",
  }),
  def("engine:saved", "bridge", "#107: запись сохранена, расшифровка ещё идёт — идём дальше без уточнений", {
    ru: "Спасибо, рассказ сохранён. Давайте дальше.",
    kk: "Рақмет, әңгімеңіз сақталды. Әрі қарай жалғастырайық.",
    ko: "감사합니다, 이야기가 저장되었어요. 계속해 볼까요?",
    en: "Thank you, your story is saved. Let's go on.",
    uk: "Дякую, розповідь збережено. Давайте далі.",
    tr: "Teşekkür ederim, anlattıklarınız kaydedildi. Devam edelim.",
  }),
  def(
    "engine:backTo",
    "bridge",
    "#140: отложенное уточнение — возврат к вопросу; {question} — текст вопроса банка на языке рассказа",
    {
      ru: "Давайте ненадолго вернёмся к вопросу «{question}» — хочу кое-что уточнить.",
      kk: "«{question}» деген сұраққа сәл оралайық — бір нәрсені нақтылағым келеді.",
      ko: "잠깐 “{question}” 질문으로 돌아가 볼게요. 하나 더 여쭤보고 싶어요.",
      en: "Let's go back for a moment to the question “{question}” — I'd like to clarify something.",
      uk: "Давайте ненадовго повернемося до запитання «{question}» — хочу дещо уточнити.",
      tr: "“{question}” sorusuna kısaca dönelim — bir şeyi netleştirmek istiyorum.",
    },
    { short: "engine:backToShort" },
  ),
  def("engine:backToShort", "bridge", "Как engine:backTo, когда вопроса на языке рассказа нет", {
    ru: "Давайте ненадолго вернёмся к одному вопросу — хочу кое-что уточнить.",
    kk: "Бір сұраққа сәл оралайық — бір нәрсені нақтылағым келеді.",
    ko: "잠깐 이전 질문으로 돌아가 볼게요. 하나 더 여쭤보고 싶어요.",
    en: "Let's go back to one question for a moment — I'd like to clarify something.",
    uk: "Давайте ненадовго повернемося до одного запитання — хочу дещо уточнити.",
    tr: "Bir soruya kısaca dönelim — bir şeyi netleştirmek istiyorum.",
  }),
  def("engine:pause", "bridge", "Трудная тема (слёзы, пауза) — бережная пауза, уточнений подряд нет", {
    ru: "Спасибо, что поделились этим. Давайте немного передохнём — к этой теме можно вернуться позже, когда захотите.",
    kk: "Бөліскеніңізге рақмет. Сәл демалып алайық — бұл тақырыпқа кейін, қалаған кезіңізде оралуға болады.",
    ko: "이야기해 주셔서 감사합니다. 잠시 쉬었다 가요. 이 이야기는 나중에 원하실 때 다시 해도 괜찮아요.",
    en: "Thank you for sharing this. Let's rest a little — we can return to it whenever you like.",
    uk: "Дякую, що поділилися цим. Давайте трохи перепочинемо — до цієї теми можна повернутися пізніше, коли захочете.",
    tr: "Bunu paylaştığınız için teşekkür ederim. Biraz dinlenelim — bu konuya sonra, ne zaman isterseniz dönebiliriz.",
  }),
  def("engine:blockDone", "bridge", "Глава собрана — предложение собрать её; {title} — название главы", BLOCK_DONE, { short: "engine:blockDoneShort" }),
  def("engine:blockDoneShort", "bridge", "Как engine:blockDone, когда названия главы на языке рассказа нет", {
    ru: "Глава собрана. Можно собрать её сейчас или продолжить разговор.",
    kk: "Тарау жиналды. Оны қазір құрастыруға немесе әңгімені жалғастыруға болады.",
    ko: "이 장의 이야기가 모였어요. 지금 장을 엮을 수도 있고, 이야기를 더 하셔도 돼요.",
    en: "This chapter is ready. We can put it together now or keep talking.",
    uk: "Розділ зібрано. Можна зібрати його зараз або продовжити розмову.",
    tr: "Bölüm hazır. Bölümü şimdi oluşturabiliriz ya da sohbete devam edebiliriz.",
  }),
  def("engine:finished", "bridge", "Все вопросы позади — конец интервью", {
    ru: "Спасибо вам огромное! Все вопросы позади — теперь из ваших рассказов соберём книгу.",
    kk: "Сізге үлкен рақмет! Барлық сұрақ артта қалды — енді әңгімелеріңізден кітап құрастырамыз.",
    ko: "정말 감사합니다! 질문은 모두 끝났어요. 이제 들려주신 이야기로 책을 만들게요.",
    en: "Thank you so much! That was the last question — now we'll make your stories into a book.",
    uk: "Щиро вам дякуємо! Усі запитання позаду — тепер з ваших розповідей зберемо книгу.",
    tr: "Çok teşekkür ederim! Sorular bitti — şimdi anlattıklarınızdan bir kitap hazırlayacağız.",
  }),
  def(
    "engine:resumeFollowup",
    "bridge",
    "#413: сессию продолжили на уточнении; {question} — текст вопроса банка на языке рассказа",
    {
      ru: "Продолжим с того места, где остановились. Это уточнение к вопросу «{question}».",
      kk: "Тоқтаған жерімізден жалғастырайық. Бұл «{question}» деген сұраққа нақтылау.",
      ko: "지난번에 멈춘 곳부터 이어서 할게요. “{question}” 질문에 대해 하나 더 여쭤볼게요.",
      en: "Let's pick up where we left off. This is a follow-up to the question “{question}”.",
      uk: "Продовжимо з того місця, де зупинилися. Це уточнення до запитання «{question}».",
      tr: "Kaldığımız yerden devam edelim. Bu, “{question}” sorusuyla ilgili bir ek soru.",
    },
    { short: "engine:resumeFollowupShort" },
  ),
  def("engine:resumeFollowupShort", "bridge", "Как engine:resumeFollowup, когда вопроса на языке рассказа нет", {
    ru: "Продолжим с того места, где остановились. Это уточнение к прошлому вопросу.",
    kk: "Тоқтаған жерімізден жалғастырайық. Бұл алдыңғы сұраққа нақтылау.",
    ko: "지난번에 멈춘 곳부터 이어서 할게요. 이전 질문에 대해 하나 더 여쭤볼게요.",
    en: "Let's pick up where we left off. This is a follow-up to the previous question.",
    uk: "Продовжимо з того місця, де зупинилися. Це уточнення до попереднього запитання.",
    tr: "Kaldığımız yerden devam edelim. Bu, önceki soruyla ilgili bir ek soru.",
  }),
];

const BLOCKS_PHRASES: PhraseDef[] = [
  ...perBlock("transition", "bridge", "Смена раздела — мост-переход движка (policy.ts → blockTransition)", TRANSITION, "about"),
  ...perBlock("resume", "bridge", "#492: вернулись в начатый раздел (policy.ts → blockResume)", RESUME, "about"),
  ...perBlock("blockDone", "bridge", "Глава собрана — engine:blockDone с названием главы", BLOCK_DONE, "title"),
];

const GAPS: PhraseDef[] = [
  def("gap:back", "bridge", "#492: возврат к собранной главе с новым вопросом; {title} — название главы", GAP_BACK, { short: "gap:backShort" }),
  def("gap:backShort", "bridge", "Как gap:back, когда названия главы на языке рассказа нет", {
    ru: "Давайте ненадолго вернёмся к одной из глав — там осталось место, о котором я ещё не спросила.",
    kk: "Бір тарауға сәл оралайық — онда мен әлі сұрамаған бір нәрсе қалды.",
    ko: "잠깐 앞의 장으로 돌아가 볼게요. 아직 여쭤보지 못한 부분이 있어요.",
    en: "Let's briefly return to an earlier chapter — there's something I haven't asked yet.",
    uk: "Давайте ненадовго повернемося до одного з розділів — там лишилося те, про що я ще не спитала.",
    tr: "Bölümlerden birine kısaca dönelim — orada henüz sormadığım bir şey kaldı.",
  }),
  def("gap:detail", "bridge", "#492: возврат к записанному рассказу — уточнить имя или год; {title} — название главы", GAP_DETAIL, { short: "gap:detailShort" }),
  def("gap:detailShort", "bridge", "Как gap:detail, когда названия главы на языке рассказа нет", {
    ru: "Давайте ненадолго вернёмся к одной из глав — хочу уточнить одну деталь.",
    kk: "Бір тарауға сәл оралайық — бір нәрсені нақтылағым келеді.",
    ko: "잠깐 앞의 장으로 돌아가 볼게요. 한 가지만 확인하고 싶어요.",
    en: "Let's briefly return to an earlier chapter — I'd like to check one detail.",
    uk: "Давайте ненадовго повернемося до одного з розділів — хочу уточнити одну деталь.",
    tr: "Bölümlerden birine kısaca dönelim — bir ayrıntıyı netleştirmek istiyorum.",
  }),
  def("gap:more", "bridge", "#492: второй вопрос подряд о той же главе", {
    ru: "И ещё один вопрос к этой главе.",
    kk: "Осы тарауға тағы бір сұрақ.",
    ko: "이 장에 대해 질문이 하나 더 있어요.",
    en: "And one more question for this chapter.",
    uk: "І ще одне запитання до цього розділу.",
    tr: "Bu bölümle ilgili bir sorum daha var.",
  }),
  ...perBlock("gap:back", "bridge", "gap:back с названием главы", GAP_BACK, "title"),
  ...perBlock("gap:detail", "bridge", "gap:detail с названием главы", GAP_DETAIL, "title"),
];

/** #657: вопросы о годе (gaps.ts → YEAR_ASK). */
const YEARS: PhraseDef[] = [
  def("year:R1", "reask", "Год рождения рассказчика", {
    ru: "В каком году вы родились?",
    kk: "Сіз қай жылы тудыңыз?",
    ko: "몇 년도에 태어나셨어요?",
    en: "What year were you born?",
    uk: "У якому році ви народилися?",
    tr: "Hangi yıl doğdunuz?",
  }),
  def("year:C1", "reask", "Годы в доме детства", {
    ru: "В какие годы вы жили в доме своего детства? Хотя бы примерно.",
    kk: "Балалық шағыңыз өткен үйде қай жылдары тұрдыңыз? Шамамен болса да.",
    ko: "어린 시절의 집에서는 몇 년도에 사셨어요? 대략이라도 괜찮아요.",
    en: "In what years did you live in your childhood home? Even roughly.",
    uk: "У які роки ви жили в домі свого дитинства? Хоча б приблизно.",
    tr: "Çocukluğunuzun geçtiği evde hangi yıllarda yaşadınız? Aşağı yukarı da olur.",
  }),
  def("year:Y1", "reask", "Годы в школе", {
    ru: "В какие годы вы учились в школе? Хотя бы примерно.",
    kk: "Мектепте қай жылдары оқыдыңыз? Шамамен болса да.",
    ko: "학교는 몇 년도에 다니셨어요? 대략이라도 괜찮아요.",
    en: "In what years did you go to school? Even roughly.",
    uk: "У які роки ви навчалися в школі? Хоча б приблизно.",
    tr: "Okula hangi yıllarda gittiniz? Aşağı yukarı da olur.",
  }),
  def("year:Y2", "reask", "Год, когда пошли учиться дальше или работать", {
    ru: "В каком году вы пошли учиться дальше или работать? Хотя бы примерно.",
    kk: "Қай жылы әрі қарай оқуға немесе жұмысқа бардыңыз? Шамамен болса да.",
    ko: "몇 년도에 진학하시거나 일을 시작하셨어요? 대략이라도 괜찮아요.",
    en: "What year did you go on to further studies or start working? Even roughly.",
    uk: "У якому році ви пішли вчитися далі чи працювати? Хоча б приблизно.",
    tr: "Hangi yıl okumaya devam ettiniz ya da çalışmaya başladınız? Aşağı yukarı da olur.",
  }),
  def("year:W1", "reask", "С какого года работали по профессии", {
    ru: "С какого года вы работали по своей профессии? Хотя бы примерно.",
    kk: "Мамандығыңыз бойынша қай жылдан бастап жұмыс істедіңіз? Шамамен болса да.",
    ko: "몇 년도부터 그 일을 하셨어요? 대략이라도 괜찮아요.",
    en: "From what year did you work in your profession? Even roughly.",
    uk: "З якого року ви працювали за своїм фахом? Хоча б приблизно.",
    tr: "Mesleğinizde hangi yıldan itibaren çalıştınız? Aşağı yukarı da olur.",
  }),
  def("year:L2", "reask", "Годы рождения детей", {
    ru: "В каких годах родились ваши дети?",
    kk: "Балаларыңыз қай жылдары туды?",
    ko: "자녀분들은 몇 년도에 태어났어요?",
    en: "In what years were your children born?",
    uk: "У яких роках народилися ваші діти?",
    tr: "Çocuklarınız hangi yıllarda doğdu?",
  }),
];

/** #621: вопросы банка по полу рассказчика (spine.ts → GENDER_TEXTS): m — мужчина, f — женщина, n — пол не указан. */
const GENDER: PhraseDef[] = [
  def("gender:love-01:m", "question", "love-01, рассказчик — мужчина", {
    ru: "Как вы познакомились с вашей женой?",
    kk: "Әйеліңізбен қалай таныстыңыз?",
    ko: "부인과는 어떻게 만나셨어요?",
    en: "How did you meet your wife?",
    uk: "Як ви познайомилися зі своєю дружиною?",
    tr: "Hanımınızla nasıl tanıştınız?",
  }),
  def("gender:love-01:f", "question", "love-01, рассказчица — женщина", {
    ru: "Как вы познакомились с вашим мужем?",
    kk: "Күйеуіңізбен қалай таныстыңыз?",
    ko: "남편분과는 어떻게 만나셨어요?",
    en: "How did you meet your husband?",
    uk: "Як ви познайомилися зі своїм чоловіком?",
    tr: "Beyinizle nasıl tanıştınız?",
  }),
  def("gender:love-01:n", "question", "love-01, пол не указан", {
    ru: "Как вы встретили свою вторую половину?",
    kk: "Өміріңіздің жарымен қалай кездестіңіз?",
    ko: "배우자분과는 어떻게 만나셨어요?",
    en: "How did you meet your other half?",
    uk: "Як ви зустріли свою другу половинку?",
    tr: "Hayat arkadaşınızla nasıl tanıştınız?",
  }),
  def("gender:legacy-05:m", "question", "legacy-05, рассказчик — мужчина", {
    ru: "Слова деда: что самое важное вы хотите сказать внукам? Скажите так, как сказали бы им сами.",
    kk: "Атаның сөзі: немерелеріңізге ең маңызды не айтқыңыз келеді? Оларға өзіңіз айтқандай айтыңыз.",
    ko: "할아버지의 말씀: 손주들에게 가장 하고 싶은 말씀은 무엇인가요? 손주들에게 직접 말씀하시듯이 해 주세요.",
    en: "A grandfather's words: what do you most want to tell your grandchildren? Say it just as you would to them.",
    uk: "Слово дідуся: що найважливіше ви хочете сказати онукам? Скажіть так, як сказали б їм самі.",
    tr: "Dedenin sözleri: torunlarınıza söylemek istediğiniz en önemli şey nedir? Onlara kendiniz söyler gibi anlatın.",
  }),
  def("gender:legacy-05:f", "question", "legacy-05, рассказчица — женщина", {
    ru: "Слова бабушки: что самое важное вы хотите сказать внукам? Скажите так, как сказали бы им сами.",
    kk: "Әженің сөзі: немерелеріңізге ең маңызды не айтқыңыз келеді? Оларға өзіңіз айтқандай айтыңыз.",
    ko: "할머니의 말씀: 손주들에게 가장 하고 싶은 말씀은 무엇인가요? 손주들에게 직접 말씀하시듯이 해 주세요.",
    en: "A grandmother's words: what do you most want to tell your grandchildren? Say it just as you would to them.",
    uk: "Слово бабусі: що найважливіше ви хочете сказати онукам? Скажіть так, як сказали б їм самі.",
    tr: "Ninenin sözleri: torunlarınıza söylemek istediğiniz en önemli şey nedir? Onlara kendiniz söyler gibi anlatın.",
  }),
  def("gender:legacy-05:n", "question", "legacy-05, пол не указан", {
    ru: "Слова внукам: что самое важное вы хотите им сказать? Скажите так, как сказали бы им сами.",
    kk: "Немерелерге сөз: оларға ең маңызды не айтқыңыз келеді? Оларға өзіңіз айтқандай айтыңыз.",
    ko: "손주에게 남기는 말: 손주들에게 가장 하고 싶은 말씀은 무엇인가요? 손주들에게 직접 말씀하시듯이 해 주세요.",
    en: "Words for the grandchildren: what do you most want to tell them? Say it just as you would to them.",
    uk: "Слова онукам: що найважливіше ви хочете їм сказати? Скажіть так, як сказали б їм самі.",
    tr: "Torunlara sözler: onlara söylemek istediğiniz en önemli şey nedir? Onlara kendiniz söyler gibi anlatın.",
  }),
];

/** #492 / #621: переспрос имени мамы, папы, супруга (spine.ts → PERSON); {home} — домашнее слово семьи («апа»), без суффиксов. */
const NAMES: PhraseDef[] = [
  def("name:R3:home", "reask", "Имя мамы, когда семья называла её домашним словом", {
    ru: "Вы называли её {home}, а как её звали по имени?",
    kk: "Сіз оны {home} деп атайтын едіңіз, ал шын есімі кім еді?",
    ko: "그분을 “{home}” 하고 부르셨지요. 성함은 어떻게 되세요?",
    en: "You called her {home} — what was her actual name?",
    uk: "Ви називали її {home}, а як її звали на ім’я?",
    tr: "Ona {home} derdiniz, peki asıl adı neydi?",
  }),
  def("name:R3", "reask", "Имя мамы", {
    ru: "А как звали вашу маму?",
    kk: "Анаңыздың есімі кім еді?",
    ko: "어머님 성함은 어떻게 되세요?",
    en: "And what was your mother's name?",
    uk: "А як звали вашу маму?",
    tr: "Peki annenizin adı neydi?",
  }),
  def("name:R4:home", "reask", "Имя папы, когда семья называла его домашним словом", {
    ru: "Вы называли его {home}, а как его звали по имени?",
    kk: "Сіз оны {home} деп атайтын едіңіз, ал шын есімі кім еді?",
    ko: "그분을 “{home}” 하고 부르셨지요. 성함은 어떻게 되세요?",
    en: "You called him {home} — what was his actual name?",
    uk: "Ви називали його {home}, а як його звали на ім’я?",
    tr: "Ona {home} diye seslenirdiniz, peki asıl adı neydi?",
  }),
  def("name:R4", "reask", "Имя папы", {
    ru: "А как звали вашего папу?",
    kk: "Әкеңіздің есімі кім еді?",
    ko: "아버님 성함은 어떻게 되세요?",
    en: "And what was your father's name?",
    uk: "А як звали вашого тата?",
    tr: "Peki babanızın adı neydi?",
  }),
  def("name:L1:f", "reask", "Имя мужа (рассказчица — женщина)", {
    ru: "А как звали вашего мужа?",
    kk: "Күйеуіңіздің есімі кім еді?",
    ko: "남편분 성함은 어떻게 되세요?",
    en: "And what was your husband's name?",
    uk: "А як звали вашого чоловіка?",
    tr: "Peki beyinizin adı neydi?",
  }),
  def("name:L1:m", "reask", "Имя жены (рассказчик — мужчина)", {
    ru: "А как звали вашу жену?",
    kk: "Әйеліңіздің есімі кім еді?",
    ko: "부인 성함은 어떻게 되세요?",
    en: "And what was your wife's name?",
    uk: "А як звали вашу дружину?",
    tr: "Peki hanımınızın adı neydi?",
  }),
  def("name:L1", "reask", "Имя супруга (пол не указан)", {
    ru: "А как звали вашу вторую половину?",
    kk: "Жарыңыздың есімі кім еді?",
    ko: "배우자분 성함은 어떻게 되세요?",
    en: "And what was your other half's name?",
    uk: "А як звали вашу другу половинку?",
    tr: "Peki hayat arkadaşınızın adı neydi?",
  }),
  def("name:confirm", "reask", "#432: переспрос неуверенно распознанного имени или места; {guess} — как услышали", {
    ru: "Правильно ли я поняла: {guess}? Если не так — поправьте меня.",
    kk: "Дұрыс түсіндім бе: {guess}? Олай болмаса, түзетіңізші.",
    ko: "제가 맞게 들었나요? {guess}. 틀렸다면 바로잡아 주세요.",
    en: "Did I get that right: {guess}? If not, please correct me.",
    uk: "Чи правильно я зрозуміла: {guess}? Якщо ні — виправте мене.",
    tr: "Doğru mu anladım: {guess}? Yanlışsa lütfen düzeltin.",
  }),
  def("name:confirmTail", "reask", "Хвост переспроса (names.ts → CONFIRM_TAIL) — отдельным клипом", {
    ru: "Если не так — поправьте меня.",
    kk: "Олай болмаса, түзетіңізші.",
    ko: "틀렸다면 바로잡아 주세요.",
    en: "If not, please correct me.",
    uk: "Якщо ні — виправте мене.",
    tr: "Yanlışsa lütfen düzeltin.",
  }),
];

/** Уточнения без ИИ (policy.ts → fallbackFollowup) и рецепт (spine.ts → RECIPE_FOLLOWUP). */
const FOLLOWUPS: PhraseDef[] = [
  def("followup:year", "reask", "Уточнение без ИИ: пункт минимума — год", {
    ru: "А примерно в каком году это было?",
    kk: "Бұл шамамен қай жылы болды?",
    ko: "대략 몇 년도의 일이었어요?",
    en: "And roughly what year was that?",
    uk: "А приблизно в якому році це було?",
    tr: "Peki bu aşağı yukarı hangi yıldı?",
  }),
  def("followup:place", "reask", "Уточнение без ИИ: пункт минимума — место", {
    ru: "А где это было — какое это было место?",
    kk: "Бұл қай жерде болды — ол қандай жер еді?",
    ko: "그건 어디에서 있었던 일이에요? 어떤 곳이었어요?",
    en: "And where was that — what kind of place was it?",
    uk: "А де це було — що це було за місце?",
    tr: "Peki bu nerede oldu — nasıl bir yerdi?",
  }),
  def("followup:name", "reask", "Уточнение без ИИ: пункт минимума — имя", {
    ru: "А как звали этого человека?",
    kk: "Ал ол кісінің есімі кім еді?",
    ko: "그분 성함은 무엇이었어요?",
    en: "And what was that person's name?",
    uk: "А як звали цю людину?",
    tr: "Peki o kişinin adı neydi?",
  }),
  def("followup:who", "reask", "Уточнение без ИИ: пункт минимума — кто", {
    ru: "А кто был рядом с вами тогда?",
    kk: "Ол кезде қасыңызда кім болды?",
    ko: "그때 곁에는 누가 있었어요?",
    en: "And who was with you back then?",
    uk: "А хто був поруч із вами тоді?",
    tr: "O zaman yanınızda kim vardı?",
  }),
  def("followup:occupation", "reask", "Уточнение без ИИ: пункт минимума — чем занимались", {
    ru: "А чем тогда занимались в вашей семье?",
    kk: "Ол кезде отбасыңыз немен айналысатын еді?",
    ko: "그때 가족분들은 무슨 일을 하셨어요?",
    en: "And what did your family do for a living back then?",
    uk: "А чим тоді займалися у вашій родині?",
    tr: "Peki o zaman aileniz ne iş yapardı?",
  }),
  def("followup:detail", "reask", "Уточнение без ИИ: живая деталь (по умолчанию)", {
    ru: "А что вам особенно запомнилось — может, какая-то мелочь?",
    kk: "Ал есіңізде ерекше не қалды — бәлкім, бір ұсақ-түйек шығар?",
    ko: "특히 기억에 남는 게 있으세요? 작은 것이라도 좋아요.",
    en: "And what stands out in your memory — maybe some small detail?",
    uk: "А що вам особливо запам’яталося — може, якась дрібниця?",
    tr: "Peki aklınızda en çok ne kaldı — belki küçük bir ayrıntı?",
  }),
  def("followup:feeling", "reask", "Уточнение без ИИ: чувства", {
    ru: "А что вы тогда чувствовали?",
    kk: "Ол кезде не сезіндіңіз?",
    ko: "그때 어떤 기분이셨어요?",
    en: "And how did you feel back then?",
    uk: "А що ви тоді відчували?",
    tr: "Peki o zaman neler hissettiniz?",
  }),
  def("followup:short", "reask", "Л1a: короткое уточнение без ИИ — вместо уточнения модели на языке ≠ ru (генерация на языке рассказа — волна Л2)", {
    ru: "Расскажите, пожалуйста, об этом ещё немного.",
    kk: "Бұл туралы тағы аздап айтып беріңізші.",
    ko: "그 이야기를 조금 더 들려주시겠어요?",
    en: "Could you tell me a little more about that?",
    uk: "Розкажіть, будь ласка, про це ще трохи.",
    tr: "Bunu biraz daha anlatır mısınız?",
  }),
  def("followup:recipe", "reask", "#419: рецепт — хотя бы одно уточнение о том, как готовили", {
    ru: "А как это готовили — что сначала, что потом?",
    kk: "Мұны қалай дайындайтын еді — алдымен не, содан кейін не?",
    ko: "그건 어떻게 만드셨어요? 먼저 무엇을 하고, 그다음에 무엇을 하셨어요?",
    en: "And how was it made — what came first, and what came next?",
    uk: "А як це готували — що спочатку, що потім?",
    tr: "Peki bu nasıl yapılırdı — önce ne, sonra ne?",
  }),
  def(
    "followup:offtopic",
    "reask",
    "Ушёл в другую тему — история сохранена в свою главу, возврат к вопросу; {title} — глава, {question} — вопрос",
    {
      ru: "Какая история! Я сохраню её в главу «{title}». А если вернуться к вопросу: {question}",
      kk: "Қандай тамаша әңгіме! Мен оны «{title}» тарауына сақтап қоямын. Ал сұрағымызға оралсақ: {question}",
      ko: "정말 좋은 이야기네요! “{title}” 장에 저장해 둘게요. 그럼 질문으로 돌아가 볼게요. {question}",
      en: "What a story! I'll save it in the chapter “{title}”. And coming back to the question: {question}",
      uk: "Яка історія! Я збережу її в розділ «{title}». А якщо повернутися до запитання: {question}",
      tr: "Ne güzel bir hikâye! Bunu “{title}” bölümüne kaydedeceğim. Soruya dönersek: {question}",
    },
    { short: "followup:offtopicShort" },
  ),
  def("followup:offtopicShort", "reask", "Как followup:offtopic, когда главы или вопроса на языке рассказа нет", {
    ru: "Какая история! Я сохраню её в книгу. А теперь давайте вернёмся к нашему вопросу.",
    kk: "Қандай тамаша әңгіме! Мен оны кітапқа сақтап қоямын. Ал енді сұрағымызға оралайық.",
    ko: "정말 좋은 이야기네요! 책에 저장해 둘게요. 이제 질문으로 돌아가 볼게요.",
    en: "What a story! I'll save it for the book. Now let's go back to our question.",
    uk: "Яка історія! Я збережу її в книгу. А тепер давайте повернемося до нашого запитання.",
    tr: "Ne güzel bir hikâye! Bunu kitaba kaydedeceğim. Şimdi sorumuza dönelim.",
  }),
  // Ф2 (#1649): начало углубления и экскурсии — дословная цитата рассказчика (spine.ts → deepenPrefix). По этому началу движок
  // узнаёт углубление на любом языке (lib/interview/phrases/recall.ts); {cue} — слова самого рассказчика, как есть.
  def("deepen:cue", "reask", "#677 B1 / #1649: углубление — «Вы рассказывали: «…».» перед вопросом о недостающем; {cue} — цитата рассказчика", {
    ru: "Вы рассказывали: «{cue}».",
    kk: "Сіз бұрын айтқан едіңіз: «{cue}».",
    ko: "이렇게 말씀해 주셨어요: “{cue}”.",
    en: "You told me: “{cue}”.",
    uk: "Ви розповідали: «{cue}».",
    tr: "Şöyle anlatmıştınız: “{cue}”.",
  }),
];

/** KK_SKIP (Д9) — дословно из вычитанного носителем текста hardship-04. */
const KK_SKIP = "Айтқыңыз келмесе — өткізіп жіберуге болады.";

/** Бережные приписки пунктов костяка (content/questions/spine.ts → gentle, с точкой) — звучат после вопроса банка. */
const GENTLE: PhraseDef[] = [
  def(
    "gentle:skip",
    "gentle",
    "Можно пропустить (трудные пункты костяка)",
    { ru: "Если не хочется — можно пропустить.", kk: KK_SKIP, ko: "원하지 않으시면 건너뛰셔도 괜찮아요.", en: "If you'd rather not, you can skip this.", uk: "Якщо не хочеться — можна пропустити.", tr: "İstemezseniz geçebiliriz." },
    { reviewed: { kk: true } },
  ),
  def(
    "gentle:skipTalk",
    "gentle",
    "Можно пропустить, если не хочется говорить",
    { ru: "Если не хочется говорить — можно пропустить.", kk: KK_SKIP, ko: "말씀하기 힘드시면 건너뛰셔도 괜찮아요.", en: "If you'd rather not talk about it, you can skip this.", uk: "Якщо не хочеться говорити — можна пропустити.", tr: "Konuşmak istemezseniz geçebiliriz." },
    { reviewed: { kk: true } },
  ),
  def("gentle:noAnswer", "gentle", "Можно не отвечать", {
    ru: "Можно не отвечать.",
    kk: "Жауап бермеуге де болады.",
    ko: "대답하지 않으셔도 괜찮아요.",
    en: "You don't have to answer.",
    uk: "Можна не відповідати.",
    tr: "Cevap vermek zorunda değilsiniz.",
  }),
  def("gentle:share", "gentle", "Только то, чем хочется поделиться", {
    ru: "Расскажите только то, чем хочется поделиться.",
    kk: "Тек бөліскіңіз келген нәрсені ғана айтыңыз.",
    ko: "나누고 싶으신 것만 이야기해 주세요.",
    en: "Share only what you'd like to share.",
    uk: "Розкажіть лише те, чим хочеться поділитися.",
    tr: "Sadece paylaşmak istediklerinizi anlatın.",
  }),
];

/** #446: экран оплаты книги (spine.ts → PAYWALL) — текст экрана, не голос. */
const PAYWALL: PhraseDef[] = [
  def("paywall:offer", "screen", "#489: must-пункты «Корней» позади — один раз предложить книгу (разговор не останавливает)", {
    ru: "Глава «Корни» почти готова — это наш подарок вашей семье. Можно ответить ещё на пару вопросов о корнях, а чтобы записать остальные главы, выберите книгу.",
    kk: "«Тамырлар» тарауы дайын дерлік — бұл біздің отбасыңызға сыйымыз. Тамырыңыз туралы тағы бірнеше сұраққа жауап беруге болады, ал қалған тарауларды жазу үшін кітапты таңдаңыз.",
    ko: "“뿌리” 장이 거의 완성됐어요. 저희가 가족분들께 드리는 선물이에요. 뿌리에 대한 질문 몇 개에 더 답하실 수 있고, 나머지 장을 녹음하시려면 책을 선택해 주세요.",
    en: "The chapter “Roots” is almost ready — it's our gift to your family. You can answer a couple more questions about your roots, and to record the other chapters, choose a book.",
    uk: "Розділ «Коріння» майже готовий — це наш подарунок вашій родині. Можна відповісти ще на кілька запитань про коріння, а щоб записати інші розділи, виберіть книгу.",
    tr: "“Kökler” bölümü neredeyse hazır — bu, ailenize hediyemiz. Kökleriniz hakkında birkaç soruya daha cevap verebilirsiniz; diğer bölümleri kaydetmek için bir kitap seçin.",
  }),
  def("paywall:locked", "screen", "#489: бесплатная глава записана, книга не оплачена — экран под заголовком «Глава „Корни“ записана»", {
    ru: "Эта глава — наш подарок, она останется у вас. Чтобы записать остальные главы, выберите книгу.",
    kk: "Бұл тарау — біздің сыйымыз, ол сізде қалады. Қалған тарауларды жазу үшін кітапты таңдаңыз.",
    ko: "이 장은 저희의 선물이라 계속 간직하실 수 있어요. 나머지 장을 녹음하시려면 책을 선택해 주세요.",
    en: "This chapter is our gift — it stays with you. To record the other chapters, choose a book.",
    uk: "Цей розділ — наш подарунок, він залишиться у вас. Щоб записати інші розділи, виберіть книгу.",
    tr: "Bu bölüm hediyemiz, sizde kalacak. Diğer bölümleri kaydetmek için bir kitap seçin.",
  }),
];

const list = (prefix: string, kind: PhraseKind, note: string, rows: T[]): PhraseDef[] => rows.map((t, i) => def(`${prefix}:${i + 1}`, kind, note, t));

/**
 * #593 фразы-ожидания: звучат, только если живой синтез не готов к моменту, когда пора говорить, — вместо тишины.
 * Короткие, нейтральные, без «спасибо», голосом интервьюера.
 */
const FILLERS: PhraseDef[] = list("filler", "filler", "#593 фраза-ожидание: живой синтез не готов — вместо тишины", [
  { ru: "Так… сейчас спрошу дальше.", kk: "Сонымен… қазір келесі сұрақты қоямын.", ko: "자… 이제 다음 질문을 드릴게요.", en: "So… I'll ask the next question now.", uk: "Так… зараз спитаю далі.", tr: "Evet… şimdi sıradaki soruyu soruyorum." },
  { ru: "Хорошо… минуточку.", kk: "Жарайды… бір минут.", ko: "네… 잠시만요.", en: "All right… just a moment.", uk: "Добре… хвилинку.", tr: "Peki… bir dakikacık." },
  { ru: "Секундочку, подберу следующий вопрос.", kk: "Бір сәт, келесі сұрақты таңдайын.", ko: "잠깐만요, 다음 질문을 골라 볼게요.", en: "One second, I'll pick the next question.", uk: "Секундочку, доберу наступне запитання.", tr: "Bir saniye, sıradaki soruyu seçeyim." },
  { ru: "Так, так… одну минуту.", kk: "Иә, иә… бір минут күте тұрыңыз.", ko: "자, 자… 잠깐만 기다려 주세요.", en: "Right, right… one minute.", uk: "Так, так… одну хвилину.", tr: "Evet, evet… bir dakika." },
  { ru: "Хорошо. Сейчас продолжим.", kk: "Жарайды. Қазір жалғастырамыз.", ko: "좋아요. 곧 이어서 할게요.", en: "Good. We'll continue in a moment.", uk: "Добре. Зараз продовжимо.", tr: "Güzel. Birazdan devam ediyoruz." },
  { ru: "Минутку… я записываю.", kk: "Сәл күте тұрыңыз… жазып жатырмын.", ko: "잠시만요… 적고 있어요.", en: "Just a minute… I'm writing it down.", uk: "Хвилинку… я записую.", tr: "Bir dakika, kaydediyorum." },
  { ru: "Угу… сейчас спрошу.", kk: "Иә… қазір сұраймын.", ko: "네… 이제 여쭤볼게요.", en: "Mm-hm… I'll ask now.", uk: "Угу… зараз спитаю.", tr: "Hı hı… şimdi soruyorum." },
  { ru: "Так… дайте мне секунду.", kk: "Сонымен… маған бір секунд беріңізші.", ko: "자… 잠깐 시간을 주세요.", en: "So… give me a second.", uk: "Так… дайте мені секунду.", tr: "Evet… bana bir saniye verin." },
  { ru: "Хорошо, хорошо… сейчас.", kk: "Жарайды, жарайды… қазір.", ko: "네, 좋아요… 금방이요.", en: "All right, all right… one moment.", uk: "Добре, добре… зараз.", tr: "Peki, peki… hemen." },
  { ru: "Сейчас-сейчас… минуточку.", kk: "Қазір-қазір… бір сәт.", ko: "금방이요, 금방… 잠시만요.", en: "One moment… nearly there.", uk: "Зараз-зараз… хвилиночку.", tr: "Hemen, hemen… bir dakikacık." },
]);

/** U2 (флаг voice_sync) фразы-ожидания одной очереди звука: короткие (≤ 1,5 с), тёплые, без «спасибо». */
const SYNC_FILLERS: PhraseDef[] = list("wait", "filler", "U2 (voice_sync): короткая фраза-ожидание одной очереди звука", [
  { ru: "Так… минутку.", kk: "Сонымен… бір сәт.", ko: "자… 잠시만요.", en: "So… one moment.", uk: "Так… хвилинку.", tr: "Evet… bir dakika." },
  { ru: "Угу… сейчас.", kk: "Иә… қазір.", ko: "네… 금방이요.", en: "Mm-hm… one sec.", uk: "Угу… зараз.", tr: "Hı hı… hemen." },
  { ru: "Секундочку…", kk: "Бір секунд…", ko: "잠깐만요…", en: "Just a second…", uk: "Секундочку…", tr: "Bir saniye…" },
  { ru: "Одну минутку.", kk: "Бір минут.", ko: "잠시만 기다려 주세요.", en: "One moment.", uk: "Одну хвилинку.", tr: "Bir dakika lütfen." },
  { ru: "Хорошо… сейчас.", kk: "Жарайды… қазір.", ko: "좋아요… 금방이요.", en: "All right… one sec.", uk: "Добре… зараз.", tr: "Peki… hemen." },
  { ru: "Так-так…", kk: "Иә-иә…", ko: "자, 자…", en: "Right, right…", uk: "Так-так…", tr: "Evet, evet…" },
  { ru: "Минуточку…", kk: "Сәл күтіңіз…", ko: "잠시만요…", en: "Just a moment…", uk: "Хвилиночку…", tr: "Bir dakikacık…" },
  { ru: "Да-да… сейчас.", kk: "Иә-иә… қазір.", ko: "네, 네… 금방이요.", en: "Yes, yes… one sec.", uk: "Так, так… зараз.", tr: "Tabii, tabii… hemen." },
  { ru: "Ага… секундочку.", kk: "Ә… бір секунд.", ko: "아… 잠깐만요.", en: "Ah… a second.", uk: "Ага… секундочку.", tr: "Hı… bir saniyecik." },
  { ru: "Сейчас-сейчас.", kk: "Қазір-қазір.", ko: "금방이요, 금방이요.", en: "Nearly there.", uk: "Зараз-зараз.", tr: "Hemen, hemen." },
  { ru: "Угу… минутку.", kk: "Иә… бір минут.", ko: "네… 잠깐만요.", en: "Mm-hm… a moment.", uk: "Угу… хвилинку.", tr: "Hı hı… bir dakika." },
  { ru: "Мгм… сейчас.", kk: "Мм… қазір.", ko: "음… 금방이요.", en: "Hmm… one sec.", uk: "Мгм… зараз.", tr: "Hmm… hemen." },
  { ru: "Так… одну секунду.", kk: "Сонымен… бір секунд.", ko: "자… 조금만요.", en: "So… one second.", uk: "Так… одну секунду.", tr: "Evet… bir saniye." },
  { ru: "Хорошо, минутку.", kk: "Жарайды, бір минут.", ko: "좋아요, 잠시만요.", en: "All right, a moment.", uk: "Добре, хвилинку.", tr: "Peki, bir dakika." },
  { ru: "Да… сейчас.", kk: "Иә… бір сәтке.", ko: "네… 바로요.", en: "Yes… just a sec.", uk: "Так… зараз.", tr: "Tamam… hemen." },
  { ru: "Ага… сейчас.", kk: "Ә… қазір.", ko: "아… 바로요.", en: "Ah… just a sec.", uk: "Ага… зараз.", tr: "Hı… hemen." },
]);

/** #593 отклики: звучат сразу, как рассказчик закончил ответ, — пока идут расшифровка и выбор вопроса. */
const ACKS: PhraseDef[] = list("ack", "ack", "#593 отклик сразу после ответа рассказчика", [
  { ru: "Спасибо.", kk: "Рақмет.", ko: "감사합니다.", en: "Thank you.", uk: "Дякую.", tr: "Teşekkür ederim." },
  { ru: "Понимаю…", kk: "Түсінемін…", ko: "그렇군요…", en: "I see…", uk: "Розумію…", tr: "Anlıyorum…" },
  { ru: "Угу, спасибо.", kk: "Иә, рақмет.", ko: "네, 감사합니다.", en: "Mm-hm, thank you.", uk: "Угу, дякую.", tr: "Hı hı, teşekkürler." },
  { ru: "Спасибо вам.", kk: "Сізге рақмет.", ko: "정말 감사합니다.", en: "Thank you so much.", uk: "Дякую вам.", tr: "Size teşekkür ederim." },
  { ru: "Хорошо, спасибо.", kk: "Жарайды, рақмет.", ko: "좋아요, 감사합니다.", en: "All right, thank you.", uk: "Добре, дякую.", tr: "Peki, teşekkür ederim." },
  { ru: "Ясно… спасибо.", kk: "Түсінікті… рақмет.", ko: "알겠어요… 감사합니다.", en: "Got it… thank you.", uk: "Ясно… дякую.", tr: "Anladım… teşekkürler." },
  { ru: "Угу…", kk: "Иә…", ko: "네…", en: "Mm-hm…", uk: "Угу…", tr: "Hı hı…" },
  { ru: "Понятно.", kk: "Түсінікті.", ko: "알겠어요.", en: "Understood.", uk: "Зрозуміло.", tr: "Anladım." },
  { ru: "Спасибо, очень интересно.", kk: "Рақмет, өте қызық.", ko: "감사합니다, 정말 흥미로워요.", en: "Thank you, that's very interesting.", uk: "Дякую, дуже цікаво.", tr: "Teşekkür ederim, çok ilginç." },
  { ru: "Да-да, понимаю.", kk: "Иә-иә, түсінемін.", ko: "네, 네, 이해해요.", en: "Yes, yes, I understand.", uk: "Так-так, розумію.", tr: "Evet, evet, anlıyorum." },
]);

/**
 * #593 нейтральные мостики: живой мостик модели не успел — вместо него. Л1a: на языке ≠ ru ими же заменяется мостик
 * модели (генерация на языке рассказа — волна Л2).
 */
const NEUTRAL_BRIDGES: PhraseDef[] = list("neutral", "neutral", "#593 нейтральный мостик (и замена мостика модели на языке ≠ ru)", [
  { ru: "Спасибо, что рассказали.", kk: "Айтып бергеніңізге рақмет.", ko: "이야기해 주셔서 감사해요.", en: "Thank you for telling me.", uk: "Дякую, що розповіли.", tr: "Anlattığınız için teşekkür ederim." },
  { ru: "Спасибо вам за рассказ.", kk: "Әңгімеңізге рақмет.", ko: "들려주신 이야기 감사합니다.", en: "Thank you for your story.", uk: "Дякую вам за розповідь.", tr: "Hikâyeniz için teşekkür ederim." },
  { ru: "Спасибо, что поделились.", kk: "Бөліскеніңізге көп рақмет.", ko: "나눠 주셔서 감사합니다.", en: "Thank you for sharing.", uk: "Дякую, що поділилися.", tr: "Paylaştığınız için teşekkür ederim." },
  { ru: "Спасибо, это важно для книги.", kk: "Рақмет, бұл кітап үшін маңызды.", ko: "감사합니다, 책에 꼭 필요한 이야기예요.", en: "Thank you, this matters for the book.", uk: "Дякую, це важливо для книги.", tr: "Teşekkür ederim, bu kitap için çok önemli." },
]);

/** Весь каталог в стабильном порядке. */
export const CATALOG: readonly PhraseDef[] = [
  ...ENGINE,
  ...BLOCKS_PHRASES,
  ...GAPS,
  ...YEARS,
  ...GENDER,
  ...NAMES,
  ...FOLLOWUPS,
  ...GENTLE,
  ...PAYWALL,
  ...FILLERS,
  ...SYNC_FILLERS,
  ...ACKS,
  ...NEUTRAL_BRIDGES,
];
