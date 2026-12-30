// Дизайн v3 (чат Д1d, флаг design_v3): тексты писем — что случилось → одна кнопка → что дальше → помощь. Ссылки и данные — только
// те, что уже есть в MailParams (lib/mail/port.ts): новых ссылок (в том числе в письмах с кодом) и имён здесь не появляется.
// Приватность №1: как в старых письмах — без имён семей и рассказчиков, названий книг и ссылок с токеном.
//
// Языки (Ф2, #1198): ru · en · kk · ko · uk · tr — язык семьи (интерфейс запроса; вне запроса — язык книги, lib/mail/lang.ts).
// ru и en — прежние строки (байт в байт); kk / ko / uk / tr — Claude, на вычитку носителям (issue с меткой manual-danil).
// Чек, «удаление запланировано» и «архив готов»: даты приходят готовыми строками («1 января 2027 г.», «01.01.2027») — здесь
// они разбираются и печатаются на языке письма; позиции чека — по каталогу (skuTitle), неизвестная позиция — как в заказе.
// Х-финал (#1650): промокод и награда носителю — тоже на языке получателя; «на что действует» — по значению (PromoMailScope, SKU),
// русская строка what печатается только по-русски (байт в байт) и у старых писем в очереди без scope.
// Чистый модуль: без окружения и server-only.
import { renderHtml, renderText, SUPPORT_EMAIL, type MailDoc, type MailTheme } from "../layout";
import { render, type MailParams, type MailTemplate, type PromoMailScope, type Rendered } from "../port";
import { findSku, SKUS, skuTitle } from "@/lib/payments/catalog";
import { CENTER_MAIL, centerMailText, type CenterMailParams } from "../centers";
import { FAMILY_MOVE_SUBJECT, familyMoveText } from "../move";
import { ROD_NOTICE, ROD_REMINDER, ROD_WHERE, type RodText } from "../rod/texts";

export type MailLang = MailDoc["lang"];

/** Языки писем: ru первым. */
export const MAIL_LANGS: readonly MailLang[] = ["ru", "en", "kk", "ko", "uk", "tr"];

/** Язык интерфейса (ru · en · kk · ko · uk · tr) → язык письма; другой или нет — ru. */
export const mailLang = (locale: string | null | undefined): MailLang => (MAIL_LANGS as readonly string[]).includes(locale ?? "") ? (locale as MailLang) : "ru";

/** Строка на kk / ko / uk / tr (ru и en — первыми аргументами). */
type More = { kk: string; ko: string; uk: string; tr: string };

type Body = Pick<MailDoc, "preheader" | "heading" | "body" | "code" | "rows" | "button" | "note" | "steps" | "footerLinks"> & {
  /** Тема на других языках; ru — та же, что у старого письма. */
  subject?: { en: string } & More;
};

interface Ctx {
  lang: MailLang;
  /** Строка на языке письма. */
  l(ru: string, en: string, more: More): string;
  /** Кнопка с абсолютной ссылкой; ссылки нет или её не сделать абсолютной — кнопки нет. */
  button(ru: string, en: string, url: string, more?: More): MailDoc["button"];
  /** «Настроить письма» — только у писем цикла. */
  settings(): NonNullable<MailDoc["footerLinks"]>;
  /** Дата из параметров («1 января 2027 г.» / «01.01.2027») — на языке письма; не разобрали — как есть. */
  date(raw: string): string;
  /** Сумма в тенге на языке письма. */
  tenge(n: number): string;
}

