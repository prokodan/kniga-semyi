// Ц5: чем закончилось действие на странице «Старейшины» — ?r=… . Ключ — хвост cb.elders.r.*.
export const ELDER_NOTES = ["added", "moved", "removed", "need_yes", "need_name", "bad_phone", "bad_day", "no_volunteer", "not_ready", "gone", "err"] as const;
export type ElderPageNote = (typeof ELDER_NOTES)[number];
export const isElderNote = (s: unknown): s is ElderPageNote => (ELDER_NOTES as readonly unknown[]).includes(s);
export const isGoodElderNote = (n: ElderPageNote): boolean => n === "added" || n === "moved" || n === "removed";
