// П1 (#2064, флаг steps_forward): код из письма уходит на проверку сам, как только набрана (или вставлена) шестая цифра.
// Каждый набранный код — один раз: неверный код не должен съедать попытки сам, повторить его можно только кнопкой.

/** Цифры кода без пробелов — «123 456» из письма вставляют и так. */
export const codeDigits = (value: string): string => value.replace(/\D/g, "");

/** Какой код проверить сейчас без нажатия; null — ждём. `tried` — последний код, который уже уходил на проверку. */
export function codeToSend(input: { on: boolean; busy: boolean; value: string; tried: string | null }): string | null {
  const digits = codeDigits(input.value);
  return input.on && !input.busy && digits.length === 6 && digits !== input.tried ? digits : null;
}
