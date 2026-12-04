// «Киоск на v2» (эпик #587, чат N4): какие флаги получает новая семья из киоска АКНЦ (families.source = 'kiosk').
// По образцу приглашения команды (TEAM_INVITE_LABS, ./invite.ts): флаги пишутся в families.labs один раз — при создании
// карточки старейшины, и только когда «Киоск на v2» включён (флаг окружения kiosk_v2 или переключатель в /admin/families,
// ./kiosk-switch.ts). Выключен — семья киоска без labs, как раньше (v1).
// Чистые функции: их зовут ручка киоска, админка и тесты. Таблица флагов с пояснениями — docs/v2/KIOSK_V2.md.
import type { FlagName } from "./registry";

/** Флаги v2, которые получает новая семья киоска при включённом «Киоск на v2». Неизвестное имя — ошибка типов. */
export const KIOSK_LABS = [
  // интервью по костяку и связные главы
  "book_assembler",
  "gap_questions",
  "judge_pairwise",
  "family_recipe",
  // пакет корё-сарам: вопросы и подсказки расшифровке по пакетам семьи (у семьи киоска — general + koryo по умолчанию)
  "culture_packs",
  // страница семьи — дома, по QR из киоска
  "family_tree",
  "family_review",
  "interview_ux",
  "followup_addition",
  "little_story",
  // книжный модуль: страница семьи — хаб; кабинет центра и архив киоска — на модели книги (U1, U5; #792, решение Данила 04.12)
  "book_nav",
  // киоск: озвучка вопросов, согласие галочкой, пол рассказчика на карточке старейшины (#728)
  "question_voice",
  // экран следующего вопроса появляется под голос — только вместе с question_voice (U2; #792, решение Данила 04.12)
  "voice_sync",
  "consent_v2",
  "storyteller_gender",
] as const satisfies readonly FlagName[];

/** labs новой семьи киоска: «Киоск на v2» включён — флаги v2 (по алфавиту, как cleanLabs), иначе — пусто (колонку не пишем). */
export function kioskLabs(on: boolean): string[] {
  return on ? [...KIOSK_LABS].sort() : [];
}

/** Значение переключателя в app_settings: true / false — вручную из админки, null — «как в окружении». */
export type KioskSwitchSetting = boolean | null;

export interface KioskV2State {
  /** Действует ли «Киоск на v2» сейчас */
  on: boolean;
  /** Откуда решение: переключатель в админке или окружение (флаг kiosk_v2: FLAGS_ON / по умолчанию) */
  source: "admin" | "env";
  /** Что решает окружение само по себе — для подписи в админке */
  envOn: boolean;
  /** Значение переключателя; null — не задан */
  setting: KioskSwitchSetting;
}

/** Переключатель админки, если задан, сильнее окружения; не задан — решает окружение. */
export function resolveKioskV2(setting: KioskSwitchSetting, envOn: boolean): KioskV2State {
  return setting === null ? { on: envOn, source: "env", envOn, setting } : { on: setting, source: "admin", envOn, setting };
}

/** jsonb из app_settings → значение переключателя. Мусор — «не задан». */
export function parseKioskSetting(value: unknown): KioskSwitchSetting {
  if (value && typeof value === "object" && "on" in value && typeof (value as { on: unknown }).on === "boolean") return (value as { on: boolean }).on;
  return null;
}
