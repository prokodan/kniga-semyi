// #223: чистая логика флагов — без process.env и без server-only, проверяется тестами.
import { FLAG_NAMES, FLAGS, isFlagName, type FlagName } from "./registry";
import type { VercelEnv } from "@/lib/env";

/** Контекст проверки: семья и её `families.labs`. Без labs флаг решается только окружением. */
export interface FlagCtx {
  familyId?: string | null;
  labs?: readonly string[] | null;
}

/** Что включено окружением (без семьи). `all` — `FLAGS_ON=*` или «по умолчанию все». */
export interface EnvFlags {
  all: boolean;
  names: ReadonlySet<string>;
  /** Чат 2A: `FLAGS_ON` содержит `v1` — откат: флаги v2+ (`v2plus`) не включены по умолчанию, как до 07.12. */
  v1?: boolean;
  /** Откуда решение — для /admin/families и /api/health. */
  source: "FLAGS_ON" | "default";
}

/** #518: `FLAGS_ON=none` — окружением не включено ничего (и не имя флага: в реестр такое имя не заводить). */
export const FLAGS_NONE = "none";

/**
 * Чат 2A (07.12): `FLAGS_ON=v1` — откат без выкладки: флаги версии v2+ (`v2plus` в реестре) перестают быть включёнными
 * по умолчанию — Production как до 07.12 (семьи со снимком labs v2+ — по-прежнему v2+). Сочетается: `v1,bot_v2`. Не имя
 * флага: в реестр такое имя не заводить. Тестам — «флаг выключен, как в Production до 2A».
 */
export const FLAGS_V1 = "v1";

/**
 * Окружение → включённые флаги.
 * - `FLAGS_ON` задан: список через запятую, `*` = все (в любом окружении, в том числе в Production).
 * - `FLAGS_ON` не задан: Production — ничего; Preview и локально / в тестах / в CI — все.
 *   Preview всё равно ставим явно `FLAGS_ON=*` в Vercel — так видно, что включено.
 * - `FLAGS_ON=none` (#518): ничего — как Production, но вне Production (второй прогон e2e «как в проде»,
 *   локально `FLAGS_ON=none npm run dev`). Выкатка по семьям (`labs`) работает как обычно. `none,*` = `*`.
 * - Чат 2A: флаги v2+ (`v2plus`) включены всегда, окружение их не выключает; `FLAGS_ON=v1` — откат (см. FLAGS_V1).
 */
export function envFlags(vercelEnv: VercelEnv, flagsOn: string | undefined): EnvFlags {
  const raw = flagsOn?.trim();
  if (raw === undefined || raw === "") {
    return { all: vercelEnv !== "production", names: new Set(), source: "default" };
  }
  const parts = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const v1 = parts.includes(FLAGS_V1);
  return {
    all: parts.includes("*"),
    names: new Set(parts.filter((p) => p !== "*" && p !== FLAGS_NONE && p !== FLAGS_V1)),
    source: "FLAGS_ON",
    ...(v1 ? { v1 } : {}),
  };
}

/**
 * Чат P4: запись `"!имя"` в `families.labs` выключает флаг этой семье поверх окружения — так на staging (окружение
 * включает все флаги) семью можно держать на v1 или «старой v2» (режимы — ./presets.ts). Флаги `everyone` не выключает;
 * флаги версии v2+ (`v2plus`, чат 2A) — выключает: так семьи со старым снимком режима ведут себя как раньше.
 * В labs есть и `"имя"`, и `"!имя"` — выключен. Нет записей с «!» — всё решается как раньше.
 */
export const LAB_OFF = "!";

/** Запись labs, которая выключает флаг семье: `"!имя"`. */
export function offLab(name: FlagName): string {
  return `${LAB_OFF}${name}`;
}

/** Выключен ли флаг семье записью `"!имя"` в labs. */
export function isLabOff(labs: readonly string[] | null | undefined, name: FlagName): boolean {
  return Boolean(labs?.includes(offLab(name)));
}

/**
 * Включён ли флаг: всем (`everyone`) → выключен семье (`"!имя"` в labs) → флаг версии v2+ (`v2plus`, чат 2A — включён
 * всем по умолчанию, в любом окружении) → окружение (`FLAGS_ON` / по умолчанию) → семья (`labs`).
 */
export function isOn(name: FlagName, e: EnvFlags, ctx?: FlagCtx): boolean {
  if (FLAGS[name].everyone) return true;
  if (isLabOff(ctx?.labs, name)) return false;
  if (FLAGS[name].v2plus && !e.v1) return true;
  if (e.all || e.names.has(name)) return true;
  return Boolean(ctx?.labs?.includes(name));
}

/** Имена флагов, включённых окружением (без учёта семей) — для /api/health. */
export function flagsOnEnv(e: EnvFlags): FlagName[] {
  return FLAG_NAMES.filter((n) => isOn(n, e));
}

/** Все флаги со значением для семьи — чтобы передать в клиентский компонент пропсом. */
export function valuesFor(e: EnvFlags, ctx?: FlagCtx): Record<FlagName, boolean> {
  return Object.fromEntries(FLAG_NAMES.map((n) => [n, isOn(n, e, ctx)])) as Record<FlagName, boolean>;
}

/** labs семьи без мусора: только известные имена, без повторов, по алфавиту. */
export function cleanLabs(labs: readonly string[] | null | undefined): FlagName[] {
  return [...new Set((labs ?? []).filter(isFlagName))].sort();
}

/**
 * Включить / выключить флаг семье: новый массив labs (неизвестные имена сохраняем — их мог завести другой PR).
 * Включение снимает и запрет `"!имя"` (иначе кнопка «включить семье» ничего бы не меняла); выключение убирает `"имя"`,
 * а у флага v2+ (`v2plus`, чат 2A — включён всем по умолчанию) ещё и ставит запрет `"!имя"` — иначе он остался бы включён.
 */
export function toggleLab(labs: readonly string[] | null | undefined, name: FlagName, on: boolean): string[] {
  const set = new Set(labs ?? []);
  if (on) {
    set.add(name);
    set.delete(offLab(name));
  } else {
    set.delete(name);
    if (FLAGS[name].v2plus) set.add(offLab(name));
  }
  return [...set].sort();
}

/** Снять запрет `"!имя"` у семьи: флаг снова решают окружение и `"имя"` в labs. */
export function clearLabOff(labs: readonly string[] | null | undefined, name: FlagName): string[] {
  const set = new Set(labs ?? []);
  set.delete(offLab(name));
  return [...set].sort();
}