const INTL: Readonly<Record<MailLang, string>> = { ru: "ru-RU", en: "en-GB", kk: "kk-KZ", ko: "ko-KR", uk: "uk-UA", tr: "tr-TR" };
const tenge = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₸`;
const RU_MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

/** «1 января 2027 г.» / «01.01.2027» → дата (UTC, полдень); не разобрали — null. */
export function parseMailDate(raw: string): Date | null {
  const t = raw.trim();
  const dots = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
  const long = /^(\d{1,2})\s+([а-яё]+)\s+(\d{4})(?:\s*г\.?)?$/iu.exec(t);
  const [d, m, y] = dots ? [Number(dots[1]), Number(dots[2]), Number(dots[3])] : long ? [Number(long[1]), RU_MONTHS.indexOf(long[2]!.toLowerCase()) + 1, Number(long[3])] : [0, 0, 0];
  if (!d || !m || !y || m > 12 || d > 31) return null;
  return new Date(Date.UTC(y, m - 1, d, 12));
}

/** Дата на языке письма: ru — как пришла (байт в байт), остальные — Intl того языка. */
function dateIn(lang: MailLang, raw: string): string {
  if (lang === "ru") return raw;
  const d = parseMailDate(raw);
  return d ? new Intl.DateTimeFormat(INTL[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d) : raw;
}

/**
 * Позиция чека на языке письма: по SKU строки заказа (Х-финал #1650: так же, как lineTitle в каталоге — «… — доплата с «Стандарт»»
 * по-русски остаётся в заказе, на другом языке — название SKU); без SKU — по русскому названию каталога; не нашли — как в заказе.
 */
function lineIn(lang: MailLang, title: string, sku?: string): string {
  if (lang === "ru") return title;
  if (sku && (findSku(sku) || sku === "extra.tale")) return skuTitle(sku, lang);
  const id = [...SKUS.map((x) => x.id), "extra.tale"].find((x) => skuTitle(x, "ru") === title);
  return id ? skuTitle(id, lang) : title;
}

type Words = { en: string } & More;

/** Группы промокода (PROMO_GROUPS) — слова для «на что действует»; ru — в самой строке what. */
const GROUP_WORDS: Readonly<Record<string, Words>> = {
  "book.digital": { en: "digital book plans", kk: "цифрлық кітап тарифтері", ko: "디지털 책 요금제", uk: "тарифи (цифрова книга)", tr: "dijital kitap paketleri" },
  "book.print": { en: "printing", kk: "баспаға шығару", ko: "인쇄", uk: "друк", tr: "baskı" },
  "extra.lang": { en: "book language", kk: "кітап тілі", ko: "책 언어", uk: "мова книги", tr: "kitabın dili" },
  "extra.tale2": { en: "fairy tale", kk: "ертегі", ko: "동화", uk: "казка", tr: "masal" },
  "extra.audiobook": { en: "audiobook", kk: "аудиокітап", ko: "오디오북", uk: "аудіокнига", tr: "sesli kitap" },
  "extra.audiobook.redo": { en: "new audiobook reading", kk: "аудиокітапты қайта дыбыстау", ko: "오디오북 다시 낭독", uk: "переозвучення аудіокниги", tr: "sesli kitabın yeniden okunması" },
};
const ALL_PURCHASES: Words = { en: "all purchases", kk: "барлық сатып алулар", ko: "모든 구매", uk: "усі покупки", tr: "tüm alışverişler" };
const GIFT: Words = { en: "book as a gift", kk: "сыйға берілетін кітап", ko: "선물 책", uk: "книга в подарунок", tr: "hediye kitap" };
const REWARD_PART: Words = {
  en: "plans, book language and fairy tale (print not included)",
  kk: "тарифтер, кітап тілі және ертегі (баспа кірмейді)",
  ko: "요금제, 책 언어, 동화 (인쇄 제외)",
  uk: "тарифи, мова книги й казка (друк не входить)",
  tr: "paketler, kitabın dili ve masal (baskı dahil değil)",
};

/** «На что действует код» на языке письма (ru и письма без scope — готовая строка what). */
function promoWhatIn(lang: MailLang, p: { what: string; scope?: PromoMailScope }): string {
  if (lang === "ru" || !p.scope) return p.what;
  const w = (x: Words) => x[lang];
  if ("gift" in p.scope) return findSku(p.scope.gift) ? `${w(GIFT)}: ${skuTitle(p.scope.gift, lang)}` : p.what;
  if (p.scope.skus.length === 0) return w(ALL_PURCHASES);
  return p.scope.skus.map((s) => (GROUP_WORDS[s] ? w(GROUP_WORDS[s]!) : findSku(s) ? skuTitle(s, lang) : s)).join(", ");
}

/** Подпись скидки на языке письма (русские подписи приходят из lib/payments/after-paid.ts). */
const DISCOUNT: Readonly<Record<string, { en: string } & More>> = {
  "Скидка и зачёт": { en: "Discount and credit", kk: "Жеңілдік пен есепке алу", ko: "할인 및 차감", uk: "Знижка і залік", tr: "İndirim ve mahsup" },
  "Скидка по промокоду": { en: "Promo code discount", kk: "Промокод бойынша жеңілдік", ko: "프로모션 코드 할인", uk: "Знижка за промокодом", tr: "Promosyon kodu indirimi" },
  "Скидка по промокоду и зачёт": { en: "Promo code discount and credit", kk: "Промокод бойынша жеңілдік пен есепке алу", ko: "프로모션 코드 할인 및 차감", uk: "Знижка за промокодом і залік", tr: "Promosyon kodu indirimi ve mahsup" },
};

/** Р5д: письмо о Роде — тексты в ../rod/texts.ts, раскладка одна. */
function rodBody(t: RodText, url: string, c: Ctx): Body {
  const hello = c.l("Здравствуйте!", "Hello!", { kk: "Сәлеметсіз бе!", ko: "안녕하세요!", uk: "Вітаємо!", tr: "Merhaba!" });
  return {
    subject: t.subject,
    preheader: t.lead[c.lang],
    heading: t.subject[c.lang],
    body: [`${hello} ${t.lead[c.lang]}`],
    button: c.button("Открыть кабинет книги", "Open the book's page", url, { kk: "Кітап кабинетін ашу", ko: "책 페이지 열기", uk: "Відкрити кабінет книги", tr: "Kitabın sayfasını aç" }),
    steps: [t.next[c.lang], ROD_WHERE[c.lang]],
  };
}

/** Ц2: письмо центра — тексты в ../centers, раскладка одна на все. */
function centerBody(p: CenterMailParams, c: Ctx): Body {
  const m = centerMailText(p, c.lang);
  const hello = c.l("Здравствуйте!", "Hello!", { kk: "Сәлеметсіз бе!", ko: "안녕하세요!", uk: "Вітаємо!", tr: "Merhaba!" });
  return {
    subject: { ...CENTER_MAIL[p.kind].subject, [c.lang]: m.subject },
    preheader: m.lead,
    heading: m.subject,
    body: [`${hello} ${m.lead}`],
    button: c.button(m.button, m.button, p.url, { kk: m.button, ko: m.button, uk: m.button, tr: m.button }),
    steps: [m.next, m.note],
  };
}

const BUILD: { [T in MailTemplate]: (p: MailParams[T], c: Ctx) => Body } = {
  login_code: (p, c) => {
    const heading = {
      login: c.l("Ваш код для входа", "Your sign-in code", { kk: "Кіру коды", ko: "로그인 코드", uk: "Ваш код для входу", tr: "Giriş kodunuz" }),
      claim: c.l("Код, чтобы сохранить книгу", "Your code to save the book", { kk: "Кітапты сақтауға арналған код", ko: "책을 저장하는 코드", uk: "Код, щоб зберегти книгу", tr: "Kitabı kaydetme kodunuz" }),
      reauth: c.l("Код, чтобы подтвердить действие", "Your code to confirm the action", { kk: "Әрекетті растауға арналған код", ko: "작업을 확인하는 코드", uk: "Код, щоб підтвердити дію", tr: "İşlemi onaylama kodunuz" }),
    }[p.purpose];
    const subject = {
      login: { en: "Your Family Book sign-in code", kk: "«Отбасы кітабына» кіру коды", ko: "가족의 책 로그인 코드", uk: "Код для входу в «Книгу родини»", tr: "Aile Kitabı giriş kodunuz" },
      claim: { en: "Your code to save the book to your account", kk: "Кітапты аккаунтқа сақтауға арналған код", ko: "책을 계정에 저장하는 코드", uk: "Код, щоб зберегти книгу у ваш акаунт", tr: "Kitabı hesabınıza kaydetme kodunuz" },
      reauth: { en: "Your code to confirm an action in Family Book", kk: "«Отбасы кітабындағы» әрекетті растау коды", ko: "가족의 책 작업 확인 코드", uk: "Код, щоб підтвердити дію в «Книзі родини»", tr: "Aile Kitabı'nda işlem onay kodunuz" },
    }[p.purpose];
    const withCode = (x: string) => `${x}: ${p.code}`;
    return {
      subject: { en: withCode(subject.en), kk: withCode(subject.kk), ko: withCode(subject.ko), uk: withCode(subject.uk), tr: withCode(subject.tr) },
      preheader: c.l(`Код действует ${p.minutes} минут`, `The code is valid for ${p.minutes} minutes`, {
        kk: `Код ${p.minutes} минут жарамды`,
        ko: `코드는 ${p.minutes}분 동안 유효해요`,
        uk: `Код діє ${p.minutes} хвилин`,
        tr: `Kod ${p.minutes} dakika geçerli`,
      }),
      heading,
      body: [
        c.l("Здравствуйте! Вы запросили код в «Книге семьи».", "Hello! You asked for a code in Family Book.", {
          kk: "Сәлеметсіз бе! Сіз «Отбасы кітабынан» код сұрадыңыз.",
          ko: "안녕하세요! 가족의 책에서 코드를 요청하셨어요.",
          uk: "Вітаємо! Ви запросили код у «Книзі родини».",
          tr: "Merhaba! Aile Kitabı'ndan bir kod istediniz.",
        }),
      ],
      code: p.code,
      note: c.l(
        "Не запрашивали код? Просто удалите письмо — без кода в ваш аккаунт никто не войдёт.",
        "Didn't ask for a code? Just delete this email — no one can sign in to your account without it.",
        {
          kk: "Код сұрамаған болсаңыз, хатты жай ғана өшіріңіз — кодсыз аккаунтыңызға ешкім кіре алмайды.",
          ko: "코드를 요청하지 않으셨나요? 이 메일을 지우시면 돼요. 코드 없이는 아무도 계정에 들어갈 수 없어요.",
          uk: "Не запитували код? Просто видаліть лист — без коду ніхто не ввійде у ваш акаунт.",
          tr: "Kod istemediniz mi? Bu e-postayı silmeniz yeterli — kod olmadan kimse hesabınıza giremez.",
        },
      ),
      steps: [
        c.l("Введите код на странице, с которой вы его запросили.", "Enter the code on the page where you asked for it.", {
          kk: "Кодты сұраған бетіңізге енгізіңіз.",
          ko: "코드를 요청한 페이지에 입력하세요.",
          uk: "Введіть код на сторінці, з якої ви його запросили.",
          tr: "Kodu, istediğiniz sayfaya girin.",
        }),
        c.l(`Код действует ${p.minutes} минут и работает один раз.`, `The code is valid for ${p.minutes} minutes and works once.`, {
          kk: `Код ${p.minutes} минут жарамды және бір рет қана жұмыс істейді.`,
          ko: `코드는 ${p.minutes}분 동안 유효하고 한 번만 쓸 수 있어요.`,
          uk: `Код діє ${p.minutes} хвилин і працює один раз.`,
          tr: `Kod ${p.minutes} dakika geçerlidir ve yalnızca bir kez kullanılabilir.`,
        }),
      ],
    };
  },

  email_change_code: (p, c) => ({
    subject: {
      en: `Your code to change the email in Family Book: ${p.code}`,
      kk: `«Отбасы кітабындағы» поштаны ауыстыру коды: ${p.code}`,
      ko: `가족의 책 이메일 변경 코드: ${p.code}`,
      uk: `Код для зміни пошти в «Книзі родини»: ${p.code}`,
      tr: `Aile Kitabı'nda e-posta değiştirme kodunuz: ${p.code}`,
    },
    preheader: c.l("Смена почты аккаунта: нужны два кода", "Changing your account email: two codes are needed", {
      kk: "Аккаунт поштасын ауыстыру: екі код керек",
      ko: "계정 이메일 변경: 코드 두 개가 필요해요",
      uk: "Зміна пошти акаунта: потрібні два коди",
      tr: "Hesap e-postasını değiştirme: iki kod gerekiyor",
    }),
    heading: c.l("Код, чтобы сменить почту", "Your code to change the email", { kk: "Поштаны ауыстыруға арналған код", ko: "이메일을 바꾸는 코드", uk: "Код, щоб змінити пошту", tr: "E-postayı değiştirme kodunuz" }),
    body: [
      p.side === "old"
        ? c.l(`Здравствуйте! В аккаунте будет указан новый адрес — ${p.masked}.`, `Hello! Your account will use a new address: ${p.masked}.`, {
            kk: `Сәлеметсіз бе! Аккаунтта жаңа мекенжай көрсетіледі: ${p.masked}.`,
            ko: `안녕하세요! 계정에 새 주소가 등록돼요: ${p.masked}.`,
            uk: `Вітаємо! В акаунті буде вказано нову адресу — ${p.masked}.`,
            tr: `Merhaba! Hesabınızda yeni adres kullanılacak: ${p.masked}.`,
          })
        : c.l(
            `Здравствуйте! Вы указали этот адрес как новую почту аккаунта (сейчас в нём указан ${p.masked}).`,
            `Hello! You entered this address as the new account email (the current one is ${p.masked}).`,
            {
              kk: `Сәлеметсіз бе! Сіз бұл мекенжайды аккаунттың жаңа поштасы ретінде көрсеттіңіз (қазіргісі — ${p.masked}).`,
              ko: `안녕하세요! 이 주소를 계정의 새 이메일로 입력하셨어요(현재 주소: ${p.masked}).`,
              uk: `Вітаємо! Ви вказали цю адресу як нову пошту акаунта (зараз у ньому вказано ${p.masked}).`,
              tr: `Merhaba! Bu adresi hesabın yeni e-postası olarak girdiniz (şu anki adres: ${p.masked}).`,
            },
          ),
    ],
    code: p.code,
    note:
      p.side === "old"
        ? c.l(
            "Если вы ничего не меняли — не вводите код: без него почта не изменится. На всякий случай откройте «Безопасность» в кабинете и нажмите «Выйти везде».",
            "If you didn't change anything, don't enter the code: the email stays as it is. To be safe, open “Security” in your account and sign out everywhere.",
            {
              kk: "Ештеңе өзгертпеген болсаңыз, кодты енгізбеңіз: онсыз пошта өзгермейді. Сақтық үшін кабинетте «Қауіпсіздік» бөлімін ашып, «Барлық жерден шығу» түймесін басыңыз.",
              ko: "아무것도 바꾸지 않으셨다면 코드를 입력하지 마세요. 코드 없이는 이메일이 바뀌지 않아요. 만일을 위해 계정의 「보안」에서 「모든 기기에서 로그아웃」을 눌러 주세요.",
              uk: "Якщо ви нічого не змінювали — не вводьте код: без нього пошта не зміниться. Про всяк випадок відкрийте «Безпека» в кабінеті й натисніть «Вийти всюди».",
              tr: "Hiçbir şeyi değiştirmediyseniz kodu girmeyin: kod olmadan e-posta değişmez. Ne olur ne olmaz, hesabınızda “Güvenlik” bölümünü açıp her yerden çıkış yapın.",
            },
          )
        : c.l(
            "Если вы этого не просили — просто удалите письмо: без кода адрес в аккаунт не попадёт.",
            "If you didn't ask for this, just delete the email: without the code the address won't be added.",
            {
              kk: "Мұны сұрамаған болсаңыз, хатты жай ғана өшіріңіз: кодсыз мекенжай аккаунтқа қосылмайды.",
              ko: "요청하지 않으셨다면 이 메일을 지우시면 돼요. 코드 없이는 주소가 계정에 추가되지 않아요.",
              uk: "Якщо ви цього не просили — просто видаліть лист: без коду адреса не потрапить в акаунт.",
              tr: "Bunu siz istemediyseniz e-postayı silmeniz yeterli: kod olmadan adres hesaba eklenmez.",
            },
          ),
    steps: [
      c.l("Чтобы подтвердить смену, нужны два кода: с прежнего адреса и с нового.", "Two codes confirm the change: one from the old address and one from the new.", {
        kk: "Ауыстыруды растау үшін екі код керек: бұрынғы мекенжайдан және жаңасынан.",
        ko: "변경을 확인하려면 코드 두 개가 필요해요. 이전 주소와 새 주소에서 각각 받으세요.",
        uk: "Щоб підтвердити зміну, потрібні два коди: з колишньої адреси й з нової.",
        tr: "Değişikliği onaylamak için iki kod gerekir: biri eski adresten, biri yeni adresten.",
      }),
      c.l("Введите оба кода на странице смены почты.", "Enter both codes on the email change page.", {
        kk: "Екі кодты да поштаны ауыстыру бетіне енгізіңіз.",
        ko: "두 코드를 이메일 변경 페이지에 입력하세요.",
        uk: "Введіть обидва коди на сторінці зміни пошти.",
        tr: "İki kodu da e-posta değiştirme sayfasına girin.",
      }),
      c.l(`Коды действуют ${p.minutes} минут.`, `The codes are valid for ${p.minutes} minutes.`, {
        kk: `Кодтар ${p.minutes} минут жарамды.`,
        ko: `코드는 ${p.minutes}분 동안 유효해요.`,
        uk: `Коди діють ${p.minutes} хвилин.`,
        tr: `Kodlar ${p.minutes} dakika geçerli.`,
      }),
    ],
  }),

  email_changed: (p, c) => ({
    subject: {
      en: "Your account email has changed — Family Book",
      kk: "Аккаунт поштасы өзгерді — «Отбасы кітабы»",
      ko: "계정 이메일이 바뀌었어요 — 가족의 책",
      uk: "Пошту акаунта змінено — «Книга родини»",
      tr: "Hesap e-postanız değişti — Aile Kitabı",
    },
    preheader: c.l("Если это были не вы — ответьте на письмо", "If this wasn't you, reply to this email", {
      kk: "Бұл сіз болмасаңыз — хатқа жауап беріңіз",
      ko: "본인이 아니라면 이 메일에 답장해 주세요",
      uk: "Якщо це були не ви — відповідайте на лист",
      tr: "Bu siz değilseniz bu e-postayı yanıtlayın",
    }),
    heading: c.l("Почта аккаунта изменена", "Your account email has changed", { kk: "Аккаунт поштасы өзгерді", ko: "계정 이메일이 바뀌었어요", uk: "Пошту акаунта змінено", tr: "Hesap e-postanız değişti" }),
    body: [
      c.l(`Здравствуйте! Почта вашего аккаунта в «Книге семьи» теперь ${p.masked}.`, `Hello! The email of your Family Book account is now ${p.masked}.`, {
        kk: `Сәлеметсіз бе! «Отбасы кітабындағы» аккаунтыңыздың поштасы енді: ${p.masked}.`,
        ko: `안녕하세요! 가족의 책 계정 이메일이 이제 ${p.masked} 주소로 바뀌었어요.`,
        uk: `Вітаємо! Пошта вашого акаунта в «Книзі родини» тепер ${p.masked}.`,
        tr: `Merhaba! Aile Kitabı hesabınızın e-postası artık ${p.masked}.`,
      }),
    ],
    note: c.l("Если это были не вы — ответьте на это письмо как можно скорее, мы поможем.", "If this wasn't you, reply to this email as soon as you can and we will help.", {
      kk: "Бұл сіз болмасаңыз — осы хатқа мүмкіндігінше тезірек жауап беріңіз, біз көмектесеміз.",
      ko: "본인이 아니라면 최대한 빨리 이 메일에 답장해 주세요. 도와드릴게요.",
      uk: "Якщо це були не ви — відповідайте на цей лист якомога швидше, ми допоможемо.",
      tr: "Bu siz değilseniz bu e-postayı en kısa sürede yanıtlayın, yardımcı olacağız.",
    }),
    steps: [
      c.l("Коды для входа больше не будут приходить на этот адрес.", "Sign-in codes will no longer come to this address.", {
        kk: "Кіру кодтары енді бұл мекенжайға келмейді.",
        ko: "로그인 코드는 더 이상 이 주소로 오지 않아요.",
        uk: "Коди для входу більше не надходитимуть на цю адресу.",
        tr: "Giriş kodları artık bu adrese gelmeyecek.",
      }),
      c.l("Мы вышли из аккаунта на всех остальных устройствах.", "We signed the account out on all other devices.", {
        kk: "Біз аккаунттан басқа барлық құрылғыларда шықтық.",
        ko: "다른 모든 기기에서 계정을 로그아웃했어요.",
        uk: "Ми вийшли з акаунта на всіх інших пристроях.",
        tr: "Diğer tüm cihazlarda hesaptan çıkış yaptık.",
      }),
    ],
  }),

  // Ф9 (#2042): поддержка меняет почту, к которой у человека нет доступа
  support_email_confirm: (p, c) => ({
    subject: {
      en: "Confirm your new email — Family Book",
      kk: "Жаңа поштаңызды растаңыз — «Отбасы кітабы»",
      ko: "새 이메일을 확인해 주세요 — 가족의 책",
      uk: "Підтвердьте нову пошту — «Книга родини»",
      tr: "Yeni e-postanızı onaylayın — Aile Kitabı",
    },
    preheader: c.l("Код вводите сами, поддержка его не спрашивает", "Enter the code yourself, support never asks for it", {
      kk: "Кодты өзіңіз енгізіңіз, қолдау қызметі оны сұрамайды",
      ko: "코드는 직접 입력해 주세요. 고객 지원은 코드를 묻지 않아요",
      uk: "Код вводьте самі, підтримка його не питає",
      tr: "Kodu kendiniz girin, destek ekibi kodu sormaz",
    }),
    heading: c.l("Подтвердите новую почту", "Confirm your new email", { kk: "Жаңа поштаңызды растаңыз", ko: "새 이메일을 확인해 주세요", uk: "Підтвердьте нову пошту", tr: "Yeni e-postanızı onaylayın" }),
    body: [
      c.l(
        "Здравствуйте! Вы попросили поддержку «Книги семьи» сменить почту аккаунта на эту. Откройте страницу и введите код:",
        "Hello! You asked Family Book support to change your account email to this one. Open the page and enter the code:",
        {
          kk: "Сәлеметсіз бе! Сіз «Отбасы кітабының» қолдау қызметінен аккаунт поштасын осы поштаға ауыстыруды сұрадыңыз. Бетті ашып, кодты енгізіңіз:",
          ko: "안녕하세요! 가족의 책 고객 지원에 계정 이메일을 이 주소로 바꿔 달라고 요청하셨어요. 페이지를 열고 코드를 입력해 주세요:",
          uk: "Вітаємо! Ви попросили підтримку «Книги родини» змінити пошту акаунта на цю. Відкрийте сторінку й введіть код:",
          tr: "Merhaba! Aile Kitabı destek ekibinden hesap e-postanızı bu adresle değiştirmesini istediniz. Sayfayı açıp kodu girin:",
        },
      ),
    ],
    code: p.code,
    button: c.button("Открыть страницу", "Open the page", p.url, { kk: "Бетті ашу", ko: "페이지 열기", uk: "Відкрити сторінку", tr: "Sayfayı aç" }),
    note: c.l("Если вы не просили менять почту — ничего не делайте: без кода ничего не изменится.", "If you didn't ask to change the email, do nothing: without the code nothing will change.", {
      kk: "Поштаны ауыстыруды сұрамаған болсаңыз — ештеңе істемеңіз: кодсыз ештеңе өзгермейді.",
      ko: "이메일 변경을 요청하지 않으셨다면 아무것도 하지 않으셔도 돼요. 코드가 없으면 아무것도 바뀌지 않아요.",
      uk: "Якщо ви не просили змінювати пошту — нічого не робіть: без коду нічого не зміниться.",
      tr: "E-postayı değiştirmeyi istemediyseniz bir şey yapmayın: kod olmadan hiçbir şey değişmez.",
    }),
    steps: [
      c.l("Код действует 24 часа. Никому его не говорите, даже поддержке.", "The code works for 24 hours. Don't tell it to anyone, not even to support.", {
        kk: "Код 24 сағат жарамды. Оны ешкімге, тіпті қолдау қызметіне де айтпаңыз.",
        ko: "코드는 24시간 동안 쓸 수 있어요. 고객 지원을 포함해 누구에게도 알려 주지 마세요.",
        uk: "Код діє 24 години. Нікому його не кажіть, навіть підтримці.",
        tr: "Kod 24 saat geçerlidir. Destek ekibi dahil kimseye söylemeyin.",
      }),
      c.l("Почта сменится не раньше чем через 24 часа после просьбы, мы напишем вам сюда.", "The email will change no sooner than 24 hours after the request, and we will write to you here.", {
        kk: "Пошта өтініштен кейін кемінде 24 сағаттан соң ауысады, біз осында жазамыз.",
        ko: "이메일은 요청하신 뒤 24시간이 지나야 바뀌어요. 바뀌면 이 주소로 알려 드릴게요.",
        uk: "Пошта зміниться не раніше ніж за 24 години після прохання, ми напишемо вам сюди.",
        tr: "E-posta, istekten en erken 24 saat sonra değişir; size buraya yazacağız.",
      }),
    ],
  }),

  support_email_notice: (p, c) => ({
    subject: {
      en: "Support is changing your account email — Family Book",
      kk: "Қолдау қызметі аккаунтыңыздың поштасын ауыстырып жатыр — «Отбасы кітабы»",
      ko: "고객 지원에서 계정 이메일을 바꾸고 있어요 — 가족의 책",
      uk: "Підтримка змінює пошту вашого акаунта — «Книга родини»",
      tr: "Destek ekibi hesap e-postanızı değiştiriyor — Aile Kitabı",
    },
    preheader: c.l("Если это не вы, остановите смену", "If this isn't you, stop the change", { kk: "Бұл сіз болмасаңыз, ауыстыруды тоқтатыңыз", ko: "본인이 아니라면 변경을 멈춰 주세요", uk: "Якщо це не ви, зупиніть зміну", tr: "Bu siz değilseniz değişikliği durdurun" }),
    heading: c.l("Поддержка меняет почту вашего аккаунта", "Support is changing your account email", {
      kk: "Қолдау қызметі аккаунтыңыздың поштасын ауыстырып жатыр",
      ko: "고객 지원에서 계정 이메일을 바꾸고 있어요",
      uk: "Підтримка змінює пошту вашого акаунта",
      tr: "Destek ekibi hesap e-postanızı değiştiriyor",
    }),
    body: [
      c.l(
        `Здравствуйте! Нас попросили сменить почту вашего аккаунта в «Книге семьи» на ${p.masked}. Она изменится не раньше чем через 24 часа.`,
        `Hello! We were asked to change the email of your Family Book account to ${p.masked}. It will change no sooner than in 24 hours.`,
        {
          kk: `Сәлеметсіз бе! Бізден «Отбасы кітабындағы» аккаунтыңыздың поштасын мынаған ауыстыруды сұрады: ${p.masked}. Ол кемінде 24 сағаттан кейін ауысады.`,
          ko: `안녕하세요! 가족의 책 계정 이메일을 ${p.masked} 주소로 바꿔 달라는 요청을 받았어요. 24시간이 지나야 바뀌어요.`,
          uk: `Вітаємо! Нас попросили змінити пошту вашого акаунта в «Книзі родини» на ${p.masked}. Вона зміниться не раніше ніж за 24 години.`,
          tr: `Merhaba! Aile Kitabı hesabınızın e-postasını şu adresle değiştirmemiz istendi: ${p.masked}. En erken 24 saat sonra değişecek.`,
        },
      ),
    ],
    button: c.button("Это не я", "This isn't me", p.url, { kk: "Бұл мен емес", ko: "제가 아니에요", uk: "Це не я", tr: "Bu ben değilim" }),
    steps: [
      c.l("Если это не вы — нажмите кнопку и остановите смену. Вход останется с прежней почтой.", "If this isn't you, press the button and stop the change. You will keep signing in with your current email.", {
        kk: "Бұл сіз болмасаңыз — түймені басып, ауыстыруды тоқтатыңыз. Кіру бұрынғы поштамен қалады.",
        ko: "본인이 아니라면 버튼을 눌러 변경을 멈춰 주세요. 로그인은 지금 이메일로 그대로 하시면 돼요.",
        uk: "Якщо це не ви — натисніть кнопку й зупиніть зміну. Вхід залишиться з попередньою поштою.",
        tr: "Bu siz değilseniz düğmeye basıp değişikliği durdurun. Girişiniz şimdiki e-postayla kalır.",
      }),
      c.l("Если это вы — ничего делать не нужно.", "If this is you, there is nothing to do.", {
        kk: "Бұл сіз болсаңыз — ештеңе істеудің қажеті жоқ.",
        ko: "본인이 맞다면 아무것도 하지 않으셔도 돼요.",
        uk: "Якщо це ви — нічого робити не потрібно.",
        tr: "Bu sizseniz bir şey yapmanıza gerek yok.",
      }),
    ],
  }),

  support_email_done: (p, c) => ({
    subject: {
      en: "Your account email has changed — Family Book",
      kk: "Аккаунт поштасы өзгерді — «Отбасы кітабы»",
      ko: "계정 이메일이 바뀌었어요 — 가족의 책",
      uk: "Пошту акаунта змінено — «Книга родини»",
      tr: "Hesap e-postanız değişti — Aile Kitabı",
    },
    preheader:
      p.side === "new"
        ? c.l("Теперь входите с этой почтой", "Sign in with this email from now on", { kk: "Енді осы поштамен кіріңіз", ko: "이제 이 이메일로 로그인해 주세요", uk: "Тепер входьте із цією поштою", tr: "Artık bu e-postayla giriş yapın" })
        : c.l("Если это были не вы — ответьте на письмо", "If this wasn't you, reply to this email", {
            kk: "Бұл сіз болмасаңыз — хатқа жауап беріңіз",
            ko: "본인이 아니라면 이 메일에 답장해 주세요",
            uk: "Якщо це були не ви — відповідайте на лист",
            tr: "Bu siz değilseniz bu e-postayı yanıtlayın",
          }),
    heading: c.l("Почта аккаунта изменена", "Your account email has changed", { kk: "Аккаунт поштасы өзгерді", ko: "계정 이메일이 바뀌었어요", uk: "Пошту акаунта змінено", tr: "Hesap e-postanız değişti" }),
    body: [
      p.side === "new"
        ? c.l("Здравствуйте! Почта вашего аккаунта в «Книге семьи» изменена на эту. Теперь входите с ней.", "Hello! The email of your Family Book account has been changed to this one. Sign in with it from now on.", {
            kk: "Сәлеметсіз бе! «Отбасы кітабындағы» аккаунтыңыздың поштасы осы поштаға ауыстырылды. Енді осымен кіріңіз.",
            ko: "안녕하세요! 가족의 책 계정 이메일이 이 주소로 바뀌었어요. 이제 이 이메일로 로그인해 주세요.",
            uk: "Вітаємо! Пошту вашого акаунта в «Книзі родини» змінено на цю. Тепер входьте з нею.",
            tr: "Merhaba! Aile Kitabı hesabınızın e-postası bu adresle değiştirildi. Artık bu adresle giriş yapın.",
          })
        : c.l(`Здравствуйте! Почта вашего аккаунта в «Книге семьи» теперь ${p.masked}.`, `Hello! The email of your Family Book account is now ${p.masked}.`, {
            kk: `Сәлеметсіз бе! «Отбасы кітабындағы» аккаунтыңыздың поштасы енді: ${p.masked}.`,
            ko: `안녕하세요! 가족의 책 계정 이메일이 이제 ${p.masked} 주소로 바뀌었어요.`,
            uk: `Вітаємо! Пошта вашого акаунта в «Книзі родини» тепер ${p.masked}.`,
            tr: `Merhaba! Aile Kitabı hesabınızın e-postası artık ${p.masked}.`,
          }),
    ],
    ...(p.side === "new" ? { button: c.button("Войти", "Sign in", p.url, { kk: "Кіру", ko: "로그인", uk: "Увійти", tr: "Giriş yap" }) } : {}),
    note: c.l("Если это были не вы — ответьте на это письмо как можно скорее, мы поможем.", "If this wasn't you, reply to this email as soon as you can and we will help.", {
      kk: "Бұл сіз болмасаңыз — осы хатқа мүмкіндігінше тезірек жауап беріңіз, біз көмектесеміз.",
      ko: "본인이 아니라면 최대한 빨리 이 메일에 답장해 주세요. 도와드릴게요.",
      uk: "Якщо це були не ви — відповідайте на цей лист якомога швидше, ми допоможемо.",
      tr: "Bu siz değilseniz bu e-postayı en kısa sürede yanıtlayın, yardımcı olacağız.",
    }),
    steps: [
      c.l("Коды для входа теперь приходят только на новую почту.", "Sign-in codes now come only to the new email.", {
        kk: "Кіру кодтары енді тек жаңа поштаға келеді.",
        ko: "로그인 코드는 이제 새 이메일로만 와요.",
        uk: "Коди для входу тепер надходять лише на нову пошту.",
        tr: "Giriş kodları artık yalnızca yeni e-postaya gelir.",
      }),
      c.l("Мы вышли из аккаунта на всех устройствах.", "We signed the account out on all devices.", {
        kk: "Біз барлық құрылғыда аккаунттан шықтық.",
        ko: "모든 기기에서 계정을 로그아웃했어요.",
        uk: "Ми вийшли з акаунта на всіх пристроях.",
        tr: "Tüm cihazlarda hesaptan çıkış yaptık.",
      }),
    ],
  }),

  owner_claimed: (p, c) => ({
    subject: {
      en: "The book is saved to your account",
      kk: "Кітап сіздің аккаунтыңызға сақталды",
      ko: "책이 계정에 저장됐어요",
      uk: "Книгу збережено у ваш акаунт",
      tr: "Kitap hesabınıza kaydedildi",
    },
    preheader: c.l("Книга теперь в вашем кабинете", "The book is now in your account", { kk: "Кітап енді кабинетіңізде", ko: "이제 책이 내 계정에 있어요", uk: "Книга тепер у вашому кабінеті", tr: "Kitap artık hesabınızda" }),
    heading: c.l("Книга сохранена в ваш аккаунт", "The book is saved to your account", { kk: "Кітап аккаунтыңызға сақталды", ko: "책이 계정에 저장됐어요", uk: "Книгу збережено у ваш акаунт", tr: "Kitap hesabınıza kaydedildi" }),
    body: [
      c.l(`Здравствуйте! Вы стали владельцем книги в «Книге семьи» (аккаунт ${p.masked}).`, `Hello! You are now the owner of a book in Family Book (account ${p.masked}).`, {
        kk: `Сәлеметсіз бе! Сіз «Отбасы кітабындағы» кітаптың иесі болдыңыз (аккаунт ${p.masked}).`,
        ko: `안녕하세요! 가족의 책에서 책의 주인이 되셨어요(계정 ${p.masked}).`,
        uk: `Вітаємо! Ви стали власником книги в «Книзі родини» (акаунт ${p.masked}).`,
        tr: `Merhaba! Artık Aile Kitabı'nda bir kitabın sahibisiniz (hesap ${p.masked}).`,
      }),
    ],
    note: c.l("Если это были не вы — ответьте на это письмо.", "If this wasn't you, reply to this email.", {
      kk: "Бұл сіз болмасаңыз — осы хатқа жауап беріңіз.",
      ko: "본인이 아니라면 이 메일에 답장해 주세요.",
      uk: "Якщо це були не ви — відповідайте на цей лист.",
      tr: "Bu siz değilseniz bu e-postayı yanıtlayın.",
    }),
    steps: [
      c.l("Теперь книга видна в вашем кабинете.", "The book now appears in your account.", { kk: "Енді кітап кабинетіңізде көрінеді.", ko: "이제 내 계정에서 책이 보여요.", uk: "Тепер книгу видно у вашому кабінеті.", tr: "Kitap artık hesabınızda görünüyor." }),
      c.l("Удалить книгу или передать её другому человеку можете только вы.", "Only you can delete the book or hand it over to someone else.", {
        kk: "Кітапты өшіру немесе басқа адамға беру тек сіздің қолыңызда.",
        ko: "책을 지우거나 다른 사람에게 넘길 수 있는 사람은 본인뿐이에요.",
        uk: "Видалити книгу або передати її іншій людині можете лише ви.",
        tr: "Kitabı yalnızca siz silebilir ya da başka birine devredebilirsiniz.",
      }),
      c.l("Ссылка, которую вы отправляли родным, работает как раньше.", "The link you sent to your family works as before.", {
        kk: "Туыстарыңызға жіберген сілтеме бұрынғыдай жұмыс істейді.",
        ko: "가족에게 보낸 링크는 전처럼 그대로 쓸 수 있어요.",
        uk: "Посилання, яке ви надсилали рідним, працює як раніше.",
        tr: "Ailenize gönderdiğiniz bağlantı eskisi gibi çalışır.",
      }),
    ],
  }),

  // Л1f: промокод; Х-финал (#1650): на языке получателя — «на что действует» по значению (scope), дата — dateIn
  promo_code: (p, c) => {
    const what = promoWhatIn(c.lang, p);
    const until = p.until ? c.date(p.until) : null;
    return {
      subject: {
        en: `Your Family Book promo code: ${p.label}`,
        kk: `«Отбасы кітабының» промокоды: ${p.label}`,
        ko: `‘가족의 책’ 프로모션 코드: ${p.label}`,
        uk: `Ваш промокод «Книги родини»: ${p.label}`,
        tr: `Aile Kitabı promosyon kodunuz: ${p.label}`,
      },
      preheader: c.l(`Промокод ${p.label}`, `Promo code ${p.label}`, { kk: `Промокод ${p.label}`, ko: `프로모션 코드 ${p.label}`, uk: `Промокод ${p.label}`, tr: `Promosyon kodu ${p.label}` }),
      heading: c.l("Ваш промокод", "Your promo code", { kk: "Сіздің промокодыңыз", ko: "프로모션 코드", uk: "Промокод для вас", tr: "Promosyon kodunuz" }),
      body: [
        c.l(`Здравствуйте! Дарим вам промокод «Книги семьи»: ${p.label} — ${what}.`, `Hello! Here is a Family Book promo code for you: ${p.label} — ${what}.`, {
          kk: `Сәлеметсіз бе! Сізге «Отбасы кітабының» промокоды сыйға: ${p.label} — ${what}.`,
          ko: `안녕하세요! ‘가족의 책’ 프로모션 코드를 선물로 드려요: ${p.label} — ${what}.`,
          uk: `Вітаємо! Дарюємо вам промокод «Книги родини»: ${p.label} — ${what}.`,
          tr: `Merhaba! Size bir Aile Kitabı promosyon kodu hediye ediyoruz: ${p.label} — ${what}.`,
        }),
      ],
      code: p.code,
      button: c.button("Применить код", "Apply the code", p.url, { kk: "Кодты қолдану", ko: "코드 적용하기", uk: "Застосувати код", tr: "Kodu uygula" }),
      note: c.l("Код работает один раз. Если вы его не ждали — просто удалите письмо.", "The code works once. If you were not expecting it, just delete this email.", {
        kk: "Код бір рет қана жұмыс істейді. Егер оны күтпеген болсаңыз, хатты жай жойыңыз.",
        ko: "코드는 한 번만 쓸 수 있어요. 받을 일이 없으셨다면 이 메일을 그냥 지워 주세요.",
        uk: "Код працює один раз. Якщо ви його не чекали — просто видаліть лист.",
        tr: "Kod yalnızca bir kez kullanılabilir. Beklemiyorsanız e-postayı silmeniz yeterli.",
      }),
      steps: [
        c.l("Нажмите кнопку — код подставится на странице оплаты.", "Press the button — the code will be filled in on the checkout page.", {
          kk: "Батырманы басыңыз — код төлем бетіне өзі қойылады.",
          ko: "버튼을 누르면 결제 화면에 코드가 자동으로 들어가요.",
          uk: "Натисніть кнопку — код підставиться на сторінці оплати.",
          tr: "Düğmeye basın — kod ödeme sayfasına kendiliğinden gelir.",
        }),
        until
          ? c.l(`Код действует до ${until}.`, `The code is valid until ${until}.`, {
              kk: `Код ${until} дейін жарамды.`,
              ko: `코드는 ${until}까지 쓸 수 있어요.`,
              uk: `Код діє до ${until}.`,
              tr: `Kod ${until} tarihine kadar geçerlidir.`,
            })
          : c.l("Срока у кода нет — используйте, когда будет удобно.", "The code has no expiry date — use it whenever it suits you.", {
              kk: "Кодтың мерзімі жоқ — ыңғайлы кезде пайдаланыңыз.",
              ko: "기한이 없는 코드예요. 편하실 때 쓰세요.",
              uk: "Строку в коду немає — користуйтеся, коли буде зручно.",
              tr: "Kodun son kullanma tarihi yok — size uygun olduğunda kullanın.",
            }),
      ],
    };
  },

  // Л2e (#1306): награда носителю; Х-финал (#1650): на его языке (ru — прежняя двуязычная, байт в байт)
  reviewer_reward: (p, c) => {
    const full = p.sessions >= 3;
    const what = c.lang === "ru" ? p.what : full ? skuTitle("book.digital.standard", c.lang) : REWARD_PART[c.lang];
    return {
      subject: {
        en: `Thank you for the language review — your code ${p.label}`,
        kk: `Тілді тексергеніңіз үшін рақмет — кодыңыз ${p.label}`,
        ko: `언어 검토에 감사드려요 — 코드 ${p.label}`,
        uk: `Дякуємо за перевірку мови — ваш код ${p.label}`,
        tr: `Dil incelemesi için teşekkürler — kodunuz ${p.label}`,
      },
      preheader: c.l(`Спасибо за проверку — код ${p.label}`, `Thank you for the review — code ${p.label}`, {
        kk: `Тексергеніңіз үшін рақмет — код ${p.label}`,
        ko: `검토에 감사드려요 — 코드 ${p.label}`,
        uk: `Дякуємо за перевірку — код ${p.label}`,
        tr: `İnceleme için teşekkürler — kod ${p.label}`,
      }),
      heading: c.l("Спасибо за проверку языка", "Thank you for the language review", {
        kk: "Тілді тексергеніңіз үшін рақмет",
        ko: "언어 검토에 감사드려요",
        uk: "Дякуємо за перевірку мови",
        tr: "Dil incelemesi için teşekkürler",
      }),
      body:
        c.lang === "ru"
          ? [
              `Здравствуйте! Ваша проверка принята. Дарим вам код «Книги семьи»: ${p.label} — ${what}.`,
              "Thank you for helping Family Book sound natural in your language — your review has been accepted. Here is your code.",
            ]
          : [
              c.l("", `Hello! Thank you for helping Family Book sound natural in your language — your review has been accepted. Here is your code: ${p.label} — ${what}.`, {
                kk: `Сәлеметсіз бе! «Отбасы кітабының» сіздің тіліңізде табиғи естілуіне көмектескеніңіз үшін рақмет — тексеруіңіз қабылданды. Міне, кодыңыз: ${p.label} — ${what}.`,
                ko: `안녕하세요! ‘가족의 책’이 모국어로 자연스럽게 읽히도록 도와주셔서 감사해요. 검토가 접수되었어요. 코드를 드려요: ${p.label} — ${what}.`,
                uk: `Вітаємо! Дякуємо, що допомогли «Книзі родини» звучати природно вашою мовою — вашу перевірку прийнято. Ось ваш код: ${p.label} — ${what}.`,
                tr: `Merhaba! Aile Kitabı'nın kendi dilinizde doğal duyulmasına yardım ettiğiniz için teşekkürler — incelemeniz kabul edildi. İşte kodunuz: ${p.label} — ${what}.`,
              }),
            ],
      code: p.code,
      button: c.button("Открыть «Книгу семьи»", "Open Family Book", p.url, { kk: "«Отбасы кітабын» ашу", ko: "‘가족의 책’ 열기", uk: "Відкрити «Книгу родини»", tr: "Aile Kitabı'nı aç" }),
      note: c.lang === "ru" ? "Код работает один раз. · The code works once." : c.l("", "The code works once.", { kk: "Код бір рет қана жұмыс істейді.", ko: "코드는 한 번만 쓸 수 있어요.", uk: "Код працює один раз.", tr: "Kod yalnızca bir kez kullanılabilir." }),
      steps: [
        c.lang === "ru"
          ? "Создайте книгу и на странице оплаты введите код. · Create a book and enter the code at checkout."
          : c.l("", "Create a book and enter the code on the checkout page.", {
              kk: "Кітап жасап, төлем бетінде кодты енгізіңіз.",
              ko: "책을 만든 뒤 결제 화면에서 코드를 입력하세요.",
              uk: "Створіть книгу й на сторінці оплати введіть код.",
              tr: "Bir kitap oluşturun ve ödeme sayfasında kodu girin.",
            }),
        full
          ? c.l("Это награда за три принятые проверки.", "This is the reward for three accepted reviews.", {
              kk: "Бұл үш қабылданған тексеру үшін сыйлық.",
              ko: "검토 세 번이 접수되어 드리는 선물이에요.",
              uk: "Це нагорода за три прийняті перевірки.",
              tr: "Bu, kabul edilen üç inceleme için verilen ödüldür.",
            })
          : c.l("За три принятые проверки — цифровая книга «Стандарт» в подарок.", "For three accepted reviews — a digital Standard book as a gift.", {
              kk: "Үш қабылданған тексеру үшін — «Стандарт» цифрлық кітабы сыйға.",
              ko: "검토 세 번이 접수되면 디지털 ‘표준’ 책을 선물로 드려요.",
              uk: "За три прийняті перевірки — цифрова книга «Стандарт» у подарунок.",
              tr: "Kabul edilen üç inceleme için — dijital «Standart» kitap hediye.",
            }),
      ],
    };
  },

  // Ф2 (#1198): чек — на языке семьи; дата и позиции — по значению (dateIn, lineIn), суммы — те же
  receipt: (p, c) => {
    const total = c.tenge(p.totalKzt);
    const label = p.discountLabel ?? "Скидка и зачёт";
    const discount = DISCOUNT[label];
    return {
      subject: {
        en: `Receipt No. ${p.ref} — Family Book`,
        kk: `№${p.ref} чек — «Отбасы кітабы»`,
        ko: `영수증 №${p.ref} — 가족의 책`,
        uk: `Чек №${p.ref} — «Книга родини»`,
        tr: `Makbuz No. ${p.ref} — Aile Kitabı`,
      },
      preheader: c.l(`Оплата получена: ${total}`, `Payment received: ${total}`, { kk: `Төлем алынды: ${total}`, ko: `결제를 받았어요: ${total}`, uk: `Оплату отримано: ${total}`, tr: `Ödeme alındı: ${total}` }),
      heading: c.l(`Чек №${p.ref}`, `Receipt No. ${p.ref}`, { kk: `№${p.ref} чек`, ko: `영수증 №${p.ref}`, uk: `Чек №${p.ref}`, tr: `Makbuz No. ${p.ref}` }),
      body: [
        c.l(`Здравствуйте! Спасибо — оплата от ${p.paidOn} получена.`, `Hello! Thank you — your payment of ${c.date(p.paidOn)} has been received.`, {
          kk: `Сәлеметсіз бе! Рақмет — ${c.date(p.paidOn)} күнгі төлем алынды.`,
          ko: `안녕하세요! 감사합니다. ${c.date(p.paidOn)} 결제를 받았어요.`,
          uk: `Вітаємо! Дякуємо — оплату від ${c.date(p.paidOn)} отримано.`,
          tr: `Merhaba! Teşekkürler — ${c.date(p.paidOn)} tarihli ödemeniz alındı.`,
        }),
      ],
      rows: [
        ...p.lines.map((x) => ({ label: lineIn(c.lang, x.title, x.sku), value: c.tenge(x.amountKzt) })),
        ...(p.discountKzt > 0 ? [{ label: c.lang === "ru" || !discount ? label : discount[c.lang], value: `−${c.tenge(p.discountKzt)}` }] : []),
        { label: c.l("Итого", "Total", { kk: "Барлығы", ko: "합계", uk: "Разом", tr: "Toplam" }), value: total, strong: true },
      ],
      steps: [
        c.l("Сохраните это письмо как чек.", "Keep this email as your receipt.", { kk: "Бұл хатты чек ретінде сақтаңыз.", ko: "이 메일을 영수증으로 보관하세요.", uk: "Збережіть цей лист як чек.", tr: "Bu e-postayı makbuz olarak saklayın." }),
        c.l("Если что-то не так — ответьте на него, мы разберёмся.", "If something is wrong, reply to it and we will sort it out.", {
          kk: "Бірдеңе дұрыс болмаса — хатқа жауап беріңіз, біз анықтаймыз.",
          ko: "잘못된 부분이 있으면 이 메일에 답장해 주세요. 확인해 드릴게요.",
          uk: "Якщо щось не так — відповідайте на нього, ми розберемося.",
          tr: "Bir sorun varsa bu e-postayı yanıtlayın, ilgileneceğiz.",
        }),
      ],
    };
  },

  // Ф2 (#1198): удаление — на языке семьи; дата — по значению (dateIn)
  deletion_scheduled: (p, c) => {
    const on = c.date(p.deleteOn);
    return {
      subject: {
        en: `Your book will be deleted on ${on} — Family Book`,
        kk: `Кітап ${on} өшіріледі — «Отбасы кітабы»`,
        ko: `책이 ${on}에 삭제돼요 — 가족의 책`,
        uk: `Книгу буде видалено ${on} — «Книга родини»`,
        tr: `Kitabınız ${on} tarihinde silinecek — Aile Kitabı`,
      },
      preheader: c.l(`Отменить удаление можно ${p.days} дней`, `You can cancel the deletion for ${p.days} days`, {
        kk: `Өшіруді ${p.days} күн ішінде болдырмауға болады`,
        ko: `${p.days}일 동안 삭제를 취소할 수 있어요`,
        uk: `Скасувати видалення можна протягом ${p.days} днів`,
        tr: `Silme işlemini ${p.days} gün içinde iptal edebilirsiniz`,
      }),
      heading: c.l(`Книга будет удалена ${p.deleteOn}`, `Your book will be deleted on ${on}`, { kk: `Кітап ${on} өшіріледі`, ko: `책이 ${on}에 삭제돼요`, uk: `Книгу буде видалено ${on}`, tr: `Kitabınız ${on} tarihinde silinecek` }),
      body: [
        p.byOperator
          ? c.l("Здравствуйте! По вашему обращению мы запустили удаление книги в «Книге семьи».", "Hello! At your request we have started deleting your book in Family Book.", {
              kk: "Сәлеметсіз бе! Өтінішіңіз бойынша «Отбасы кітабындағы» кітапты өшіруді бастадық.",
              ko: "안녕하세요! 요청하신 대로 가족의 책에서 책 삭제를 시작했어요.",
              uk: "Вітаємо! На ваше звернення ми почали видалення книги в «Книзі родини».",
              tr: "Merhaba! Talebiniz üzerine Aile Kitabı'ndaki kitabınızı silmeye başladık.",
            })
          : c.l("Здравствуйте! Вы запросили удаление книги в «Книге семьи».", "Hello! You asked to delete your book in Family Book.", {
              kk: "Сәлеметсіз бе! Сіз «Отбасы кітабындағы» кітапты өшіруді сұрадыңыз.",
              ko: "안녕하세요! 가족의 책에서 책 삭제를 요청하셨어요.",
              uk: "Вітаємо! Ви запросили видалення книги в «Книзі родини».",
              tr: "Merhaba! Aile Kitabı'ndaki kitabınızın silinmesini istediniz.",
            }),
        c.l("Удалятся рассказы, голос, главы, фотографии и древо — без возможности восстановить.", "The stories, voice recordings, chapters, photos and family tree will be deleted and can't be restored.", {
          kk: "Әңгімелер, дауыс, тараулар, суреттер мен шежіре өшіріледі — қалпына келтіру мүмкін болмайды.",
          ko: "이야기, 목소리, 장, 사진, 가계도가 지워지고 되살릴 수 없어요.",
          uk: "Видаляться розповіді, голос, розділи, фотографії й родовід — без можливості відновити.",
          tr: "Anlatımlar, ses kayıtları, bölümler, fotoğraflar ve soy ağacı silinecek; geri getirilemez.",
        }),
      ],
      button: c.button("Отменить удаление", "Cancel the deletion", p.url, { kk: "Өшіруді болдырмау", ko: "삭제 취소하기", uk: "Скасувати видалення", tr: "Silmeyi iptal et" }),
      note: c.l(
        "Если это были не вы — войдите по кнопке выше и отмените удаление или просто ответьте на это письмо.",
        "If this wasn't you, sign in with the button above and cancel the deletion, or simply reply to this email.",
        {
          kk: "Бұл сіз болмасаңыз — жоғарыдағы түйме арқылы кіріп, өшіруді болдырмаңыз немесе осы хатқа жауап беріңіз.",
          ko: "본인이 아니라면 위 버튼으로 로그인해 삭제를 취소하시거나 이 메일에 답장해 주세요.",
          uk: "Якщо це були не ви — увійдіть за кнопкою вище й скасуйте видалення або просто відповідайте на цей лист.",
          tr: "Bu siz değilseniz yukarıdaki düğmeyle giriş yapıp silmeyi iptal edin ya da bu e-postayı yanıtlayın.",
        },
      ),
      steps: [
        c.l(`До ${p.deleteOn} — ${p.days} дней — книгу можно спасти: войдите и нажмите «Отменить удаление».`, `Until ${on} — ${p.days} days — the book can be saved: sign in and cancel the deletion.`, {
          kk: `${on} дейін — ${p.days} күн — кітапты сақтап қалуға болады: кіріп, «Өшіруді болдырмау» түймесін басыңыз.`,
          ko: `${on}까지(${p.days}일) 책을 되살릴 수 있어요. 로그인해서 「삭제 취소하기」를 누르세요.`,
          uk: `До ${on} — ${p.days} днів — книгу можна врятувати: увійдіть і натисніть «Скасувати видалення».`,
          tr: `${on} tarihine kadar (${p.days} gün) kitabı kurtarabilirsiniz: giriş yapıp silmeyi iptal edin.`,
        }),
        c.l("Пока идёт удаление, книга по ссылке не открывается.", "While the deletion is pending, the book doesn't open by its link.", {
          kk: "Өшіру жүріп жатқанда кітап сілтеме арқылы ашылмайды.",
          ko: "삭제가 진행되는 동안에는 링크로 책이 열리지 않아요.",
          uk: "Поки триває видалення, книга за посиланням не відкривається.",
          tr: "Silme işlemi sürerken kitap bağlantıyla açılmaz.",
        }),
        c.l("Хотите сохранить копию — в кабинете есть «Экспорт книги».", "Want to keep a copy? Your account has a book export.", {
          kk: "Көшірмесін сақтағыңыз келсе — кабинетте «Кітапты экспорттау» бар.",
          ko: "사본을 남기고 싶으시면 계정의 「책 내보내기」를 이용하세요.",
          uk: "Хочете зберегти копію — у кабінеті є «Експорт книги».",
          tr: "Bir kopyasını saklamak isterseniz hesabınızda kitap dışa aktarma var.",
        }),
      ],
    };
  },

  // Ф2 (#1198): архив — на языке семьи; дата — по значению (dateIn)
  export_ready: (p, c) => {
    const until = c.date(p.until);
    return {
      subject: {
        en: "Your book archive is ready — Family Book",
        kk: "Кітабыңыздың мұрағаты дайын — «Отбасы кітабы»",
        ko: "책 아카이브가 준비됐어요 — 가족의 책",
        uk: "Архів вашої книги готовий — «Книга родини»",
        tr: "Kitap arşiviniz hazır — Aile Kitabı",
      },
      preheader: c.l(`Скачать можно до ${p.until}`, `You can download it until ${until}`, { kk: `${until} дейін жүктеп алуға болады`, ko: `${until}까지 내려받을 수 있어요`, uk: `Завантажити можна до ${until}`, tr: `${until} tarihine kadar indirebilirsiniz` }),
      heading: c.l("Архив вашей книги готов", "Your book archive is ready", { kk: "Кітабыңыздың мұрағаты дайын", ko: "책 아카이브가 준비됐어요", uk: "Архів вашої книги готовий", tr: "Kitap arşiviniz hazır" }),
      body: [
        c.l("Здравствуйте! Мы собрали архив вашей книги: PDF, тексты глав, записи рассказов и семейное древо.", "Hello! We have put together the archive of your book: the PDF, chapter texts, story recordings and the family tree.", {
          kk: "Сәлеметсіз бе! Кітабыңыздың мұрағатын жинадық: PDF, тарау мәтіндері, әңгіме жазбалары және отбасы шежіресі.",
          ko: "안녕하세요! 책 아카이브를 만들었어요. PDF, 장의 글, 이야기 녹음, 가계도가 들어 있어요.",
          uk: "Вітаємо! Ми зібрали архів вашої книги: PDF, тексти розділів, записи розповідей і родовід.",
          tr: "Merhaba! Kitabınızın arşivini hazırladık: PDF, bölüm metinleri, anlatım kayıtları ve soy ağacı.",
        }),
      ],
      button: c.button("Скачать в кабинете", "Download in your account", p.url, { kk: "Кабинетте жүктеп алу", ko: "계정에서 내려받기", uk: "Завантажити в кабінеті", tr: "Hesabınızda indirin" }),
      note: c.l("Самого архива в письме нет — так никто, кроме вас, его не откроет.", "The archive itself isn't in this email, so no one but you can open it.", {
        kk: "Мұрағаттың өзі хатта жоқ — сондықтан оны сізден басқа ешкім ашпайды.",
        ko: "아카이브는 메일에 첨부하지 않았어요. 그래서 본인 말고는 아무도 열 수 없어요.",
        uk: "Самого архіву в листі немає — так ніхто, крім вас, його не відкриє.",
        tr: "Arşivin kendisi bu e-postada yok; böylece sizden başka kimse açamaz.",
      }),
      steps: [
        c.l("Нажмите кнопку и войдите по своей почте.", "Press the button and sign in with your email.", { kk: "Түймені басып, поштаңыз арқылы кіріңіз.", ko: "버튼을 누르고 이메일로 로그인하세요.", uk: "Натисніть кнопку й увійдіть за своєю поштою.", tr: "Düğmeye basın ve e-postanızla giriş yapın." }),
        c.l(`Скачайте архив в кабинете до ${p.until}.`, `Download the archive in your account by ${until}.`, {
          kk: `Мұрағатты кабинеттен ${until} дейін жүктеп алыңыз.`,
          ko: `${until}까지 계정에서 아카이브를 내려받으세요.`,
          uk: `Завантажте архів у кабінеті до ${until}.`,
          tr: `Arşivi ${until} tarihine kadar hesabınızdan indirin.`,
        }),
      ],
    };
  },

  export_failed: (p, c) => ({
    subject: {
      en: "Your book archive isn't ready yet — Family Book",
      kk: "Кітап мұрағаты әзірге дайын емес — «Отбасы кітабы»",
      ko: "책 아카이브를 아직 만들지 못했어요 — 가족의 책",
      uk: "Архів книги поки не готовий — «Книга родини»",
      tr: "Kitap arşiviniz henüz hazır değil — Aile Kitabı",
    },
    preheader: c.l("Все рассказы на месте", "All your stories are safe", { kk: "Барлық әңгіме орнында", ko: "모든 이야기는 그대로 있어요", uk: "Усі розповіді на місці", tr: "Tüm anlatımlarınız yerinde" }),
    heading: c.l("Архив пока не получился", "The archive isn't ready yet", { kk: "Мұрағат әзірге жасалмады", ko: "아카이브를 아직 만들지 못했어요", uk: "Архів поки не вийшов", tr: "Arşiv henüz hazırlanamadı" }),
    body: [
      p.reason === "too_big"
        ? c.l(
            "Здравствуйте! Ваша книга очень большая — столько записей и фотографий в один архив через сайт не помещается. Это не ошибка с вашей стороны.",
            "Hello! Your book is very large: this many recordings and photos don't fit into one archive made on the site. You did nothing wrong.",
            {
              kk: "Сәлеметсіз бе! Кітабыңыз өте үлкен — мұнша жазба мен суретті сайт арқылы бір мұрағатқа сыйғызу мүмкін емес. Бұл сіздің қатеңіз емес.",
              ko: "안녕하세요! 책이 아주 커서 녹음과 사진을 사이트에서 한 아카이브에 다 담을 수 없어요. 잘못하신 건 없어요.",
              uk: "Вітаємо! Ваша книга дуже велика — стільки записів і фотографій в один архів через сайт не вміщається. Це не помилка з вашого боку.",
              tr: "Merhaba! Kitabınız çok büyük: bu kadar kayıt ve fotoğraf sitede tek bir arşive sığmıyor. Sizin bir hatanız yok.",
            },
          )
        : c.l("Здравствуйте! Собрать архив вашей книги не получилось — сбой на нашей стороне.", "Hello! We couldn't build the archive of your book — the fault is on our side.", {
            kk: "Сәлеметсіз бе! Кітабыңыздың мұрағатын жинау мүмкін болмады — ақау біз жақта.",
            ko: "안녕하세요! 책 아카이브를 만들지 못했어요. 저희 쪽 문제예요.",
            uk: "Вітаємо! Зібрати архів вашої книги не вдалося — збій на нашому боці.",
            tr: "Merhaba! Kitabınızın arşivini hazırlayamadık; sorun bizden kaynaklandı.",
          }),
    ],
    button: c.button("Открыть кабинет", "Open my account", p.url, { kk: "Кабинетті ашу", ko: "내 계정 열기", uk: "Відкрити кабінет", tr: "Hesabımı aç" }),
    steps:
      p.reason === "too_big"
        ? [
            c.l("Ответьте на это письмо — мы соберём архив вручную и пришлём ссылку.", "Reply to this email — we will build the archive by hand and send you a link.", {
              kk: "Осы хатқа жауап беріңіз — мұрағатты қолмен жинап, сілтеме жібереміз.",
              ko: "이 메일에 답장해 주세요. 아카이브를 직접 만들어 링크를 보내 드릴게요.",
              uk: "Відповідайте на цей лист — ми зберемо архів вручну й надішлемо посилання.",
              tr: "Bu e-postayı yanıtlayın; arşivi elle hazırlayıp bağlantısını göndereceğiz.",
            }),
            c.l("Все рассказы на месте, ничего не потеряно.", "All your stories are safe, nothing is lost.", {
              kk: "Барлық әңгіме орнында, ештеңе жоғалған жоқ.",
              ko: "모든 이야기는 그대로 있어요. 잃어버린 건 없어요.",
              uk: "Усі розповіді на місці, нічого не втрачено.",
              tr: "Tüm anlatımlarınız yerinde, hiçbir şey kaybolmadı.",
            }),
          ]
        : [
            c.l("Попробуйте ещё раз в кабинете — кнопка «Собрать архив» там же.", "Try again in your account — the archive button is in the same place.", {
              kk: "Кабинетте қайта көріңіз — «Мұрағат жинау» түймесі сол жерде.",
              ko: "계정에서 다시 해 보세요. 「아카이브 만들기」 버튼은 같은 곳에 있어요.",
              uk: "Спробуйте ще раз у кабінеті — кнопка «Зібрати архів» там само.",
              tr: "Hesabınızda tekrar deneyin; arşiv düğmesi aynı yerde.",
            }),
            c.l("Если снова не выйдет, ответьте на это письмо — поможем.", "If it fails again, reply to this email and we will help.", {
              kk: "Тағы шықпаса, осы хатқа жауап беріңіз — көмектесеміз.",
              ko: "다시 안 되면 이 메일에 답장해 주세요. 도와드릴게요.",
              uk: "Якщо знову не вийде, відповідайте на цей лист — допоможемо.",
              tr: "Yine olmazsa bu e-postayı yanıtlayın, yardımcı olalım.",
            }),
            c.l("Все рассказы на месте, ничего не потеряно.", "All your stories are safe, nothing is lost.", {
              kk: "Барлық әңгіме орнында, ештеңе жоғалған жоқ.",
              ko: "모든 이야기는 그대로 있어요. 잃어버린 건 없어요.",
              uk: "Усі розповіді на місці, нічого не втрачено.",
              tr: "Tüm anlatımlarınız yerinde, hiçbir şey kaybolmadı.",
            }),
          ],
  }),

  link_reissued: (p, c) => ({
    subject: {
      en: "Your book has a new link — Family Book",
      kk: "Кітабыңыздың жаңа сілтемесі бар — «Отбасы кітабы»",
      ko: "책 링크가 새로 바뀌었어요 — 가족의 책",
      uk: "У вашої книги нове посилання — «Книга родини»",
      tr: "Kitabınızın yeni bir bağlantısı var — Aile Kitabı",
    },
    preheader: c.l("Прежняя ссылка больше не открывает книгу", "The old link no longer opens the book", {
      kk: "Бұрынғы сілтеме енді кітапты ашпайды",
      ko: "이전 링크로는 더 이상 책이 열리지 않아요",
      uk: "Колишнє посилання більше не відкриває книгу",
      tr: "Eski bağlantı artık kitabı açmıyor",
    }),
    heading: c.l("У вашей книги новая ссылка", "Your book has a new link", { kk: "Кітабыңыздың жаңа сілтемесі бар", ko: "책 링크가 새로 바뀌었어요", uk: "У вашої книги нове посилання", tr: "Kitabınızın yeni bir bağlantısı var" }),
    body: [
      c.l(
        "Здравствуйте! Для вашей книги выпустили новую ссылку — вы или соавтор книги. Рассказы, главы и голос на месте.",
        "Hello! A new link was issued for your book, by you or a co-author. Stories, chapters and voice recordings are all in place.",
        {
          kk: "Сәлеметсіз бе! Кітабыңызға жаңа сілтеме шығарылды — мұны сіз немесе кітаптың тең авторы жасады. Әңгімелер, тараулар мен дауыс орнында.",
          ko: "안녕하세요! 본인이나 공동 작성자가 책의 새 링크를 만들었어요. 이야기, 장, 목소리는 그대로 있어요.",
          uk: "Вітаємо! Для вашої книги випустили нове посилання — ви або співавтор книги. Розповіді, розділи й голос на місці.",
          tr: "Merhaba! Kitabınız için siz ya da bir ortak yazar yeni bir bağlantı oluşturdu. Anlatımlar, bölümler ve ses kayıtları yerinde.",
        },
      ),
    ],
    button: c.button("Открыть кабинет", "Open my account", p.url, { kk: "Кабинетті ашу", ko: "내 계정 열기", uk: "Відкрити кабінет", tr: "Hesabımı aç" }),
    note: c.l(
      "Если это были не вы — войдите, нажмите «Выйти везде» в разделе «Безопасность» и ответьте на это письмо.",
      "If this wasn't you, sign in, use sign out everywhere under “Security” and reply to this email.",
      {
        kk: "Бұл сіз болмасаңыз — кіріп, «Қауіпсіздік» бөлімінде «Барлық жерден шығу» түймесін басып, осы хатқа жауап беріңіз.",
        ko: "본인이 아니라면 로그인해서 「보안」의 「모든 기기에서 로그아웃」을 누르고 이 메일에 답장해 주세요.",
        uk: "Якщо це були не ви — увійдіть, натисніть «Вийти всюди» в розділі «Безпека» й відповідайте на цей лист.",
        tr: "Bu siz değilseniz giriş yapın, “Güvenlik” bölümünden her yerden çıkış yapın ve bu e-postayı yanıtlayın.",
      },
    ),
    steps: [
      c.l("Прежняя ссылка и QR-коды с ней больше не открывают книгу.", "The old link and QR codes with it no longer open the book.", {
        kk: "Бұрынғы сілтеме мен ондағы QR-кодтар енді кітапты ашпайды.",
        ko: "이전 링크와 그 링크가 담긴 QR 코드로는 더 이상 책이 열리지 않아요.",
        uk: "Колишнє посилання й QR-коди з ним більше не відкривають книгу.",
        tr: "Eski bağlantı ve onu içeren QR kodları artık kitabı açmıyor.",
      }),
      c.l("Найдите новую ссылку в кабинете: «Мои книги» → «Открыть книгу».", "Find the new link in your account: “My books” → “Open the book”.", {
        kk: "Жаңа сілтемені кабинеттен табыңыз: «Менің кітаптарым» → «Кітапты ашу».",
        ko: "새 링크는 계정의 「내 책」 → 「책 열기」에서 찾을 수 있어요.",
        uk: "Знайдіть нове посилання в кабінеті: «Мої книги» → «Відкрити книгу».",
        tr: "Yeni bağlantıyı hesabınızda bulun: “Kitaplarım” → “Kitabı aç”.",
      }),
      c.l("Отправьте её родным, которые записывают и читают книгу вместе с вами.", "Send it to the relatives who record and read the book with you.", {
        kk: "Оны кітапты сізбен бірге жазып, оқып жүрген туыстарыңызға жіберіңіз.",
        ko: "함께 책을 녹음하고 읽는 가족에게 새 링크를 보내 주세요.",
        uk: "Надішліть його рідним, які записують і читають книгу разом із вами.",
        tr: "Kitabı sizinle birlikte kaydeden ve okuyan akrabalarınıza gönderin.",
      }),
    ],
  }),

  invite: (p, c) => {
    const reader = p.role === "viewer";
    const what = c.l(reader ? "читателем" : "соавтором", reader ? "a reader" : "a co-author", {
      kk: reader ? "оқырманы" : "тең авторы",
      ko: reader ? "독자" : "공동 작성자",
      uk: reader ? "читачем" : "співавтором",
      tr: reader ? "okuyucusu" : "ortak yazarı",
    });
    const doing = c.l(
      reader ? "читать главы и слушать рассказы родных" : "записывать рассказы родных, читать и править главы вместе",
      reader ? "read chapters and listen to your family's stories" : "record your family's stories and read and edit chapters together",
      {
        kk: reader ? "тарауларды оқып, туыстардың әңгімелерін тыңдау" : "туыстардың әңгімелерін жазып, тарауларды бірге оқып, түзету",
        ko: reader ? "장을 읽고 가족의 이야기를 듣기" : "가족의 이야기를 녹음하고 함께 장을 읽고 고치기",
        uk: reader ? "читати розділи й слухати розповіді рідних" : "записувати розповіді рідних, читати й правити розділи разом",
        tr: reader ? "bölümleri okumak ve ailenizin anlatımlarını dinlemek" : "ailenizin anlatımlarını kaydetmek, bölümleri birlikte okuyup düzeltmek",
      },
    );
    const who = p.masked
      ? c.l(`${p.masked} приглашает вас`, `${p.masked} invites you to be`, { kk: `${p.masked} сізді шақырады:`, ko: `${p.masked} 님이 초대했어요:`, uk: `${p.masked} запрошує вас`, tr: `${p.masked} sizi davet ediyor:` })
      : c.l("Вас пригласили", "You are invited to be", { kk: "Сізді шақырды:", ko: "초대를 받으셨어요:", uk: "Вас запросили", tr: "Davet edildiniz:" });
    return {
      subject: {
        en: `You are invited to be ${what} of a book — Family Book`,
        kk: `Сізді кітаптың ${what} болуға шақырды — «Отбасы кітабы»`,
        ko: `책의 ${what}로 초대받으셨어요 — 가족의 책`,
        uk: `Вас запросили ${what} книги — «Книга родини»`,
        tr: `Bir kitabın ${what} olmaya davet edildiniz — Aile Kitabı`,
      },
      preheader: c.l(`Приглашение действует ${p.days} дней`, `The invitation is valid for ${p.days} days`, {
        kk: `Шақыру ${p.days} күн жарамды`,
        ko: `초대는 ${p.days}일 동안 유효해요`,
        uk: `Запрошення діє ${p.days} днів`,
        tr: `Davet ${p.days} gün geçerli`,
      }),
      heading: c.l(`Вас пригласили ${what} книги`, `You are invited to be ${what}`, {
        kk: `Сізді кітаптың ${what} болуға шақырды`,
        ko: `책의 ${what}로 초대받으셨어요`,
        uk: `Вас запросили ${what} книги`,
        tr: `Kitabın ${what} olmaya davet edildiniz`,
      }),
      body: [
        c.l(`Здравствуйте! ${who} ${what} семейной книги в «Книге семьи»: ${doing}.`, `Hello! ${who} ${what} of a family book in Family Book: ${doing}.`, {
          kk: `Сәлеметсіз бе! ${who} «Отбасы кітабындағы» отбасылық кітаптың ${what} болу — ${doing}.`,
          ko: `안녕하세요! ${who} 가족의 책에서 가족 책의 ${what} — ${doing}.`,
          uk: `Вітаємо! ${who} ${what} родинної книги в «Книзі родини»: ${doing}.`,
          tr: `Merhaba! ${who} Aile Kitabı'nda bir aile kitabının ${what} olmak — ${doing}.`,
        }),
        c.l("Ваш код приглашения:", "Your invitation code:", { kk: "Шақыру кодыңыз:", ko: "초대 코드:", uk: "Ваш код запрошення:", tr: "Davet kodunuz:" }),
      ],
      code: p.code,
      button: c.button("Принять приглашение", "Accept the invitation", p.url, { kk: "Шақыруды қабылдау", ko: "초대 수락하기", uk: "Прийняти запрошення", tr: "Daveti kabul et" }),
      note: c.l(
        "Если вы не ждали приглашения — просто удалите письмо: без входа по вашей почте код никому не поможет.",
        "If you weren't expecting this, just delete the email: the code is useless without signing in with your address.",
        {
          kk: "Шақыруды күтпеген болсаңыз, хатты жай ғана өшіріңіз: сіздің поштаңыз арқылы кірмесе, код ешкімге көмектеспейді.",
          ko: "초대를 기다리지 않으셨다면 이 메일을 지우시면 돼요. 이 이메일로 로그인하지 않으면 코드는 쓸모가 없어요.",
          uk: "Якщо ви не чекали запрошення — просто видаліть лист: без входу за вашою поштою код нікому не допоможе.",
          tr: "Davet beklemiyorsanız e-postayı silmeniz yeterli: sizin adresinizle giriş yapılmadan kod işe yaramaz.",
        },
      ),
      steps: [
        c.l("Откройте страницу приглашения по кнопке.", "Open the invitation page with the button.", { kk: "Түйме арқылы шақыру бетін ашыңыз.", ko: "버튼을 눌러 초대 페이지를 여세요.", uk: "Відкрийте сторінку запрошення за кнопкою.", tr: "Düğmeyle davet sayfasını açın." }),
        c.l("Войдите по этой почте — мы пришлём код входа.", "Sign in with this email address — we will send you a sign-in code.", {
          kk: "Осы пошта арқылы кіріңіз — біз кіру кодын жібереміз.",
          ko: "이 이메일로 로그인하세요. 로그인 코드를 보내 드릴게요.",
          uk: "Увійдіть за цією поштою — ми надішлемо код входу.",
          tr: "Bu e-posta adresiyle giriş yapın; size bir giriş kodu göndereceğiz.",
        }),
        c.l(
          `Введите код приглашения — книга появится в «Мои книги». Код действует ${p.days} дней и подходит только к этой почте.`,
          `Enter the invitation code and the book appears in “My books”. It is valid for ${p.days} days and works only with this address.`,
          {
            kk: `Шақыру кодын енгізіңіз — кітап «Менің кітаптарымда» пайда болады. Код ${p.days} күн жарамды және тек осы поштаға жарайды.`,
            ko: `초대 코드를 입력하면 「내 책」에 책이 나타나요. 코드는 ${p.days}일 동안 유효하고 이 이메일에서만 쓸 수 있어요.`,
            uk: `Введіть код запрошення — книга з’явиться в «Мої книги». Код діє ${p.days} днів і підходить лише до цієї пошти.`,
            tr: `Davet kodunu girin, kitap “Kitaplarım” bölümünde görünür. Kod ${p.days} gün geçerlidir ve yalnızca bu adresle çalışır.`,
          },
        ),
      ],
    };
  },

  lc_welcome: (p, c) => ({
    subject: {
      en: "Your book is created — what's next",
      kk: "Кітабыңыз жасалды — әрі қарай не істеу керек",
      ko: "책이 만들어졌어요 — 다음 단계",
      uk: "Вашу книгу створено — що далі",
      tr: "Kitabınız oluşturuldu — sırada ne var",
    },
    preheader: c.l("С чего начать — три простых шага", "Three simple steps to start", { kk: "Неден бастау керек — үш қарапайым қадам", ko: "시작하는 쉬운 세 단계", uk: "З чого почати — три прості кроки", tr: "Başlamak için üç basit adım" }),
    heading: c.l("Ваша книга создана", "Your book is created", { kk: "Кітабыңыз жасалды", ko: "책이 만들어졌어요", uk: "Вашу книгу створено", tr: "Kitabınız oluşturuldu" }),
    body: [
      c.l("Здравствуйте! Семейная книга готова к первым рассказам.", "Hello! Your family book is ready for its first stories.", {
        kk: "Сәлеметсіз бе! Отбасылық кітап алғашқы әңгімелерге дайын.",
        ko: "안녕하세요! 가족 책이 첫 이야기를 기다리고 있어요.",
        uk: "Вітаємо! Родинна книга готова до перших розповідей.",
        tr: "Merhaba! Aile kitabınız ilk anlatımlara hazır.",
      }),
    ],
    button: c.button("Открыть кабинет книги", "Open the book's page", p.url, { kk: "Кітап кабинетін ашу", ko: "책 페이지 열기", uk: "Відкрити кабінет книги", tr: "Kitabın sayfasını aç" }),
    steps: [
      c.l(
        "Запишите первый рассказ. Хватит пяти–десяти минут: попросите родного человека рассказать о детстве и доме, где он вырос.",
        "Record the first story. Five to ten minutes is enough: ask your relative about childhood and the home they grew up in.",
        {
          kk: "Алғашқы әңгімені жазыңыз. Бес-он минут жеткілікті: туысыңыздан балалық шағы мен өскен үйі туралы айтып беруін сұраңыз.",
          ko: "첫 이야기를 녹음하세요. 5~10분이면 충분해요. 가족에게 어린 시절과 자란 집에 대해 들려 달라고 해 보세요.",
          uk: "Запишіть першу розповідь. Вистачить п’яти–десяти хвилин: попросіть рідну людину розповісти про дитинство й дім, де вона виросла.",
          tr: "İlk anlatımı kaydedin. Beş-on dakika yeterli: yakınınızdan çocukluğunu ve büyüdüğü evi anlatmasını isteyin.",
        },
      ),
      c.l("Позовите родных: в кабинете можно пригласить соавторов и читателей.", "Invite your family: you can add co-authors and readers in your account.", {
        kk: "Туыстарыңызды шақырыңыз: кабинетте тең авторлар мен оқырмандарды шақыруға болады.",
        ko: "가족을 초대하세요. 계정에서 공동 작성자와 독자를 초대할 수 있어요.",
        uk: "Покличте рідних: у кабінеті можна запросити співавторів і читачів.",
        tr: "Ailenizi davet edin: hesabınızdan ortak yazarlar ve okuyucular ekleyebilirsiniz.",
      }),
      c.l(
        "Первая глава бесплатная. Тариф нужен позже, когда захотите продолжить и собрать книгу целиком.",
        "The first chapter is free. A plan is needed later, when you want to continue and assemble the whole book.",
        {
          kk: "Алғашқы тарау тегін. Тариф кейінірек — жалғастырып, кітапты толық жинағыңыз келгенде керек болады.",
          ko: "첫 장은 무료예요. 요금제는 나중에, 이어서 책 전체를 만들고 싶을 때 필요해요.",
          uk: "Перший розділ безкоштовний. Тариф знадобиться пізніше, коли захочете продовжити й зібрати книгу повністю.",
          tr: "İlk bölüm ücretsiz. Devam edip kitabın tamamını hazırlamak istediğinizde bir plan gerekecek.",
        },
      ),
    ],
    footerLinks: c.settings(),
  }),

  lc_first_chapter: (p, c) => ({
    subject: {
      en: "The first chapter of your book is ready",
      kk: "Кітабыңыздың алғашқы тарауы дайын",
      ko: "책의 첫 장이 준비됐어요",
      uk: "Перший розділ вашої книги готовий",
      tr: "Kitabınızın ilk bölümü hazır",
    },
    preheader: c.l("Прочитайте и послушайте", "Read it and listen", { kk: "Оқып, тыңдаңыз", ko: "읽고 들어 보세요", uk: "Прочитайте й послухайте", tr: "Okuyun ve dinleyin" }),
    heading: c.l("Первая глава готова", "The first chapter is ready", { kk: "Алғашқы тарау дайын", ko: "첫 장이 준비됐어요", uk: "Перший розділ готовий", tr: "İlk bölüm hazır" }),
    body: [
      c.l("Здравствуйте! Из первого рассказа мы собрали первую главу вашей книги.", "Hello! We made the first chapter of your book from the first story.", {
        kk: "Сәлеметсіз бе! Алғашқы әңгімеден кітабыңыздың алғашқы тарауын жинадық.",
        ko: "안녕하세요! 첫 이야기로 책의 첫 장을 만들었어요.",
        uk: "Вітаємо! З першої розповіді ми зібрали перший розділ вашої книги.",
        tr: "Merhaba! İlk anlatımdan kitabınızın ilk bölümünü hazırladık.",
      }),
    ],
    button: c.button("Открыть кабинет книги", "Open the book's page", p.url, { kk: "Кітап кабинетін ашу", ko: "책 페이지 열기", uk: "Відкрити кабінет книги", tr: "Kitabın sayfasını aç" }),
    steps: [
      c.l("Прочитайте главу и послушайте голос родного человека.", "Read the chapter and listen to your relative's voice.", {
        kk: "Тарауды оқып, туысыңыздың дауысын тыңдаңыз.",
        ko: "장을 읽고 가족의 목소리를 들어 보세요.",
        uk: "Прочитайте розділ і послухайте голос рідної людини.",
        tr: "Bölümü okuyun ve yakınınızın sesini dinleyin.",
      }),
      c.l("Запишите следующий рассказ, пока воспоминания свежи.", "Record the next story while the memories are fresh.", {
        kk: "Естеліктер есте тұрғанда келесі әңгімені жазыңыз.",
        ko: "기억이 생생할 때 다음 이야기를 녹음하세요.",
        uk: "Запишіть наступну розповідь, поки спогади свіжі.",
        tr: "Anılar tazeyken bir sonraki anlatımı kaydedin.",
      }),
    ],
    footerLinks: c.settings(),
  }),

  lc_inactive: (p, c) => ({
    subject: {
      en: "It's been a while — shall we return to the book?",
      kk: "Біраз уақыт өтті — кітапқа қайта ораламыз ба?",
      ko: "오랜만이에요 — 책으로 돌아가 볼까요?",
      uk: "Минуло трохи часу — повернімося до книги?",
      tr: "Epey zaman oldu — kitaba dönelim mi?",
    },
    preheader: c.l("Один вопрос и несколько минут записи", "One question and a few minutes of recording", {
      kk: "Бір сұрақ және бірнеше минут жазба",
      ko: "질문 하나, 녹음 몇 분",
      uk: "Одне питання й кілька хвилин запису",
      tr: "Bir soru ve birkaç dakikalık kayıt",
    }),
    heading: c.l("Вернёмся к книге?", "Shall we return to the book?", { kk: "Кітапқа қайта ораламыз ба?", ko: "책으로 돌아가 볼까요?", uk: "Повернімося до книги?", tr: "Kitaba dönelim mi?" }),
    body: [
      c.l(
        "Здравствуйте! Прошло больше недели с последнего рассказа. Это нормально — жизнь занятая, а истории никуда не денутся.",
        "Hello! It has been over a week since the last story. That's fine — life is busy, and the stories aren't going anywhere.",
        {
          kk: "Сәлеметсіз бе! Соңғы әңгімеден бері бір аптадан астам уақыт өтті. Бұл қалыпты жағдай — өмір қарбалас, ал әңгімелер еш жаққа кетпейді.",
          ko: "안녕하세요! 마지막 이야기 뒤로 일주일이 넘게 지났어요. 괜찮아요. 바쁜 날들이어도 이야기는 어디 가지 않아요.",
          uk: "Вітаємо! Минуло понад тиждень від останньої розповіді. Це нормально — життя насичене, а історії нікуди не подінуться.",
          tr: "Merhaba! Son anlatımın üzerinden bir haftadan fazla geçti. Sorun değil — hayat yoğun, anlatılacaklar da bir yere gitmiyor.",
        },
      ),
    ],
    button: c.button("Продолжить книгу", "Continue the book", p.url, { kk: "Кітапты жалғастыру", ko: "책 이어 가기", uk: "Продовжити книгу", tr: "Kitaba devam et" }),
    steps: [
      c.l("Откройте кабинет книги.", "Open the book's page.", { kk: "Кітап кабинетін ашыңыз.", ko: "책 페이지를 여세요.", uk: "Відкрийте кабінет книги.", tr: "Kitabın sayfasını açın." }),
      c.l("Ответьте на один вопрос — и в книге появится ещё одна страница.", "Answer one question and the book gets one more page.", {
        kk: "Бір сұраққа жауап беріңіз — кітапта тағы бір бет пайда болады.",
        ko: "질문 하나에 답하면 책에 한 쪽이 더 생겨요.",
        uk: "Дайте відповідь на одне питання — і в книзі з’явиться ще одна сторінка.",
        tr: "Bir soruyu yanıtlayın, kitaba bir sayfa daha eklensin.",
      }),
    ],
    footerLinks: c.settings(),
  }),

  lc_roots_ready: (p, c) => ({
    subject: {
      en: "“Roots” is ready — continue with a plan",
      kk: "«Тамырлар» дайын — тарифпен жалғастырыңыз",
      ko: "「뿌리」 장이 준비됐어요 — 요금제로 이어 가세요",
      uk: "«Коріння» готове — продовжуйте з тарифом",
      tr: "“Kökler” hazır — bir planla devam edin",
    },
    preheader: c.l("Все записанные рассказы сохранены", "All recorded stories are saved", { kk: "Жазылған әңгімелердің бәрі сақталды", ko: "녹음한 이야기는 모두 저장돼 있어요", uk: "Усі записані розповіді збережено", tr: "Kaydedilen tüm anlatımlar saklandı" }),
    heading: c.l("Глава «Корни» готова", "The “Roots” chapter is ready", { kk: "«Тамырлар» тарауы дайын", ko: "「뿌리」 장이 준비됐어요", uk: "Розділ «Коріння» готовий", tr: "“Kökler” bölümü hazır" }),
    body: [
      c.l("Здравствуйте! Это начало вашей семейной книги.", "Hello! This is the beginning of your family book.", {
        kk: "Сәлеметсіз бе! Бұл — отбасылық кітабыңыздың басы.",
        ko: "안녕하세요! 가족 책의 시작이에요.",
        uk: "Вітаємо! Це початок вашої родинної книги.",
        tr: "Merhaba! Bu, aile kitabınızın başlangıcı.",
      }),
    ],
    button: c.button("Выбрать тариф", "Choose a plan", p.url, { kk: "Тариф таңдау", ko: "요금제 고르기", uk: "Обрати тариф", tr: "Plan seç" }),
    steps: [
      c.l("Выберите тариф в кабинете книги, чтобы собрать книгу целиком.", "Choose a plan on the book's page to assemble the whole book.", {
        kk: "Кітапты толық жинау үшін кітап кабинетінде тариф таңдаңыз.",
        ko: "책 전체를 만들려면 책 페이지에서 요금제를 고르세요.",
        uk: "Оберіть тариф у кабінеті книги, щоб зібрати книгу повністю.",
        tr: "Kitabın tamamını hazırlamak için kitabın sayfasından bir plan seçin.",
      }),
      c.l("До оплаты ничего не списывается.", "Nothing is charged until you pay.", { kk: "Төлемге дейін ештеңе есептен шығарылмайды.", ko: "결제하기 전에는 아무것도 청구되지 않아요.", uk: "До оплати нічого не списується.", tr: "Ödeme yapana kadar hiçbir ücret alınmaz." }),
      c.l("Рассказы и главы сохранены — вернуться можно в любой момент.", "Stories and chapters are saved — come back any time.", {
        kk: "Әңгімелер мен тараулар сақталды — кез келген уақытта оралуға болады.",
        ko: "이야기와 장은 저장돼 있어요. 언제든 다시 오세요.",
        uk: "Розповіді й розділи збережено — повернутися можна будь-коли.",
        tr: "Anlatımlar ve bölümler saklandı — istediğiniz zaman dönebilirsiniz.",
      }),
    ],
    footerLinks: c.settings(),
  }),

  // А2 (#1667, флаг account_nav): передача владения книгой и удаление аккаунта. kk / ko / uk / tr — Claude, на вычитку носителям.
  owner_transfer_ask: (p, c) => ({
    subject: {
      en: "A family book is being handed over to you — Family Book",
      kk: "Сізге отбасылық кітапты беріп жатыр — «Отбасы кітабы»",
      ko: "가족 책을 넘겨받으실 차례예요 — 가족의 책",
      uk: "Вам передають родинну книгу — «Книга родини»",
      tr: "Bir aile kitabı size devrediliyor — Aile Kitabı",
    },
    preheader: c.l(`Подтвердите в течение ${p.days} дней`, `Confirm within ${p.days} days`, {
      kk: `${p.days} күн ішінде растаңыз`,
      ko: `${p.days}일 안에 확인해 주세요`,
      uk: `Підтвердьте протягом ${p.days} днів`,
      tr: `${p.days} gün içinde onaylayın`,
    }),
    heading: c.l("Вам передают семейную книгу", "A family book is being handed over to you", {
      kk: "Сізге отбасылық кітапты беріп жатыр",
      ko: "가족 책을 넘겨받으실 차례예요",
      uk: "Вам передають родинну книгу",
      tr: "Bir aile kitabı size devrediliyor",
    }),
    body: [
      p.masked
        ? c.l(
            `Здравствуйте! ${p.masked}, владелец семейной книги, хочет передать её вам. Вы станете владельцем, а прежний владелец — соавтором.`,
            `Hello! ${p.masked}, the owner of a family book, wants to hand it over to you. You will become the owner, and the current owner will become a co-author.`,
            {
              kk: `Сәлеметсіз бе! Отбасылық кітаптың иесі ${p.masked} оны сізге бергісі келеді. Сіз кітаптың иесі боласыз, ал бұрынғы иесі тең автор болып қалады.`,
              ko: `안녕하세요! 가족 책의 소유자 ${p.masked} 님이 책을 넘겨주려고 해요. 받으시면 소유자가 되고, 지금 소유자는 공동 작성자가 돼요.`,
              uk: `Вітаємо! ${p.masked}, власник родинної книги, хоче передати її вам. Ви станете власником, а колишній власник — співавтором.`,
              tr: `Merhaba! Bir aile kitabının sahibi ${p.masked}, kitabı size devretmek istiyor. Siz kitabın sahibi olacaksınız, şimdiki sahip ise ortak yazar olacak.`,
            },
          )
        : c.l(
            "Здравствуйте! Владелец семейной книги хочет передать её вам. Вы станете владельцем, а прежний владелец — соавтором.",
            "Hello! The owner of a family book wants to hand it over to you. You will become the owner, and the current owner will become a co-author.",
            {
              kk: "Сәлеметсіз бе! Отбасылық кітаптың иесі оны сізге бергісі келеді. Сіз кітаптың иесі боласыз, ал бұрынғы иесі тең автор болып қалады.",
              ko: "안녕하세요! 가족 책의 소유자가 책을 넘겨주려고 해요. 받으시면 소유자가 되고, 지금 소유자는 공동 작성자가 돼요.",
              uk: "Вітаємо! Власник родинної книги хоче передати її вам. Ви станете власником, а колишній власник — співавтором.",
              tr: "Merhaba! Bir aile kitabının sahibi kitabı size devretmek istiyor. Siz kitabın sahibi olacaksınız, şimdiki sahip ise ortak yazar olacak.",
            },
          ),
    ],
    button: c.button("Принять книгу", "Accept the book", p.url, { kk: "Кітапты қабылдау", ko: "책 받기", uk: "Прийняти книгу", tr: "Kitabı kabul et" }),
    steps: [
      c.l("Откройте страницу по кнопке и войдите по этой почте.", "Open the page with the button and sign in with this email.", {
        kk: "Түйме арқылы бетті ашып, осы поштамен кіріңіз.",
        ko: "버튼으로 페이지를 열고 이 이메일로 로그인하세요.",
        uk: "Відкрийте сторінку кнопкою й увійдіть за цією поштою.",
        tr: "Düğmeyle sayfayı açın ve bu e-postayla giriş yapın.",
      }),
      c.l("Нажмите «Принять книгу» — оплата, приглашения и удаление книги перейдут к вам.", "Tap “Accept the book” — payment, invitations and deleting the book will be yours.", {
        kk: "«Кітапты қабылдау» түймесін басыңыз — төлем, шақырулар және кітапты жою сізге өтеді.",
        ko: "「책 받기」를 누르면 결제, 초대, 책 삭제 권한이 넘어와요.",
        uk: "Натисніть «Прийняти книгу» — оплата, запрошення й видалення книги перейдуть до вас.",
        tr: "“Kitabı kabul et”e dokunun — ödeme, davetler ve kitabı silme size geçer.",
      }),
      c.l(`Не подтвердите за ${p.days} дней — передача отменится сама.`, `If you don't confirm within ${p.days} days, the handover is cancelled.`, {
        kk: `${p.days} күн ішінде растамасаңыз — беру өзі тоқтатылады.`,
        ko: `${p.days}일 안에 확인하지 않으면 넘겨주기가 취소돼요.`,
        uk: `Не підтвердите за ${p.days} днів — передачу буде скасовано.`,
        tr: `${p.days} gün içinde onaylamazsanız devir iptal edilir.`,
      }),
    ],
    note: c.l("Не ждали этого письма — просто удалите его: без входа по вашей почте ничего не изменится.", "Weren't expecting this email? Just delete it — nothing changes without signing in with your email.", {
      kk: "Бұл хатты күтпеген болсаңыз — жай ғана өшіріңіз: поштаңызбен кірмейінше ештеңе өзгермейді.",
      ko: "기다리던 메일이 아니라면 삭제하세요. 이 이메일로 로그인하지 않으면 아무것도 바뀌지 않아요.",
      uk: "Не чекали цього листа — просто видаліть його: без входу за вашою поштою нічого не зміниться.",
      tr: "Bu e-postayı beklemiyor muydunuz? Silmeniz yeterli — e-postanızla giriş yapılmadan hiçbir şey değişmez.",
    }),
  }),

  owner_transferred: (p, c) => {
    const old = p.side === "old";
    return {
      subject: old
        ? { en: "You have handed over the book — Family Book", kk: "Сіз кітапты бердіңіз — «Отбасы кітабы»", ko: "책을 넘겨줬어요 — 가족의 책", uk: "Ви передали книгу — «Книга родини»", tr: "Kitabı devrettiniz — Aile Kitabı" }
        : { en: "You are now the owner of the book — Family Book", kk: "Енді сіз кітаптың иесісіз — «Отбасы кітабы»", ko: "이제 책의 소유자예요 — 가족의 책", uk: "Тепер ви власник книги — «Книга родини»", tr: "Artık kitabın sahibisiniz — Aile Kitabı" },
      preheader: old
        ? c.l("Теперь вы соавтор книги", "You are now a co-author of the book", { kk: "Енді сіз кітаптың тең авторысыз", ko: "이제 책의 공동 작성자예요", uk: "Тепер ви співавтор книги", tr: "Artık kitabın ortak yazarısınız" })
        : c.l("Оплата, приглашения и удаление — теперь у вас", "Payment, invitations and deletion are now yours", {
            kk: "Төлем, шақырулар және жою — енді сізде",
            ko: "결제, 초대, 삭제 권한이 이제 당신에게 있어요",
            uk: "Оплата, запрошення й видалення — тепер у вас",
            tr: "Ödeme, davetler ve silme artık sizde",
          }),
      heading: old
        ? c.l("Вы передали книгу", "You have handed over the book", { kk: "Сіз кітапты бердіңіз", ko: "책을 넘겨줬어요", uk: "Ви передали книгу", tr: "Kitabı devrettiniz" })
        : c.l("Теперь вы владелец книги", "You are now the owner of the book", { kk: "Енді сіз кітаптың иесісіз", ko: "이제 책의 소유자예요", uk: "Тепер ви власник книги", tr: "Artık kitabın sahibisiniz" }),
      body: [
        old
          ? c.l(
              `Здравствуйте! Семейная книга передана${p.masked ? `: новый владелец — ${p.masked}` : ""}. Теперь вы соавтор.`,
              `Hello! The family book has been handed over${p.masked ? `: the new owner is ${p.masked}` : ""}. You are now a co-author.`,
              {
                kk: `Сәлеметсіз бе! Отбасылық кітап берілді${p.masked ? `: жаңа иесі — ${p.masked}` : ""}. Енді сіз тең автор.`,
                ko: `안녕하세요! 가족 책을 넘겨줬어요${p.masked ? `. 새 소유자: ${p.masked}` : ""}. 이제 공동 작성자예요.`,
                uk: `Вітаємо! Родинну книгу передано${p.masked ? `: новий власник — ${p.masked}` : ""}. Тепер ви співавтор.`,
                tr: `Merhaba! Aile kitabı devredildi${p.masked ? `: yeni sahibi ${p.masked}` : ""}. Artık ortak yazarsınız.`,
              },
            )
          : c.l(
              `Здравствуйте! Теперь вы владелец семейной книги${p.masked ? `, её передал(а) ${p.masked}` : ""}. Прежний владелец остался соавтором.`,
              `Hello! You are now the owner of the family book${p.masked ? `, handed over by ${p.masked}` : ""}. The previous owner stays on as a co-author.`,
              {
                kk: `Сәлеметсіз бе! Енді сіз отбасылық кітаптың иесісіз${p.masked ? `, оны ${p.masked} берді` : ""}. Бұрынғы иесі тең автор болып қалды.`,
                ko: `안녕하세요! 이제 가족 책의 소유자예요${p.masked ? `. 넘겨준 분: ${p.masked}` : ""}. 이전 소유자는 공동 작성자로 남아요.`,
                uk: `Вітаємо! Тепер ви власник родинної книги${p.masked ? `, її передав(ла) ${p.masked}` : ""}. Колишній власник залишився співавтором.`,
                tr: `Merhaba! Artık aile kitabının sahibisiniz${p.masked ? `; kitabı size ${p.masked} devretti` : ""}. Önceki sahip ortak yazar olarak kalıyor.`,
              },
            ),
      ],
      button: c.button("Открыть кабинет книги", "Open the book's page", p.url, { kk: "Кітап кабинетін ашу", ko: "책 페이지 열기", uk: "Відкрити кабінет книги", tr: "Kitabın sayfasını aç" }),
      steps: old
        ? [
            c.l("Записывать рассказы и править главы можно как раньше.", "You can record stories and edit chapters as before.", {
              kk: "Әңгіме жазып, тарауларды бұрынғыдай түзете бересіз.",
              ko: "이야기 녹음과 장 수정은 예전처럼 할 수 있어요.",
              uk: "Записувати розповіді й правити розділи можна як раніше.",
              tr: "Anlatım kaydetmeye ve bölümleri düzenlemeye eskisi gibi devam edebilirsiniz.",
            }),
            c.l("Оплата, приглашения и удаление книги — теперь у нового владельца.", "Payment, invitations and deleting the book are now up to the new owner.", {
              kk: "Төлем, шақырулар және кітапты жою — енді жаңа иесінде.",
              ko: "결제, 초대, 책 삭제는 이제 새 소유자가 해요.",
              uk: "Оплата, запрошення й видалення книги — тепер у нового власника.",
              tr: "Ödeme, davetler ve kitabı silme artık yeni sahibin elinde.",
            }),
          ]
        : [
            c.l("Откройте кабинет книги — там оплата, участники и архив.", "Open the book's page — payment, members and the archive are there.", {
              kk: "Кітап кабинетін ашыңыз — онда төлем, қатысушылар және мұрағат бар.",
              ko: "책 페이지를 열어 보세요. 결제, 참여자, 보관 파일이 있어요.",
              uk: "Відкрийте кабінет книги — там оплата, учасники й архів.",
              tr: "Kitabın sayfasını açın — ödeme, katılımcılar ve arşiv orada.",
            }),
            c.l("Пригласите родных соавторами или читателями, если нужно.", "Invite your family as co-authors or readers if you like.", {
              kk: "Қажет болса, туыстарыңызды тең автор немесе оқырман ретінде шақырыңыз.",
              ko: "필요하면 가족을 공동 작성자나 독자로 초대하세요.",
              uk: "Запросіть рідних співавторами або читачами, якщо потрібно.",
              tr: "İsterseniz ailenizi ortak yazar ya da okur olarak davet edin.",
            }),
          ],
      note: c.l("Если это были не вы — ответьте на это письмо как можно скорее, мы поможем.", "If this wasn't you, reply to this email as soon as you can and we will help.", {
        kk: "Бұл сіз болмасаңыз — хатқа мүмкіндігінше тез жауап беріңіз, біз көмектесеміз.",
        ko: "본인이 아니라면 최대한 빨리 이 메일에 답장해 주세요. 도와드릴게요.",
        uk: "Якщо це були не ви — відповідайте на цей лист якомога швидше, ми допоможемо.",
        tr: "Bu siz değilseniz bu e-postayı en kısa sürede yanıtlayın, yardımcı olalım.",
      }),
    };
  },

  account_deleted: (p, c) => ({
    subject: {
      en: "Your account has been deleted — Family Book",
      kk: "Аккаунтыңыз жойылды — «Отбасы кітабы»",
      ko: "계정이 삭제됐어요 — 가족의 책",
      uk: "Ваш акаунт видалено — «Книга родини»",
      tr: "Hesabınız silindi — Aile Kitabı",
    },
    preheader: c.l("Почта, имя и вход удалены", "Your email, name and sign-in are deleted", {
      kk: "Пошта, есім және кіру жойылды",
      ko: "이메일, 이름, 로그인 정보가 삭제됐어요",
      uk: "Пошту, ім’я та вхід видалено",
      tr: "E-postanız, adınız ve girişiniz silindi",
    }),
    heading: c.l("Аккаунт удалён", "Your account has been deleted", { kk: "Аккаунт жойылды", ko: "계정이 삭제됐어요", uk: "Акаунт видалено", tr: "Hesabınız silindi" }),
    body: [
      c.l(
        "Здравствуйте! Ваш аккаунт удалён по вашей просьбе: почта, имя и вход на всех устройствах. Из книг, где вы были соавтором или читателем, вы вышли.",
        "Hello! Your account has been deleted at your request: your email, name and sign-in on all devices. You have left the books where you were a co-author or reader.",
        {
          kk: "Сәлеметсіз бе! Аккаунтыңыз өтінішіңіз бойынша жойылды: пошта, есім және барлық құрылғыдағы кіру. Тең автор не оқырман болған кітаптардан шықтыңыз.",
          ko: "안녕하세요! 요청하신 대로 계정을 삭제했어요. 이메일, 이름, 모든 기기의 로그인이 지워졌고, 공동 작성자나 독자로 있던 책에서도 나갔어요.",
          uk: "Вітаємо! Ваш акаунт видалено на ваше прохання: пошту, ім’я та вхід на всіх пристроях. Із книг, де ви були співавтором або читачем, ви вийшли.",
          tr: "Merhaba! Hesabınız isteğiniz üzerine silindi: e-postanız, adınız ve tüm cihazlardaki girişiniz. Ortak yazar ya da okur olduğunuz kitaplardan çıktınız.",
        },
      ),
    ],
    button: c.button("Открыть сайт", "Open the website", p.url, { kk: "Сайтты ашу", ko: "웹사이트 열기", uk: "Відкрити сайт", tr: "Siteyi aç" }),
    steps: [
      c.l("Книги семей остаются у их владельцев.", "Family books stay with their owners.", {
        kk: "Отбасы кітаптары иелерінде қалады.",
        ko: "가족 책은 소유자에게 그대로 남아요.",
        uk: "Книги родин залишаються в їхніх власників.",
        tr: "Aile kitapları sahiplerinde kalır.",
      }),
      c.l("Оплаченные заказы остаются у книг — без ваших данных.", "Paid orders stay with the books — without your details.", {
        kk: "Төленген тапсырыстар кітаптарда қалады — сіздің деректеріңізсіз.",
        ko: "결제된 주문은 책에 남지만 개인 정보는 없어요.",
        uk: "Оплачені замовлення залишаються в книг — без ваших даних.",
        tr: "Ödenmiş siparişler kitaplarda kalır — bilgileriniz olmadan.",
      }),
      c.l("Захотите вернуться — войдите по почте, это будет новый аккаунт.", "If you want to come back, sign in with your email — it will be a new account.", {
        kk: "Қайта оралғыңыз келсе — поштамен кіріңіз, бұл жаңа аккаунт болады.",
        ko: "돌아오고 싶으면 이메일로 로그인하세요. 새 계정이 만들어져요.",
        uk: "Захочете повернутися — увійдіть за поштою, це буде новий акаунт.",
        tr: "Geri dönmek isterseniz e-postanızla giriş yapın — yeni bir hesap olacak.",
      }),
    ],
    note: c.l("Если это были не вы — ответьте на это письмо как можно скорее, мы поможем.", "If this wasn't you, reply to this email as soon as you can and we will help.", {
      kk: "Бұл сіз болмасаңыз — хатқа мүмкіндігінше тез жауап беріңіз, біз көмектесеміз.",
      ko: "본인이 아니라면 최대한 빨리 이 메일에 답장해 주세요. 도와드릴게요.",
      uk: "Якщо це були не ви — відповідайте на цей лист якомога швидше, ми допоможемо.",
      tr: "Bu siz değilseniz bu e-postayı en kısa sürede yanıtlayın, yardımcı olalım.",
    }),
  }),

  family_move: (p, c) => {
    const m = familyMoveText(p, c.lang);
    const hello = c.l("Здравствуйте!", "Hello!", { kk: "Сәлеметсіз бе!", ko: "안녕하세요!", uk: "Вітаємо!", tr: "Merhaba!" });
    return {
      subject: FAMILY_MOVE_SUBJECT,
      preheader: m.pause,
      heading: m.subject,
      body: [`${hello} ${m.lead}`, m.pause],
      button: c.button("Открыть кабинет книги", "Open the book's page", p.url, { kk: "Кітап кабинетін ашу", ko: "책 페이지 열기", uk: "Відкрити кабінет книги", tr: "Kitabın sayfasını aç" }),
      steps: [m.safe, m.after],
      note: m.ask,
    };
  },

  lc_book_ready: (p, c) => ({
    subject: {
      en: "Your book is assembled — the PDF is ready",
      kk: "Кітабыңыз жиналды — PDF дайын",
      ko: "책이 완성됐어요 — PDF가 준비됐어요",
      uk: "Вашу книгу зібрано — PDF готовий",
      tr: "Kitabınız hazırlandı — PDF hazır",
    },
    preheader: c.l("PDF вашей книги готов", "The PDF of your book is ready", { kk: "Кітабыңыздың PDF-і дайын", ko: "책 PDF가 준비됐어요", uk: "PDF вашої книги готовий", tr: "Kitabınızın PDF'i hazır" }),
    heading: c.l("Книга собрана", "Your book is assembled", { kk: "Кітап жиналды", ko: "책이 완성됐어요", uk: "Книгу зібрано", tr: "Kitabınız hazırlandı" }),
    body: [
      c.l("Здравствуйте! Ваша семейная книга собрана, PDF готов.", "Hello! Your family book is assembled and the PDF is ready.", {
        kk: "Сәлеметсіз бе! Отбасылық кітабыңыз жиналды, PDF дайын.",
        ko: "안녕하세요! 가족 책이 완성되었고 PDF가 준비됐어요.",
        uk: "Вітаємо! Вашу родинну книгу зібрано, PDF готовий.",
        tr: "Merhaba! Aile kitabınız hazırlandı, PDF hazır.",
      }),
    ],
    button: c.button("Открыть кабинет книги", "Open the book's page", p.url, { kk: "Кітап кабинетін ашу", ko: "책 페이지 열기", uk: "Відкрити кабінет книги", tr: "Kitabın sayfasını aç" }),
    steps: [
      c.l("Откройте книгу в кабинете и прочитайте.", "Open the book in your account and read it.", { kk: "Кітапты кабинетте ашып, оқыңыз.", ko: "계정에서 책을 열어 읽어 보세요.", uk: "Відкрийте книгу в кабінеті й прочитайте.", tr: "Kitabı hesabınızda açıp okuyun." }),
      c.l("Сохраните PDF и покажите родным.", "Save the PDF and show it to your family.", { kk: "PDF-ті сақтап, туыстарыңызға көрсетіңіз.", ko: "PDF를 저장해서 가족에게 보여 주세요.", uk: "Збережіть PDF і покажіть рідним.", tr: "PDF'i kaydedin ve ailenize gösterin." }),
    ],
    footerLinks: c.settings(),
  }),
  rod_notice: (p, c) => rodBody(ROD_NOTICE[p.kind], p.url, c),
  rod_reminder: (p, c) => ({ ...rodBody(ROD_REMINDER[p.hours], p.url, c), footerLinks: c.settings() }),
  center_mail: (p, c) => centerBody(p, c),
};

