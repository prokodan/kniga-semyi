// S1б: порт писем Mailer (docs/v3/SPEC.md §4). Почтового провайдера ещё нет (решение Данила 10.12): адаптеры
//   log — пишет в лог только «письмо <шаблон> → ***@домен», без кода и без адреса целиком (годится для Production);
//   dev — то же плюс отдаёт код вызывающему, и экран входа показывает его. Только staging / локально.
// Реальный провайдер (SMTP / API) — потом, после юриста: новый адаптер с тем же send(), шаблоны не меняются. Шаблон receipt (Т3) готов, но отправка чека в потоке оплаты не подключена: пока адаптер log.
// Чистый модуль: без окружения и server-only.
import { logEmail } from "@/lib/auth/core";

export type MailTemplate = "login_code" | "owner_claimed" | "receipt";

export interface MailParams {
  login_code: { code: string; minutes: number; purpose: "login" | "claim" | "reauth" };
  owner_claimed: { masked: string };
  /** Т3 (#985): чек об оплате. Только суммы и названия позиций — без имён семей и рассказчиков, без ссылок с токеном. */
  receipt: { ref: string; paidOn: string; lines: { title: string; amountKzt: number }[]; discountKzt: number; totalKzt: number };
}

export interface Rendered {
  subject: string;
  text: string;
}

export interface SendResult {
  /** Код, который можно показать на экране (только адаптер dev и только шаблон login_code). */
  shown?: string;
}

export interface Mailer {
  readonly mode: "log" | "dev" | "memory";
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
        ...(p.discountKzt > 0 ? [`Скидка и зачёт: −${tenge(p.discountKzt)}`] : []),
        `Итого: ${tenge(p.totalKzt)}`,
        "",
        "Сохраните это письмо как чек. Если что-то не так — ответьте на него, мы разберёмся.",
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

/** Адаптер log: в лог — шаблон и домен получателя. Ни кода, ни адреса целиком (принцип приватности №1). */
export class LogMailer implements Mailer {
  readonly mode: "log" | "dev" = "log";
  constructor(protected log: (line: string) => void = (l) => console.info(l)) {}
  async send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<SendResult> {
    render(template, params); // шаблон собирается так же, как для живой отправки: ошибка шаблона видна уже сейчас
    this.log(template === "login_code" ? `[mail] код отправлен на ${logEmail(to)}` : `[mail] письмо ${template} → ${logEmail(to)}`);
    return {};
  }
}

/** Адаптер dev: как log, плюс код уходит на экран входа. Выбор адаптера не даёт его в Production (lib/mail/index.ts). */
export class DevMailer extends LogMailer {
  override readonly mode = "dev" as const;
  override async send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<SendResult> {
    await super.send(template, to, params);
    return template === "login_code" ? { shown: (params as MailParams["login_code"]).code } : {};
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
}
