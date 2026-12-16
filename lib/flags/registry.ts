// #223: реестр флагов функций. Один источник правды: имя флага = имя файла в lib/flags/defs, неизвестное имя — ошибка типов.
// Без server-only: реестр читают и сервер, и CI-проверка строки «Флаг:» в PR (scripts/flag-line.ts).
//
// Как завести флаг — docs/HANDOFF.md §3 «Флаги»: новый файл `lib/flags/defs/<имя>.ts` (описание, владелец, issue) →
// `npm run flags:gen` (пересобирает lib/flags/defs/index.ts) → `flag("<имя>", ctx)` в коде → `Флаг: <имя>` в PR.
// Общий список не правим: один флаг — один файл, поэтому параллельные PR не конфликтуют в реестре (Л2f).
// Выкатка: превью / staging (FLAGS_ON=*) → семьи из families.labs (/admin/families) → всем (PR «включить <имя>»:
// `everyone: true` в файле флага) → PR «убрать флаг» (удалить файл флага, `npm run flags:gen` и ветку `if` в коде).
// Чат 2C-7 (09.12): флаги v2+ (режимы «v1» / «v2» / «новая v2» / «новая v2+», пресеты) удалены вместе с ветками «выкл» —
// их поведение у всех без условия. Остались флаги языков (держит правило по источнику, lib/source-rules.ts), третий язык,
// регион, контур качества и бот.
import { DEFS } from "./defs";
import type { FlagInfo } from "./info";

export type { FlagInfo } from "./info";

export type FlagName = keyof typeof DEFS;

export const FLAGS: Readonly<Record<FlagName, FlagInfo>> = DEFS;

export const FLAG_NAMES = Object.keys(FLAGS) as FlagName[];

export function isFlagName(name: string): name is FlagName {
  return Object.prototype.hasOwnProperty.call(FLAGS, name);
}

export function flagInfo(name: FlagName): FlagInfo {
  return FLAGS[name];
}
