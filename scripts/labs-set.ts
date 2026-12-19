// П4: workflow labs-set — включить / выключить флаги ОДНОЙ семье (families.labs) по короткому id. По умолчанию dry run:
// только чтение и «было → стало». Запись — dry_run=false; в прод запускают «мозги» только после «подтверждаю» Данила.
// add:    «имя» — включить семье (снимает и запрет «!имя», как кнопка в /admin/families); «!имя» — выключить поверх окружения.
// remove: «имя» или «!имя» — убрать эту запись из labs (флаг снова решают окружение и прочие записи).
// В лог и Summary — только короткий id семьи и имена флагов (приватность №1). Неизвестное имя — отказ.
//   LABS_DB_URL LABS_TARGET=prod|staging LABS_FAMILY=<8+ hex или uuid> LABS_ADD=a,!b LABS_REMOVE=c [LABS_APPLY=1] npx tsx scripts/labs-set.ts
import { appendFileSync, writeFileSync } from "node:fs";
import { isFlagName } from "../lib/flags/registry";
import { LAB_OFF, toggleLab } from "../lib/flags/core";
import { splitList } from "./flags-set.plan";

export interface LabsPlan {
  before: string[];
  after: string[];
  added: string[];
  removed: string[];
  noop: string[];
  error: string | null;
  changed: boolean;
}

const known = (entry: string) => isFlagName(entry.startsWith(LAB_OFF) ? entry.slice(LAB_OFF.length) : entry);

/** Короткий id семьи: 8–36 символов uuid (hex и дефисы). Возвращает префикс в нижнем регистре или null. */
export function familyPrefix(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim().toLowerCase();
  return /^[0-9a-f]{8}(?:[0-9a-f-]{0,28})$/.test(s) ? s : null;
}

export function planLabs(current: readonly string[], addRaw?: string, removeRaw?: string): LabsPlan {
  const before = [...current].sort();
  const add = splitList(addRaw);
  const remove = splitList(removeRaw);
  const plan: LabsPlan = { before, after: before, added: [], removed: [], noop: [], error: null, changed: false };
  if (!add.length && !remove.length) return { ...plan, error: "ничего не выбрано: заполните add и / или remove" };
  const bad = [...add, ...remove].filter((e) => !known(e));
  if (bad.length) return { ...plan, error: `нет такого флага: ${bad.join(", ")} (имена — lib/flags/defs; выключить семье — «!имя»)` };
  const both = add.filter((n) => remove.includes(n));
  if (both.length) return { ...plan, error: `запись и в add, и в remove: ${both.join(", ")}` };
  let labs = [...current];
  for (const e of add) {
    const next = e.startsWith(LAB_OFF) ? [...new Set([...labs.filter((x) => x !== e.slice(LAB_OFF.length)), e])] : toggleLab(labs, e as never, true);
    if (JSON.stringify([...next].sort()) === JSON.stringify([...labs].sort())) plan.noop.push(e);
    else plan.added.push(e);
    labs = next;
  }
  for (const e of remove) {
    if (!labs.includes(e)) plan.noop.push(e);
    else {
      labs = labs.filter((x) => x !== e);
      plan.removed.push(e);
    }
  }
  plan.after = [...new Set(labs)].sort();
  plan.changed = JSON.stringify(plan.after) !== JSON.stringify(before);
  return plan;
}

export function labsSummary(plan: LabsPlan, o: { target: string; family: string; dryRun: boolean; written?: boolean }): string {
  const v = (xs: string[]) => (xs.length ? `\`${xs.join(", ")}\`` : "_пусто_");
  const head = plan.error ? `🔴 ${plan.error}` : o.dryRun ? "dry run — ничего не записано" : !plan.changed ? "без изменений" : o.written ? "🟢 записано" : "🔴 не записано";
  const out = [`## labs-set · ${o.target} · семья ${o.family} — ${head}`, "", "| | |", "| --- | --- |", `| labs было | ${v(plan.before)} |`, `| labs стало | ${v(plan.after)} |`];
  if (plan.added.length) out.push(`| Добавлено | ${plan.added.join(", ")} |`);
  if (plan.removed.length) out.push(`| Убрано | ${plan.removed.join(", ")} |`);
  if (plan.noop.length) out.push(`| Без изменений (уже так) | ${plan.noop.join(", ")} |`);
  out.push("");
  if (o.dryRun && plan.changed && !plan.error) out.push("Записать: тот же workflow с `dry_run: false` (прод — только после «подтверждаю» Данила).", "");
  return out.join("\n");
}

async function main() {
  const out = (md: string, fail?: string) => {
    console.log(`\n${md}`);
    writeFileSync("labs-set.md", md);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
    if (fail) {
      console.error(`::error::${fail}`);
      process.exit(1);
    }
  };
  const target = process.env.LABS_TARGET === "prod" ? "prod" : "staging";
  const prefix = familyPrefix(process.env.LABS_FAMILY);
  if (!prefix) return out(`## labs-set — 🔴 короткий id семьи: 8+ символов uuid (hex)\n`, "нет короткого id семьи");
  const short = prefix.slice(0, 8);
  const url = process.env.LABS_DB_URL;
  if (!url) return out(`## labs-set — 🔴 нет секрета базы (${target})\n`, "нет секрета базы");
  const apply = process.env.LABS_APPLY === "1";
  const { Client } = await import("pg");
  const db = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  await db.connect();
  try {
    const found = await db.query<{ id: string; labs: string[] | null }>("select id, labs from public.families where id::text like $1 || '%' order by id limit 2", [prefix]);
    if (found.rows.length !== 1) return out(`## labs-set · ${target} — 🔴 семья ${short}: ${found.rows.length ? "id подходит нескольким семьям — дайте длиннее" : "не найдена"}\n`, "семья не найдена однозначно");
    const fam = found.rows[0]!;
    const plan = planLabs(fam.labs ?? [], process.env.LABS_ADD, process.env.LABS_REMOVE);
    if (plan.error || !apply || !plan.changed) return out(labsSummary(plan, { target, family: short, dryRun: !apply }), plan.error ?? undefined);
    // запись только если labs не поменяли между чтением и записью (кнопка в админке в ту же секунду)
    const upd = await db.query("update public.families set labs = $2 where id = $1 and labs is not distinct from $3", [fam.id, plan.after, fam.labs]);
    const written = upd.rowCount === 1;
    return out(labsSummary(plan, { target, family: short, dryRun: false, written }), written ? undefined : "labs поменялись во время записи — запустите ещё раз");
  } finally {
    await db.end();
  }
}

if (process.argv[1]?.endsWith("labs-set.ts")) {
  main().catch((e) => {
    console.error(`::error::${(e as Error).message.slice(0, 200)}`);
    process.exit(1);
  });
}
