// Слой tr — традиции семей Турции (А5, задача Данила 24.12.2026): праздники, кухня, семейные обряды.
//
// Тексты на шести языках написал Claude — на вычитку носителю (#1889), `draft` снимаем после неё. Каждая реалия сверена по
// источникам (список со ссылками — docs/status/А5.md): Министерство культуры и туризма Турции (свадьба, рождение, проводы
// в армию, сарма), TDV İslâm Ansiklopedisi (байрам), ЮНЕСКО (Hıdrellez, keşkek), GoTürkiye (mantı, börek).
//
// Правила:
// — только reword пунктов костяка: новых вопросов и трудных тем у слоя нет (обрезание, переселение 1923 года, политика —
//   не спрашиваем, пока не решит вычитка);
// — ни один вопрос не утверждает, что обряд или праздник у семьи был: сначала общий вопрос, потом примеры;
// — «kökler» без «Türk»: семьи Турции разного происхождения, их корни называет сам рассказчик;
// — девяностые (hardship-06) семье только с этим слоем не задаём — окно notPacks в content/questions/spine.ts;
// — tr — только «siz». Язык рассказа и традиции — разные выборы: слой предлагаем при рассказе на турецком или стране TR, но
//   сами не добавляем (кореец в Турции берёт турецкий язык и корейские традиции).
//
// На /start слой виден только с флагом spoken_tr (`startFlag`).
import type { CulturePack } from "../types";

