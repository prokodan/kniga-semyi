// Ц2: слова журнала. Новое действие — строка здесь и ключ ce.log.a.<действие> на 6 языках; забыли — «Действие в кабинете».
import type { OrgActorKind } from "@/lib/types";
import type { Key } from "@/lib/i18n/dict/ru";

export const LOG_ACTIONS = [
  "support_in",
  "support_out",
  "member_invited",
  "member_joined",
  "member_role",
  "member_removed",
  "invite_revoked",
  "pin_on",
  "pin_off",
  "volunteer_added",
  "volunteer_on",
  "volunteer_off",
] as const;
export type LogAction = (typeof LOG_ACTIONS)[number];
export const isLogAction = (s: string): s is LogAction => (LOG_ACTIONS as readonly string[]).includes(s);

export const WHO: Readonly<Record<OrgActorKind, Key>> = {
  manager: "ce.role.manager",
  staff: "ce.role.staff",
  support: "ce.role.support",
  pin: "ce.role.pin",
  volunteer: "ce.log.who.volunteer",
  tablet: "ce.log.who.tablet",
  family: "ce.log.who.family",
  job: "ce.log.who.job",
};
