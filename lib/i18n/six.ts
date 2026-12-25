// П3 № 6: несколько строк, которые браузеру нужны на ЛЮБОМ из шести языков сразу, без загрузки словаря: страница сбоя
// (app/global-error.tsx — словарь мог и не загрузиться) и название книги на языке книги (lib/interview/start-title.ts — он
// бывает не языком страницы). Это копия строк словаря: one-language.test.ts падает, если они разошлись, и держит список коротким.
import { fill, type Vars } from "./fill";
import type { Locale } from "./locales";

const SIX = {
  ru: {
    "acc.eyebrow": "Книга семьи",
    "acc.error.title": "Что-то пошло не так",
    "acc.error.p1": "Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены.",
    "acc.error.p2g": "Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке, которую вам присылали.",
    "acc.error.net.title": "Нет связи",
    "acc.error.net.p1": "Страница не открылась, потому что пропал интернет. Всё, что уже сохранено, на месте.",
    "acc.error.net.p2": "Проверьте интернет и попробуйте ещё раз.",
    "acc.lost.retry": "Попробовать ещё раз",
    "acc.lost.home": "На главную",
    "start.title.fromName": "{name} — книга семьи",
  },
  en: {
    "acc.eyebrow": "Family Book",
    "acc.error.title": "Something went wrong",
    "acc.error.p1": "The page didn't open — it's a problem on our side, not yours. Your recordings and chapters are safe.",
    "acc.error.p2g": "Try again in a minute. If it doesn't work, open the book again from the link we sent you.",
    "acc.error.net.title": "No connection",
    "acc.error.net.p1": "The page didn't open because the internet connection was lost. Everything you've already saved is safe.",
    "acc.error.net.p2": "Check your internet and try again.",
    "acc.lost.retry": "Try again",
    "acc.lost.home": "To the home page",
    "start.title.fromName": "{name}: a family book",
  },
  kk: {
    "acc.eyebrow": "Отбасы кітабы",
    "acc.error.title": "Бірдеңе дұрыс болмады",
    "acc.error.p1": "Бет ашылмады — бұл біздің жақтағы ақау, сіздікі емес. Жазбалар мен тараулар сақталған.",
    "acc.error.p2g": "Бір минуттан кейін қайталап көріңіз. Болмаса, сізге жіберілген сілтеме арқылы кітапты қайта ашыңыз.",
    "acc.error.net.title": "Байланыс жоқ",
    "acc.error.net.p1": "Интернет үзілгендіктен бет ашылмады. Сақталып үлгергеннің бәрі орнында.",
    "acc.error.net.p2": "Интернетті тексеріп, қайталап көріңіз.",
    "acc.lost.retry": "Қайталап көру",
    "acc.lost.home": "Басты бетке",
    "start.title.fromName": "{name} — отбасы кітабы",
  },
  ko: {
    "acc.eyebrow": "가족의 책",
    "acc.error.title": "문제가 생겼어요",
    "acc.error.p1": "페이지가 열리지 않았어요. 저희 쪽 문제이니 걱정하지 마세요. 녹음과 장은 안전하게 저장돼 있어요.",
    "acc.error.p2g": "1분 뒤에 다시 시도해 주세요. 그래도 안 되면 보내 드린 링크로 책을 다시 열어 주세요.",
    "acc.error.net.title": "인터넷 연결이 없어요",
    "acc.error.net.p1": "인터넷이 끊겨서 페이지가 열리지 않았어요. 이미 저장된 내용은 모두 그대로 있어요.",
    "acc.error.net.p2": "인터넷을 확인하고 다시 시도해 주세요.",
    "acc.lost.retry": "다시 시도하기",
    "acc.lost.home": "홈으로",
    "start.title.fromName": "{name} — 가족의 책",
  },
  uk: {
    "acc.eyebrow": "Книга родини",
    "acc.error.title": "Щось пішло не так",
    "acc.error.p1": "Сторінка не відкрилася — це збій на нашому боці, не на вашому. Записи й розділи збережено.",
    "acc.error.p2g": "Спробуйте ще раз через хвилину. Якщо не вийде — відкрийте книгу знову за посиланням, яке вам надсилали.",
    "acc.error.net.title": "Немає зв’язку",
    "acc.error.net.p1": "Сторінка не відкрилася, бо зник інтернет. Усе, що вже збережено, на місці.",
    "acc.error.net.p2": "Перевірте інтернет і спробуйте ще раз.",
    "acc.lost.retry": "Спробувати ще раз",
    "acc.lost.home": "На головну",
    "start.title.fromName": "{name} — книга родини",
  },
  tr: {
    "acc.eyebrow": "Aile Kitabı",
    "acc.error.title": "Bir şeyler ters gitti",
    "acc.error.p1": "Sayfa açılmadı — bu bizim tarafımızdaki bir arıza, sizin hatanız değil. Kayıtlar ve bölümler güvende.",
    "acc.error.p2g": "Bir dakika sonra yeniden deneyin. Olmazsa kitabı size gönderilen bağlantıdan yeniden açın.",
    "acc.error.net.title": "Bağlantı yok",
    "acc.error.net.p1": "İnternet kesildiği için sayfa açılmadı. Kaydedilmiş olan her şey yerinde.",
    "acc.error.net.p2": "İnternetinizi kontrol edip yeniden deneyin.",
    "acc.lost.retry": "Yeniden dene",
    "acc.lost.home": "Ana sayfaya",
    "start.title.fromName": "{name} — aile kitabı",
  },
} as const satisfies Record<Locale, Record<string, string>>;

export type SixKey = keyof (typeof SIX)["ru"];
export const SIX_KEYS = Object.keys(SIX.ru) as SixKey[];

export function six(locale: Locale, key: SixKey, vars?: Vars): string {
  return fill(SIX[locale][key], vars, locale);
}
