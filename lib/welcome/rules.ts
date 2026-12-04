// Чат G3 (флаг welcome_intro, #840): когда показывать приветствие и как ведёт себя его звук. Чистые правила без DOM и
// таймеров — их зовут страница записи, страница книги, экран приветствия и тесты.

/** Звук не готов за столько с открытия экрана — текст уже на экране, автозапуска в этот заход нет, «▶ Послушать» — когда готов. */
export const WELCOME_AUDIO_DEADLINE_MS = 1500;
/** Сколько сервер ждёт синтез в одном запросе экрана (меньше срока — успеть скачать файл) */
export const WELCOME_SERVER_WAIT_MS = 1000;
/** Не готово к сроку — спрашиваем снова так часто… */
export const WELCOME_POLL_MS = 2000;
/** …и не дольше этого: дальше приветствие просто без голоса (текст на экране) */
export const WELCOME_POLL_MAX_MS = 90_000;

/** Что о семье нужно, чтобы решить, показывать ли приветствие. */
export interface WelcomeFacts {
  /** Флаг welcome_intro у семьи */
  on: boolean;
  /** Сколько историй у семьи (любых, кроме пропусков) */
  stories: number;
  /** families.welcome_done_at */
  doneAt: string | null | undefined;
}

/** Показать приветствие: флаг включён, у семьи нет ни одной истории и «К первому вопросу» ещё не нажимали. */
export function showWelcome(f: WelcomeFacts): boolean {
  return f.on && f.stories === 0 && !f.doneAt;
}

/** Автозапуск в этот заход: звук ещё ни разу не пошёл сам (families.welcome_autoplayed_at пуст). */
export function shouldAutoplay(autoplayedAt: string | null | undefined): boolean {
  return !autoplayedAt;
}

// ---------------- звук экрана ----------------

/**
 * Состояние звука на экране:
 *  - wait     — файла ещё нет, кнопки нет (место под неё оставлено — экран не прыгает);
 *  - starting — play() вызван (автозапуск или нажатие), ждём события playing;
 *  - playing  — звучит: кнопка «❚❚ Пауза»;
 *  - paused / ended / blocked / ready — кнопка «▶ Послушать» (blocked — браузер не пустил автозапуск без жеста);
 *  - none     — голоса не будет (синтез упал / не дождались): только текст.
 */
export type WelcomeAudio = "wait" | "ready" | "starting" | "playing" | "paused" | "ended" | "blocked" | "none";

export type WelcomeEvent =
  /** файл готов и скачан; autoplay — пытаться ли запустить сам (первый заход и успели к сроку) */
  | { type: "ready"; autoplay: boolean }
  | { type: "tap" }
  | { type: "playing" }
  | { type: "notAllowed" }
  | { type: "paused" }
  | { type: "ended" }
  | { type: "failed" }
  /** ушли со страницы / вкладку свернули / «К первому вопросу» */
  | { type: "stop" };

/** Следующее состояние. Побочные действия (play / pause, запись на сервер) делает экран по результату. */
export function welcomeNext(s: WelcomeAudio, e: WelcomeEvent): WelcomeAudio {
  switch (e.type) {
    case "ready":
      return s === "wait" ? (e.autoplay ? "starting" : "ready") : s;
    case "tap":
      if (s === "playing" || s === "starting") return "paused";
      return s === "wait" || s === "none" ? s : "starting";
    case "playing":
      return s === "starting" ? "playing" : s;
    case "notAllowed":
      return s === "starting" ? "blocked" : s;
    case "paused":
      return s === "playing" || s === "starting" ? "paused" : s;
    case "ended":
      return s === "playing" ? "ended" : s;
    case "failed":
      return s === "wait" ? "none" : s;
    case "stop":
      return s === "playing" || s === "starting" ? "paused" : s;
  }
}

/** Какую кнопку показать: «▶ Послушать», «❚❚ Пауза» или никакой (место пустое). */
export function welcomeButton(s: WelcomeAudio): "play" | "pause" | null {
  if (s === "playing" || s === "starting") return "pause";
  if (s === "wait" || s === "none") return null;
  return "play";
}

/**
 * Ставить ли welcome_autoplayed_at: только когда звук РЕАЛЬНО пошёл (событие playing), а не когда пытались. Нажали
 * «▶ Послушать» и звук пошёл — тоже: рассказчик приветствие услышал, второй раз само не заиграет.
 */
export function marksAutoplayed(prev: WelcomeAudio, e: WelcomeEvent): boolean {
  return e.type === "playing" && prev === "starting";
}
