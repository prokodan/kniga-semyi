// S1б: порт писем Mailer (docs/v3/SPEC.md §4). Почтового провайдера ещё нет (решение Данила 10.12): адаптеры
//   log — пишет в лог только «[mail] console <шаблон> h:<8 hex>» (Т7а, #1039: короткий HMAC адреса, как в mail_log и у SMTP),
//         без кода и без адреса (годится для Production);
//   dev — то же плюс отдаёт код вызывающему, и экран входа показывает его. Только staging / локально.
// S1в (#977): живая отправка — SMTP (MAIL_DRIVER=smtp, lib/mail/smtp.ts + deliver.ts, docs/MAIL.md); этот файл — шаблоны и адаптеры console
//   (log / dev, по умолчанию); шаблоны не зависят от адаптера. Шаблон receipt (Т3): S3d — отправляется владельцу при оплате живыми деньгами (lib/payments/after-paid.ts).
// Чистый модуль: без окружения и server-only.
import { centerMailText, type CenterMailParams } from "./centers";
import { familyMoveText, type FamilyMoveMailParams } from "./move";
import { ROD_NOTICE, ROD_REMINDER, ROD_WHERE, type RodNoticeKind } from "./rod/texts";

export type MailTemplate =
  | "login_code"
  | "owner_claimed"
  | "receipt"
  | "deletion_scheduled"
  | "export_ready"
  | "export_failed"
  | "email_change_code"
  | "email_changed"
  | "link_reissued"
  | "invite"
  | "lc_welcome"
  | "lc_first_chapter"
  | "lc_inactive"
  | "lc_roots_ready"
  | "lc_book_ready"
  | "promo_code"
  | "reviewer_reward"
  | "owner_transfer_ask"
  | "owner_transferred"
  | "account_deleted"
  | "family_move"
  | "rod_notice"
  | "rod_reminder"
  | "center_mail"
  | "support_email_confirm"
  | "support_email_notice"
  | "support_email_done";

/** Т15 (#1179): письма с отпиской — только напоминания; служебные (код, чек, удаление, архив) и вехи заголовков отписки не имеют. */
export const REMINDER_TEMPLATES: ReadonlySet<MailTemplate> = new Set<MailTemplate>(["lc_inactive", "lc_roots_ready", "rod_reminder"]);

/**
 * Шаблоны с одноразовым кодом: в очередь повторов не попадают (код живёт 10 минут, человек запросит новый сам).
 * Ф9: support_email_* — код и одноразовые ссылки смены почты через поддержку; «Это не я» уходит и на адрес с пометкой «не
 * принимает письма»: предупредить прежний ящик пробуем всегда.
 */
export const CODE_TEMPLATES: ReadonlySet<MailTemplate> = new Set<MailTemplate>(["login_code", "email_change_code", "invite", "promo_code", "reviewer_reward", "support_email_confirm", "support_email_notice"]);

/**
 * А2 (#1667): письма, которые в очередь повторов не кладём — со ссылкой подтверждения (ссылка — секрет, как код; в задании
 * повтора её не храним) и итог необратимого действия (аккаунта уже нет). Кода для экрана у них нет — DevMailer его не отдаёт.
 * Ц2: письма центров несут одноразовые ссылки (приглашение, передача книги) — не ушло, значит действия нет, человек нажмёт ещё раз.
 * Р5д: письма о Роде повторяет само задание rod.notify — оно видит, не решён ли уже запрос.
 */
export const NO_RETRY_TEMPLATES: ReadonlySet<MailTemplate> = new Set<MailTemplate>(["owner_transfer_ask", "account_deleted", "rod_notice", "rod_reminder", "center_mail"]);

