// Ц2: чем закончилось действие на странице «Сотрудники» — ?r=… . Ключ — хвост ce.people.r.*.
export const PEOPLE_NOTES = ["sent", "untold", "role", "removed", "revoked", "last", "email", "already", "many", "mail", "gone", "err"] as const;
export type PeopleNote = (typeof PEOPLE_NOTES)[number];
export const isPeopleNote = (s: unknown): s is PeopleNote => (PEOPLE_NOTES as readonly unknown[]).includes(s);
export const isGood = (n: PeopleNote): boolean => n === "sent" || n === "untold" || n === "role" || n === "removed" || n === "revoked";
