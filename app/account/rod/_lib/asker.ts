// Р5в (флаг rod_v1, docs/v3/ROD.md §8.3, §10.1): как показать пригласившему того, кто просится. Чистые функции, под тесты.

/**
 * «Мария Петровна» → «Мар… П.»: родня узнает, посторонний полного имени не получит. Одно слово — «Мар…»; короткое имя тоже
 * открываем не целиком. Имени в аккаунте нет — null.
 */
export function shortName(full: string | null | undefined): string | null {
  const words = (full ?? "").normalize("NFC").split(/\s+/).filter((w) => /\p{L}/u.test(w));
  const first = [...(words[0] ?? "")];
  if (!first.length) return null;
  const head = `${first.slice(0, Math.min(3, Math.max(1, first.length - 1))).join("")}…`;
  const last = words.length > 1 ? [...words.at(-1)!].find((c) => /\p{L}/u.test(c)) : undefined;
  return last ? `${head} ${last.toLocaleUpperCase()}.` : head;
}
