// Ф5 (#1717, docs/KZ1_MOVE.md §5): письмо владельцу перед переездом книги в другой регион хранения. Шлёт суперадмин из списка
// «Кому пора переезжать» (/admin/regions, флаг regions_v1). Здесь только тексты: раскладка — v3/content.ts и port.ts. Имён и названий книг нет.
// ru — из runbook, остальные языки — Claude, на вычитку носителям. Чистый модуль.
export type MoveMailLang = "ru" | "en" | "kk" | "ko" | "uk" | "tr";
type Six = Readonly<Record<MoveMailLang, string>>;

export interface FamilyMoveMailParams {
  /** Когда начнём, ISO. В письме — время Алматы. */
  at: string;
  /** Вход с возвратом в кабинет книги */
  url: string;
}

const INTL: Six = { ru: "ru-RU", en: "en-GB", kk: "kk-KZ", ko: "ko-KR", uk: "uk-UA", tr: "tr-TR" };
export const MOVE_MAIL_TZ = "Asia/Almaty";

/** «10 февраля в 21:00» — день и час по Алматы на языке письма. */
export function moveWhen(at: string, lang: MoveMailLang): string {
  const d = new Date(at);
  const day = new Intl.DateTimeFormat(INTL[lang], { day: "numeric", month: "long", timeZone: MOVE_MAIL_TZ }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: MOVE_MAIL_TZ }).format(d);
  return `${day}, ${time}`;
}

const TEXT: Readonly<Record<"subject" | "lead" | "pause" | "after" | "safe" | "ask", Six>> = {
  subject: {
    ru: "Переносим вашу книгу в Казахстан",
    en: "We are moving your book to Kazakhstan",
    kk: "Кітабыңызды Қазақстанға көшіреміз",
    ko: "책을 카자흐스탄으로 옮겨요",
    uk: "Переносимо вашу книгу до Казахстану",
    tr: "Kitabınızı Kazakistan'a taşıyoruz",
  },
  lead: {
    ru: "Переносим вашу книгу на серверы в Казахстане: {when} по времени Алматы.",
    en: "We are moving your book to servers in Kazakhstan: {when}, Almaty time.",
    kk: "Кітабыңызды Қазақстандағы серверлерге көшіреміз: {when}, Алматы уақыты.",
    ko: "책을 카자흐스탄에 있는 서버로 옮겨요. 시작 시간: {when} (알마티 시간).",
    uk: "Переносимо вашу книгу на сервери в Казахстані: {when} за часом Алмати.",
    tr: "Kitabınızı Kazakistan'daki sunuculara taşıyoruz: {when}, Almatı saati.",
  },
  pause: {
    ru: "Минут 15 нельзя будет записывать и править, читать — можно.",
    en: "For about 15 minutes you won't be able to record or edit. You can still read.",
    kk: "15 минуттай жазуға және түзетуге болмайды, оқуға болады.",
    ko: "15분쯤 녹음과 수정을 할 수 없어요. 읽기는 그대로 할 수 있어요.",
    uk: "Хвилин 15 не можна буде записувати й редагувати, читати — можна.",
    tr: "Yaklaşık 15 dakika kayıt ve düzenleme yapılamaz, okumak mümkün.",
  },
  after: {
    ru: "После переноса войдите ещё раз по почте. Старые ссылки и QR-коды откроются как раньше.",
    en: "After the move, sign in with your email once more. Your old links and QR codes will work as before.",
    kk: "Көшіргеннен кейін поштаңызбен қайта кіріңіз. Бұрынғы сілтемелер мен QR-кодтар бұрынғыдай ашылады.",
    ko: "옮긴 뒤에는 이메일로 한 번 더 로그인해 주세요. 예전 링크와 QR 코드는 그대로 열려요.",
    uk: "Після перенесення увійдіть ще раз поштою. Старі посилання та QR-коди відкриватимуться, як раніше.",
    tr: "Taşıma bitince e-postanızla bir kez daha giriş yapın. Eski bağlantılar ve QR kodlar eskisi gibi açılır.",
  },
  safe: {
    ru: "Ничего не потеряется: рассказы, фото и главы переезжают вместе с книгой.",
    en: "Nothing will be lost: the stories, photos and chapters move together with the book.",
    kk: "Ештеңе жоғалмайды: әңгімелер, фотолар мен тараулар кітаппен бірге көшеді.",
    ko: "아무것도 사라지지 않아요. 이야기와 사진, 장도 책과 함께 옮겨요.",
    uk: "Нічого не загубиться: розповіді, фото й розділи переїжджають разом із книгою.",
    tr: "Hiçbir şey kaybolmaz: anılar, fotoğraflar ve bölümler kitapla birlikte taşınır.",
  },
  ask: {
    ru: "Время не подходит — ответьте на это письмо, перенесём на другой день.",
    en: "If the time doesn't suit you, reply to this email and we will choose another day.",
    kk: "Уақыты ыңғайсыз болса, осы хатқа жауап беріңіз — басқа күнге ауыстырамыз.",
    ko: "시간이 맞지 않으면 이 메일에 답장해 주세요. 다른 날로 바꿔 드릴게요.",
    uk: "Час не підходить — відповідайте на цей лист, перенесемо на інший день.",
    tr: "Saat size uymuyorsa bu e-postayı yanıtlayın, başka bir güne alalım.",
  },
};

export const FAMILY_MOVE_SUBJECT = TEXT.subject;

export function familyMoveText(p: FamilyMoveMailParams, lang: MoveMailLang): Record<keyof typeof TEXT, string> {
  const when = moveWhen(p.at, lang);
  return Object.fromEntries(Object.entries(TEXT).map(([k, v]) => [k, v[lang].replace("{when}", when)])) as Record<keyof typeof TEXT, string>;
}
