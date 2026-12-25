// [Р-Ф1] Уборка библиотеки озвучки на staging: у фразы остаётся один лучший дубль, остальные файлы убираются — staging и прод
// вместе живут на бесплатном тарифе хранилища. Здесь — метка «убран» и правила, общие для сервера и скрипта (чистые функции).
// Метка без миграции: status = failed, error = "pruned". Строка библиотеки по-прежнему помнит три хэша, играющий дубль считается
// тем же кодом (best-take.ts: не готовый дубль всегда хуже готового), а повторный запуск озвучки убранные дубли не синтезирует.
// Само удаление — только scripts/voice-prune.ts из workflow voice-library и только для staging: в приложении его нет.
import { passedCheck } from "./check";
import type { ClipRow } from "./store-types";

export const PRUNED = "pruned";

type Marks = Pick<ClipRow, "status"> & { error?: string | null; check_status?: string | null };

/** Дубль убран уборкой staging: файла нет, синтезировать его заново не нужно. */
export const isPruned = (c: { status?: string | null; error?: string | null } | null | undefined): boolean => c?.status === "failed" && c.error === PRUNED;

/**
 * Фраза убрана до одного дубля: хотя бы один дубль убран, и остался готовый чистый. Тогда остальные места (и те, где дубля не было
 * вовсе) считаются сделанными. Остался без чистого дубля — правило не действует: озвучка делает недостающие дубли как раньше.
 */
export const isTidied = (lang: string | null | undefined, takes: readonly (Marks | null | undefined)[]): boolean =>
  takes.some((c) => isPruned(c)) && takes.some((c) => c?.status === "ready" && passedCheck(lang, c));
