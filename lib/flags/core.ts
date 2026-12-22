// #223: чистая логика флагов — без process.env и без server-only, проверяется тестами.
import { FLAG_NAMES, FLAGS, isFlagName, type FlagName } from "./registry";
import type { FlagInfo } from "./info";
import type { VercelEnv } from "@/lib/env";

/** Контекст проверки: семья и её `families.labs`. Без labs флаг решается только окружением. */
export interface FlagCtx {
  familyId?: string | null;
  labs?: readonly string[] | null;
  /** Д6c: предпросмотр из подписанной cookie сотрудника (lib/flags/preview.ts). Учитываются только PREVIEW_FLAGS. */
  preview?: readonly string[] | null;
}

/** Д6c: что можно включить себе предпросмотром до включения всем. Остальное из cookie игнорируется. */
export const PREVIEW_FLAGS: readonly FlagName[] = ["design_v3"];

/** Что включено окружением (без семьи). `all` — `FLAGS_ON=*` или «по умолчанию все». */
export interface EnvFlags {
  all: boolean;
  names: ReadonlySet<string>;
  /** Откуда решение — для /admin/families и /api/health. */
  source: "FLAGS_ON" | "default";
  /** Р5а: флаги с пометкой `legal` открыты (не Production, либо задан ROD_LEGAL_OK). Не передано — закрыты. */
  legalOk?: boolean;
}

/** Р5а: ROD_LEGAL_OK — только явное «да». Пусто, «0», «false», опечатка — ответа юриста нет. */
export function legalYes(raw: string | undefined): boolean {
  return ["1", "true", "yes"].includes(raw?.trim().toLowerCase() ?? "");
}

/** #518: `FLAGS_ON=none` — окружением не включено ничего (и не имя флага: в реестр такое имя не заводить). */
export const FLAGS_NONE = "none";

/**
 * Окружение → включённые флаги.
 * - `FLAGS_ON` задан: список через запятую, `*` = все (в любом окружении, в том числе в Production).
 * - `FLAGS_ON` не задан: Production — ничего; Preview и локально / в тестах / в CI — все.
 *   Preview всё равно ставим явно `FLAGS_ON=*` в Vercel — так видно, что включено.
 * - `FLAGS_ON=none` (#518): ничего — как Production, но вне Production (второй прогон e2e «как в проде»,
 *   локально `FLAGS_ON=none npm run dev`). Выкатка по семьям (`labs`) работает как обычно. `none,*` = `*`.
 * - Флаги `v2plus` (чат 2A; после 2C-7 — только языки) включены всегда, окружение их не выключает. Отката `FLAGS_ON=v1`
 *   больше нет (2C-7): откат — revert PR / тег archive/v1-v2.
 */
export function envFlags(vercelEnv: VercelEnv, flagsOn: string | undefined, rodLegalOk?: string): EnvFlags {
  const legalOk = vercelEnv !== "production" || legalYes(rodLegalOk);
  const raw = flagsOn?.trim();
  if (raw === undefined || raw === "") {
    return { all: vercelEnv !== "production", names: new Set(), source: "default", legalOk };
  }
  const parts = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    all: parts.includes("*"),
    names: new Set(parts.filter((p) => p !== "*" && p !== FLAGS_NONE)),
    source: "FLAGS_ON",
    legalOk,
  };
}

/**
 * Чат P4: запись `"!имя"` в `families.labs` выключает флаг этой семье поверх окружения (кнопка «выключить семье» в
 * /admin/families). Флаги `everyone` не выключает; флаги `v2plus` — выключает. В labs есть и `"имя"`, и `"!имя"` — выключен.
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

/** Р5а: флаг закрыт до ответа юриста — ни окружение, ни семья его не включат. */
export function isLegalHold(name: FlagName, e: EnvFlags): boolean {
  const f: FlagInfo = FLAGS[name];
  return f.legal === true && e.legalOk !== true;
}

/**
 * Флаг `legal` в Production без ROD_LEGAL_OK выключен всегда, это проверяем первым (Р5а).
 * Включён ли флаг: всем (`everyone`) → предпросмотр сотрудника (`ctx.preview`) → выключен семье (`"!имя"` в labs) → `v2plus` (включён всем по умолчанию, в любом
 * окружении) → окружение (`FLAGS_ON` / по умолчанию) → семья (`labs`).
 */
export function isOn(name: FlagName, e: EnvFlags, ctx?: FlagCtx): boolean {
  if (isLegalHold(name, e)) return false;
  if (FLAGS[name].everyone) return true;
  // Д6c: предпросмотр только включает и только белый список; сильнее `"!имя"` семьи — это браузер самого сотрудника
  if (PREVIEW_FLAGS.includes(name) && ctx?.preview?.includes(name)) return true;
  if (isLabOff(ctx?.labs, name)) return false;
  if (FLAGS[name].v2plus) return true;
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
 * а у флага `v2plus` (включён всем по умолчанию) ещё и ставит запрет `"!имя"` — иначе он остался бы включён.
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
