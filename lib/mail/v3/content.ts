// Дизайн v3 (чат Д1d, флаг design_v3): тексты писем — что случилось → одна кнопка → что дальше → помощь. Ссылки и данные — только
// те, что уже есть в MailParams (lib/mail/port.ts): новых ссылок (в том числе в письмах с кодом) и имён здесь не появляется.
// Приватность №1: как в старых письмах — без имён семей и рассказчиков, названий книг и ссылок с токеном.
//
// Языки: ru и en. kk и ko — пока по-русски (как незаполненные строки lib/i18n). Чек, «удаление запланировано» и «архив готов»
// всегда по-русски: даты и названия позиций приходят в параметрах уже готовыми русскими строками.
// Чистый модуль: без окружения и server-only.
import { renderHtml, renderText, SUPPORT_EMAIL, type MailDoc, type MailTheme } from "../layout";
import { render, type MailParams, type MailTemplate, type Rendered } from "../port";

export type MailLang = MailDoc["lang"];

/** Письма, которые пока только на русском (см. выше). */
export const RU_ONLY: ReadonlySet<MailTemplate> = new Set<MailTemplate>(["receipt", "deletion_scheduled", "export_ready", "promo_code", "reviewer_reward"]);

/** Язык интерфейса (ru · en · kk · ko) → язык письма. */
export const mailLang = (locale: string | null | undefined): MailLang => (locale === "en" ? "en" : "ru");

type Body = Pick<MailDoc, "preheader" | "heading" | "body" | "code" | "rows" | "button" | "note" | "steps" | "footerLinks"> & {
  /** Тема en; ru — та же, что у старого письма. */
  en?: string;
};

interface Ctx {
  lang: MailLang;
  /** Строка на языке письма. */
  l(ru: string, en: string): string;
  /** Кнопка с абсолютной ссылкой; ссылки нет или её не сделать абсолютной — кнопки нет. */
  button(ru: string, en: string, url: string): MailDoc["button"];
  /** «Настроить письма» — только у писем цикла. */
  settings(): NonNullable<MailDoc["footerLinks"]>;
}

