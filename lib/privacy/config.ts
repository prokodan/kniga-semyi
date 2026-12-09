// А1е: настройки приватности админки и кабинета центра — сроки сессий, раскрытие семьи, причины доступа.
// Принцип приватности №1 (07.12): везде, кроме break-glass, только обезличенное. До суперадминки (волна А5, ADR 0003)
// содержимое одной семьи в /admin открывается действием «Показать данные семьи» с причиной: запись в access_log и
// тревога в бот. Здесь — числа и коды, без next/* и базы.

/** Сессия кабинета центра (cookie ks_center): рабочий день волонтёра и администратора центра. */
export const CENTER_SESSION_HOURS = 12;

/** Сколько минут после «Показать данные семьи» админка показывает имя, ссылки и тексты этой семьи. */
export const REVEAL_MINUTES = 15;

/** Сколько семей раскрыто одновременно (в одной cookie); старшие вытесняются. */
export const REVEAL_MAX_FAMILIES = 5;

/** Коды причины доступа — как break_glass_grants.reason_code в ADR 0003 (А5 продолжит тот же список). */
export const REASON_CODES = ["support_request", "incident", "legal", "data_repair"] as const;
export type ReasonCode = (typeof REASON_CODES)[number];

export const REASON_RU: Record<ReasonCode, string> = {
  support_request: "обращение семьи",
  incident: "сбой или инцидент",
  legal: "запрос по закону",
  data_repair: "исправление данных",
};

export function isReasonCode(v: unknown): v is ReasonCode {
  return typeof v === "string" && (REASON_CODES as readonly string[]).includes(v);
}

/**
 * Номер обращения (необязательно): «#123», «issue-45», «TG-2026-12-09». Только латиница, цифры и # / . _ - — без имён,
 * телефонов с «+» и почты: строка уходит в журнал и в тревогу бота.
 */
export const TICKET_RE = /^[A-Za-z0-9#/._-]{1,40}$/;

/** Что открывает раскрытие — строка resource в access_log (без содержимого). */
export const REVEAL_RESOURCE = "admin: имя семьи и рассказчика, ссылки с токеном, тексты глав, сказки, словарь";
