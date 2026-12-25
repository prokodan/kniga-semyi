// #2076: ключ на одно заполнение формы «Создать книгу». Ответ сервера потерялся (связь оборвалась), человек нажал ещё раз —
// уходит тот же ключ, и сервер отдаёт ту же книгу, а не заводит вторую. Ключ хранит браузер; сервер — app/api/families и
// app/api/kiosk/families (заголовок Idempotency-Key).

export interface RepeatKey {
  key: string;
  /** о ком карточка: имя рассказчика при первой отправке */
  who: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function uuid(): string | null {
  try {
    return globalThis.crypto.randomUUID().toLowerCase();
  } catch {
    return null; // старый браузер или страница не по https — без ключа, как раньше
  }
}

/** Ключ для отправки: тот же человек — прежний ключ, другое имя — новый (это другая книга, а не повтор). */
export function repeatKeyFor(prev: RepeatKey | null, name: string, make: () => string | null = uuid): RepeatKey | null {
  const who = name.trim().replace(/\s+/g, " ").toLowerCase();
  if (prev && prev.who === who) return prev;
  const key = make();
  return key ? { key, who } : null;
}

/** Из черновика (sessionStorage): чужое или битое — null. */
export function parseRepeatKey(raw: unknown): RepeatKey | null {
  const r = raw as Partial<RepeatKey> | null | undefined;
  return r && typeof r === "object" && typeof r.key === "string" && UUID.test(r.key) && typeof r.who === "string" && r.who.length <= 500 ? { key: r.key, who: r.who } : null;
}

export function repeatHeaders(k: RepeatKey | null): Record<string, string> {
  return k ? { "idempotency-key": k.key } : {};
}
