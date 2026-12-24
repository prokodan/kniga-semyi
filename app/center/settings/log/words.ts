// Ц2: слова журнала. Новое действие — ключ ce.log.a.<действие> на 6 языках в словаре своего чата, этот файл не трогаем: список берётся
// из словаря. Ключа нет — на экране «Действие в кабинете».
import { ru, type Key } from "@/lib/i18n/dict/ru";
import type { OrgActorKind } from "@/lib/types";

type LogKey = Extract<Key, `ce.log.a.${string}`>;

export function logWord(action: string): LogKey {
  const key = `ce.log.a.${action}`;
  return Object.hasOwn(ru, key) ? (key as LogKey) : "ce.log.a.other";
}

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
