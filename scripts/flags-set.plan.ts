// П4: workflow flags-set — что станет с FLAGS_ON окружения (чистые функции, без сети; сеть — scripts/flags-set.ts).
// Вход: текущее значение FLAGS_ON, списки add / remove (через запятую), окружение. Выход: новое значение или отказ с причиной.
// Защиты: book_native_lang в FLAGS_ON не добавляется никогда (решение Данила, волна П); `*` в прод — отказ (всё сразу всем);
// неизвестное имя флага — отказ (опечатка не должна молча ничего не включить).
import { FLAG_NAMES, isFlagName } from "../lib/flags/registry";

export type FlagsTarget = "prod" | "staging";

/** Флаги, которые нельзя включить окружением ни в одном окружении (только семьям через labs). */
export const NEVER_IN_FLAGS_ON: readonly string[] = ["book_native_lang"];

export interface FlagsPlan {
  before: string | null;
  after: string | null;
  added: string[];
  removed: string[];
  /** Уже было включено / и так не было — ничего не меняем по этому имени */
  noop: string[];
  error: string | null;
  changed: boolean;
}

export const splitList = (raw: string | null | undefined): string[] =>
  [
    ...new Set(
      (raw ?? "")
        .split(/[\s,;]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];

/** Привести значение FLAGS_ON к виду для записи: без повторов, `*` первым, остальное по алфавиту. */
export function formatFlagsOn(names: readonly string[]): string {
  const set = [...new Set(names)];
  const star = set.includes("*");
  return [...(star ? ["*"] : []), ...set.filter((n) => n !== "*").sort()].join(",");
}

export function planFlags(input: { target: FlagsTarget; current: string | null | undefined; add?: string; remove?: string }): FlagsPlan {
  const before = input.current?.trim() ? input.current.trim() : null;
  const add = splitList(input.add);
  const remove = splitList(input.remove);
  const plan: FlagsPlan = { before, after: before, added: [], removed: [], noop: [], error: null, changed: false };
  const fail = (error: string): FlagsPlan => ({ ...plan, after: before, added: [], removed: [], error });

  if (!add.length && !remove.length) return fail("ничего не выбрано: заполните add и / или remove (имена флагов через запятую)");
  const both = add.filter((n) => remove.includes(n));
  if (both.length) return fail(`флаг и в add, и в remove: ${both.join(", ")}`);
  const never = add.filter((n) => NEVER_IN_FLAGS_ON.includes(n));
  if (never.length) return fail(`${never.join(", ")} в FLAGS_ON не добавляем никогда — только семьям (labs-set)`);
  if (add.includes("*") && input.target === "prod") return fail("«*» в прод не ставим — только имена флагов");
  const unknown = [...add, ...remove].filter((n) => n !== "*" && n !== "none" && !isFlagName(n));
  if (unknown.length) return fail(`нет такого флага: ${unknown.join(", ")} (имена — lib/flags/defs)`);
  if (add.includes("none") || remove.includes("none")) return fail("«none» — не флаг: снимите все флаги полем remove");

  const cur = splitList(before?.replace(/,/g, " ")).filter((n) => n !== "none");
  // «*» снимают вместе с заменой на список (remove: *, add: имена) — тогда добавленные имена уже не «внутри *»
  const star = cur.includes("*") && !remove.includes("*");
  if (star && remove.some((n) => n !== "*")) return fail("сейчас FLAGS_ON=* (включено всё): снять один флаг нельзя — сначала замените «*» списком (remove: *, add: нужные)");
  const next = new Set(cur);
  for (const n of add) {
    if (next.has(n) || (star && n !== "*")) plan.noop.push(n);
    else {
      next.add(n);
      plan.added.push(n);
    }
  }
  for (const n of remove) {
    if (!next.has(n)) plan.noop.push(n);
    else {
      next.delete(n);
      plan.removed.push(n);
    }
  }
  // защита ещё раз по итогу: если имя уже стояло руками — в новом значении его быть не должно
  const stale = [...next].filter((n) => NEVER_IN_FLAGS_ON.includes(n));
  if (stale.length) return fail(`в FLAGS_ON уже стоит ${stale.join(", ")} — так быть не должно: снимите его (remove) отдельным запуском`);
  plan.after = next.size ? formatFlagsOn([...next]) : input.target === "prod" ? null : "none";
  plan.changed = plan.added.length + plan.removed.length > 0;
  return plan;
}

/** Какие флаги /api/health должен показать в flags_on после выкладки (как lib/flags/core → envFlags + flagsOnEnv). */
export function expectedHealthFlags(value: string | null, target: FlagsTarget): string[] {
  const parts = splitList(value?.replace(/,/g, " "));
  if (!value || !parts.length) return target === "prod" ? [] : [...FLAG_NAMES].sort();
  if (parts.includes("*")) return [...FLAG_NAMES].sort();
  return parts.filter((n) => n !== "none" && isFlagName(n)).sort();
}

/** Строка Summary «было → стало». */
export function summaryMd(plan: FlagsPlan, o: { target: FlagsTarget; dryRun: boolean; health?: { ok: boolean; flags: string[] } | null; deployment?: string | null }): string {
  const v = (s: string | null) => (s === null ? "_не задано_" : `\`${s}\``);
  const head = plan.error ? `🔴 ${plan.error}` : o.dryRun ? "dry run — ничего не записано" : !plan.changed ? "без изменений" : o.health?.ok ? "🟢 включено, /api/health подтвердил" : "🟡 записано, но /api/health не подтвердил";
  const out = [`## flags-set · ${o.target} — ${head}`, "", "| | |", "| --- | --- |", `| FLAGS_ON было | ${v(plan.before)} |`, `| FLAGS_ON стало | ${v(plan.after)} |`];
  if (plan.added.length) out.push(`| Добавлено | ${plan.added.join(", ")} |`);
  if (plan.removed.length) out.push(`| Снято | ${plan.removed.join(", ")} |`);
  if (plan.noop.length) out.push(`| Без изменений (уже так) | ${plan.noop.join(", ")} |`);
  if (o.deployment) out.push(`| Выкладка | ${o.deployment} |`);
  if (o.health) out.push(`| /api/health → flags_on | ${o.health.flags.length} флаг(ов)${o.health.ok ? " — совпадает с ожиданием" : " — НЕ совпадает"} |`);
  out.push("");
  if (o.dryRun && !plan.error && plan.changed) out.push("Записать: тот же workflow с `dry_run: false` (прод — только по команде Данила).", "");
  return out.join("\n");
}