export interface MailParams {
  login_code: { code: string; minutes: number; purpose: "login" | "claim" | "reauth" };
  owner_claimed: { masked: string };
  /** Т3 (#985): чек об оплате. Только суммы и названия позиций — без имён семей и рассказчиков, без ссылок с токеном. */
  receipt: { ref: string; paidOn: string; lines: { title: string; amountKzt: number; sku?: string }[]; discountKzt: number; totalKzt: number; discountLabel?: string };
  /**
   * S2d: удаление книги запрошено — дата удаления и как отменить. url — страница входа с возвратом в кабинет книги
   * (`/login?next=/account/books/<id>`): перехваченное письмо книгу не открывает. Без имён и названия книги.
   */
  deletion_scheduled: { deleteOn: string; days: number; byOperator: boolean; url: string };
  /** S2d: архив «Экспорт книги» собран — скачать в кабинете после входа (ссылки на сам архив в письме нет). */
  export_ready: { until: string; url: string };
  /**
   * А2д (jobs_heavy): архив не собрался. too_big — книга больше предела архива (тёплый текст: соберём вручную, напишите нам),
   * failed — сбой (можно запросить ещё раз). Без имён и без ссылок на сам архив.
   */
  export_failed: { reason: "too_big" | "failed"; url: string };
  /**
   * S1в (#978): смена почты аккаунта — код на прежний (side old, masked — новый адрес) и на новый адрес (side new, masked — прежний).
   * Нужны оба кода. Ссылок нет, как у login_code.
   */
  email_change_code: { code: string; minutes: number; side: "old" | "new"; masked: string };
  /** S1в: почта аккаунта изменена — уходит на прежний адрес; masked — новый. */
  email_changed: { masked: string };
  /**
   * Т7а (#1037): владелец выпустил новую ссылку семьи в кабинете. Самой ссылки в письме нет (перехваченное письмо книгу не
   * открывает; ссылка — в кабинете после входа); url — вход с возвратом в кабинет книги.
   */
  link_reissued: { url: string };
  /**
   * Т9 (#1080): приглашение соавтора. Код (8 знаков, «XXXX-XXXX») и страница входа /account/invite — без ссылки с токеном семьи,
   * без названия книги и имён (принцип приватности №1): перехваченное письмо книгу не открывает — код подходит только к почте
   * приглашённого. masked — маска почты пригласившего (чтобы приглашённый понял, от кого).
   */
  invite: { code: string; days: number; url: string; masked: string | null; role?: "editor" | "viewer" };
  /**
   * S4 (#1167, флаг mail_lifecycle): письма владельцу книги по пути семьи (lib/mail/lifecycle, docs/MAIL.md §8). Только аккаунтам с почтой.
   * url — вход с возвратом в кабинет книги (без ссылки с токеном семьи: перехваченное письмо книгу не открывает), без имён и текстов
   * рассказов. unsubscribeUrl — подписанная ссылка «отписаться от напоминаний» (только у напоминаний).
   */
  lc_welcome: { url: string };
  lc_first_chapter: { url: string };
  lc_inactive: { url: string; unsubscribeUrl: string };
  lc_roots_ready: { url: string; unsubscribeUrl: string };
  lc_book_ready: { url: string };
  /**
   * Л1f (флаг promo_v1): промокод — личный, подарок или награда носителю (Н2). Код в письме один раз (в базе — только хэш),
   * письмо в очередь jobs не кладём (CODE_TEMPLATES). label — «−50 %», «100 %»; what — на что действует («цифровая книга,
   * язык, сказка»); until — до какого дня или null; url — /checkout/promo/<код>: подставит код на странице оплаты.
   */
  promo_code: { code: string; label: string; what: string; until: string | null; url: string; scope?: PromoMailScope };
  /**
   * Л2e (#1306, #1294): награда носителю языка за принятую сессию проверки (rewardReviewer Л1f). Код — сразу через порт почты,
   * не в очередь jobs. label — «−50 %» / «100 %»; what — на что действует; sessions — сколько принятых сессий засчитано.
   * Без ссылки с кодом: url — главная сайта; код носитель вводит на странице оплаты сам (ссылка с кодом — лишний носитель кода).
   */
  reviewer_reward: { code: string; label: string; what: string; sessions: number; url: string };
  /**
   * А2 (#1667, флаг account_nav): владелец книги передаёт её получателю (соавтору). url — страница подтверждения
   * /account/transfer/<секрет>: открывается только после входа тем же аккаунтом, перехваченное письмо книгу не открывает.
   * days — сколько ждём подтверждения (7); masked — маска почты владельца. Без названия книги и имён.
   */
  owner_transfer_ask: { url: string; days: number; masked: string | null };
  /** А2: передача состоялась. side old — прежнему владельцу (он теперь соавтор), new — новому; masked — маска почты другой стороны. url — вход в кабинет книги. */
  owner_transferred: { side: "old" | "new"; masked: string | null; url: string };
  /** А2: аккаунт удалён по просьбе владельца аккаунта. url — главная сайта. Без имён и книг. */
  account_deleted: { url: string };
  /**
   * Ф9 (#2042, флаг support_email_change): поддержка меняет почту, к которой у человека нет доступа. confirm — на НОВЫЙ адрес: код
   * и страница, где человек вводит его сам (прежний адрес не называем: ящик может быть чужим). notice — на ПРЕЖНИЙ адрес: url —
   * «Это не я», masked — маска нового. done — почта сменилась: side old — прежнему, new — новому; url — вход.
   */
  support_email_confirm: { code: string; url: string };
  support_email_notice: { url: string; masked: string };
  support_email_done: { side: "old" | "new"; masked: string; url: string };
  /** Ф5 (#1717, флаг regions_v1): книга переезжает в другой регион хранения — когда и что будет. Тексты — lib/mail/move.ts. */
  family_move: FamilyMoveMailParams;
  /**
   * Р5д (флаг rod_v1, lib/mail/rod): новость Рода владельцу книги. Только вид новости и ссылка: ни имён, ни чисел, ни текста подсказки,
   * ни причин. url — вход с возвратом в кабинет книги.
   */
  rod_notice: { kind: RodNoticeKind; url: string };
  /** Р5д: запрос в Род ждёт ответа пригласившего — через сутки и через трое (docs/v3/ROD.md §8.3). */
  rod_reminder: { hours: 24 | 72; url: string; unsubscribeUrl: string };
  /** Ц2 (флаг centers_v1, lib/mail/centers): письма центров. Какое — kind; имён семей и текстов в параметрах нет. */
  center_mail: CenterMailParams;
}

