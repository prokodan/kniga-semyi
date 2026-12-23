// Р5д (docs/v3/ROD.md §4, §8, флаг rod_v1): письма владельцам о Роде — тексты на 6 языках. Имён, названий книг, чисел, текста подсказки и
// причин здесь нет: «кто», «сколько» и «почему» человек увидит в кабинете после входа. «Род» по-разному: en Clan, kk Әулет,
// ko 가문, uk Рід, tr sülale. ru и en — Данил и Claude, остальные — на вычитку носителям. Чистый модуль.

/** Виды писем. changes — несколько спокойных новостей одним письмом. */
export const ROD_NOTICE_KINDS = [
  "requested",
  "confirmed",
  // Р6б: то же «вас приняли», но с хорошей новостью о деньгах — сумм в письме нет, они на экране оплаты
  "confirmed_discount",
  "confirmed_credit",
  "declined",
  "expired",
  "joined",
  "left",
  "excluded",
  "split",
  "two_rods",
  "sponsor",
  "line_only",
  "owner_changed",
  "paused",
  "resumed",
  "link_proposed",
  "link_confirmed",
  "link_removed",
  "hint",
  "changes",
  // Р5е: «Уберите меня» — просьба человека из древа и напоминание о ней
  "person_request",
  "person_request_reminder",
] as const;
export type RodNoticeKind = (typeof ROD_NOTICE_KINDS)[number];

export type Six = { ru: string; en: string; kk: string; ko: string; uk: string; tr: string };
export interface RodText {
  subject: Six;
  /** Что случилось */
  lead: Six;
  /** Что сделать или что это значит */
  next: Six;
}

const CALM: Six = {
  ru: "Делать ничего не нужно. Ваша книга не меняется: рассказы и главы на месте.",
  en: "There is nothing you need to do. Your own book does not change: the stories and chapters are all in place.",
  kk: "Ештеңе істеудің қажеті жоқ. Кітабыңыз өзгермейді: әңгімелер мен тараулар орнында.",
  ko: "따로 하실 일은 없어요. 책은 그대로이고 이야기와 장도 모두 제자리에 있어요.",
  uk: "Робити нічого не потрібно. Ваша книга не змінюється: розповіді й розділи на місці.",
  tr: "Yapmanız gereken bir şey yok. Kitabınız değişmez: hikâyeler ve bölümler yerinde.",
};

