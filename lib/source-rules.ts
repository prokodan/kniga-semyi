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

/**
 * А2 (docs/v3/CENTERS.md §18): метка в families.labs книг АКНЦ после перехода центра на баланс. Она открывает «Сказку» и язык — их оплачивает
 * центр (§9) или семья. Распознавание казахской речи по-прежнему закрыто. Метку ставит только MoneyStore.startBalance и создание книги
 * АКНЦ; действует она, пока включён centers_v1 (lib/source-flag.ts): выключили — у киоска всё закрыто, как раньше.
 */
export const CENTER_EXTRAS_LAB = "center_extras";
export const CENTER_EXTRAS_FLAGS = ["lang_kk", "lang_change", "tales_v2"] as const satisfies readonly SourceGatedFlag[];

/** labs книги с меткой. Старые запреты киоска («!lang_kk» …) снимаем: с ними флаг остался бы выключен. */
export function withCenterExtras(labs: readonly string[] | null | undefined): string[] {
  const off = new Set<string>(CENTER_EXTRAS_FLAGS.map((n) => `!${n}`));
  return [...new Set([...(labs ?? []).filter((l) => !off.has(l)), CENTER_EXTRAS_LAB])].sort();
}

/** Открыто ли книге киоска меткой то, что закрывает источник. */
export const openedByCenter = (name: FlagName, ctx: SourceCtx): boolean =>
  ctx.source === "kiosk" && (CENTER_EXTRAS_FLAGS as readonly FlagName[]).includes(name) && Boolean(ctx.labs?.includes(CENTER_EXTRAS_LAB));

/** Контекст флага семьи: как `FlagCtx`, плюс источник (обязателен). */
export type SourceCtx = FlagCtx & { source: FamilySource };
