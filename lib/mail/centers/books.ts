// Ц5 (docs/v3/CENTERS.md §4.5): центр просит семью о доступе к книге. Письмо ничего не меняет: кнопка ведёт в кабинет книги, отвечают
// там. ru и en — Данил и Claude, остальные — на вычитку носителям.
import type { CenterText, Six } from "./types";

const subject: Six = {
  ru: "Центр «{center}» просит доступ к вашей книге",
  en: "The {center} centre is asking for access to your book",
  kk: "«{center}» орталығы кітабыңызға рұқсат сұрайды",
  ko: "「{center}」 센터에서 책 열람을 요청했습니다",
  uk: "Центр «{center}» просить доступ до вашої книги",
  tr: "“{center}” merkezi kitabınız için izin istiyor",
};

const next: Six = {
  ru: "Откройте кабинет книги и ответьте одной кнопкой: «Разрешить» или «Не сейчас».",
  en: "Open your book's page and answer with one button: “Allow” or “Not now”.",
  kk: "Кітаптың кабинетін ашып, бір батырмамен жауап беріңіз: «Рұқсат беру» немесе «Қазір емес».",
  ko: "책 관리 페이지를 열고 「허용」 또는 「나중에」 버튼 하나로 답해 주세요.",
  uk: "Відкрийте кабінет книги та дайте відповідь однією кнопкою: «Дозволити» або «Не зараз».",
  tr: "Kitabınızın sayfasını açın ve tek düğmeyle yanıtlayın: “İzin ver” veya “Şimdi değil”.",
};

const note: Six = {
  ru: "Платить не нужно. Не ответите — всё останется как сейчас: центр видит имя рассказчика и сколько глав готово.",
  en: "There is nothing to pay. If you do not answer, nothing changes: the centre sees the storyteller's name and how many chapters are ready.",
  kk: "Ақы төлеудің қажеті жоқ. Жауап бермесеңіз, бәрі қазіргідей қалады: орталық әңгімешінің атын және неше тарау дайын екенін ғана көреді.",
  ko: "결제할 것은 없습니다. 답하지 않으셔도 달라지는 것은 없습니다. 센터에는 이야기하신 분의 이름과 완성된 장의 수만 보입니다.",
  uk: "Платити не потрібно. Не відповісте — усе залишиться як зараз: центр бачить ім'я оповідача та скільки розділів готово.",
  tr: "Ödenecek bir şey yok. Yanıt vermezseniz her şey şimdiki gibi kalır: merkez anlatıcının adını ve kaç bölümün hazır olduğunu görür.",
};

const button: Six = {
  ru: "Открыть кабинет книги",
  en: "Open the book's page",
  kk: "Кітап кабинетін ашу",
  ko: "책 관리 페이지 열기",
  uk: "Відкрити кабінет книги",
  tr: "Kitabın sayfasını aç",
};

const letter = (lead: Six): CenterText => ({ subject, lead, next, note, button });

export const BOOKS = {
  access_both: letter({
    ru: "Центр «{center}» просит разрешить сотрудникам читать вашу книгу и показывать её на общем экране центра.",
    en: "The {center} centre is asking you to let its staff read your book and to show it on the centre's shared screen.",
    kk: "«{center}» орталығы қызметкерлерге кітабыңызды оқуға және оны орталықтың ортақ экранында көрсетуге рұқсат сұрайды.",
    ko: "「{center}」 센터에서 직원이 책을 읽고 센터의 공용 화면에 보여 줄 수 있도록 허용해 달라고 요청했습니다.",
    uk: "Центр «{center}» просить дозволити співробітникам читати вашу книгу та показувати її на спільному екрані центру.",
    tr: "“{center}” merkezi, çalışanlarının kitabınızı okumasına ve kitabın merkezdeki ortak ekranda gösterilmesine izin vermenizi istiyor.",
  }),
  access_staff: letter({
    ru: "Центр «{center}» просит разрешить сотрудникам читать вашу книгу.",
    en: "The {center} centre is asking you to let its staff read your book.",
    kk: "«{center}» орталығы қызметкерлерге кітабыңызды оқуға рұқсат сұрайды.",
    ko: "「{center}」 센터에서 직원이 책을 읽을 수 있도록 허용해 달라고 요청했습니다.",
    uk: "Центр «{center}» просить дозволити співробітникам читати вашу книгу.",
    tr: "“{center}” merkezi, çalışanlarının kitabınızı okumasına izin vermenizi istiyor.",
  }),
  access_screen: letter({
    ru: "Центр «{center}» просит разрешить показывать вашу книгу на общем экране: её увидят все, кто придёт в центр.",
    en: "The {center} centre is asking to show your book on its shared screen, where everyone who visits will see it.",
    kk: "«{center}» орталығы кітабыңызды ортақ экранда көрсетуге рұқсат сұрайды: оны орталыққа келгендердің бәрі көреді.",
    ko: "「{center}」 센터에서 공용 화면에 책을 보여 줄 수 있도록 허용해 달라고 요청했습니다. 센터를 찾는 모든 분이 보게 됩니다.",
    uk: "Центр «{center}» просить дозволити показувати вашу книгу на спільному екрані: її побачать усі, хто прийде до центру.",
    tr: "“{center}” merkezi, kitabınızı ortak ekranda göstermek için izin istiyor: merkeze gelen herkes görecek.",
  }),
} as const satisfies Record<string, CenterText>;
