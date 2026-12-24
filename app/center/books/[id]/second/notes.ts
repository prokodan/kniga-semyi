// Ц9: чем закончилась запись человека из древа — ?r=… . Слово: свои — cx.s.r.*, проверки имени, телефона и дня — те же, что в «Старейшинах».
const FORM = ["need_yes", "need_name", "bad_phone", "bad_day", "not_ready"] as const;
const OWN = ["ok", "waiting", "has_book", "closed", "gone", "empty", "err"] as const;
export type SecondNote = (typeof FORM)[number] | (typeof OWN)[number];
export const isSecondNote = (s: unknown): s is SecondNote => ([...FORM, ...OWN] as readonly unknown[]).includes(s);
/** Ошибка в форме: возвращаем к тому же человеку. */
export const isFormNote = (n: SecondNote): n is (typeof FORM)[number] => (FORM as readonly string[]).includes(n);
export const secondNoteKey = (n: SecondNote) => (isFormNote(n) ? (`cb.elders.r.${n}` as const) : (`cx.s.r.${n}` as const));