export const ROD_NOTICE: Record<RodNoticeKind, RodText> = {
  requested: {
    subject: { ru: "Семья просится в ваш Род", en: "A family asks to join your Clan", kk: "Бір отбасы әулетіңізге қосылғысы келеді", ko: "한 가족이 가문에 들어오고 싶어 해요", uk: "Родина проситься до вашого Роду", tr: "Bir aile sülalenize katılmak istiyor" },
    lead: {
      ru: "По вашему приглашению пришёл запрос на вступление в Род.",
      en: "Someone has used your invitation and asks to join your Clan.",
      kk: "Шақыруыңыз бойынша әулетке қосылуға сұраныс келді.",
      ko: "보내신 초대로 가문에 들어오겠다는 요청이 왔어요.",
      uk: "За вашим запрошенням надійшов запит на вступ до Роду.",
      tr: "Davetinizle sülaleye katılma isteği geldi.",
    },
    next: {
      ru: "Проверьте, что это ваша родня, и подтвердите или отклоните запрос. Пока вы не ответили, семьи друг друга не видят.",
      en: "Check that they are your relatives, then confirm or decline. Until you answer, the families do not see each other.",
      kk: "Бұл туыстарыңыз екенін тексеріп, сұранысты растаңыз немесе қабылдамаңыз. Жауап бергенше отбасылар бірін-бірі көрмейді.",
      ko: "친척이 맞는지 확인하고 수락하거나 거절해 주세요. 답하기 전까지 두 가족은 서로를 볼 수 없어요.",
      uk: "Перевірте, що це ваша рідня, і підтвердьте або відхиліть запит. Поки ви не відповіли, родини одна одну не бачать.",
      tr: "Akrabanız olduklarını kontrol edip isteği onaylayın ya da reddedin. Siz yanıtlayana kadar aileler birbirini görmez.",
    },
  },
  confirmed: {
    subject: { ru: "Вас приняли в Род", en: "You have joined the Clan", kk: "Сізді әулетке қабылдады", ko: "가문에 들어오셨어요", uk: "Вас прийняли до Роду", tr: "Sülaleye katıldınız" },
    lead: { ru: "Ваш запрос подтвердили: книга теперь в Роде.", en: "Your request was confirmed: your book is now part of the Clan.", kk: "Сұранысыңыз расталды: кітап енді әулетте.", ko: "요청이 수락되어 이제 책이 가문에 들어 있어요.", uk: "Ваш запит підтвердили: книга тепер у Роді.", tr: "İsteğiniz onaylandı: kitabınız artık sülalede." },
    next: {
      ru: "Укажите общего предка — тогда ветви двух семей соединятся на древе.",
      en: "Choose your common ancestor, and the branches of the two families will join on the tree.",
      kk: "Ортақ ата-бабаңызды көрсетіңіз — сонда екі отбасының тармақтары шежіреде қосылады.",
      ko: "공통 조상을 골라 주세요. 그러면 두 가족의 가지가 가계도에서 이어져요.",
      uk: "Вкажіть спільного предка — тоді гілки двох родин з'єднаються на дереві.",
      tr: "Ortak atanızı seçin; iki ailenin dalları ağaçta birleşsin.",
    },
  },
  confirmed_discount: {
    subject: { ru: "Вас приняли в Род: книга стала дешевле", en: "You have joined the Clan, and your book now costs less", kk: "Сізді әулетке қабылдады: кітап арзандады", ko: "가문에 들어오셨어요. 이제 책이 더 저렴해요", uk: "Вас прийняли до Роду: книга стала дешевшою", tr: "Sülaleye katıldınız: kitabınız artık daha ucuz" },
    lead: {
      ru: "Ваш запрос подтвердили: книга теперь в Роде, и для неё действует скидка.",
      en: "Your request was confirmed: your book is now part of the Clan and has a discount.",
      kk: "Сұранысыңыз расталды: кітап енді әулетте, оған жеңілдік бар.",
      ko: "요청이 수락되어 이제 책이 가문에 들어 있고, 할인도 받으실 수 있어요.",
      uk: "Ваш запит підтвердили: книга тепер у Роді, і для неї діє знижка.",
      tr: "İsteğiniz onaylandı: kitabınız artık sülalede ve indirimli.",
    },
    next: {
      ru: "Новую цену вы увидите, когда будете оплачивать книгу: вводить ничего не нужно. А чтобы ветви двух семей соединились на древе, укажите общего предка.",
      en: "You will see the new price when you pay for the book, with nothing to enter. To join the branches of the two families on the tree, choose your common ancestor.",
      kk: "Жаңа бағаны кітапты төлеген кезде көресіз: ештеңе енгізудің қажеті жоқ. Екі отбасының тармақтары шежіреде қосылуы үшін ортақ ата-бабаңызды көрсетіңіз.",
      ko: "책을 결제하실 때 새 가격이 보여요. 따로 입력하실 것은 없어요. 가계도에서 두 가족의 가지를 이으려면 공통 조상을 골라 주세요.",
      uk: "Нову ціну ви побачите, коли оплачуватимете книгу: вводити нічого не потрібно. А щоб гілки двох родин з'єдналися на дереві, вкажіть спільного предка.",
      tr: "Yeni fiyatı kitabın ödemesini yaparken görürsünüz; bir şey girmeniz gerekmez. İki ailenin dallarının ağaçta birleşmesi için ortak atanızı seçin.",
    },
  },
  confirmed_credit: {
    subject: { ru: "Вас приняли в Род: у вас есть зачёт", en: "You have joined the Clan, and you have a credit", kk: "Сізді әулетке қабылдады: сізде шегерім бар", ko: "가문에 들어오셨어요. 적립금이 생겼어요", uk: "Вас прийняли до Роду: у вас є залік", tr: "Sülaleye katıldınız: krediniz var" },
    lead: {
      ru: "Ваш запрос подтвердили: книга теперь в Роде. Вы оплатили её раньше, поэтому скидку мы вернули зачётом.",
      en: "Your request was confirmed: your book is now part of the Clan. You paid for it earlier, so we gave the discount back as a credit.",
      kk: "Сұранысыңыз расталды: кітап енді әулетте. Сіз оны бұрын төлегенсіз, сондықтан жеңілдікті шегерім етіп қайтардық.",
      ko: "요청이 수락되어 이제 책이 가문에 들어 있어요. 이미 결제하셨기 때문에 할인 금액을 적립금으로 돌려드렸어요.",
      uk: "Ваш запит підтвердили: книга тепер у Роді. Ви оплатили її раніше, тож знижку ми повернули заліком.",
      tr: "İsteğiniz onaylandı: kitabınız artık sülalede. Ödemeyi daha önce yaptığınız için indirimi kredi olarak geri verdik.",
    },
    next: {
      ru: "Зачётом можно один раз заплатить за сказку, язык, аудиокнигу или печать. С какого и по какой день — написано на странице «Тариф и покупки».",
      en: "You can use the credit once, for a tale, a language, an audiobook or a printed book. “Plan and purchases” shows from which day and until when.",
      kk: "Шегерімді бір рет ертегіге, тілге, аудиокітапқа немесе баспа кітапқа жұмсауға болады. Қай күннен қай күнге дейін екені «Тариф және сатып алулар» бетінде жазылған.",
      ko: "적립금은 동화, 언어, 오디오북, 인쇄본 가운데 하나에 한 번 쓸 수 있어요. 언제부터 언제까지 쓸 수 있는지는 ‘요금제와 구매’ 페이지에 나와 있어요.",
      uk: "Заліком можна один раз заплатити за казку, мову, аудіокнигу чи друк. З якого і до якого дня — написано на сторінці «Тариф і покупки».",
      tr: "Krediyi bir kez masal, dil, sesli kitap veya baskı için kullanabilirsiniz. Hangi günden hangi güne kadar geçerli olduğu “Paket ve satın alımlar” sayfasında yazar.",
    },
  },
  declined: {
    subject: { ru: "Запрос в Род не подтвердили", en: "Your Clan request was not confirmed", kk: "Әулетке сұраныс расталмады", ko: "가문 요청이 수락되지 않았어요", uk: "Запит до Роду не підтвердили", tr: "Sülale isteğiniz onaylanmadı" },
    lead: { ru: "Запрос на вступление в Род не подтвердили.", en: "Your request to join the Clan was not confirmed.", kk: "Әулетке қосылу сұранысы расталмады.", ko: "가문에 들어가겠다는 요청이 수락되지 않았어요.", uk: "Запит на вступ до Роду не підтвердили.", tr: "Sülaleye katılma isteğiniz onaylanmadı." },
    next: {
      ru: "Имён и древа вашей книги никто не увидел. Если это ошибка, попросите у родни новое приглашение.",
      en: "Nobody saw the names or the tree of your book. If this is a mistake, ask your relatives for a new invitation.",
      kk: "Кітабыңыздағы есімдер мен шежірені ешкім көрген жоқ. Қате болса, туыстарыңыздан жаңа шақыру сұраңыз.",
      ko: "책 속 이름과 가계도는 아무도 보지 못했어요. 착오라면 친척에게 새 초대를 부탁해 보세요.",
      uk: "Імен і дерева вашої книги ніхто не побачив. Якщо це помилка, попросіть у рідні нове запрошення.",
      tr: "Kitabınızdaki adları ve ağacı kimse görmedi. Bir yanlışlık varsa akrabalarınızdan yeni bir davet isteyin.",
    },
  },
  expired: {
    subject: { ru: "Запрос в Род погас", en: "A Clan request has expired", kk: "Әулетке сұраныстың мерзімі өтті", ko: "가문 요청 기간이 끝났어요", uk: "Запит до Роду згас", tr: "Sülale isteğinin süresi doldu" },
    lead: {
      ru: "Запрос на вступление в Род две недели ждал ответа и погас.",
      en: "A request to join the Clan waited two weeks for an answer and has expired.",
      kk: "Әулетке қосылу сұранысы екі апта жауап күтіп, мерзімі өтті.",
      ko: "가문에 들어오겠다는 요청이 2주 동안 답을 받지 못해 끝났어요.",
      uk: "Запит на вступ до Роду два тижні чекав на відповідь і згас.",
      tr: "Sülaleye katılma isteği iki hafta yanıt bekledi ve süresi doldu.",
    },
    next: {
      ru: "Ничего не потеряно: пригласившая семья может отправить новую ссылку.",
      en: "Nothing is lost: the inviting family can send a new link.",
      kk: "Ештеңе жоғалған жоқ: шақырған отбасы жаңа сілтеме жібере алады.",
      ko: "잃은 것은 없어요. 초대한 가족이 새 링크를 보내면 돼요.",
      uk: "Нічого не втрачено: родина, яка запросила, може надіслати нове посилання.",
      tr: "Kaybolan bir şey yok: davet eden aile yeni bir bağlantı gönderebilir.",
    },
  },
  joined: {
    subject: { ru: "В Род вошла новая семья", en: "A new family has joined your Clan", kk: "Әулетке жаңа отбасы қосылды", ko: "가문에 새 가족이 들어왔어요", uk: "До Роду увійшла нова родина", tr: "Sülaleye yeni bir aile katıldı" },
    lead: {
      ru: "В Род вошла новая семья. Теперь вы видите друг друга на древе Рода.",
      en: "A new family has joined your Clan. You now see each other on the shared tree.",
      kk: "Әулетке жаңа отбасы қосылды. Енді әулет шежіресінде бірін-бірі көресіздер.",
      ko: "가문에 새 가족이 들어왔어요. 이제 가문 가계도에서 서로를 볼 수 있어요.",
      uk: "До Роду увійшла нова родина. Тепер ви бачите одне одного на дереві Роду.",
      tr: "Sülaleye yeni bir aile katıldı. Artık sülale ağacında birbirinizi görüyorsunuz.",
    },
    next: {
      ru: "Не хотите кого-то показывать — откройте его карточку и нажмите «Скрыть от Рода».",
      en: "If there is someone you would rather not show, open their card and hide them from the Clan.",
      kk: "Біреуді көрсеткіңіз келмесе, карточкасын ашып, әулеттен жасырыңыз.",
      ko: "보이고 싶지 않은 사람이 있다면 그 사람의 카드를 열어 가문에서 숨겨 주세요.",
      uk: "Не хочете когось показувати — відкрийте його картку й приховайте від Роду.",
      tr: "Göstermek istemediğiniz biri varsa kartını açıp sülaleden gizleyin.",
    },
  },
  left: {
    subject: { ru: "Одна из семей вышла из Рода", en: "A family has left your Clan", kk: "Бір отбасы әулеттен шықты", ko: "한 가족이 가문에서 나갔어요", uk: "Одна з родин вийшла з Роду", tr: "Bir aile sülaleden ayrıldı" },
    lead: {
      ru: "Одна из книг вышла из Рода: её людей на вашем древе больше нет, ваших она тоже не видит.",
      en: "One of the books has left the Clan: its people are no longer on your tree, and it no longer sees yours.",
      kk: "Кітаптардың бірі әулеттен шықты: оның адамдары шежіреңізде жоқ, ол да сіздікілерді көрмейді.",
      ko: "책 한 권이 가문에서 나갔어요. 그 책의 사람들은 가계도에서 사라졌고, 그쪽에서도 우리 가족이 보이지 않아요.",
      uk: "Одна з книг вийшла з Роду: її людей на вашому дереві більше немає, ваших вона теж не бачить.",
      tr: "Kitaplardan biri sülaleden ayrıldı: kişileri artık ağacınızda değil, o da sizinkileri görmüyor.",
    },
    next: CALM,
  },
  excluded: {
    subject: { ru: "Ваша книга больше не в Роде", en: "Your book is no longer in the Clan", kk: "Кітабыңыз енді әулетте емес", ko: "책이 더 이상 가문에 있지 않아요", uk: "Ваша книга більше не в Роді", tr: "Kitabınız artık sülalede değil" },
    lead: {
      ru: "Вашей книги больше нет в Роде: другие семьи её людей не видят, их людей не видите и вы.",
      en: "Your book is no longer in the Clan: the other families do not see its people, and you do not see theirs.",
      kk: "Кітабыңыз енді әулетте жоқ: басқа отбасылар оның адамдарын көрмейді, сіз де олардікін көрмейсіз.",
      ko: "책이 더 이상 가문에 들어 있지 않아요. 다른 가족은 이 책의 사람들을 볼 수 없고, 우리도 그 가족을 볼 수 없어요.",
      uk: "Вашої книги більше немає в Роді: інші родини її людей не бачать, їхніх людей не бачите й ви.",
      tr: "Kitabınız artık sülalede değil: diğer aileler kişilerinizi görmüyor, siz de onlarınkini görmüyorsunuz.",
    },
    next: CALM,
  },
  split: {
    subject: { ru: "Род разделился", en: "Your Clan has split", kk: "Әулет бөлінді", ko: "가문이 나뉘었어요", uk: "Рід розділився", tr: "Sülale ikiye ayrıldı" },
    lead: {
      ru: "Книга, которая связывала семьи, больше не в Роде, и он разделился. Вы остались с теми, с кем у вас есть общий предок.",
      en: "The book that linked the families is no longer there, so the Clan has split. You stay with those you share an ancestor with.",
      kk: "Отбасыларды байланыстырған кітап енді әулетте жоқ, сондықтан ол бөлінді. Ортақ ата-бабасы барлармен бірге қалдыңыз.",
      ko: "가족들을 이어 주던 책이 빠지면서 가문이 나뉘었어요. 공통 조상이 있는 가족과는 그대로 이어져 있어요.",
      uk: "Книги, яка пов'язувала родини, більше немає в Роді, і він розділився. Ви залишилися з тими, з ким маєте спільного предка.",
      tr: "Aileleri bağlayan kitap artık sülalede değil, bu yüzden sülale ayrıldı. Ortak atanız olan ailelerle birliktesiniz.",
    },
    next: CALM,
  },
  two_rods: {
    subject: { ru: "Ваша книга теперь в двух Родах", en: "Your book is now in two Clans", kk: "Кітабыңыз енді екі әулетте", ko: "책이 이제 두 가문에 들어 있어요", uk: "Ваша книга тепер у двох Родах", tr: "Kitabınız artık iki sülalede" },
    lead: {
      ru: "Род разделился, и ваша книга оказалась в обеих частях. Каждой из них видна только линия общего предка.",
      en: "The Clan has split and your book is in both parts. Each of them sees only the line of your common ancestor.",
      kk: "Әулет бөлініп, кітабыңыз екі бөлігінде де қалды. Әрқайсысына тек ортақ ата-баба тармағы көрінеді.",
      ko: "가문이 나뉘면서 책이 양쪽 모두에 남았어요. 각 가문에는 공통 조상의 계보만 보여요.",
      uk: "Рід розділився, і ваша книга опинилася в обох частинах. Кожній із них видно лише лінію спільного предка.",
      tr: "Sülale ayrıldı ve kitabınız iki tarafta da kaldı. Her biri yalnızca ortak atanızın soy çizgisini görüyor.",
    },
    next: {
      ru: "Выберите: остаться в обоих или выйти из одного. Спешить не нужно.",
      en: "Choose whether to stay in both or leave one of them. There is no hurry.",
      kk: "Таңдаңыз: екеуінде де қалу немесе біреуінен шығу. Асығудың қажеті жоқ.",
      ko: "둘 다 남을지, 한쪽에서 나갈지 골라 주세요. 서두르지 않으셔도 돼요.",
      uk: "Оберіть: залишитися в обох чи вийти з одного. Поспішати не треба.",
      tr: "İkisinde de kalmayı ya da birinden ayrılmayı seçin. Acele etmenize gerek yok.",
    },
  },
  sponsor: {
    subject: { ru: "Вы теперь поручитель семьи в Роде", en: "You now vouch for a family in your Clan", kk: "Енді әулеттегі отбасыға сіз кепілсіз", ko: "이제 가문의 한 가족을 보증하게 되셨어요", uk: "Ви тепер поручитель родини в Роді", tr: "Artık sülaledeki bir aileye siz kefilsiniz" },
    lead: {
      ru: "Семья, которая поручалась за другую, больше не в Роде. Теперь поручитель — вы.",
      en: "The family that vouched for another one is no longer in the Clan. Now you vouch for it.",
      kk: "Басқа отбасыға кепіл болған отбасы енді әулетте емес. Енді кепіл — сіз.",
      ko: "다른 가족을 보증하던 가족이 가문에서 빠졌어요. 이제 보증하는 분은 바로 당신이에요.",
      uk: "Родина, яка поручалася за іншу, більше не в Роді. Тепер поручитель — ви.",
      tr: "Başka bir aileye kefil olan aile artık sülalede değil. Artık kefil sizsiniz.",
    },
    next: {
      ru: "Поручитель может исключить семью, если это не родня. Если всё в порядке, делать ничего не нужно.",
      en: "You can remove that family if they are not relatives. If all is well, there is nothing to do.",
      kk: "Туыс болмаса, кепіл отбасын шығара алады. Бәрі дұрыс болса, ештеңе істеудің қажеті жоқ.",
      ko: "친척이 아니라면 그 가족을 내보낼 수 있어요. 문제가 없다면 하실 일은 없어요.",
      uk: "Поручитель може виключити родину, якщо це не рідня. Якщо все гаразд, робити нічого не потрібно.",
      tr: "Akraba değillerse o aileyi çıkarabilirsiniz. Her şey yolundaysa yapmanız gereken bir şey yok.",
    },
  },
  line_only: {
    subject: { ru: "На древе Рода стало меньше людей", en: "There are fewer people on your shared tree", kk: "Әулет шежіресінде адам азайды", ko: "가문 가계도에 보이는 사람이 줄었어요", uk: "На дереві Роду стало менше людей", tr: "Sülale ağacında daha az kişi var" },
    lead: {
      ru: "Одна из книг Рода теперь показывает только линию общего предка, поэтому людей на древе Рода стало меньше.",
      en: "One of the books now shows only the line of your common ancestor, so there are fewer people on the shared tree.",
      kk: "Әулеттегі кітаптардың бірі енді тек ортақ ата-баба тармағын көрсетеді, сондықтан шежіреде адам азайды.",
      ko: "가문의 책 한 권이 이제 공통 조상의 계보만 보여 줘서 가계도에 보이는 사람이 줄었어요.",
      uk: "Одна з книг Роду тепер показує лише лінію спільного предка, тому людей на дереві Роду стало менше.",
      tr: "Sülaledeki kitaplardan biri artık yalnızca ortak atanızın soy çizgisini gösteriyor, bu yüzden ağaçta daha az kişi var.",
    },
    next: CALM,
  },
  owner_changed: {
    subject: { ru: "У одной из книг Рода новый владелец", en: "A book in your Clan has a new owner", kk: "Әулеттегі бір кітаптың иесі өзгерді", ko: "가문의 책 한 권의 주인이 바뀌었어요", uk: "В однієї з книг Роду новий власник", tr: "Sülaledeki bir kitabın sahibi değişti" },
    lead: { ru: "У одной из книг Рода новый владелец. Сама книга осталась в Роде.", en: "A book in your Clan has a new owner. The book itself stays in the Clan.", kk: "Әулеттегі бір кітаптың иесі өзгерді. Кітаптың өзі әулетте қалды.", ko: "가문의 책 한 권의 주인이 바뀌었어요. 책은 그대로 가문에 있어요.", uk: "В однієї з книг Роду новий власник. Сама книга залишилася в Роді.", tr: "Sülaledeki bir kitabın yeni bir sahibi var. Kitap sülalede kaldı." },
    next: CALM,
  },
  paused: {
    subject: { ru: "Участие книги в Роде на паузе", en: "A book in your Clan is paused", kk: "Кітаптың әулетке қатысуы тоқтатыла тұрды", ko: "가문의 책 한 권이 잠시 멈췄어요", uk: "Участь книги в Роді на паузі", tr: "Sülaledeki bir kitap duraklatıldı" },
    lead: {
      ru: "Участие одной из книг в Роде сейчас на паузе: её людей на общем древе пока нет.",
      en: "One of the books is paused in the Clan: for now its people are not on the shared tree.",
      kk: "Кітаптардың бірінің әулетке қатысуы тоқтатыла тұрды: әзірге оның адамдары ортақ шежіреде жоқ.",
      ko: "책 한 권의 가문 참여가 잠시 멈춰서, 그 책의 사람들이 지금은 공동 가계도에 보이지 않아요.",
      uk: "Участь однієї з книг у Роді зараз на паузі: її людей на спільному дереві поки немає.",
      tr: "Kitaplardan birinin sülaledeki yeri duraklatıldı: kişileri şimdilik ortak ağaçta görünmüyor.",
    },
    next: CALM,
  },
  resumed: {
    subject: { ru: "Книга снова в Роде", en: "A book is back in your Clan", kk: "Кітап әулетке қайта оралды", ko: "책이 다시 가문에 돌아왔어요", uk: "Книга знову в Роді", tr: "Bir kitap yeniden sülalede" },
    lead: { ru: "Пауза закончилась: книга снова в Роде, её люди — на общем древе.", en: "The pause is over: the book is back in the Clan and its people are on the shared tree.", kk: "Үзіліс аяқталды: кітап қайтадан әулетте, адамдары ортақ шежіреде.", ko: "멈춤이 끝나 책이 다시 가문에 들어왔고, 사람들도 공동 가계도에 보여요.", uk: "Паузу завершено: книга знову в Роді, її люди — на спільному дереві.", tr: "Duraklama bitti: kitap yeniden sülalede, kişileri ortak ağaçta." },
    next: CALM,
  },
  link_proposed: {
    subject: { ru: "Родня спрашивает: это один человек?", en: "Your relatives ask: is this the same person?", kk: "Туыстар сұрайды: бұл бір адам ба?", ko: "친척이 물어요. 같은 사람인가요?", uk: "Рідня питає: це одна людина?", tr: "Akrabalarınız soruyor: bu aynı kişi mi?" },
    lead: {
      ru: "Семья из вашего Рода считает, что человек из её книги и человек из вашей — один и тот же.",
      en: "A family in your Clan thinks that a person in their book and a person in yours are the same.",
      kk: "Әулетіңіздегі отбасы өз кітабындағы адам мен сіздің кітаптағы адамды бір кісі деп санайды.",
      ko: "가문의 한 가족이 자기 책의 사람과 우리 책의 사람이 같은 사람이라고 생각해요.",
      uk: "Родина з вашого Роду вважає, що людина з її книги й людина з вашої — одна й та сама.",
      tr: "Sülalenizdeki bir aile, kendi kitabındaki bir kişiyle sizinkindeki bir kişinin aynı olduğunu düşünüyor.",
    },
    next: {
      ru: "Посмотрите обе карточки и ответьте. Без вашего «да» ничего не соединится.",
      en: "Look at both cards and answer. Nothing is joined without your “yes”.",
      kk: "Екі карточканы қарап, жауап беріңіз. Сіздің «иә» дегеніңізсіз ештеңе қосылмайды.",
      ko: "두 카드를 보고 답해 주세요. 동의하지 않으면 아무것도 이어지지 않아요.",
      uk: "Подивіться обидві картки й дайте відповідь. Без вашого «так» нічого не з'єднається.",
      tr: "İki karta da bakıp yanıtlayın. Siz “evet” demeden hiçbir şey birleşmez.",
    },
  },
  link_confirmed: {
    subject: { ru: "Родня подтвердила связь", en: "Your relatives confirmed the link", kk: "Туыстар байланысты растады", ko: "친척이 연결을 확인했어요", uk: "Рідня підтвердила зв'язок", tr: "Akrabalarınız bağı onayladı" },
    lead: { ru: "Вторая семья подтвердила: это один человек. Ветви двух книг соединились на древе Рода.", en: "The other family confirmed that this is the same person. The branches of the two books are now joined on the shared tree.", kk: "Екінші отбасы бұл бір адам екенін растады. Екі кітаптың тармақтары әулет шежіресінде қосылды.", ko: "상대 가족이 같은 사람이라고 확인했어요. 두 책의 가지가 가문 가계도에서 이어졌어요.", uk: "Друга родина підтвердила: це одна людина. Гілки двох книг з'єдналися на дереві Роду.", tr: "Diğer aile bunun aynı kişi olduğunu onayladı. İki kitabın dalları sülale ağacında birleşti." },
    next: CALM,
  },
  link_removed: {
    subject: { ru: "Связь с роднёй разъединили", en: "A link with your relatives was removed", kk: "Туыстармен байланыс ажыратылды", ko: "친척과의 연결이 해제됐어요", uk: "Зв'язок із ріднею роз'єднали", tr: "Akrabalarınızla bir bağ kaldırıldı" },
    lead: { ru: "Вторая семья разъединила двух людей, которых раньше считали одним человеком.", en: "The other family separated two people who used to be linked as one.", kk: "Екінші отбасы бұрын бір адам деп саналған екі кісіні ажыратты.", ko: "상대 가족이 그동안 한 사람으로 이어져 있던 두 사람을 나누었어요.", uk: "Друга родина роз'єднала двох людей, яких раніше вважали однією людиною.", tr: "Diğer aile, daha önce tek kişi sayılan iki kişiyi ayırdı." },
    next: CALM,
  },
  hint: {
    subject: { ru: "Родня подсказывает, что уточнить", en: "Your relatives have a suggestion for your book", kk: "Туыстар нені нақтылау керегін айтады", ko: "친척이 고치면 좋을 점을 알려 줬어요", uk: "Рідня підказує, що уточнити", tr: "Akrabalarınızın kitabınız için bir önerisi var" },
    lead: { ru: "Семья из вашего Рода заметила, что в вашем древе можно уточнить.", en: "A family in your Clan has noticed something you could correct on your tree.", kk: "Әулетіңіздегі отбасы шежіреңізде нақтылауға болатын жерді байқады.", ko: "가문의 한 가족이 우리 가계도에서 바로잡으면 좋을 점을 찾았어요.", uk: "Родина з вашого Роду помітила, що у вашому дереві можна уточнити.", tr: "Sülalenizdeki bir aile, ağacınızda düzeltilebilecek bir şey fark etti." },
    next: {
      ru: "Прочитайте подсказку и примите её или отклоните. Без вас в книге ничего не изменится.",
      en: "Read the suggestion, then accept or decline it. Nothing in your book changes without you.",
      kk: "Кеңесті оқып, қабылдаңыз немесе қабылдамаңыз. Сізсіз кітапта ештеңе өзгермейді.",
      ko: "제안을 읽고 받아들이거나 거절해 주세요. 직접 고치기 전에는 책이 바뀌지 않아요.",
      uk: "Прочитайте підказку й прийміть її або відхиліть. Без вас у книзі нічого не зміниться.",
      tr: "Öneriyi okuyup kabul edin ya da reddedin. Siz olmadan kitapta hiçbir şey değişmez.",
    },
  },
  changes: {
    subject: { ru: "Новости вашего Рода", en: "News from your Clan", kk: "Әулетіңіздің жаңалықтары", ko: "가문 소식이 있어요", uk: "Новини вашого Роду", tr: "Sülalenizden haberler" },
    lead: { ru: "В вашем Роде несколько новостей — собрали их в одно письмо.", en: "There is some news in your Clan, so we put it all in one email.", kk: "Әулетіңізде бірнеше жаңалық бар — бәрін бір хатқа жинадық.", ko: "가문에 소식이 몇 가지 있어서 메일 한 통에 모았어요.", uk: "У вашому Роді кілька новин — ми зібрали їх в один лист.", tr: "Sülalenizde birkaç haber var; hepsini tek e-postada topladık." },
    next: CALM,
  },
  person_request: {
    subject: { ru: "Просьба о человеке из вашего древа", en: "A request about someone in your tree", kk: "Шежіреңіздегі адам туралы өтініш", ko: "가계도에 있는 분에 대한 요청이 있어요", uk: "Прохання щодо людини з вашого дерева", tr: "Ağacınızdaki biri hakkında bir istek var" },
    lead: {
      ru: "Человек из вашего древа просит убрать его данные. Другие семьи Рода его уже не видят, а в вашей книге ничего не изменилось.",
      en: "Someone in your tree asks for their details to be removed. The other families in the Clan no longer see them, and nothing has changed in your book.",
      kk: "Шежіреңіздегі адам өзі туралы деректерді алып тастауды сұрайды. Әулеттегі басқа отбасылар оны енді көрмейді, ал кітабыңызда ештеңе өзгерген жоқ.",
      ko: "가계도에 있는 분이 자신의 정보를 지워 달라고 요청했어요. 가문의 다른 가족에게는 이제 보이지 않고, 회원님의 책은 그대로예요.",
      uk: "Людина з вашого дерева просить прибрати її дані. Інші родини Роду її вже не бачать, а у вашій книзі нічого не змінилося.",
      tr: "Ağacınızdaki biri, bilgilerinin kaldırılmasını istiyor. Sülaledeki diğer aileler onu artık görmüyor; kitabınızda ise hiçbir şey değişmedi.",
    },
    next: {
      ru: "Ответьте в течение недели: оставить так или связаться с нами. Если не знаете, как лучше, — напишите нам, разберёмся вместе.",
      en: "Please answer within a week: leave it like this or contact us. If you are not sure, write to us and we will work it out together.",
      kk: "Бір апта ішінде жауап беріңіз: осылай қалдыру немесе бізбен байланысу. Қалай дұрыс екенін білмесеңіз, бізге жазыңыз — бірге шешеміз.",
      ko: "일주일 안에 답해 주세요. 이대로 두거나 저희에게 연락하시면 돼요. 어떻게 할지 모르겠다면 저희에게 써 주세요. 함께 해결할게요.",
      uk: "Дайте відповідь протягом тижня: залишити так або зв’язатися з нами. Якщо не знаєте, як краще, — напишіть нам, розберемося разом.",
      tr: "Bir hafta içinde yanıt verin: böyle kalsın ya da bizimle iletişime geçin. Emin değilseniz bize yazın, birlikte çözelim.",
    },
  },
  person_request_reminder: {
    subject: { ru: "Просьба о человеке из древа ждёт ответа", en: "The request about someone in your tree is waiting", kk: "Шежіредегі адам туралы өтініш жауап күтіп тұр", ko: "가계도에 있는 분에 대한 요청이 답을 기다려요", uk: "Прохання щодо людини з дерева чекає на відповідь", tr: "Ağacınızdaki kişi hakkındaki istek yanıt bekliyor" },
    lead: {
      ru: "Несколько дней назад человек из вашего древа попросил убрать его данные. Другие семьи Рода его не видят, но мы ещё ждём вашего ответа.",
      en: "A few days ago someone in your tree asked for their details to be removed. The other families in the Clan do not see them, but we are still waiting for your answer.",
      kk: "Бірнеше күн бұрын шежіреңіздегі адам өзі туралы деректерді алып тастауды сұрады. Әулеттегі басқа отбасылар оны көрмейді, бірақ біз әлі жауабыңызды күтіп отырмыз.",
      ko: "며칠 전에 가계도에 있는 분이 자신의 정보를 지워 달라고 요청했어요. 가문의 다른 가족에게는 보이지 않지만, 아직 회원님의 답을 기다리고 있어요.",
      uk: "Кілька днів тому людина з вашого дерева попросила прибрати її дані. Інші родини Роду її не бачать, але ми ще чекаємо на вашу відповідь.",
      tr: "Birkaç gün önce ağacınızdaki biri, bilgilerinin kaldırılmasını istedi. Sülaledeki diğer aileler onu görmüyor, ama hâlâ yanıtınızı bekliyoruz.",
    },
    next: {
      ru: "Неделя на ответ скоро закончится — тогда мы сами свяжемся с вами. Больше напоминать не будем.",
      en: "The week to answer is nearly over; after that we will contact you ourselves. We will not remind you again.",
      kk: "Жауап беруге берілген апта жақында бітеді, содан кейін сізбен өзіміз байланысамыз. Енді еске салмаймыз.",
      ko: "답하실 수 있는 일주일이 곧 끝나요. 그 뒤에는 저희가 직접 연락드릴게요. 더는 알림을 보내지 않을게요.",
      uk: "Тиждень на відповідь скоро закінчиться — тоді ми самі зв’яжемося з вами. Більше не нагадуватимемо.",
      tr: "Yanıt için verilen hafta yakında doluyor; sonrasında sizinle biz iletişime geçeceğiz. Bir daha hatırlatmayacağız.",
    },
  },
};

