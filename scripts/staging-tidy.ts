// [Р-Ф1] Тестовые семьи staging: пометить свои книги и удалить помеченные старше семи дней (правила — scripts/staging-tidy.plan.ts).
// Запускают workflow staging-tidy (раз в сутки) и osmotr (пометить книги живого прогона). Прод закрыт до первого запроса:
// assertStaging и assertStagingDb. Удаляет scripts/delete-families.ts — со своими проверками, вместе с файлами и ключом семьи.
// В лог — короткие номера и числа, без имён и ссылок.
//   TIDY_TARGET=staging STG_SB_URL STG_SB_KEY PROD_SB_URL STG_DB_URL [TIDY_APPLY=1] npx tsx scripts/staging-tidy.ts
//   … TIDY_MARK=<номера через запятую> | TIDY_OSMOTR=<папка с отчётами осмотра> npx tsx scripts/staging-tidy.ts
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { confirmPhrase } from "../lib/db/family-delete/plan";
import { StagingTidyDb } from "../lib/db/scripts/staging-tidy";
import { KEEP_DAYS, MARK_DAYS, osmotrBooks, planFamilies, planMark } from "./staging-tidy.plan";
import { assertStaging, assertStagingDb, PruneRefused } from "./voice-prune.plan";

const out = (md: string) => {
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
};

const reports = (dir: string): unknown[] =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((f) => path.basename(f) === "steps.json")
        .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")) as unknown)
    : [];

async function main() {
  const e = process.env;
  assertStaging({ target: e.TIDY_TARGET, stagingUrl: e.STG_SB_URL, prodUrl: e.PROD_SB_URL, stagingKey: e.STG_SB_KEY });
  if (!e.STG_SB_KEY) throw new PruneRefused("нет ключа staging");
  const db = new StagingTidyDb(createClient(e.STG_SB_URL!, e.STG_SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } }));
  const now = Date.now();

  const wanted = [...(e.TIDY_MARK ?? "").split(/[\s,]+/).filter(Boolean), ...(e.TIDY_OSMOTR ? osmotrBooks(reports(e.TIDY_OSMOTR)) : [])];
  if (wanted.length || e.TIDY_OSMOTR) {
    const plan = planMark(wanted, await db.families(), now);
    let failed = plan.refused.length;
    for (const m of plan.mark) {
      const ok = await db.mark(m.id, m.labs, new Date(now - MARK_DAYS * 86_400_000).toISOString());
      if (!ok) failed++;
      out(`- книга \`${m.id.slice(0, 8)}\`: ${ok ? `помечена тестовой, удалится через ${KEEP_DAYS} дней после создания` : "пометить не вышло"}`);
    }
    for (const r of plan.refused) out(`- \`${r.prefix}\` не помечена: ${r.why}`);
    if (!plan.mark.length && !failed) out("Новых тестовых книг нет.");
    if (failed) throw new Error("помечены не все книги");
    return;
  }

  const plan = planFamilies(await db.families(), now);
  out(`### Тестовые семьи staging\n\n- **Удалить сейчас:** ${plan.remove.length}\n- **Ждут ${KEEP_DAYS} дней:** ${plan.young}\n- **Отложено до завтра:** ${plan.left}\n- **Без метки, не трогаем:** ${plan.unmarked}\n`);
  if (!plan.remove.length || e.TIDY_APPLY !== "1") return;
  assertStagingDb(e.STG_DB_URL);
  const res = spawnSync("npx", ["tsx", "scripts/delete-families.ts"], {
    stdio: "inherit",
    env: {
      ...e,
      DELETE_TARGET: "staging",
      NEXT_PUBLIC_SUPABASE_URL: e.STG_SB_URL,
      SUPABASE_SERVICE_ROLE_KEY: e.STG_SB_KEY,
      DELETE_DB_URL: e.STG_DB_URL,
      DELETE_FAMILIES: plan.remove.join(","),
      DELETE_APPLY: "1",
      DELETE_CONFIRM: confirmPhrase(plan.remove.length),
      DELETE_INCLUDE_DEMO: "0",
    },
  });
  if (res.status !== 0) throw new Error("удалены не все тестовые семьи: смотрите таблицу выше");
}

main().catch((e) => {
  const why = (e as Error).message;
  console.error(`::error::${why}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `**Уборка семей не выполнена:** ${why}\n`);
  process.exit(1);
});
