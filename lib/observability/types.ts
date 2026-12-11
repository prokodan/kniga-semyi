// Т11: порт наблюдаемости — «сообщить об ошибке» без привязки к сервису. По умолчанию заглушка (ничего не уходит);
// адаптер Sentry включается, когда задан SENTRY_DSN (lib/observability/sentry.ts). Без server-only: типы нужны и браузеру.

/** Что вызывающий код знает об ошибке. Всё, кроме самой ошибки, проходит фильтр приватности (scrub.ts). */
export interface ErrorContext {
  /** Короткий ярлык места: "error-boundary", "window.onerror", "api:stories"… (a-z, 0-9, `:_.-`, до 40 знаков). */
  where?: string;
  /** Путь страницы или ручки. В событие попадёт только «узор» без токенов: /record/:token/q/3 (query и hash отбрасываются). */
  route?: string;
  /** id семьи: в событие — только первые 8 знаков uuid. Ссылку с токеном сюда не передавать. */
  familyId?: string;
  /** digest ошибки Next.js — хэш, по нему ищут строку в логах Vercel. */
  digest?: string;
}

export interface EventFrame {
  /** Путь файла без домена, query и токенов: /_next/static/chunks/app/page-1a2b.js */
  file?: string;
  fn?: string;
  line?: number;
  col?: number;
}

/**
 * Событие после фильтра — единственный вид, который может покинуть наш код. Полей нет намеренно: пользователя, адреса,
 * заголовков, хлебных крошек, значений переменных, текстов рассказов и почт здесь быть не может.
 */
export interface ScrubbedEvent {
  /** Класс ошибки: TypeError, Error… */
  name: string;
  /** Текст ошибки: без ссылок, почт, токенов, id и не-ASCII (русские и корейские тексты семьи), до 160 знаков. */
  message: string;
  /** Новые кадры первыми (как в стеке браузера). */
  frames: EventFrame[];
  where: string;
  route?: string;
  /** Первые 8 знаков id семьи. */
  family?: string;
  digest?: string;
  /** ISO-время. */
  at: string;
}

export interface Observability {
  /** false у заглушки: captureError можно звать всегда — ничего не уйдёт. */
  readonly enabled: boolean;
  /** Обезличить и отправить. Никогда не бросает и не отклоняется: наблюдаемость не должна ронять страницу. */
  captureError(error: unknown, ctx?: ErrorContext): Promise<void>;
  /** Отправить уже обезличенное событие (ручка приёма ошибок браузера). Входные поля вызывающий проверил через normalizeReport. */
  captureEvent(event: ScrubbedEvent): Promise<void>;
}
