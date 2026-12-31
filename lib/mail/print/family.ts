// П7 (docs/v3/PRINT.md §7): письма семье о печатной книге — на её языке, коротко. {n} — трек-номер. Кто печатает, семье не говорим; имён, адреса и
// сумм в письме нет: чек присылает оплата. Переводы — на вычитку носителям (#1176).
import type { CenterText, Six } from "../centers/types";

const OPEN: Six = { ru: "Открыть книгу", en: "Open the book", kk: "Кітапты ашу", ko: "책 열기", uk: "Відкрити книгу", tr: "Kitabı aç" };

export const PRINT_FAMILY = {
  print_family_paid: {
    subject: { ru: "Печатная книга оплачена", en: "Your printed book is paid for", kk: "Басылатын кітап төленді", ko: "종이책 결제가 완료되었습니다", uk: "Друковану книгу оплачено", tr: "Basılı kitabınızın ödemesi alındı" },
    lead: {
      ru: "Спасибо! Оплата прошла, и мы готовим вашу книгу к печати.",
      en: "Thank you! Your payment went through, and we are getting your book ready for printing.",
      kk: "Рақмет! Төлем өтті, кітабыңызды басуға дайындап жатырмыз.",
      ko: "감사합니다! 결제가 완료되어 책을 인쇄할 준비를 하고 있습니다.",
      uk: "Дякуємо! Оплата пройшла, і ми готуємо вашу книгу до друку.",
      tr: "Teşekkürler! Ödemeniz alındı, kitabınızı baskıya hazırlıyoruz.",
    },
    next: {
      ru: "Сейчас ничего делать не нужно. Мы напишем, когда книга пойдёт в печать и когда отправится к вам.",
      en: "There is nothing you need to do now. We will write when the book goes to print and when it is on its way to you.",
      kk: "Қазір ештеңе істеудің қажеті жоқ. Кітап басылымға кеткенде және сізге жөнелтілгенде жазамыз.",
      ko: "지금 하실 일은 없습니다. 인쇄를 시작할 때와 책을 보내 드릴 때 알려 드리겠습니다.",
      uk: "Зараз нічого робити не потрібно. Ми напишемо, коли книга піде в друк і коли вирушить до вас.",
      tr: "Şu an yapmanız gereken bir şey yok. Kitap baskıya girdiğinde ve size gönderildiğinde yazacağız.",
    },
    note: {
      ru: "Передумали? До начала печати заказ можно отменить, и деньги вернутся.",
      en: "Changed your mind? You can cancel until printing starts and get your money back.",
      kk: "Ойыңыз өзгерді ме? Басу басталғанға дейін тапсырыстан бас тартуға болады, ақша қайтарылады.",
      ko: "마음이 바뀌셨나요? 인쇄를 시작하기 전까지 취소하실 수 있고, 결제 금액은 환불됩니다.",
      uk: "Передумали? До початку друку замовлення можна скасувати, і гроші повернуться.",
      tr: "Fikriniz mi değişti? Baskı başlayana kadar siparişi iptal edebilirsiniz, paranız iade edilir.",
    },
    button: OPEN,
  },
  print_family_printing: {
    subject: { ru: "Ваша книга в печати", en: "Your book is being printed", kk: "Кітабыңыз басылып жатыр", ko: "책을 인쇄하고 있습니다", uk: "Ваша книга в друку", tr: "Kitabınız basılıyor" },
    lead: {
      ru: "Ваша книга ушла в печать.",
      en: "Your book has gone to print.",
      kk: "Кітабыңыз басылымға кетті.",
      ko: "책 인쇄를 시작했습니다.",
      uk: "Ваша книга пішла в друк.",
      tr: "Kitabınız baskıya girdi.",
    },
    next: {
      ru: "Когда она будет готова, мы отправим её вам и пришлём трек-номер.",
      en: "When it is ready, we will send it to you along with a tracking number.",
      kk: "Дайын болғанда сізге жөнелтіп, трек-нөмірін жібереміз.",
      ko: "완성되면 책을 보내 드리고 운송장 번호를 알려 드리겠습니다.",
      uk: "Коли вона буде готова, ми відправимо її вам і надішлемо трек-номер.",
      tr: "Hazır olduğunda size gönderip takip numarasını ileteceğiz.",
    },
    note: {
      ru: "Рассказы можно записывать дальше: в этот тираж они уже не войдут, но в книге на сайте появятся.",
      en: "You can keep recording stories: they will not be in this print run, but they will appear in the online book.",
      kk: "Әңгімелерді әрі қарай жаза беруге болады: бұл таралымға енбейді, бірақ сайттағы кітапта пайда болады.",
      ko: "이야기는 계속 녹음하실 수 있습니다. 이번 인쇄본에는 들어가지 않지만 온라인 책에는 실립니다.",
      uk: "Розповіді можна записувати далі: до цього накладу вони вже не увійдуть, але в книзі на сайті з'являться.",
      tr: "Hikâye kaydetmeye devam edebilirsiniz: bu baskıya girmezler, ama sitedeki kitapta yer alırlar.",
    },
    button: OPEN,
  },
  print_family_sent: {
    subject: { ru: "Книга едет к вам", en: "Your book is on its way", kk: "Кітап сізге жолға шықты", ko: "책이 가고 있습니다", uk: "Книга їде до вас", tr: "Kitabınız yolda" },
    lead: {
      ru: "Мы отправили вашу книгу. Трек-номер: {n}.",
      en: "We have sent your book. Tracking number: {n}.",
      kk: "Кітабыңызды жөнелттік. Трек-нөмірі: {n}.",
      ko: "책을 보내 드렸습니다. 운송장 번호: {n}.",
      uk: "Ми відправили вашу книгу. Трек-номер: {n}.",
      tr: "Kitabınızı gönderdik. Takip numarası: {n}.",
    },
    next: {
      ru: "По этому номеру видно, где посылка. Он есть и на странице книги.",
      en: "Use this number to see where the parcel is. It is on the book page too.",
      kk: "Осы нөмір арқылы сәлемдеме қайда екенін көресіз. Ол кітап бетінде де бар.",
      ko: "이 번호로 배송 상황을 확인하실 수 있습니다. 책 페이지에도 나와 있습니다.",
      uk: "За цим номером видно, де посилка. Він є і на сторінці книги.",
      tr: "Bu numarayla kargonun nerede olduğunu görebilirsiniz. Numara kitap sayfasında da var.",
    },
    note: {
      ru: "Если с книгой что-то не так, ответьте на это письмо: мы поможем.",
      en: "If anything is wrong with the book, reply to this email and we will help.",
      kk: "Кітапта бірдеңе дұрыс болмаса, осы хатқа жауап беріңіз: көмектесеміз.",
      ko: "책에 문제가 있으면 이 메일에 답장해 주세요. 도와 드리겠습니다.",
      uk: "Якщо з книгою щось не так, дайте відповідь на цей лист: ми допоможемо.",
      tr: "Kitapta bir sorun varsa bu e-postayı yanıtlayın, yardımcı olalım.",
    },
    button: OPEN,
  },
} as const satisfies Record<string, CenterText>;
export type PrintFamilyMail = keyof typeof PRINT_FAMILY;