/**
 * Х-финал (#1650): на что действует код — значением, чтобы письмо на любом из 6 языков назвало его само: подарок — SKU книги;
 * skus — группы PROMO_GROUPS и/или SKU каталога (пусто — все покупки). what остаётся русской строкой: по-русски письмо
 * печатает её как есть (байт в байт), у старых писем в очереди scope нет — тогда what как пришла.
 */
export type PromoMailScope = { gift: string } | { skus: readonly string[] };

export interface Rendered {
  subject: string;
  text: string;
  /** Т15 (#1179): подписанная ссылка отписки — только у напоминаний; транспорт ставит по ней List-Unsubscribe. */
  unsubscribeUrl?: string;
  /** Дизайн v3 (флаг design_v3, lib/mail/v3): HTML-версия письма; нет — письмо только текстом, как раньше. */
  html?: string;
  /** Язык письма v3 — сохраняется в задании повтора, где запроса пользователя уже нет. */
  lang?: "ru" | "en" | "kk" | "ko" | "uk" | "tr";
}

export interface SendResult {
  /** Код, который можно показать на экране (только адаптер dev и только шаблоны login_code / email_change_code). */
  shown?: string;
}

/** Письмо не ушло. Без адреса, кода и ответа сервера в тексте (принцип приватности №1). */
export class MailError extends Error {
  constructor(
    /** rejected — адрес получателя отклонён насовсем; temporary — сервер не ответил, можно позже; failed — письмо не принято (нужен человек) */
    readonly kind: "rejected" | "temporary" | "failed",
  ) {
    super(`mail: ${kind}`);
    this.name = "MailError";
  }
}

export interface Mailer {
  readonly mode: "log" | "dev" | "memory" | "smtp";
  send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<SendResult>;
}

const LEAD: Record<MailParams["login_code"]["purpose"], string> = {
  login: "Код для входа в «Книгу семьи»",
  claim: "Код, чтобы сохранить книгу в ваш аккаунт",
  reauth: "Код, чтобы подтвердить действие в «Книге семьи»",
};

