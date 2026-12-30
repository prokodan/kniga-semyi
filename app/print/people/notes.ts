// П2: чем закончилось действие на странице «Сотрудники» типографии — ?r=… . Слова — общие с кабинетом центра, кроме «уже работает».
import type { Key } from "@/lib/i18n/dict/ru";

export const PEOPLE_NOTES = {
  sent: "ce.people.r.sent",
  role: "ce.people.r.role",
  removed: "ce.people.r.removed",
  revoked: "ce.people.r.revoked",
  last: "ce.people.r.last",
  bad_email: "ce.people.r.email",
  already: "pp.people.already",
  many: "ce.people.r.many",
  mail_off: "ce.people.r.mail",
  gone: "ce.people.r.gone",
  err: "ce.people.r.err",
} as const satisfies Record<string, Key>;
export type PeopleNote = keyof typeof PEOPLE_NOTES;
export const isPeopleNote = (s: unknown): s is PeopleNote => typeof s === "string" && Object.hasOwn(PEOPLE_NOTES, s);
export const isGood = (n: PeopleNote): boolean => n === "sent" || n === "role" || n === "removed" || n === "revoked";