export const TR_PACK: CulturePack = {
  id: "tr",
  title: "Турецкая",
  draft: "А5: тексты написал Claude по источникам из docs/status/А5.md — вычитать носителем (#1889)",
  startFlag: "spoken_tr",
  ops: [
    // ── roots ── memleket — родные места семьи; фамилии в Турции появились по закону 1934 года, у многих есть история
    {
      op: "reword",
      id: "roots-04",
      text: {
        ru: "Что вы знаете о своих бабушках и дедушках? Откуда они были родом? Как вы называли их дома?",
        tr: "Dedeleriniz ve nineleriniz hakkında neler biliyorsunuz? Memleketleri neresiydi? Evde onlara nasıl seslenirdiniz?",
        en: "What do you know about your grandparents? Where did they come from? What did you call them at home?",
        uk: "Що ви знаєте про своїх бабусь і дідусів? Звідки вони були родом? Як ви називали їх удома?",
        kk: "Әжелеріңіз бен аталарыңыз туралы не білесіз? Олар қай жақтан еді? Үйде оларды қалай атайтын едіңіз?",
        ko: "할머님과 할아버님에 대해 알고 계신 것이 있으세요? 고향은 어디셨어요? 집에서는 그분들을 어떻게 부르셨어요?",
      },
      minimum: ["имена или как называли дома (бабаанне, аннеанне, деде, нине)", "откуда они были родом", "что о них рассказывали в семье"],
    },
    {
      op: "reword",
      id: "roots-05",
      text: {
        ru: "Какие истории о прошлом вашей семьи рассказывали старшие? Знаете ли вы, откуда взялась ваша фамилия?",
        tr: "Büyükleriniz size ailenizin geçmişi hakkında neler anlatırdı? Soyadınızın nereden geldiğini biliyor musunuz?",
        en: "What stories about your family's past did your elders tell you? Do you know where your surname came from?",
        uk: "Які історії про минуле вашої родини розповідали старші? Чи знаєте ви, звідки взялося ваше прізвище?",
        kk: "Үлкендер отбасыңыздың өткені туралы қандай әңгімелер айтып беретін? Тегіңіздің қайдан шыққанын білесіз бе?",
        ko: "집안 어른들께서 가족의 지난날에 대해 어떤 이야기를 해 주셨어요? 성이 어떻게 생겨났는지 알고 계세요?",
      },
    },
    // ── love ── сватовство (kız isteme), помолвка (nişan), ночь хны (kına gecesi)
    {
      op: "reword",
      id: "love-03",
      text: {
        ru: "Какой была ваша свадьба? Были ли сватовство, помолвка, ночь хны?",
        tr: "Düğününüz nasıldı? Kız isteme, nişan, kına gecesi oldu mu?",
        en: "What was your wedding like? Was there a visit to ask for the bride's hand, an engagement, a henna night?",
        uk: "Яким було ваше весілля? Чи були сватання, заручини, ніч хни?",
        kk: "Үйлену тойыңыз қандай болды? Құда түсу, атастыру, қына кеші болды ма?",
        ko: "결혼식은 어떻게 하셨어요? 청혼 인사나 약혼식, 헤나의 밤도 있었어요?",
      },
    },
    // ── traditions ── сарма, манты, бёрек; Рамазан и Курбан-байрам; целовать руку старшим; Hıdrellez
    {
      op: "reword",
      id: "traditions-01",
      text: {
        ru: "Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?",
        tr: "Evinizde hangi yemekler pişerdi — sarma, mantı, börek ya da başka bir şey? Bunları kim yapardı?",
        en: "What dishes were cooked in your home — sarma, mantı, börek, something else? Who made them?",
        uk: "Які страви готували у вас удома — сарму, манти, бьорек, щось іще? Хто їх готував?",
        kk: "Үйіңізде қандай тағамдар әзірлейтін — сарма, манты, бөрек, тағы басқа? Оларды кім әзірлейтін?",
        ko: "집에서는 어떤 음식을 만드셨어요? 사르마나 만트, 뵈레크, 또 다른 음식도 있었어요? 누가 만드셨어요?",
      },
    },
    {
      op: "reword",
      id: "traditions-03",
      text: {
        ru: "Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?",
        tr: "Ailenizde hangi bayramları kutlardınız? Ramazan ya da Kurban Bayramı sabahı evinizde nasıl geçerdi?",
        en: "What holidays did your family celebrate? What was the morning of Ramazan Bayramı or Kurban Bayramı like in your home?",
        uk: "Які свята відзначали у вашій родині? Яким був у вас удома ранок Рамазан-байраму чи Курбан-байраму?",
        kk: "Отбасыңызда қандай мерекелерді тойлайтын едіңіздер? Рамазан айт не Құрбан айт күнінің таңы үйіңізде қалай өтетін?",
        ko: "집안에서 어떤 명절을 지내셨어요? 라마잔 바이람이나 쿠르반 바이람 날 아침은 집에서 어떻게 보내셨어요?",
      },
    },
    {
      op: "reword",
      id: "traditions-05",
      text: {
        ru: "Какой обычай вашей семьи вы хотели бы сохранить — целовать руку старшим в байрам, встречать Хыдыреллез, что-то другое? От кого он пришёл?",
        tr: "Ailenizin hangi geleneğini yaşatmak isterdiniz — bayramda büyüklerin elini öpmeyi, Hıdrellez'i kutlamayı ya da başka bir şeyi? Bu gelenek size kimden kaldı?",
        en: "Which family custom would you like to keep alive — kissing the elders' hands at bayram, Hıdrellez, another? Who did it come from?",
        uk: "Який звичай вашої родини ви хотіли б зберегти — цілувати руку старшим у байрам, святкувати Хидиреллез, щось інше? Від кого він прийшов?",
        kk: "Отбасыңыздың қандай салтын сақтап қалғыңыз келеді — айтта үлкендердің қолын сүю, Хыдыреллезді тойлау, тағы басқа? Ол кімнен қалды?",
        ko: "꼭 이어 가고 싶은 집안의 풍습이 있으세요? 바이람에 어른들 손에 입을 맞추는 인사나 흐드렐레즈, 아니면 다른 것도요. 누구에게서 물려받으셨어요?",
      },
    },
    // ── legacy ── родные места семьи; происхождение не называем за рассказчика
    {
      op: "reword",
      id: "legacy-04",
      text: {
        ru: "Что внукам важно знать о своих корнях и о родных местах семьи? Какое слово, блюдо или обычай стоит передать?",
        tr: "Torunlarınızın kökleri ve aile memleketi hakkında neyi bilmesi önemli? Onlara hangi sözü, yemeği ya da geleneği aktarmak gerekir?",
        en: "What should your grandchildren know about their roots and the family's home region? Which word, dish or custom should live on?",
        uk: "Що онукам важливо знати про своє коріння і про рідні місця родини? Яке слово, страву чи звичай варто передати?",
        kk: "Немерелеріңіз өз тегі мен отбасының туған жері туралы нені білуі маңызды? Қандай сөзді, тағамды не салтты жеткізген жөн?",
        ko: "손주들이 자기 뿌리와 집안의 고향에 대해 무엇을 꼭 알았으면 하세요? 어떤 말이나 음식, 풍습을 물려주고 싶으세요?",
      },
    },
  ],
  glossary: {
    words: [
      { term: "bayram", meaning: "праздник; чаще всего Рамазан-байрам или Курбан-байрам" },
      { term: "arife", meaning: "канун праздника" },
      { term: "bayramlık", meaning: "новая одежда к празднику" },
      { term: "bayram harçlığı", meaning: "деньги, которые старшие дарят детям в праздник" },
      { term: "Hıdrellez", meaning: "праздник прихода весны, 6 мая" },
      { term: "kız isteme", meaning: "сватовство: семья жениха просит руки невесты" },
      { term: "nişan", meaning: "помолвка" },
      { term: "kına gecesi", meaning: "ночь хны — вечер у невесты накануне свадьбы" },
      { term: "çeyiz", meaning: "приданое" },
      { term: "keşkek", meaning: "блюдо из пшеницы и мяса, готовят сообща на свадьбы и праздники" },
      { term: "sarma", meaning: "голубцы из виноградных или капустных листьев" },
      { term: "mantı", meaning: "мелкие пельмени" },
      { term: "börek", meaning: "слоёный пирог из тонкого теста" },
      { term: "memleket", meaning: "родные места, откуда происходит семья" },
    ],
  },
  // Турецкие термины различают сторону матери и отца — древо и перевод берут их отсюда
  kinship: [
    { term: "anneanne", relation: "бабушка по матери" },
    { term: "babaanne", relation: "бабушка по отцу" },
    { term: "nine", relation: "бабушка" },
    { term: "dede", relation: "дедушка" },
    { term: "teyze", relation: "сестра мамы" },
    { term: "hala", relation: "сестра папы" },
    { term: "dayı", relation: "брат мамы" },
    { term: "amca", relation: "брат папы" },
    { term: "yenge", relation: "жена брата или дяди" },
    { term: "enişte", relation: "муж сестры или тёти" },
    { term: "abla", relation: "старшая сестра" },
    { term: "ağabey", relation: "старший брат" },
    { term: "kayınvalide", relation: "свекровь или тёща" },
    { term: "kayınpeder", relation: "свёкор или тесть" },
    { term: "görümce", relation: "сестра мужа" },
    { term: "baldız", relation: "сестра жены" },
    { term: "elti", relation: "жена брата мужа" },
    { term: "bacanak", relation: "муж сестры жены" },
  ],
  // Базовые слова для расшифровки — только подсказка модели (в сверку имён не идут)
  asr: ["anneanne", "babaanne", "dede", "teyze", "hala", "dayı", "amca", "yenge", "enişte", "bayram", "arife", "bayramlık", "harçlık", "Hıdrellez", "kız isteme", "nişan", "kına gecesi", "çeyiz", "düğün", "sünnet düğünü", "asker uğurlaması", "sarma", "mantı", "börek", "keşkek", "aşure", "tarhana", "baklava", "memleket"],
  tone: ["Вопросы на tr — только «siz»: siz, sizin, size; «sen / senin / sana» к рассказчику недопустимо", "О своих старших — с уважением: anne, baba, dede, nine, anneanne, babaanne"],
};
