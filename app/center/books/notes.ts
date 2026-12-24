// Ц5: чем закончилось действие с книгой — ?r=… . Ключ — хвост cb.r.*.
export const BOOK_NOTES = ["asked", "asked_nomail", "early", "nothing", "stopped", "plan", "gone", "err"] as const;
export type BookNote = (typeof BOOK_NOTES)[number];
export const isBookNote = (s: unknown): s is BookNote => (BOOK_NOTES as readonly unknown[]).includes(s);
export const isGoodBookNote = (n: BookNote): boolean => n === "asked" || n === "asked_nomail" || n === "stopped" || n === "plan";
