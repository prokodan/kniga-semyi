// S1в (#977): транспорт письма — «как довезти готовое письмо до почтового сервера». Чистые типы, без окружения и server-only.
// Шаблоны, журнал и повторы — выше (deliver.ts); здесь только доставка одного письма: SMTP (smtp.ts) или HTTP API провайдера (http.ts).
// Новый провайдер по HTTP API — один файл с функцией, которая возвращает Transport (см. docs/MAIL.md, «Как подключить провайдера»).

/** Готовое к отправке письмо. Текст без HTML: коды и ссылки читаются в любом клиенте, сканеры почты нечего «тратить». */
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
  /** Message-ID без скобок: «<случайное>@домен отправителя». */
  messageId: string;
  date: Date;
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
