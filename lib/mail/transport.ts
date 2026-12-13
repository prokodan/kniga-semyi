// S1в (#977): транспорт письма — «как довезти готовое письмо до почтового сервера». Чистые типы, без окружения и server-only.
// Шаблоны, журнал и повторы — выше (deliver.ts); здесь только доставка одного письма: SMTP (smtp.ts) или HTTP API провайдера (http.ts).
// Новый провайдер по HTTP API — один файл с функцией, которая возвращает Transport (см. docs/MAIL.md, «Как подключить провайдера»).

/** Готовое к отправке письмо. Текст есть всегда; HTML — только у писем v3 (флаг design_v3). Ссылок входа в письмах с кодом нет. */
export interface Envelope {
  /** Адрес отправителя (MAIL_FROM), только ящик: «no-reply@домен». */
  fromAddress: string;
  /** Подпись отправителя («Книга семьи»). */
  fromName: string;
  /** Куда отвечать (MAIL_REPLY_TO); нет — заголовка нет. */
  replyTo: string | null;
  to: string;
  subject: string;
  text: string;
  /** Дизайн v3: HTML-версия — вместе с текстом (multipart/alternative). HTTP-провайдер передаёт её своим параметром. */
  html?: string;
  /** Message-ID без скобок: «<случайное>@домен отправителя». */
  messageId: string;
  date: Date;
  /**
   * Т15 (#1179): отписка по RFC 2369 / RFC 8058 — только у напоминаний (lc_inactive, lc_roots_ready). SMTP ставит заголовки
   * `List-Unsubscribe: <mailto:…>, <https://…>` и `List-Unsubscribe-Post: List-Unsubscribe=One-Click`; провайдер по HTTP API
   * кладёт то же в свой параметр заголовков (docs/MAIL.md §5). null / нет — служебное письмо или веха: заголовков нет.
   */
  unsubscribe?: ListUnsubscribe | null;
}

/** Отписка одним касанием: https — адрес, куда почтовый клиент шлёт POST; mailto — запасной путь («ответьте письмом»), может быть null. */
export interface ListUnsubscribe {
  https: string;
  mailto: string | null;
}

/**
 * Итог одной попытки. Код — короткий токен без текста ответа сервера (в ответе бывает адрес): «smtp-421», «timeout», «tls».
 *   retry  — временная беда (сервер занят, нет связи, не вошли): повторить позже;
 *   reject — сервер насовсем отказался принять письмо этому получателю (ящика нет): повторять нельзя;
 *   fail   — насовсем не вышло не из-за получателя (письмо отклонено, не наш формат): повторять нельзя, нужен человек.
 */
export type Delivery = { ok: true } | { ok: false; kind: "retry" | "reject" | "fail"; code: string };

export interface Transport {
  readonly name: "smtp" | "http";
  /** Не бросает: всё, что пошло не так, — в Delivery. */
  deliver(msg: Envelope): Promise<Delivery>;
}

/** Адрес, который можно ставить в SMTP-конверт и заголовок: один ящик ASCII, без пробелов, скобок и переводов строк. */
export function safeAddress(raw: string): string | null {
  const a = raw.trim();
  if (a.length > 254 || !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(a)) return null;
  return a;
}

/** Получатель из адреса почты: домен — в punycode (SMTPUTF8 не требуем). null — такой адрес не отправить. */
export function recipientAddress(raw: string): string | null {
  const at = raw.lastIndexOf("@");
  if (at < 1) return null;
  const host = raw.slice(at + 1).trim();
  if (!/^[^\s/?#@:\\[\]<>()]+$/.test(host)) return null; // new URL ниже «простил» бы путь и порт — не пускаем их в адрес
  try {
    return safeAddress(`${raw.slice(0, at).trim()}@${new URL(`http://${host}`).hostname}`);
  } catch {
    return null;
  }
}

/** Отправитель из MAIL_FROM: «no-reply@домен» или «Книга семьи <no-reply@домен>». */
export function parseSender(raw: string | undefined | null): { address: string; name: string } | null {
  const v = raw?.trim();
  if (!v || /[\r\n]/.test(v)) return null;
  const m = /^(.*)<([^<>]+)>\s*$/.exec(v);
  const address = safeAddress(m ? m[2]! : v);
  if (!address) return null;
  const name = (m ? m[1]! : "").trim().replace(/^"(.*)"$/, "$1").trim();
  return { address, name: name || "Книга семьи" };
}

/** Домен адреса («kniga.kz») — для Message-ID и приветствия SMTP. */
export const addressDomain = (address: string): string => address.slice(address.lastIndexOf("@") + 1).toLowerCase();

/**
 * Т15 (#1179): заголовки отписки из ссылки письма. https — только https-адрес без пробелов и скобок (RFC 8058 требует HTTPS; кривой
 * адрес — заголовка нет, письмо уходит как раньше). mailto — на ящик ответов (MAIL_REPLY_TO — он живой и читаемый), без него — на ящик
 * отправителя. Адрес ящика — не адрес получателя.
 */
export function listUnsubscribeFor(url: string | undefined | null, replyTo: string | null, fromAddress: string): ListUnsubscribe | null {
  const u = url?.trim();
  if (!u || u.length > 500 || !/^https:\/\/[^\s<>"\\\u0000-\u001f\u007f]+$/.test(u)) return null;
  try {
    if (new URL(u).protocol !== "https:") return null;
  } catch {
    return null;
  }
  const box = safeAddress(replyTo ?? "") ?? safeAddress(fromAddress);
  return { https: u, mailto: box ? `mailto:${box}?subject=unsubscribe` : null };
}
