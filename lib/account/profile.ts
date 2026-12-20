// А-шапка (#1663, флаг account_nav): имя аккаунта и инициал в шапке книги — чистые функции (без server-only), под тесты.

/** Самое длинное имя: «как вас называть» — не биография; хватает на имя с отчеством и фамилию. */
export const NAME_MAX = 60;

export type NameCheck = { ok: true; name: string | null } | { ok: false; error: "long" | "bad" };

/**
 * Имя из формы «Настроек»: пробелы по краям и подряд схлопываются, пусто — имя стереть (null). Управляющие символы и разметка
 * не нужны ни одному имени — отказ «bad» (имя попадает в шапку и, позже, в письма).
 */
export function cleanDisplayName(raw: unknown): NameCheck {
  if (typeof raw !== "string") return { ok: false, error: "bad" };
  const name = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!name) return { ok: true, name: null };
  if (/[\u0000-\u001f\u007f<>{}]/.test(name)) return { ok: false, error: "bad" };
  if ([...name].length > NAME_MAX) return { ok: false, error: "long" };
  return { ok: true, name };
}

/**
 * Буква в кружке шапки: первая буква имени, иначе — почты (маска «d•••@g•••.com» начинается с настоящей первой буквы),
 * иначе «•». Заглавная по правилам языка буквы (Ә, İ…).
 */
export function initialOf(name: string | null | undefined, maskedEmail: string | null | undefined): string {
  for (const src of [name, maskedEmail]) {
    const ch = [...(src ?? "")].find((c) => /\p{L}|\p{N}/u.test(c));
    if (ch) return ch.toLocaleUpperCase();
  }
  return "•";
}