export interface V3Options {
  /** Адрес сайта (APP_ORIGIN) — для картинок и ссылки «Настроить письма»; null — без них. */
  origin: string | null;
  lang?: MailLang;
  theme?: MailTheme;
}

const LABELS: Readonly<Record<"settings" | "steps" | "unsub", { ru: string; en: string } & More>> = {
  settings: { ru: "Настроить письма", en: "Email settings", kk: "Хаттарды баптау", ko: "메일 설정", uk: "Налаштувати листи", tr: "E-posta ayarları" },
  steps: { ru: "Что дальше", en: "What's next", kk: "Әрі қарай", ko: "다음 단계", uk: "Що далі", tr: "Sırada ne var" },
  unsub: { ru: "Отписаться от напоминаний", en: "Unsubscribe from reminders", kk: "Еске салғыштардан бас тарту", ko: "알림 메일 그만 받기", uk: "Відписатися від нагадувань", tr: "Hatırlatmalardan çık" },
};

const HELP: Readonly<Record<MailLang, string>> = {
  ru: `Нужна помощь? Ответьте на это письмо или напишите на ${SUPPORT_EMAIL}.`,
  en: `Need help? Reply to this email or write to ${SUPPORT_EMAIL}.`,
  kk: `Көмек керек пе? Осы хатқа жауап беріңіз немесе ${SUPPORT_EMAIL} мекенжайына жазыңыз.`,
  ko: `도움이 필요하신가요? 이 메일에 답장하시거나 ${SUPPORT_EMAIL} 주소로 메일을 보내 주세요.`,
  uk: `Потрібна допомога? Відповідайте на цей лист або напишіть на ${SUPPORT_EMAIL}.`,
  tr: `Yardıma mı ihtiyacınız var? Bu e-postayı yanıtlayın ya da ${SUPPORT_EMAIL} adresine yazın.`,
};

