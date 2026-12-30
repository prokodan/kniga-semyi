// П7 (docs/v3/PRINT.md §7): письма типографии о заказах. {n} — номер заказа. Семьи, цены, нашей суммы и причин здесь нет и быть не может: письмо
// знает только номер, остальное — в кабинете после входа. Переводы — на вычитку носителям (#1176).
import type { CenterText, Six } from "../centers/types";

const OPEN: Six = { ru: "Открыть кабинет", en: "Open the account", kk: "Кабинетті ашу", ko: "관리 페이지 열기", uk: "Відкрити кабінет", tr: "Hesabı aç" };

export const PRINT_ORDERS = {
  print_new_order: {
    subject: { ru: "Новый заказ на печать №{n}", en: "New print order No. {n}", kk: "Жаңа басып шығару тапсырысы №{n}", ko: "새 인쇄 주문 {n}번", uk: "Нове замовлення на друк №{n}", tr: "Yeni baskı siparişi No. {n}" },
    lead: {
      ru: "Вам передан заказ №{n}: вид книги, тираж, срок и файл — в кабинете.",
      en: "Order No. {n} has been passed to you: the book type, print run, due date and file are in your account.",
      kk: "Сізге №{n} тапсырыс берілді: кітап түрі, таралымы, мерзімі мен файлы кабинетте.",
      ko: "{n}번 주문이 전달되었습니다. 책 종류와 부수, 마감일, 파일은 관리 페이지에 있습니다.",
      uk: "Вам передано замовлення №{n}: вид книги, наклад, строк і файл — у кабінеті.",
      tr: "{n} numaralı sipariş size iletildi: kitap türü, baskı adedi, teslim tarihi ve dosya hesabınızda.",
    },
    next: {
      ru: "Примите его или откажитесь за 24 рабочих часа.",
      en: "Please accept or decline it within 24 working hours.",
      kk: "Оны 24 жұмыс сағаты ішінде қабылдаңыз немесе бас тартыңыз.",
      ko: "업무 시간 기준 24시간 안에 수락하거나 거절해 주세요.",
      uk: "Прийміть його або відмовтеся за 24 робочі години.",
      tr: "Lütfen 24 iş saati içinde kabul edin veya reddedin.",
    },
    note: {
      ru: "Вопрос по заказу можно задать в переписке: она открыта в самом заказе.",
      en: "You can ask about the order in its chat, inside the order.",
      kk: "Тапсырыс бойынша сұрақты сол тапсырыстың ішіндегі хат алмасуда қоюға болады.",
      ko: "주문에 관한 질문은 주문 안의 대화에서 할 수 있습니다.",
      uk: "Питання щодо замовлення можна поставити в листуванні: воно відкрите в самому замовленні.",
      tr: "Siparişle ilgili sorularınızı siparişin içindeki yazışmada sorabilirsiniz.",
    },
    button: OPEN,
  },
  print_not_accepted: {
    subject: { ru: "Заказ №{n} ждёт вашего ответа", en: "Order No. {n} is waiting for your answer", kk: "№{n} тапсырыс жауабыңызды күтіп тұр", ko: "{n}번 주문이 답변을 기다립니다", uk: "Замовлення №{n} чекає на вашу відповідь", tr: "{n} numaralı sipariş yanıtınızı bekliyor" },
    lead: {
      ru: "Прошло 24 рабочих часа, а заказ №{n} ещё не принят.",
      en: "24 working hours have passed and order No. {n} has not been accepted yet.",
      kk: "24 жұмыс сағаты өтті, ал №{n} тапсырыс әлі қабылданған жоқ.",
      ko: "업무 시간 기준 24시간이 지났지만 {n}번 주문이 아직 수락되지 않았습니다.",
      uk: "Минуло 24 робочі години, а замовлення №{n} ще не прийнято.",
      tr: "24 iş saati geçti ancak {n} numaralı sipariş henüz kabul edilmedi.",
    },
    next: {
      ru: "Откройте заказ и нажмите «Принять». Не успеваете — откажитесь, и мы отдадим его другой типографии.",
      en: "Open the order and accept it. If you cannot take it on, decline it and we will pass it to another print shop.",
      kk: "Тапсырысты ашып, қабылдаңыз. Үлгермесеңіз, бас тартыңыз: оны басқа баспаханаға береміз.",
      ko: "주문을 열고 수락해 주세요. 어려우시면 거절해 주시면 다른 인쇄소에 맡기겠습니다.",
      uk: "Відкрийте замовлення та прийміть його. Не встигаєте — відмовтеся, і ми віддамо його іншій друкарні.",
      tr: "Siparişi açıp kabul edin. Yetişemeyecekseniz reddedin, başka bir matbaaya iletelim.",
    },
    note: {
      ru: "Об этом сроке мы пишем один раз.",
      en: "We only write about this deadline once.",
      kk: "Бұл мерзім туралы бір рет қана жазамыз.",
      ko: "이 기한에 대해서는 한 번만 알려 드립니다.",
      uk: "Про цей строк ми пишемо один раз.",
      tr: "Bu süre hakkında yalnızca bir kez yazıyoruz.",
    },
    button: OPEN,
  },
  print_late: {
    subject: { ru: "Заказ №{n}: срок прошёл", en: "Order No. {n} is past its due date", kk: "№{n} тапсырыс: мерзімі өтті", ko: "{n}번 주문의 마감일이 지났습니다", uk: "Замовлення №{n}: строк минув", tr: "{n} numaralı siparişin süresi geçti" },
    lead: {
      ru: "Заказ №{n} должен был уйти {date}, но в кабинете он ещё не отправлен.",
      en: "Order No. {n} was due to ship by {date}, but your account does not show it as sent yet.",
      kk: "№{n} тапсырыс {date} күніне дейін жөнелтілуі керек еді, бірақ кабинетте әлі жөнелтілмеген.",
      ko: "{n}번 주문은 {date}까지 발송 예정이었지만 아직 발송으로 표시되지 않았습니다.",
      uk: "Замовлення №{n} мало бути відправлене до {date}, але в кабінеті воно ще не відправлене.",
      tr: "{n} numaralı siparişin {date} tarihine kadar gönderilmesi gerekiyordu, ancak hesabınızda henüz gönderilmedi.",
    },
    next: {
      ru: "Отметьте, на каком шаге книга, и напишите в переписке заказа, когда она будет готова.",
      en: "Please mark which step the book is at and tell us in the order chat when it will be ready.",
      kk: "Кітап қай кезеңде екенін белгілеп, қашан дайын болатынын тапсырыс хат алмасуында жазыңыз.",
      ko: "책이 어느 단계인지 표시하고 언제 준비되는지 주문 대화에 남겨 주세요.",
      uk: "Позначте, на якому кроці книга, і напишіть у листуванні замовлення, коли вона буде готова.",
      tr: "Kitabın hangi aşamada olduğunu işaretleyin ve ne zaman hazır olacağını sipariş yazışmasına yazın.",
    },
    note: {
      ru: "Об этом сроке мы пишем один раз.",
      en: "We only write about this deadline once.",
      kk: "Бұл мерзім туралы бір рет қана жазамыз.",
      ko: "이 기한에 대해서는 한 번만 알려 드립니다.",
      uk: "Про цей строк ми пишемо один раз.",
      tr: "Bu süre hakkında yalnızca bir kez yazıyoruz.",
    },
    button: OPEN,
  },
  print_no_tracking: {
    subject: { ru: "Заказ №{n}: нужен трек-номер", en: "Order No. {n} needs a tracking number", kk: "№{n} тапсырыс: трек-нөмір керек", ko: "{n}번 주문의 운송장 번호가 필요합니다", uk: "Замовлення №{n}: потрібен трек-номер", tr: "{n} numaralı sipariş için takip numarası gerekli" },
    lead: {
      ru: "Заказ №{n} готов уже больше двух дней, но трек-номера в нём нет.",
      en: "Order No. {n} has been ready for more than two days, but it has no tracking number.",
      kk: "№{n} тапсырыс дайын болғанына екі күннен асты, бірақ трек-нөмірі жоқ.",
      ko: "{n}번 주문이 준비된 지 이틀이 넘었지만 운송장 번호가 없습니다.",
      uk: "Замовлення №{n} готове вже понад два дні, але трек-номера в ньому немає.",
      tr: "{n} numaralı sipariş iki günden uzun süredir hazır, ancak takip numarası yok.",
    },
    next: {
      ru: "Отправьте книгу и впишите трек-номер: по нему семья следит за посылкой.",
      en: "Please send the book and enter the tracking number: the family follows the parcel with it.",
      kk: "Кітапты жөнелтіп, трек-нөмірді жазыңыз: отбасы сәлемдемені сол арқылы бақылайды.",
      ko: "책을 보내고 운송장 번호를 입력해 주세요. 가족이 그 번호로 배송을 확인합니다.",
      uk: "Відправте книгу та впишіть трек-номер: за ним родина стежить за посилкою.",
      tr: "Kitabı gönderip takip numarasını girin: aile kargoyu bununla izler.",
    },
    note: {
      ru: "Об этом сроке мы пишем один раз.",
      en: "We only write about this deadline once.",
      kk: "Бұл мерзім туралы бір рет қана жазамыз.",
      ko: "이 기한에 대해서는 한 번만 알려 드립니다.",
      uk: "Про цей строк ми пишемо один раз.",
      tr: "Bu süre hakkında yalnızca bir kez yazıyoruz.",
    },
    button: OPEN,
  },
  print_surcharge_answer: {
    subject: { ru: "Заказ №{n}: ответ о доплате", en: "Order No. {n}: an answer about the extra payment", kk: "№{n} тапсырыс: қосымша ақы туралы жауап", ko: "{n}번 주문의 추가금 답변", uk: "Замовлення №{n}: відповідь про доплату", tr: "{n} numaralı sipariş: ek ücret yanıtı" },
    lead: {
      ru: "Мы рассмотрели вашу просьбу о доплате по заказу №{n}.",
      en: "We have reviewed your request for an extra payment on order No. {n}.",
      kk: "№{n} тапсырыс бойынша қосымша ақы туралы өтінішіңізді қарадық.",
      ko: "{n}번 주문의 추가금 요청을 검토했습니다.",
      uk: "Ми розглянули ваше прохання про доплату за замовленням №{n}.",
      tr: "{n} numaralı sipariş için ek ücret talebinizi inceledik.",
    },
    next: {
      ru: "Ответ — в разделе «Расчёты» и в самом заказе.",
      en: "The answer is in the settlements section and in the order itself.",
      kk: "Жауабы «Есеп айырысу» бөлімінде және тапсырыстың өзінде.",
      ko: "답변은 정산 메뉴와 주문 안에서 볼 수 있습니다.",
      uk: "Відповідь — у розділі «Розрахунки» та в самому замовленні.",
      tr: "Yanıt, hesaplaşma bölümünde ve siparişin içinde.",
    },
    note: {
      ru: "Принятая доплата войдёт в сумму месяца отдельной строкой.",
      en: "An accepted extra payment is added to the month as a separate line.",
      kk: "Қабылданған қосымша ақы айдың сомасына бөлек жолмен қосылады.",
      ko: "승인된 추가금은 그달 정산에 별도 항목으로 더해집니다.",
      uk: "Прийнята доплата увійде до суми місяця окремим рядком.",
      tr: "Kabul edilen ek ücret, aylık tutara ayrı bir satır olarak eklenir.",
    },
    button: OPEN,
  },
} as const satisfies Record<string, CenterText>;
export type PrintOrderMail = keyof typeof PRINT_ORDERS;