/** Текст письма. Тёплым языком, на «вы»; ссылок в письме с кодом нет (AUTH.md §3: сканеры почты тратят ссылки). */
export function render<T extends MailTemplate>(template: T, params: MailParams[T]): Rendered {
  if (template === "login_code") {
    const p = params as MailParams["login_code"];
    return {
      subject: `${LEAD[p.purpose]}: ${p.code}`,
      text: [
        "Здравствуйте!",
        "",
        `${LEAD[p.purpose]}: ${p.code}`,
        `Код действует ${p.minutes} минут. Введите его на странице, с которой вы его запросили.`,
        "",
        "Если вы ничего не запрашивали — просто удалите это письмо: без кода в ваш аккаунт никто не войдёт.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "receipt") {
    const p = params as MailParams["receipt"];
    const tenge = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₸`;
    return {
      subject: `Чек №${p.ref} — «Книга семьи»`,
      text: [
        "Здравствуйте!",
        "",
        `Спасибо! Оплата от ${p.paidOn} получена.`,
        "",
        ...p.lines.map((l) => `• ${l.title} — ${tenge(l.amountKzt)}`),
        ...(p.discountKzt > 0 ? [`${p.discountLabel ?? "Скидка и зачёт"}: −${tenge(p.discountKzt)}`] : []),
        `Итого: ${tenge(p.totalKzt)}`,
        "",
        "Сохраните это письмо как чек. Если что-то не так — ответьте на него, мы разберёмся.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "deletion_scheduled") {
    const p = params as MailParams["deletion_scheduled"];
    return {
      subject: `Книга будет удалена ${p.deleteOn} — «Книга семьи»`,
      text: [
        "Здравствуйте!",
        "",
        p.byOperator
          ? "По вашему обращению мы запустили удаление книги в «Книге семьи»."
          : "Вы запросили удаление книги в «Книге семьи».",
        `Мы удалим её ${p.deleteOn}: рассказы, голос, главы, фотографии и древо — без возможности восстановить.`,
        `До этого дня — ${p.days} дней — книгу можно спасти: войдите и нажмите «Отменить удаление».`,
        p.url,
        "",
        "Пока идёт удаление, книга по ссылке не открывается. Если хотите сохранить копию — в кабинете есть «Экспорт книги».",
        "",
        "Если это были не вы — войдите по ссылке выше и отмените удаление или просто ответьте на это письмо.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "export_ready") {
    const p = params as MailParams["export_ready"];
    return {
      subject: "Архив вашей книги готов — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        "Мы собрали архив вашей книги: PDF, тексты глав, записи рассказов и семейное древо.",
        `Скачать его можно в кабинете до ${p.until} — войдите по ссылке:`,
        p.url,
        "",
        "Самого архива в письме нет — так никто, кроме вас, его не откроет.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "export_failed") {
    const p = params as MailParams["export_failed"];
    return {
      subject: "Архив вашей книги пока не получился — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        p.reason === "too_big"
          ? "Ваша книга очень большая — столько записей и фотографий в один архив через сайт не помещается. Это не ошибка с вашей стороны, и ничего не потеряно: все рассказы на месте."
          : "Собрать архив вашей книги не получилось — сбой на нашей стороне. Все рассказы на месте, ничего не потеряно.",
        p.reason === "too_big"
          ? "Просто ответьте на это письмо — мы соберём архив вручную и пришлём ссылку."
          : "Попробуйте ещё раз в кабинете — кнопка «Собрать архив» там же. Если снова не выйдет, ответьте на это письмо — поможем.",
        p.url,
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "email_change_code") {
    const p = params as MailParams["email_change_code"];
    return {
      subject: `Код, чтобы сменить почту в «Книге семьи»: ${p.code}`,
      text: [
        "Здравствуйте!",
        "",
        `Код, чтобы сменить почту аккаунта: ${p.code}`,
        p.side === "old"
          ? `В аккаунте будет указан новый адрес — ${p.masked}. Чтобы подтвердить смену, понадобятся два кода: этот и тот, что придёт на новый адрес.`
          : `Вы указали этот адрес как новую почту аккаунта (сейчас в нём указан ${p.masked}). Введите этот код вместе с кодом, который пришёл на прежний адрес.`,
        `Код действует ${p.minutes} минут.`,
        "",
        p.side === "old"
          ? "Если вы ничего не меняли — не вводите код: без него почта аккаунта не изменится. На всякий случай откройте «Безопасность» в кабинете и нажмите «Выйти везде»."
          : "Если вы этого не просили — просто удалите письмо: без кода адрес в аккаунт не попадёт.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "support_email_confirm") {
    const p = params as MailParams["support_email_confirm"];
    return {
      subject: "Подтвердите новую почту — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        "Вы попросили поддержку «Книги семьи» сменить почту аккаунта на эту.",
        `Ваш код: ${p.code}`,
        "",
        `Введите его сами на этой странице: ${p.url}`,
        "Код действует 24 часа. Никому его не говорите: поддержка код не спрашивает.",
        "",
        "Если вы не просили менять почту — ничего не делайте, без кода ничего не изменится.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "support_email_notice") {
    const p = params as MailParams["support_email_notice"];
    return {
      subject: "Поддержка меняет почту вашего аккаунта — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        `Нас попросили сменить почту вашего аккаунта в «Книге семьи» на ${p.masked}. Она изменится не раньше чем через 24 часа.`,
        "",
        `Если это не вы, остановите смену: ${p.url}`,
        "",
        "Если это вы — ничего делать не нужно.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "support_email_done") {
    const p = params as MailParams["support_email_done"];
    return {
      subject: "Почта аккаунта изменена — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        p.side === "new" ? "Почта вашего аккаунта в «Книге семьи» изменена на эту. Теперь входите с ней." : `Почта вашего аккаунта в «Книге семьи» теперь ${p.masked}.`,
        "Мы вышли из аккаунта на всех устройствах.",
        "",
        ...(p.side === "new" ? [`Войти: ${p.url}`] : ["Если это были не вы — ответьте на это письмо как можно скорее, мы поможем."]),
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "email_changed") {
    const p = params as MailParams["email_changed"];
    return {
      subject: "Почта вашего аккаунта изменена — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        `Почта вашего аккаунта в «Книге семьи» изменена: теперь это ${p.masked}. Коды для входа больше не будут приходить на этот адрес.`,
        "Мы вышли из аккаунта на всех остальных устройствах.",
        "",
        "Если это были не вы — ответьте на это письмо как можно скорее, мы поможем.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "link_reissued") {
    const p = params as MailParams["link_reissued"];
    return {
      subject: "У вашей книги новая ссылка — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        "Для вашей книги в «Книге семьи» выпустили новую ссылку — вы или соавтор книги. Прежняя ссылка и QR-коды с ней больше не открывают книгу — рассказы, главы и голос на месте.",
        "Отправьте новую ссылку родным, которые записывают и читают книгу вместе с вами. Найти её можно в кабинете: «Мои книги» → «Открыть книгу». Войти:",
        p.url,
        "",
        "Если это были не вы — войдите по ссылке выше, нажмите «Выйти везде» в разделе «Безопасность» и ответьте на это письмо.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "invite") {
    const p = params as MailParams["invite"];
    // Т10 (#1099): читатель — смотрит и слушает книгу, без записи и правок; соавтор — записывает и правит вместе с владельцем
    const reader = p.role === "viewer";
    const what = reader ? "читателем" : "соавтором";
    const doing = reader ? "читать главы и слушать рассказы родных" : "записывать рассказы родных, читать и править главы вместе";
    return {
      subject: `Вас пригласили ${what} книги — «Книга семьи»`,
      text: [
        "Здравствуйте!",
        "",
        p.masked
          ? `${p.masked} приглашает вас ${what} семейной книги в «Книге семьи»: ${doing}.`
          : `Вас пригласили ${what} семейной книги в «Книге семьи»: ${doing}.`,
        "",
        `Код приглашения: ${p.code}`,
        `Он действует ${p.days} дней и подходит только к этой почте.`,
        "",
        "Как принять: откройте страницу ниже, войдите по этой почте (пришлём код входа) и введите код приглашения — книга появится в «Мои книги».",
        p.url,
        "",
        "Если вы не ждали приглашения — просто удалите письмо: без входа по вашей почте код никому не поможет.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "owner_transfer_ask") {
    const p = params as MailParams["owner_transfer_ask"];
    return {
      subject: "Вам передают семейную книгу — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        p.masked
          ? `${p.masked}, владелец семейной книги в «Книге семьи», хочет передать её вам. Вы станете владельцем, а прежний владелец — соавтором.`
          : "Владелец семейной книги в «Книге семьи» хочет передать её вам. Вы станете владельцем, а прежний владелец — соавтором.",
        "Владелец оплачивает книгу, приглашает родных и решает, удалять ли её.",
        "",
        `Чтобы принять книгу, откройте страницу ниже, войдите по этой почте и нажмите «Принять книгу». Ждём ${p.days} дней — потом передача отменится.`,
        p.url,
        "",
        "Если вы не ждали этого письма — просто удалите его: без входа по вашей почте ничего не изменится.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "owner_transferred") {
    const p = params as MailParams["owner_transferred"];
    const old = p.side === "old";
    return {
      subject: old ? "Вы передали книгу — «Книга семьи»" : "Теперь вы владелец книги — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        old
          ? `Вы передали семейную книгу${p.masked ? ` — новый владелец ${p.masked}` : ""}. Теперь вы соавтор: записывать рассказы и править главы можно как раньше, а оплата, приглашения и удаление — у нового владельца.`
          : `Теперь вы владелец семейной книги${p.masked ? ` — её передал(а) вам ${p.masked}` : ""}. Прежний владелец остался соавтором. Оплата, приглашения и удаление книги теперь у вас.`,
        "",
        "Кабинет книги:",
        p.url,
        "",
        "Если это были не вы — ответьте на это письмо как можно скорее, мы поможем.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "account_deleted") {
    const p = params as MailParams["account_deleted"];
    return {
      subject: "Ваш аккаунт удалён — «Книга семьи»",
      text: [
        "Здравствуйте!",
        "",
        "Ваш аккаунт в «Книге семьи» удалён по вашей просьбе: почта, имя и вход на всех устройствах. Из книг, где вы были соавтором или читателем, вы вышли.",
        "Книги семей остаются у их владельцев, оплаченные заказы — у книг, без ваших данных.",
        "",
        "Захотите вернуться — войдите по почте на сайте, это будет новый аккаунт:",
        p.url,
        "",
        "Если это были не вы — ответьте на это письмо как можно скорее, мы поможем.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "family_move") {
    const p = params as MailParams["family_move"];
    const m = familyMoveText(p, "ru");
    return { subject: `${m.subject} — «Книга семьи»`, text: ["Здравствуйте!", "", m.lead, m.pause, m.safe, m.after, "", m.ask, "", "Кабинет книги:", p.url, "", "Книга семьи"].join("\n") };
  }
  if (template === "center_mail") {
    const p = params as MailParams["center_mail"];
    const m = centerMailText(p, "ru");
    return { subject: `${m.subject} — «Книга семьи»`, text: ["Здравствуйте!", "", m.lead, m.next, m.note, "", `${m.button}: ${p.url}`].join("\n") };
  }
  if (template === "rod_notice" || template === "rod_reminder") {
    const p = params as MailParams["rod_notice"] | MailParams["rod_reminder"];
    const t = "kind" in p ? ROD_NOTICE[p.kind] : ROD_REMINDER[p.hours];
    return {
      subject: `${t.subject.ru} — «Книга семьи»`,
      text: [
        "Здравствуйте!",
        "",
        t.lead.ru,
        t.next.ru,
        "",
        "Кабинет книги:",
        p.url,
        "",
        ROD_WHERE.ru,
        ...("kind" in p ? [] : ["", "Не хотите таких напоминаний — отпишитесь одним нажатием:", p.unsubscribeUrl]),
        "",
        "Книга семьи",
      ].join("\n"),
      ...("kind" in p ? {} : { unsubscribeUrl: p.unsubscribeUrl }),
    };
  }
  if (template === "lc_welcome") {
    const p = params as MailParams["lc_welcome"];
    return {
      subject: "Ваша книга создана — что дальше",
      text: [
        "Здравствуйте!",
        "",
        "Ваша семейная книга создана. С чего начать — три простых шага:",
        "",
        "1. Запишите первый рассказ. Хватит пяти–десяти минут: включите запись и попросите родного человека рассказать о том, что ему дорого, — например, о детстве и о доме, где он вырос.",
        "2. Позовите родных. В кабинете книги можно пригласить соавторов — они записывают и читают главы вместе с вами — и читателей, которые только читают и слушают.",
        "3. Узнайте, как устроена оплата. Первая глава — бесплатная: вы увидите, какой получится книга. Тариф нужен позже, когда захотите продолжить и собрать книгу целиком; пока ничего платить не нужно.",
        "",
        "Кабинет вашей книги:",
        p.url,
        "",
        "Если что-то непонятно — просто ответьте на это письмо, мы поможем.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "promo_code") {
    const p = params as MailParams["promo_code"];
    return {
      subject: `Ваш промокод «Книги семьи»: ${p.label}`,
      text: [
        "Здравствуйте!",
        "",
        `Ваш промокод: ${p.code} — ${p.label} (${p.what}).`,
        p.until ? `Действует до ${p.until}.` : "Срока у кода нет.",
        "",
        "Чтобы применить код, откройте ссылку — он подставится на странице оплаты:",
        p.url,
        "",
        "Код работает один раз. Если вы его не ждали — просто удалите письмо.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "reviewer_reward") {
    const p = params as MailParams["reviewer_reward"];
    return {
      subject: `Спасибо за проверку языка — ваш код ${p.label} · Thank you — your code`,
      text: [
        "Здравствуйте!",
        "",
        "Спасибо, что помогли «Книге семьи» звучать естественно на вашем языке. Ваша проверка принята.",
        `Ваш код: ${p.code} — ${p.label} (${p.what}).`,
        p.sessions >= 3 ? "Это награда за три принятые проверки." : "За три принятые проверки — цифровая книга «Стандарт» в подарок.",
        "Код работает один раз: введите его на странице оплаты книги.",
        p.url,
        "",
        "Hello! Thank you for helping Family Book sound natural in your language — your review has been accepted.",
        `Your code: ${p.code} (${p.label}). Enter it once on the book checkout page.`,
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "lc_first_chapter") {
    const p = params as MailParams["lc_first_chapter"];
    return {
      subject: "Первая глава вашей книги готова",
      text: [
        "Здравствуйте!",
        "",
        "Из первого рассказа мы собрали первую главу вашей книги. Загляните в неё: прочитайте и послушайте, как звучит голос вашего родного человека.",
        "Книга складывается из многих историй — запишите следующий рассказ, пока воспоминания свежи.",
        "",
        "Открыть кабинет книги:",
        p.url,
        "",
        "Если что-то хочется спросить — ответьте на это письмо.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "lc_inactive") {
    const p = params as MailParams["lc_inactive"];
    return {
      unsubscribeUrl: p.unsubscribeUrl,
      subject: "Давно не записывали — вернёмся к книге?",
      text: [
        "Здравствуйте!",
        "",
        "Прошло больше недели с последнего рассказа в вашей семейной книге. Это нормально — жизнь занятая, а истории никуда не денутся.",
        "Чтобы вернуться, не нужно много времени: один вопрос и несколько минут записи — и в книге появится ещё одна страница.",
        "",
        "Продолжить книгу:",
        p.url,
        "",
        "Если напоминания не нужны — отпишитесь одним касанием, остальные письма (коды входа, чеки, удаление) будут приходить как обычно:",
        p.unsubscribeUrl,
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "lc_roots_ready") {
    const p = params as MailParams["lc_roots_ready"];
    return {
      unsubscribeUrl: p.unsubscribeUrl,
      subject: "Корни готовы — дальше по тарифу",
      text: [
        "Здравствуйте!",
        "",
        "Глава «Корни» готова — это начало вашей семейной книги. Чтобы продолжить и собрать книгу целиком, выберите тариф: он подбирается в кабинете книги, и до оплаты ничего не списывается.",
        "Все записанные рассказы и главы сохранены — вернуться к ним можно в любой момент.",
        "",
        "Открыть кабинет книги:",
        p.url,
        "",
        "Если напоминания не нужны — отпишитесь одним касанием, остальные письма (коды входа, чеки, удаление) будут приходить как обычно:",
        p.unsubscribeUrl,
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  if (template === "lc_book_ready") {
    const p = params as MailParams["lc_book_ready"];
    return {
      subject: "Книга собрана — PDF готов",
      text: [
        "Здравствуйте!",
        "",
        "Ваша семейная книга собрана, PDF готов. Откройте её в кабинете: там книгу можно прочитать, сохранить и показать родным.",
        "",
        "Открыть кабинет книги:",
        p.url,
        "",
        "Спасибо, что сохраняете истории своей семьи. Если что-то не так — ответьте на это письмо.",
        "",
        "Книга семьи",
      ].join("\n"),
    };
  }
  const p = params as MailParams["owner_claimed"];
  return {
    subject: "Книга сохранена в ваш аккаунт",
    text: [
      "Здравствуйте!",
      "",
      `Вы стали владельцем книги в «Книге семьи» (аккаунт ${p.masked}).`,
      "Теперь книга видна в вашем кабинете, а удалить её или передать другому человеку можете только вы.",
      "Ссылка, которую вы отправляли родным, работает как раньше.",
      "",
      "Если это были не вы — ответьте на это письмо.",
      "",
      "Книга семьи",
    ].join("\n"),
  };
}

/** Короткая метка адреса для логов: 8 знаков HMAC (тот же HMAC, что mail_log.to_hmac). Сам адрес в лог не попадает. */
export const hashTag = (hmac: string | null) => (hmac ? `h:${hmac.slice(0, 8)}` : "h:?");

/**
 * Адаптер log: в лог — шаблон и короткий HMAC адреса (Т7а, #1039: как у SMTP и в mail_log — одну строку можно найти по
 * журналу). Ни кода, ни адреса, ни домена (принцип приватности №1). Без перца (toHmac не передан или null) — «h:?».
 */
export class LogMailer implements Mailer {
  readonly mode: "log" | "dev" = "log";
  constructor(
    protected log: (line: string) => void = (l) => console.info(l),
    protected toHmac: (to: string) => string | null = () => null,
  ) {}
  async send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<SendResult> {
    render(template, params); // шаблон собирается так же, как для живой отправки: ошибка шаблона видна уже сейчас
    this.log(`[mail] console ${template} ${hashTag(this.toHmac(to))}`);
    return {};
  }
}

/** Адаптер dev: как log, плюс код уходит на экран входа. Выбор адаптера не даёт его в Production (lib/mail/index.ts). */
export class DevMailer extends LogMailer {
  override readonly mode = "dev" as const;
  override async send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<SendResult> {
    await super.send(template, to, params);
    // Ф9: код со страницей и «Это не я» — на экран сотрудника (только dev: staging / локально, e2e)
    if (template === "support_email_confirm") {
      const p = params as MailParams["support_email_confirm"];
      return { shown: `${p.url} · ${p.code}` };
    }
    if (template === "support_email_notice") return { shown: (params as MailParams["support_email_notice"]).url };
    if (CODE_TEMPLATES.has(template)) return { shown: (params as MailParams["login_code"]).code };
    // А2 (#1667): ссылка подтверждения передачи книги — на экран владельца (только dev: staging / локально, e2e)
    if (template === "owner_transfer_ask") return { shown: (params as MailParams["owner_transfer_ask"]).url };
    // Ц2: ссылка приглашения и передачи — на экран того, кто отправил (только dev: staging / локально, e2e)
    if (template === "center_mail") return { shown: (params as MailParams["center_mail"]).url };
    return {};
  }
}

/** Для тестов: письма в массив (с текстом — тесты проверяют код). */
export class MemoryMailer implements Mailer {
  readonly mode = "memory" as const;
  sent: { template: MailTemplate; to: string; rendered: Rendered; params: unknown }[] = [];
  async send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<SendResult> {
    this.sent.push({ template, to, rendered: render(template, params), params });
    return {};
  }
  lastCode(to?: string): string | null {
    const m = [...this.sent].reverse().find((s) => s.template === "login_code" && (!to || s.to === to));
    return m ? (m.params as MailParams["login_code"]).code : null;
  }
  /** Т9: код приглашения, ушедший на этот адрес. */
  lastInviteCode(to: string): string | null {
    const m = [...this.sent].reverse().find((s) => s.template === "invite" && s.to === to);
    return m ? (m.params as MailParams["invite"]).code : null;
  }
  /** Код смены почты, ушедший на этот адрес (S1в). */
  lastChangeCode(to: string): string | null {
    const m = [...this.sent].reverse().find((s) => s.template === "email_change_code" && s.to === to);
    return m ? (m.params as MailParams["email_change_code"]).code : null;
  }
}
