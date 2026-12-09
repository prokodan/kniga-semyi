// Чат 2C-5: «что доступно семье по источнику» — одно место вместо записей «!lang_kk» … в families.labs киоска.
//
// Семья киоска АКНЦ (families.source = 'kiosk') и кабинет центра, который смотрит на эти семьи, живут без казахского языка,
// смены языков книги и «Сказки 2.0». Раньше это держал снимок labs киоска («!lang_kk», «!spoken_kk», «!spoken_mixed»,
// «!lang_change», «!tales_v2»); теперь — правило ниже. У семьи по приглашению / с /start (source = 'family') эти пять флагов
// решает обычный `flag()` — окружение и labs, как было.
//
// Как читать флаг: `flagFor("lang_kk", { familyId, labs, source })` (lib/source-flag.ts) вместо `flag("lang_kk", { familyId, labs })`.
// Источник — обязательное поле: забыть его нельзя, ошибку даст typecheck; ещё прямые вызовы `flag("lang_kk" …)` ловит
// `source-rules.test.ts`. Записи «!…» в labs киоска правило не требует — они безвредны, снять их можно SQL-ом (см. PR 2C-5).
// Модуль чистый (без server-only): им пользуются и служебные скрипты. `flagFor` — в ./source-flag.ts.
import type { FlagCtx } from "./flags/core";
import type { FlagName } from "./flags/registry";

/** Откуда семья: обычная (/start, приглашение), киоск АКНЦ или кабинет центра (смотрит на семьи киоска). */
export type FamilySource = "family" | "kiosk" | "center";

/** Флаги, которые правило по источнику может закрыть. Новое имя — ошибка типов, если его нет в реестре. */
export const SOURCE_GATED_FLAGS = ["lang_kk", "spoken_kk", "spoken_mixed", "lang_change", "tales_v2"] as const satisfies readonly FlagName[];
export type SourceGatedFlag = (typeof SOURCE_GATED_FLAGS)[number];

/** Что источник закрывает: киоск и центр — без казахского, смены языков и «Сказки 2.0». У обычной семьи закрыто ничего. */
const CLOSED: Record<FamilySource, readonly SourceGatedFlag[]> = {
  family: [],
  kiosk: SOURCE_GATED_FLAGS,
  center: SOURCE_GATED_FLAGS,
};

/** Что доступно семье по источнику (до флагов окружения и labs): `false` — закрыто источником. */
export function availableBySource(source: FamilySource): Record<SourceGatedFlag, boolean> {
  const closed = new Set<SourceGatedFlag>(CLOSED[source]);
  return Object.fromEntries(SOURCE_GATED_FLAGS.map((n) => [n, !closed.has(n)])) as Record<SourceGatedFlag, boolean>;
}

/** Закрыт ли флаг источником. Любой флаг вне пяти — открыт: его решает `flag()`. */
export function sourceAllows(name: FlagName, source: FamilySource): boolean {
  return !(CLOSED[source] as readonly FlagName[]).includes(name);
}

/** Контекст флага семьи: как `FlagCtx`, плюс источник (обязателен). */
export type SourceCtx = FlagCtx & { source: FamilySource };
