// Ц6: чем закончилось удаление — ?r=… . Ключ — хвост ch.erase.r.*.
export const ERASE_NOTES = ["erase_on", "erase_off", "erase_already", "erase_none", "erase_demo", "erase_print", "asked", "gone", "err"] as const;
export type EraseNoteKey = (typeof ERASE_NOTES)[number];
export const isEraseNote = (s: unknown): s is EraseNoteKey => (ERASE_NOTES as readonly unknown[]).includes(s);
export const isGoodEraseNote = (n: EraseNoteKey): boolean => n === "erase_on" || n === "erase_off";
