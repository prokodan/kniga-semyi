// #355 (v2 Q4, docs/v2/QUALITY_LOOP.md §3.4, §5.5): PR quality/<пара>-<дата> закрыт → quality_proposals (staging) и бот.
// Запускает workflow eval на событии pull_request closed (только ветки quality/*): кто бы ни закрыл — кнопка «Одобрить» /
// «Отклонить» во вкладке «Изменения» или человек в GitHub — статус в базе сходится с PR:
//   слит      → approved;
//   закрыт    → rejected (причина — из админки, иначе «PR закрыт в GitHub без причины»); находки, что ещё «proposed»
//               у этого предложения, — снова в новые (#397).
// В $GITHUB_OUTPUT — notify=1, text, url: уведомление бота «✅ одобрено и слито» / «✖️ отклонено: причина».
import { appendFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { rejectedFindingsPatch } from "@/lib/quality/findings";
import { asPairEval, botDecisionText, changesUrl, pairOfBranch } from "@/lib/quality/proposal-eval";

const BRANCH = process.env.BRANCH ?? "";
const PR = Number(process.env.PR ?? "") || null;
const MERGED = process.env.MERGED === "true";
const SB = process.env.STAGING_SUPABASE_URL ?? "";
const KEY = process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY ?? "";
const STAGING_URL = process.env.STAGING_URL?.trim() || "https://kniga-semyi-git-staging-kniga-semyi-team.vercel.app";

function output(kv: Record<string, string>) {
  const f = process.env.GITHUB_OUTPUT;
  if (!f) return;
  for (const [k, v] of Object.entries(kv)) appendFileSync(f, `${k}<<__EOF__\n${v}\n__EOF__\n`);
}

async function main() {
  const pair = pairOfBranch(BRANCH);
  if (!pair) return console.log(`Ветка ${BRANCH || "—"} — не quality/*`);
  if (!SB || !KEY) return console.log("::warning::Нет секретов STAGING_SUPABASE_* — статус предложения не обновлён");
  const db = createClient(SB, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const cols = "id, status, reject_reason, eval_before, eval_after";
  let { data: rows, error } = await db.from("quality_proposals").select(cols).eq("branch", BRANCH).limit(1);
  if (!error && !rows?.length && PR) ({ data: rows, error } = await db.from("quality_proposals").select(cols).eq("pr_number", PR).limit(1));
  if (error) throw new Error(`quality_proposals: ${error.message}`);
  const row = rows?.[0] as { id: string; status: string; reject_reason: string | null; eval_before: unknown; eval_after: unknown } | undefined;
  if (!row) return console.log(`::warning::quality_proposals: строки для ветки ${BRANCH} нет в staging`);

  const status = MERGED ? "approved" : "rejected";
  const reason = MERGED ? null : row.reject_reason?.trim() || "PR закрыт в GitHub без причины";
  const patch: Record<string, unknown> = { status };
  if (!MERGED && !row.reject_reason?.trim()) patch.reject_reason = reason;
  if (row.status !== status || patch.reject_reason) {
    const { error: e2 } = await db.from("quality_proposals").update(patch).eq("id", row.id);
    if (e2) throw new Error(`quality_proposals ${row.id}: ${e2.message}`);
  }
  console.log(`quality_proposals ${row.id}: ${row.status} → ${status}`);
  // #397: закрыт без слияния — находки, что всё ещё «proposed» у этого предложения (PR закрыли в GitHub, не кнопками
  // «Отклонить»: те сами скрывают или возвращают), — снова в новые, чтобы их можно было предложить ещё раз.
  if (!MERGED) {
    const { data: back, error: e3 } = await db
      .from("quality_findings")
      .update(rejectedFindingsPatch("reopen"))
      .eq("proposal_id", row.id)
      .eq("status", "proposed")
      .select("id");
    if (e3) console.log(`::warning::quality_findings: ${e3.message}`);
    else if (back?.length) console.log(`Находок снова в новых: ${back.length}`);
  }
  output({
    notify: "1",
    text: botDecisionText({ pair, pr: PR, merged: MERGED, reason, before: asPairEval(row.eval_before), after: asPairEval(row.eval_after) }),
    url: changesUrl(STAGING_URL, row.id).replace("/admin/quality/changes?", "/admin/quality/history?"),
  });
}

main().catch((e: unknown) => {
  console.log(`::error::quality-pr-closed: ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 1;
});