const tenge = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₸`;

const BUILD: { [T in MailTemplate]: (p: MailParams[T], c: Ctx) => Body } = {
  login_code: (p, c) => {
    const heading = {
      login: c.l("Ваш код для входа", "Your sign-in code"),
      claim: c.l("Код, чтобы сохранить книгу", "Your code to save the book"),
      reauth: c.l("Код, чтобы подтвердить действие", "Your code to confirm the action"),
    }[p.purpose];
    const subject = {
      login: "Your Family Book sign-in code",
      claim: "Your code to save the book to your account",
      reauth: "Your code to confirm an action in Family Book",
    }[p.purpose];
    return {
      en: `${subject}: ${p.code}`,
      preheader: c.l(`Код действует ${p.minutes} минут`, `The code is valid for ${p.minutes} minutes`),
      heading,
      body: [c.l("Здравствуйте! Вы запросили код в «Книге семьи».", "Hello! You asked for a code in Family Book.")],
      code: p.code,
      note: c.l(
        "Не запрашивали код? Просто удалите письмо — без кода в ваш аккаунт никто не войдёт.",
        "Didn't ask for a code? Just delete this email — no one can sign in to your account without it.",
      ),
      steps: [
        c.l("Введите код на странице, с которой вы его запросили.", "Enter the code on the page where you asked for it."),
        c.l(`Код действует ${p.minutes} минут и работает один раз.`, `The code is valid for ${p.minutes} minutes and works once.`),
      ],
    };
  },

  email_change_code: (p, c) => ({
    en: `Your code to change the email in Family Book: ${p.code}`,
    preheader: c.l("Смена почты аккаунта: нужны два кода", "Changing your account email: two codes are needed"),
    heading: c.l("Код, чтобы сменить почту", "Your code to change the email"),
    body: [
      p.side === "old"
        ? c.l(
            `Здравствуйте! В аккаунте будет указан новый адрес — ${p.masked}.`,
            `Hello! Your account will use a new address: ${p.masked}.`,
          )
        : c.l(
            `Здравствуйте! Вы указали этот адрес как новую почту аккаунта (сейчас в нём указан ${p.masked}).`,
            `Hello! You entered this address as the new account email (the current one is ${p.masked}).`,
          ),
    ],
    code: p.code,
    note:
      p.side === "old"
        ? c.l(
            "Если вы ничего не меняли — не вводите код: без него почта не изменится. На всякий случай откройте «Безопасность» в кабинете и нажмите «Выйти везде».",
            "If you didn't change anything, don't enter the code: the email stays as it is. To be safe, open “Security” in your account and sign out everywhere.",
          )
        : c.l(
            "Если вы этого не просили — просто удалите письмо: без кода адрес в аккаунт не попадёт.",
            "If you didn't ask for this, just delete the email: without the code the address won't be added.",
          ),
    steps: [
      c.l("Чтобы подтвердить смену, нужны два кода: с прежнего адреса и с нового.", "Two codes confirm the change: one from the old address and one from the new."),
      c.l("Введите оба кода на странице смены почты.", "Enter both codes on the email change page."),
      c.l(`Коды действуют ${p.minutes} минут.`, `The codes are valid for ${p.minutes} minutes.`),
    ],
  }),

  email_changed: (p, c) => ({
    en: "Your account email has changed — Family Book",
    preheader: c.l("Если это были не вы — ответьте на письмо", "If this wasn't you, reply to this email"),
    heading: c.l("Почта аккаунта изменена", "Your account email has changed"),
    body: [
      c.l(
        `Здравствуйте! Почта вашего аккаунта в «Книге семьи» теперь ${p.masked}.`,
        `Hello! The email of your Family Book account is now ${p.masked}.`,
      ),
    ],
    note: c.l(
      "Если это были не вы — ответьте на это письмо как можно скорее, мы поможем.",
      "If this wasn't you, reply to this email as soon as you can and we will help.",
    ),
    steps: [
      c.l("Коды для входа больше не будут приходить на этот адрес.", "Sign-in codes will no longer come to this address."),
      c.l("Мы вышли из аккаунта на всех остальных устройствах.", "We signed the account out on all other devices."),
    ],
  }),

  owner_claimed: (p, c) => ({
    en: "The book is saved to your account",
    preheader: c.l("Книга теперь в вашем кабинете", "The book is now in your account"),
    heading: c.l("Книга сохранена в ваш аккаунт", "The book is saved to your account"),
    body: [
      c.l(
        `Здравствуйте! Вы стали владельцем книги в «Книге семьи» (аккаунт ${p.masked}).`,
        `Hello! You are now the owner of a book in Family Book (account ${p.masked}).`,
      ),
    ],
    note: c.l("Если это были не вы — ответьте на это письмо.", "If this wasn't you, reply to this email."),
    steps: [
      c.l("Теперь книга видна в вашем кабинете.", "The book now appears in your account."),
      c.l("Удалить книгу или передать её другому человеку можете только вы.", "Only you can delete the book or hand it over to someone else."),
      c.l("Ссылка, которую вы отправляли родным, работает как раньше.", "The link you sent to your family works as before."),
    ],
  }),

  // Л1f: промокод — по-русски (на что действует и дата приходят готовыми русскими строками)
  promo_code: (p, c) => ({
    preheader: `Промокод ${p.label}`,
    heading: "Ваш промокод",
    body: [`Здравствуйте! Дарим вам промокод «Книги семьи»: ${p.label} — ${p.what}.`],
    code: p.code,
    button: c.button("Применить код", "", p.url),
    note: "Код работает один раз. Если вы его не ждали — просто удалите письмо.",
    steps: [
      "Нажмите кнопку — код подставится на странице оплаты.",
      p.until ? `Код действует до ${p.until}.` : "Срока у кода нет — используйте, когда будет удобно.",
    ],
  }),

  // Л2e (#1306): награда носителю — по-русски и по-английски (носители ko / en / uk русского могут не знать)
  reviewer_reward: (p, c) => ({
    preheader: `Спасибо за проверку — код ${p.label}`,
    heading: "Спасибо за проверку языка",
    body: [
      `Здравствуйте! Ваша проверка принята. Дарим вам код «Книги семьи»: ${p.label} — ${p.what}.`,
      "Thank you for helping Family Book sound natural in your language — your review has been accepted. Here is your code.",
    ],
    code: p.code,
    button: c.button("Открыть «Книгу семьи»", "", p.url),
    note: "Код работает один раз. · The code works once.",
    steps: [
      "Создайте книгу и на странице оплаты введите код. · Create a book and enter the code at checkout.",
      p.sessions >= 3 ? "Это награда за три принятые проверки." : "За три принятые проверки — цифровая книга «Стандарт» в подарок.",
    ],
  }),

  receipt: (p) => ({
    preheader: `Оплата получена: ${tenge(p.totalKzt)}`,
    heading: `Чек №${p.ref}`,
    body: [`Здравствуйте! Спасибо — оплата от ${p.paidOn} получена.`],
    rows: [
      ...p.lines.map((x) => ({ label: x.title, value: tenge(x.amountKzt) })),
      ...(p.discountKzt > 0 ? [{ label: p.discountLabel ?? "Скидка и зачёт", value: `−${tenge(p.discountKzt)}` }] : []),
      { label: "Итого", value: tenge(p.totalKzt), strong: true },
    ],
    steps: ["Сохраните это письмо как чек.", "Если что-то не так — ответьте на него, мы разберёмся."],
  }),

  deletion_scheduled: (p, c) => ({
    preheader: `Отменить удаление можно ${p.days} дней`,
    heading: `Книга будет удалена ${p.deleteOn}`,
    body: [
      `Здравствуйте! ${p.byOperator ? "По вашему обращению мы запустили удаление книги" : "Вы запросили удаление книги"} в «Книге семьи».`,
      "Удалятся рассказы, голос, главы, фотографии и древо — без возможности восстановить.",
    ],
    button: c.button("Отменить удаление", "", p.url),
    note: "Если это были не вы — войдите по кнопке выше и отмените удаление или просто ответьте на это письмо.",
    steps: [
      `До ${p.deleteOn} — ${p.days} дней — книгу можно спасти: войдите и нажмите «Отменить удаление».`,
      "Пока идёт удаление, книга по ссылке не открывается.",
      "Хотите сохранить копию — в кабинете есть «Экспорт книги».",
    ],
  }),

  export_ready: (p, c) => ({
    preheader: `Скачать можно до ${p.until}`,
    heading: "Архив вашей книги готов",
    body: ["Здравствуйте! Мы собрали архив вашей книги: PDF, тексты глав, записи рассказов и семейное древо."],
    button: c.button("Скачать в кабинете", "", p.url),
    note: "Самого архива в письме нет — так никто, кроме вас, его не откроет.",
    steps: ["Нажмите кнопку и войдите по своей почте.", `Скачайте архив в кабинете до ${p.until}.`],
  }),

  export_failed: (p, c) => ({
    en: "Your book archive isn't ready yet — Family Book",
    preheader: c.l("Все рассказы на месте", "All your stories are safe"),
    heading: c.l("Архив пока не получился", "The archive isn't ready yet"),
    body: [
      p.reason === "too_big"
        ? c.l(
            "Здравствуйте! Ваша книга очень большая — столько записей и фотографий в один архив через сайт не помещается. Это не ошибка с вашей стороны.",
            "Hello! Your book is very large: this many recordings and photos don't fit into one archive made on the site. You did nothing wrong.",
          )
        : c.l(
            "Здравствуйте! Собрать архив вашей книги не получилось — сбой на нашей стороне.",
            "Hello! We couldn't build the archive of your book — the fault is on our side.",
          ),
    ],
    button: c.button("Открыть кабинет", "Open my account", p.url),
    steps:
      p.reason === "too_big"
        ? [
            c.l("Ответьте на это письмо — мы соберём архив вручную и пришлём ссылку.", "Reply to this email — we will build the archive by hand and send you a link."),
            c.l("Все рассказы на месте, ничего не потеряно.", "All your stories are safe, nothing is lost."),
          ]
        : [
            c.l("Попробуйте ещё раз в кабинете — кнопка «Собрать архив» там же.", "Try again in your account — the archive button is in the same place."),
            c.l("Если снова не выйдет, ответьте на это письмо — поможем.", "If it fails again, reply to this email and we will help."),
            c.l("Все рассказы на месте, ничего не потеряно.", "All your stories are safe, nothing is lost."),
          ],
  }),

  link_reissued: (p, c) => ({
    en: "Your book has a new link — Family Book",
    preheader: c.l("Прежняя ссылка больше не открывает книгу", "The old link no longer opens the book"),
    heading: c.l("У вашей книги новая ссылка", "Your book has a new link"),
    body: [
      c.l(
        "Здравствуйте! Для вашей книги выпустили новую ссылку — вы или соавтор книги. Рассказы, главы и голос на месте.",
        "Hello! A new link was issued for your book, by you or a co-author. Stories, chapters and voice recordings are all in place.",
      ),
    ],
    button: c.button("Открыть кабинет", "Open my account", p.url),
    note: c.l(
      "Если это были не вы — войдите, нажмите «Выйти везде» в разделе «Безопасность» и ответьте на это письмо.",
      "If this wasn't you, sign in, use sign out everywhere under “Security” and reply to this email.",
    ),
    steps: [
      c.l("Прежняя ссылка и QR-коды с ней больше не открывают книгу.", "The old link and QR codes with it no longer open the book."),
      c.l("Найдите новую ссылку в кабинете: «Мои книги» → «Открыть книгу».", "Find the new link in your account: “My books” → “Open the book”."),
      c.l("Отправьте её родным, которые записывают и читают книгу вместе с вами.", "Send it to the relatives who record and read the book with you."),
    ],
  }),

  invite: (p, c) => {
    const reader = p.role === "viewer";
    const what = c.l(reader ? "читателем" : "соавтором", reader ? "a reader" : "a co-author");
    const doing = c.l(
      reader ? "читать главы и слушать рассказы родных" : "записывать рассказы родных, читать и править главы вместе",
      reader ? "read chapters and listen to your family's stories" : "record your family's stories and read and edit chapters together",
    );
    const who = p.masked ? c.l(`${p.masked} приглашает вас`, `${p.masked} invites you to be`) : c.l("Вас пригласили", "You are invited to be");
    return {
      en: `You are invited to be ${what} of a book — Family Book`,
      preheader: c.l(`Приглашение действует ${p.days} дней`, `The invitation is valid for ${p.days} days`),
      heading: c.l(`Вас пригласили ${what} книги`, `You are invited to be ${what}`),
      body: [
        c.l(
          `Здравствуйте! ${who} ${what} семейной книги в «Книге семьи»: ${doing}.`,
          `Hello! ${who} ${what} of a family book in Family Book: ${doing}.`,
        ),
        c.l("Ваш код приглашения:", "Your invitation code:"),
      ],
      code: p.code,
      button: c.button("Принять приглашение", "Accept the invitation", p.url),
      note: c.l(
        "Если вы не ждали приглашения — просто удалите письмо: без входа по вашей почте код никому не поможет.",
        "If you weren't expecting this, just delete the email: the code is useless without signing in with your address.",
      ),
      steps: [
        c.l("Откройте страницу приглашения по кнопке.", "Open the invitation page with the button."),
        c.l("Войдите по этой почте — мы пришлём код входа.", "Sign in with this email address — we will send you a sign-in code."),
        c.l(
          `Введите код приглашения — книга появится в «Мои книги». Код действует ${p.days} дней и подходит только к этой почте.`,
          `Enter the invitation code and the book appears in “My books”. It is valid for ${p.days} days and works only with this address.`,
        ),
      ],
    };
  },

  lc_welcome: (p, c) => ({
    en: "Your book is created — what's next",
    preheader: c.l("С чего начать — три простых шага", "Three simple steps to start"),
    heading: c.l("Ваша книга создана", "Your book is created"),
    body: [c.l("Здравствуйте! Семейная книга готова к первым рассказам.", "Hello! Your family book is ready for its first stories.")],
    button: c.button("Открыть кабинет книги", "Open the book's page", p.url),
    steps: [
      c.l(
        "Запишите первый рассказ. Хватит пяти–десяти минут: попросите родного человека рассказать о детстве и доме, где он вырос.",
        "Record the first story. Five to ten minutes is enough: ask your relative about childhood and the home they grew up in.",
      ),
      c.l(
        "Позовите родных: в кабинете можно пригласить соавторов и читателей.",
        "Invite your family: you can add co-authors and readers in your account.",
      ),
      c.l(
        "Первая глава бесплатная. Тариф нужен позже, когда захотите продолжить и собрать книгу целиком.",
        "The first chapter is free. A plan is needed later, when you want to continue and assemble the whole book.",
      ),
    ],
    footerLinks: c.settings(),
  }),

  lc_first_chapter: (p, c) => ({
    en: "The first chapter of your book is ready",
    preheader: c.l("Прочитайте и послушайте", "Read it and listen"),
    heading: c.l("Первая глава готова", "The first chapter is ready"),
    body: [c.l("Здравствуйте! Из первого рассказа мы собрали первую главу вашей книги.", "Hello! We made the first chapter of your book from the first story.")],
    button: c.button("Открыть кабинет книги", "Open the book's page", p.url),
    steps: [
      c.l("Прочитайте главу и послушайте голос родного человека.", "Read the chapter and listen to your relative's voice."),
      c.l("Запишите следующий рассказ, пока воспоминания свежи.", "Record the next story while the memories are fresh."),
    ],
    footerLinks: c.settings(),
  }),

  lc_inactive: (p, c) => ({
    en: "It's been a while — shall we return to the book?",
    preheader: c.l("Один вопрос и несколько минут записи", "One question and a few minutes of recording"),
    heading: c.l("Вернёмся к книге?", "Shall we return to the book?"),
    body: [
      c.l(
        "Здравствуйте! Прошло больше недели с последнего рассказа. Это нормально — жизнь занятая, а истории никуда не денутся.",
        "Hello! It has been over a week since the last story. That's fine — life is busy, and the stories aren't going anywhere.",
      ),
    ],
    button: c.button("Продолжить книгу", "Continue the book", p.url),
    steps: [
      c.l("Откройте кабинет книги.", "Open the book's page."),
      c.l("Ответьте на один вопрос — и в книге появится ещё одна страница.", "Answer one question and the book gets one more page."),
    ],
    footerLinks: c.settings(),
  }),

  lc_roots_ready: (p, c) => ({
    en: "“Roots” is ready — continue with a plan",
    preheader: c.l("Все записанные рассказы сохранены", "All recorded stories are saved"),
    heading: c.l("Глава «Корни» готова", "The “Roots” chapter is ready"),
    body: [c.l("Здравствуйте! Это начало вашей семейной книги.", "Hello! This is the beginning of your family book.")],
    button: c.button("Выбрать тариф", "Choose a plan", p.url),
    steps: [
      c.l("Выберите тариф в кабинете книги, чтобы собрать книгу целиком.", "Choose a plan on the book's page to assemble the whole book."),
      c.l("До оплаты ничего не списывается.", "Nothing is charged until you pay."),
      c.l("Рассказы и главы сохранены — вернуться можно в любой момент.", "Stories and chapters are saved — come back any time."),
    ],
    footerLinks: c.settings(),
  }),

  lc_book_ready: (p, c) => ({
    en: "Your book is assembled — the PDF is ready",
    preheader: c.l("PDF вашей книги готов", "The PDF of your book is ready"),
    heading: c.l("Книга собрана", "Your book is assembled"),
    body: [c.l("Здравствуйте! Ваша семейная книга собрана, PDF готов.", "Hello! Your family book is assembled and the PDF is ready.")],
    button: c.button("Открыть кабинет книги", "Open the book's page", p.url),
    steps: [
      c.l("Откройте книгу в кабинете и прочитайте.", "Open the book in your account and read it."),
      c.l("Сохраните PDF и покажите родным.", "Save the PDF and show it to your family."),
    ],
    footerLinks: c.settings(),
  }),
};

export interface V3Options {
  /** Адрес сайта (APP_ORIGIN) — для картинок и ссылки «Настроить письма»; null — без них. */
  origin: string | null;
  lang?: MailLang;
  theme?: MailTheme;
}

/** Письмо v3: тема, текст и HTML. Отписка (List-Unsubscribe) — как у старого письма. */
export function renderV3<T extends MailTemplate>(template: T, params: MailParams[T], o: V3Options): Rendered & { html: string; lang: MailLang } {
  const lang: MailLang = RU_ONLY.has(template) ? "ru" : (o.lang ?? "ru");
  const origin = o.origin?.replace(/\/+$/, "") || null;
  const abs = (url: string) => (/^https?:\/\//.test(url) ? url : origin && url.startsWith("/") ? `${origin}${url}` : null);
  const l = (ru: string, en: string) => (lang === "en" ? en : ru);
  const ctx: Ctx = {
    lang,
    l,
    button: (ru, en, url) => {
      const u = abs(url);
      return u ? { label: l(ru, en), url: u } : undefined;
    },
    settings: () => (origin ? [{ label: l("Настроить письма", "Email settings"), url: `${origin}/account` }] : []),
  };
  const old = render(template, params);
  const { en, ...body } = (BUILD[template] as (p: MailParams[T], c: Ctx) => Body)(params, ctx);
  const unsub = old.unsubscribeUrl ? abs(old.unsubscribeUrl) : null;
  const doc: MailDoc = {
    ...body,
    lang,
    subject: lang === "en" && en ? en : old.subject,
    stepsTitle: l("Что дальше", "What's next"),
    help: l(
      `Нужна помощь? Ответьте на это письмо или напишите на ${SUPPORT_EMAIL}.`,
      `Need help? Reply to this email or write to ${SUPPORT_EMAIL}.`,
    ),
    footerLinks: [...(body.footerLinks ?? []), ...(unsub ? [{ label: l("Отписаться от напоминаний", "Unsubscribe from reminders"), url: unsub }] : [])],
  };
  return {
    subject: doc.subject,
    text: renderText(doc),
    html: renderHtml(doc, { origin, theme: o.theme }),
    lang,
    ...(old.unsubscribeUrl ? { unsubscribeUrl: old.unsubscribeUrl } : {}),
  };
}
