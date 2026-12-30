// П7 (docs/v3/PRINT.md §7, §10): слова раздела «Взаиморасчёты» и блока доплаты — на шести языках. Словарь pp.* ведёт П2, поэтому свои тексты П7
// держит рядом с блоками, как письма. Здесь только то, что касается типографии: ни цены семьи, ни наших денег. Вычитка носителями — #1176.
import type { Locale } from "@/lib/i18n/locales";

type Six = Readonly<Record<Locale, string>>;

export const WORDS = {
  lead: {
    ru: "Месяц считаем по дню отправки, по времени Алматы. Деньги переводим отдельно, здесь видно, сколько и за что.",
    en: "Each month is counted by shipping date, Almaty time. Money is transferred separately; here you see how much and for what.",
    kk: "Ай жіберілген күн бойынша, Алматы уақытымен есептеледі. Ақша бөлек аударылады, мұнда қанша және не үшін екені көрінеді.",
    ko: "한 달 정산은 발송일(알마티 시간) 기준이에요. 송금은 따로 하고, 여기서는 금액과 내역을 확인할 수 있어요.",
    uk: "Місяць рахуємо за днем надсилання, за часом Алмати. Гроші переказуємо окремо, тут видно, скільки й за що.",
    tr: "Ay, gönderim gününe göre Almatı saatiyle hesaplanır. Ödeme ayrıca yapılır; burada tutarı ve nedenini görürsünüz.",
  },
  empty: {
    ru: "Отправленных заказов пока нет. Когда отправите первый, здесь появится сумма за месяц.",
    en: "No shipped orders yet. Once you ship the first one, the monthly amount will appear here.",
    kk: "Жіберілген тапсырыс әзірге жоқ. Біріншісін жібергенде, осында айлық сома пайда болады.",
    ko: "아직 발송한 주문이 없어요. 첫 주문을 발송하면 여기에 월 금액이 나타나요.",
    uk: "Надісланих замовлень поки немає. Коли надішлете перше, тут з’явиться сума за місяць.",
    tr: "Henüz gönderilen sipariş yok. İlkini gönderdiğinizde aylık tutar burada görünür.",
  },
  down: {
    ru: "Расчёты сейчас не открываются. Попробуйте через несколько минут.",
    en: "Settlements cannot be opened right now. Try again in a few minutes.",
    kk: "Есептер қазір ашылмайды. Бірнеше минуттан кейін қайталаңыз.",
    ko: "지금은 정산을 열 수 없어요. 몇 분 뒤에 다시 시도해 주세요.",
    uk: "Розрахунки зараз не відкриваються. Спробуйте за кілька хвилин.",
    tr: "Hesaplar şu an açılamıyor. Birkaç dakika sonra tekrar deneyin.",
  },
  csv: { ru: "Скачать таблицу (CSV)", en: "Download the table (CSV)", kk: "Кестені жүктеу (CSV)", ko: "표 내려받기 (CSV)", uk: "Завантажити таблицю (CSV)", tr: "Tabloyu indir (CSV)" },
  open: { ru: "Месяц ещё идёт", en: "The month is still open", kk: "Ай әлі аяқталған жоқ", ko: "이번 달 진행 중", uk: "Місяць ще триває", tr: "Ay henüz bitmedi" },
  closed: { ru: "Ждёт оплаты", en: "Awaiting payment", kk: "Төлем күтілуде", ko: "지급 대기", uk: "Чекає на оплату", tr: "Ödeme bekliyor" },
  paid: { ru: "Оплачено {date}", en: "Paid on {date}", kk: "Төленді: {date}", ko: "{date} 지급 완료", uk: "Оплачено {date}", tr: "Ödendi: {date}" },
  orders: { ru: "Заказов", en: "Orders", kk: "Тапсырыс", ko: "주문", uk: "Замовлень", tr: "Sipariş" },
  copies: { ru: "Напечатано книг", en: "Books printed", kk: "Басылған кітап", ko: "인쇄한 책", uk: "Надруковано книг", tr: "Basılan kitap" },
  sum: { ru: "За печать", en: "For printing", kk: "Басып шығару үшін", ko: "인쇄 금액", uk: "За друк", tr: "Baskı için" },
  extra: { ru: "Доплаты", en: "Surcharges", kk: "Қосымша төлемдер", ko: "추가 금액", uk: "Доплати", tr: "Ek ücretler" },
  topay: { ru: "К выплате", en: "To be paid", kk: "Төленетін сома", ko: "지급할 금액", uk: "До виплати", tr: "Ödenecek" },
  defects: {
    ru: "Сейчас в браке: {n}. Перепечатку в расчёт второй раз не добавляем.",
    en: "Currently marked as defective: {n}. Reprints are not counted a second time.",
    kk: "Қазір ақаулы: {n}. Қайта басылғаны есепке екінші рет қосылмайды.",
    ko: "현재 불량: {n}건. 다시 인쇄한 책은 정산에 두 번 넣지 않아요.",
    uk: "Зараз у браку: {n}. Передрук у розрахунок удруге не додаємо.",
    tr: "Şu an kusurlu: {n}. Yeniden baskı hesaba ikinci kez eklenmez.",
  },
  unpriced: {
    ru: "Без суммы: {n}. Уточните цену в переписке по заказу.",
    en: "Without an amount: {n}. Agree on the price in the order chat.",
    kk: "Сомасы жоқ: {n}. Бағасын тапсырыс хат алмасуында нақтылаңыз.",
    ko: "금액이 없는 주문: {n}건. 주문 대화에서 가격을 확인해 주세요.",
    uk: "Без суми: {n}. Уточніть ціну в листуванні щодо замовлення.",
    tr: "Tutarı olmayan: {n}. Fiyatı sipariş yazışmasında netleştirin.",
  },
  pending: {
    ru: "Доплат без ответа: {n}. Ответим, и сумма обновится.",
    en: "Surcharges without an answer: {n}. Once we answer, the amount will update.",
    kk: "Жауапсыз қосымша төлем: {n}. Жауап берген соң сома жаңарады.",
    ko: "답변을 기다리는 추가 금액: {n}건. 답변하면 금액이 바뀌어요.",
    uk: "Доплат без відповіді: {n}. Відповімо, і сума оновиться.",
    tr: "Yanıt bekleyen ek ücret: {n}. Yanıtladığımızda tutar güncellenir.",
  },
  asks: { ru: "Ваши доплаты", en: "Your surcharges", kk: "Сіздің қосымша төлемдеріңіз", ko: "요청한 추가 금액", uk: "Ваші доплати", tr: "Ek ücret talepleriniz" },
  order: { ru: "Заказ № {n}", en: "Order No. {n}", kk: "№ {n} тапсырыс", ko: "{n}번 주문", uk: "Замовлення № {n}", tr: "Sipariş No. {n}" },
  s_asked: { ru: "Ждёт ответа", en: "Waiting for an answer", kk: "Жауап күтілуде", ko: "답변 대기", uk: "Чекає на відповідь", tr: "Yanıt bekliyor" },
  s_accepted: { ru: "Согласовано", en: "Approved", kk: "Келісілді", ko: "승인됨", uk: "Погоджено", tr: "Onaylandı" },
  s_declined: { ru: "Отклонено", en: "Declined", kk: "Қабылданбады", ko: "거절됨", uk: "Відхилено", tr: "Reddedildi" },
  s_withdrawn: { ru: "Снято", en: "Withdrawn", kk: "Алынып тасталды", ko: "취소됨", uk: "Знято", tr: "Geri çekildi" },
  // блок в карточке заказа
  ask: { ru: "Доплата за этот заказ", en: "Surcharge for this order", kk: "Осы тапсырысқа қосымша төлем", ko: "이 주문의 추가 금액", uk: "Доплата за це замовлення", tr: "Bu sipariş için ek ücret" },
  ask_lead: {
    ru: "Заказ выходит дороже обычного? До начала печати попросите доплату и напишите причину. Мы ответим письмом.",
    en: "Does this order cost more than usual? Before printing starts, ask for a surcharge and give the reason. We will reply by email.",
    kk: "Тапсырыс әдеттегіден қымбатқа түсе ме? Басып шығару басталмай тұрып қосымша төлем сұрап, себебін жазыңыз. Хатпен жауап береміз.",
    ko: "평소보다 비용이 더 드는 주문인가요? 인쇄를 시작하기 전에 이유를 적어 추가 금액을 요청해 주세요. 메일로 답변드려요.",
    uk: "Замовлення виходить дорожчим, ніж зазвичай? До початку друку попросіть доплату й напишіть причину. Ми відповімо листом.",
    tr: "Bu sipariş normalden pahalıya mı geliyor? Baskı başlamadan ek ücret isteyin ve nedenini yazın. E-posta ile yanıtlarız.",
  },
  amount: { ru: "Сумма, {currency}", en: "Amount, {currency}", kk: "Сома, {currency}", ko: "금액 ({currency})", uk: "Сума, {currency}", tr: "Tutar, {currency}" },
  reason: { ru: "Причина", en: "Reason", kk: "Себебі", ko: "이유", uk: "Причина", tr: "Neden" },
  send: { ru: "Попросить доплату", en: "Ask for a surcharge", kk: "Қосымша төлем сұрау", ko: "추가 금액 요청", uk: "Попросити доплату", tr: "Ek ücret iste" },
  wait: {
    ru: "Мы рассматриваем просьбу. Печатать можно и до ответа.",
    en: "We are reviewing your request. You can start printing before we answer.",
    kk: "Өтінішіңізді қарап жатырмыз. Жауапқа дейін де басып шығаруға болады.",
    ko: "요청을 검토하고 있어요. 답변 전에도 인쇄할 수 있어요.",
    uk: "Ми розглядаємо прохання. Друкувати можна й до відповіді.",
    tr: "Talebinizi inceliyoruz. Yanıttan önce de basabilirsiniz.",
  },
  n_asked: { ru: "Просьба отправлена. Ответим письмом.", en: "Your request has been sent. We will reply by email.", kk: "Өтініш жіберілді. Хатпен жауап береміз.", ko: "요청을 보냈어요. 메일로 답변드려요.", uk: "Прохання надіслано. Відповімо листом.", tr: "Talebiniz gönderildi. E-posta ile yanıtlayacağız." },
  n_no: {
    ru: "Просьба не отправлена. Проверьте сумму и причину. После начала печати доплату попросить нельзя.",
    en: "The request was not sent. Check the amount and the reason. Once printing has started, a surcharge cannot be requested.",
    kk: "Өтініш жіберілмеді. Сома мен себебін тексеріңіз. Басып шығару басталған соң қосымша төлем сұрауға болмайды.",
    ko: "요청을 보내지 못했어요. 금액과 이유를 확인해 주세요. 인쇄를 시작한 뒤에는 추가 금액을 요청할 수 없어요.",
    uk: "Прохання не надіслано. Перевірте суму та причину. Після початку друку доплату попросити не можна.",
    tr: "Talep gönderilmedi. Tutarı ve nedeni kontrol edin. Baskı başladıktan sonra ek ücret istenemez.",
  },
  // таблица CSV
  c_month: { ru: "Месяц", en: "Month", kk: "Ай", ko: "월", uk: "Місяць", tr: "Ay" },
  c_order: { ru: "Заказ", en: "Order", kk: "Тапсырыс", ko: "주문", uk: "Замовлення", tr: "Sipariş" },
  c_sent: { ru: "Отправлен", en: "Shipped", kk: "Жіберілді", ko: "발송일", uk: "Надіслано", tr: "Gönderildi" },
  c_kind: { ru: "Книга", en: "Book", kk: "Кітап", ko: "책", uk: "Книга", tr: "Kitap" },
  c_copies: { ru: "Экземпляров", en: "Copies", kk: "Дана", ko: "부수", uk: "Примірників", tr: "Adet" },
  c_pages: { ru: "Страниц", en: "Pages", kk: "Беттер", ko: "쪽수", uk: "Сторінок", tr: "Sayfa" },
  c_currency: { ru: "Валюта", en: "Currency", kk: "Валюта", ko: "통화", uk: "Валюта", tr: "Para birimi" },
  c_why: { ru: "За что доплата", en: "Surcharge reason", kk: "Қосымша төлем себебі", ko: "추가 금액 이유", uk: "За що доплата", tr: "Ek ücret nedeni" },
  c_state: { ru: "Расчёт", en: "Settlement", kk: "Есеп", ko: "정산", uk: "Розрахунок", tr: "Hesap" },
  c_paid: { ru: "Оплачено", en: "Paid", kk: "Төленді", ko: "지급 완료", uk: "Оплачено", tr: "Ödendi" },
  k_standard: { ru: "Стандарт", en: "Standard", kk: "Стандарт", ko: "스탠다드", uk: "Стандарт", tr: "Standart" },
  k_full: { ru: "Полная", en: "Full", kk: "Толық", ko: "전체", uk: "Повна", tr: "Tam" },
} as const satisfies Record<string, Six>;

export type Word = keyof typeof WORDS;
export type Say = (key: Word, vars?: Readonly<Record<string, string | number>>) => string;

export const say = (locale: Locale): Say => (key, vars = {}) => WORDS[key][locale].replace(/\{(\w+)\}/g, (all, name: string) => (name in vars ? String(vars[name]) : all));
