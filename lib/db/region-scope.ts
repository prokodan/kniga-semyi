import "server-only";
// А2г-2 (#980): регион данных семьи ТЕКУЩЕГО запроса — откуда селекторы областей (lib/db/<область>/index.ts), хранилище
// и прямые вызовы ручек берут базу: sqlFor(area, familyRegion()), getDbOrNullFor(familyRegion()), objectStoreFor(…).
//
// Кто ставит регион:
//   - вход по ссылке семьи — lib/db/access.ts (getFamilyStore().getFamilyByToken, familyIdByToken …): token_index → регион;
//   - вход по id семьи (служебный токен, kick) — family_index → регион (familyMatchesToken);
//   - создание семьи — регион новой семьи (region_defaults по стране) до записи строк;
//   - фон и тесты — явно, runInRegion(region, fn).
// Флаг regions_v1 выключен — регион никто не ставит, familyRegion() = eu: поведение прежнее.
//
// Как держится. Область — изменяемая «коробка» в AsyncLocalStorage. openRegionScope() зовётся СИНХРОННО в начале входа
// (getFamilyStore() — синхронная функция; функции access.ts — первой строкой): если коробки ещё нет, enterWith кладёт новую
// в контекст ВЫЗЫВАЮЩЕГО кода (синхронная часть вызова идёт в его контексте) — дальнейший код ручки после await её видит,
// и в модели async_hooks, и в AsyncContextFrame (Node 24). Регион пишется в коробку позже, после поиска в индексе, — это
// изменение объекта, его видит всякий, кто держит коробку. Запросы не смешиваются: у каждого запроса Next свой контекст.
// Одна ручка — одна семья; если ручка трогает вторую семью (ссылка плательщика в POST /api/families), последний поиск
// переставляет регион — такие места ставят регион явно (setFamilyRegion / runInRegion).
import { AsyncLocalStorage } from "node:async_hooks";
import { DEFAULT_DATA_REGION, isRegionId } from "@/lib/regions";

interface RegionBox {
  region: string | null;
}

const als = new AsyncLocalStorage<RegionBox>();

/** Регион семьи этого запроса; не известен — eu (до флага regions_v1 и без семьи — всегда eu). */
export function familyRegion(): string {
  return als.getStore()?.region ?? DEFAULT_DATA_REGION;
}

/** Есть ли у запроса уже найденный регион семьи (для проверок и тестов). */
export function hasFamilyRegion(): boolean {
  return Boolean(als.getStore()?.region);
}

/** Коробка области запроса: есть — она, нет — новая в контексте вызывающего. Звать СИНХРОННО, до первого await входа. */
export function openRegionScope(): RegionBox {
  const cur = als.getStore();
  if (cur) return cur;
  const box: RegionBox = { region: null };
  als.enterWith(box);
  return box;
}

/** Поставить регион семьи запроса. Неизвестный реестру id — не ставится (останется прежний / eu). */
export function setFamilyRegion(region: string | null | undefined, box: RegionBox = openRegionScope()): void {
  if (isRegionId(region)) box.region = region;
}

/** Выполнить fn в своей области с регионом region (фон, создание семьи, тесты). Внешняя область не меняется. */
export function runInRegion<T>(region: string | null | undefined, fn: () => T): T {
  return als.run({ region: isRegionId(region) ? region : null }, fn);
}

/** Только тесты: выполнить fn вне любой области — как новый запрос, где регион ещё никто не ставил. */
export function outsideRegionScopeForTests<T>(fn: () => T): T {
  return als.exit(fn);
}
