// Ц5: чем закончился ответ центру — ?access=… на странице книги по ссылке.
const NOTES = ["yes", "no", "gone", "err"] as const;
export type AccessNote = (typeof NOTES)[number];
export const isAccessNote = (s: unknown): s is AccessNote => (NOTES as readonly unknown[]).includes(s);
