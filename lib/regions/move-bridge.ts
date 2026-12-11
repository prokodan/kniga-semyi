// А5-1: мост от кнопки «Перевезти семью» (суперадминка, флаг staff_v1) к сервису переезда moveFamily из lib/regions.
// Сам переезд (машина состояний, копировщик, откат — ADR 0001 §4, docs/REGIONS.md §4) делает чат А6-1. Пока его нет в main,
// moveFamilyService() отдаёт null и карточка семьи показывает «Переезд пока недоступен». А6-1 подключает сервис здесь одной
// строкой (вернуть адаптер над своим moveFamily) — кнопка, права, причина и журнал уже готовы.
// Без server-only и окружения: чистые типы и подписи (тест — lib/regions/move-bridge.test.ts).

export type MoveState = "requested" | "preflight" | "copying" | "freezing" | "verifying" | "switching" | "grace" | "purging" | "done" | "aborted";

export const MOVE_STATE_RU: Record<MoveState, string> = {
  requested: "запрошен",
  preflight: "проверка перед переездом",
  copying: "копируем данные",
  freezing: "запись на паузе",
  verifying: "сверяем копию",
  switching: "переключаем регион",
  grace: "переехала, старая копия ещё хранится",
  purging: "удаляем старую копию",
  done: "переехала",
  aborted: "отменён, семья осталась на месте",
};

export interface MoveView {
  moveId: string;
  from: string;
  to: string;
  state: MoveState;
  /** Время последнего шага, ISO. */
  updatedAt: string;
  /** Код ошибки шага (без данных семьи), если переезд остановился. */
  error?: string | null;
}

export interface MoveFamilyService {
  /** Запустить переезд: семья, целевой регион, кто и почему (код причины). Повтор для той же семьи — тот же переезд. */
  request(i: { familyId: string; to: string; reasonCode: string; ticket: string | null; actorId: string }): Promise<{ ok: true; move: MoveView } | { ok: false; message: string }>;
  /** Последний переезд семьи или null. */
  status(familyId: string): Promise<MoveView | null>;
}

/** Сервис переезда, если он уже есть в main. Пока нет (А6-1) — null. */
export function moveFamilyService(): MoveFamilyService | null {
  return null;
}

export const MOVE_UNAVAILABLE = "Переезд пока недоступен: сервис переезда (волна А6) ещё не подключён. Семья остаётся в своём регионе.";

/** Строка статуса для карточки семьи. */
export function moveStatusLine(service: boolean, m: MoveView | null): string {
  if (!service) return MOVE_UNAVAILABLE;
  if (!m) return "Переездов не было.";
  const err = m.error ? ` · остановлен: ${m.error}` : "";
  return `Переезд ${m.from} → ${m.to}: ${MOVE_STATE_RU[m.state]}${err}`;
}