/** Напоминание пригласившему: запрос ждёт ответа сутки, потом трое (§8.3). */
export const ROD_REMINDER: Record<24 | 72, RodText> = {
  24: {
    subject: { ru: "Родня ждёт вашего ответа", en: "Your relatives are waiting for your answer", kk: "Туыстар жауабыңызды күтіп отыр", ko: "친척이 답을 기다리고 있어요", uk: "Рідня чекає на вашу відповідь", tr: "Akrabalarınız yanıtınızı bekliyor" },
    lead: { ru: "Вчера по вашему приглашению пришёл запрос в Род, и он ещё ждёт ответа.", en: "Yesterday a request to join your Clan came through your invitation, and it is still waiting.", kk: "Кеше шақыруыңыз бойынша әулетке сұраныс келді, ол әлі жауап күтіп тұр.", ko: "어제 보내신 초대로 가문 요청이 왔는데 아직 답을 기다리고 있어요.", uk: "Учора за вашим запрошенням надійшов запит до Роду, і він ще чекає на відповідь.", tr: "Dün davetinizle sülaleye katılma isteği geldi ve hâlâ yanıt bekliyor." },
    next: ROD_NOTICE.requested.next,
  },
  72: {
    subject: { ru: "Запрос в Род всё ещё ждёт вас", en: "The Clan request is still waiting for you", kk: "Әулетке сұраныс сізді әлі күтіп тұр", ko: "가문 요청이 아직 기다리고 있어요", uk: "Запит до Роду все ще чекає на вас", tr: "Sülale isteği hâlâ sizi bekliyor" },
    lead: {
      ru: "Запрос в Род ждёт вашего ответа уже три дня. Через две недели после отправки он погаснет сам. Больше напоминать не будем.",
      en: "The request to join your Clan has been waiting for three days. It expires by itself two weeks after it was sent. We will not remind you again.",
      kk: "Әулетке сұраныс жауабыңызды үш күннен бері күтіп тұр. Жіберілгеннен кейін екі аптада мерзімі өзі өтеді. Енді еске салмаймыз.",
      ko: "가문 요청이 사흘째 답을 기다리고 있어요. 보낸 지 2주가 지나면 저절로 끝나요. 더는 알림을 보내지 않을게요.",
      uk: "Запит до Роду чекає на вашу відповідь уже три дні. За два тижні після надсилання він згасне сам. Більше не нагадуватимемо.",
      tr: "Sülaleye katılma isteği üç gündür yanıtınızı bekliyor. Gönderildikten iki hafta sonra kendiliğinden kapanır. Bir daha hatırlatmayacağız.",
    },
    next: ROD_NOTICE.requested.next,
  },
};

/** Второй шаг письма: где всё это лежит */
export const ROD_WHERE: Six = {
  ru: "Подробности — на странице «Ваш Род», после входа. В письме мы их не пишем, чтобы их не прочитал никто чужой.",
  en: "The details are on the “Your Clan” page, after you sign in. We leave them out of the email so that no one else can read them.",
  kk: "Толығы — кіргеннен кейін «Сіздің Әулетіңіз» бетінде. Бөтен біреу оқымасын деп, хатқа жазбаймыз.",
  ko: "자세한 내용은 로그인한 뒤 ‘우리 가문’ 페이지에서 볼 수 있어요. 다른 사람이 읽지 못하도록 메일에는 적지 않아요.",
  uk: "Подробиці — на сторінці «Ваш Рід», після входу. У листі ми їх не пишемо, щоб їх не прочитав ніхто чужий.",
  tr: "Ayrıntılar, giriş yaptıktan sonra “Sülaleniz” sayfasında. Başkası okumasın diye e-postaya yazmıyoruz.",
};