/** Письмо v3: тема, текст и HTML. Отписка (List-Unsubscribe) — как у старого письма. */
export function renderV3<T extends MailTemplate>(template: T, params: MailParams[T], o: V3Options): Rendered & { html: string; lang: MailLang } {
  const lang: MailLang = o.lang ?? "ru";
  const origin = o.origin?.replace(/\/+$/, "") || null;
  const abs = (url: string) => (/^https?:\/\//.test(url) ? url : origin && url.startsWith("/") ? `${origin}${url}` : null);
  const l = (ru: string, en: string, more?: More) => (lang === "ru" ? ru : lang === "en" ? en : (more?.[lang] ?? en));
  const ctx: Ctx = {
    lang,
    l,
    button: (ru, en, url, more) => {
      const u = abs(url);
      return u ? { label: l(ru, en, more), url: u } : undefined;
    },
    settings: () => (origin ? [{ label: LABELS.settings[lang], url: `${origin}/account` }] : []),
    date: (raw) => dateIn(lang, raw),
    tenge,
  };
  const old = render(template, params);
  const { subject, ...body } = (BUILD[template] as (p: MailParams[T], c: Ctx) => Body)(params, ctx);
  const unsub = old.unsubscribeUrl ? abs(old.unsubscribeUrl) : null;
  const doc: MailDoc = {
    ...body,
    lang,
    subject: lang !== "ru" && subject ? subject[lang] : old.subject,
    stepsTitle: LABELS.steps[lang],
    help: HELP[lang],
    footerLinks: [...(body.footerLinks ?? []), ...(unsub ? [{ label: LABELS.unsub[lang], url: unsub }] : [])],
  };
  return {
    subject: doc.subject,
    text: renderText(doc),
    html: renderHtml(doc, { origin, theme: o.theme }),
    lang,
    ...(old.unsubscribeUrl ? { unsubscribeUrl: old.unsubscribeUrl } : {}),
  };
}
