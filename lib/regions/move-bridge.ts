// А5-1: мост от кнопки «Перевезти семью» (суперадминка, флаг staff_v1) к сервису переезда из lib/regions/move (А6-1).
// А6-1 подключил сервис: request → moveFamily (актёр — суперадмин с причиной; копирует задача system), status → moveStatus.
// Состояния — те, что решены для кнопки (А6-1): planned / copying / verifying / switched / old_readonly / destroyed /
// rolled_back / failed + понятная причина. Сервер грузится лениво (import внутри методов): сам модуль без server-only и
// окружения — его тип и подписи гоняет тест без Next (lib/regions/move-bridge.test.ts).
import type { Actor } from "@/lib/authz";
import type { MoveState, MoveStatus } from "./move/types";

export type { MoveState };

export const MOVE_STATE_RU: Record<MoveState, string> = {
  planned: "запрошен",
  copying: "копируем данные (запись семьи на паузе)",
  verifying: "сверяем копию",
  switched: "переключили регион",
  old_readonly: "переехала, старая копия только для чтения",
  destroyed: "переехала, старая копия уничтожена",
  rolled_back: "отменён, семья вернулась",
  failed: "не получился, семья осталась на месте",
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
  /** Понятная причина / что происходит (на «вы»). */
  message?: string;
  /** Отменить переезд ещё можно (старая копия есть). */
  canRollback?: boolean;
  /** А6-2 (#1114 п. 6): откат не удался — нужен ручной разбор. */
  review?: boolean;
}

export interface MoveFamilyService {
  /** Запустить переезд: семья, целевой регион, кто и почему (код причины). Повтор для той же семьи — тот же переезд. */
  request(i: { familyId: string; to: string; reasonCode: string; ticket: string | null; actorId: string }): Promise<{ ok: true; move: MoveView } | { ok: false; message: string }>;
  /** Последний переезд семьи или null. */
  status(familyId: string): Promise<MoveView | null>;
  /** А6-2 (#1115): отменить переезд, пока старая копия есть (canRollback); кто и почему — как у request. */
  rollback(i: { familyId: string; reasonCode: string; actorId: string }): Promise<{ ok: true; move: MoveView } | { ok: false; message: string }>;
}

/** Статус сервиса переезда → вид для карточки семьи. */
export function moveView(s: MoveStatus): MoveView {
  return {
    moveId: s.id,
    from: s.from,
    to: s.to,
    state: s.state,
    updatedAt: s.updatedAt,
    error: s.state === "failed" ? s.reason : null,
    message: s.message,
    canRollback: s.canRollback,
    review: s.review,
  };
}

/** Актёр кнопки: суперадмин с причиной (can(): move — ok; содержимого не открывает, копирует задача system). */
const superadmin = (actorId: string): Actor => ({ kind: "superadmin", staffId: actorId, via: "staff", grants: [] });

const service: MoveFamilyService = {
  async request(i) {
    const { moveFamily } = await import("./move/server");
    const r = await moveFamily(i.familyId, i.to, superadmin(i.actorId), i.reasonCode);
    return r.ok ? { ok: true, move: moveView(r.status) } : { ok: false, message: r.message };
  },
  async status(familyId) {
    const { moveStatus } = await import("./move/server");
    const s = await moveStatus(familyId);
    return s ? moveView(s) : null;
  },
  async rollback(i) {
    const { rollbackFamilyMove } = await import("./move/server");
    const r = await rollbackFamilyMove(i.familyId, superadmin(i.actorId), i.reasonCode);
    return r.ok ? { ok: true, move: moveView(r.status) } : { ok: false, message: r.message };
  },
};

/** Сервис переезда (А6-1). Флаг regions_v1 выключен — request отвечает понятным отказом, статуса нет. */
export function moveFamilyService(): MoveFamilyService | null {
  return service;
}

export const MOVE_UNAVAILABLE = "Переезд пока недоступен: сервис переезда (волна А6) ещё не подключён. Семья остаётся в своём регионе.";

/** Строка статуса для карточки семьи. */
export function moveStatusLine(svc: boolean, m: MoveView | null): string {
  if (!svc) return MOVE_UNAVAILABLE;
  if (!m) return "Переездов не было.";
  const err = m.error ? ` · остановлен: ${m.error}` : "";
  const review = m.review ? " · ⚠ откат не удался — нужен ручной разбор" : "";
  return `Переезд ${m.from} → ${m.to}: ${MOVE_STATE_RU[m.state]}${err}${review}`;
}
