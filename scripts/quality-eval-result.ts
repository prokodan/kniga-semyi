// #355 (v2 Q4, docs/v2/QUALITY_LOOP.md §5.4–5.5): результат eval на PR quality/<пара>-<дата> → quality_proposals (staging).
// Запускает workflow eval после прогона «после» (только для веток quality/*):
//   $OUT/before.json, $OUT/report.json (scripts/eval.ts --json), $OUT/golden.json (--golden-json) →
//   PairEval «до» и «после» (lib/quality/proposal-eval.ts) → quality_proposals.eval_before / eval_after, статус → ready;
//   блок «Контур качества» в конец $OUT/comment.md (его потом публикует шаг «Комментарий в PR»);
//   в $GITHUB_OUTPUT — notify=1, text, url: уведомление бота «Пара ru→kk: предложение по N отзывам, eval: …».
// База — только staging (секреты STAGING_SUPABASE_*), как у quality-propose. Нет секретов / строки — блок честно пишет, что
// в админку не записано, и шаг не падает (eval сам по себе — главное). В лог — id, пара, числа; ключей нет.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { EvalSummary } from "@/eval/quality";
import type { GoldenPairResult } from "@/eval/reviews/golden-check";
import { asPairEval, botReadyText, changesUrl, goldenSummaryOf, pairEvalOf, pairOfBranch, prCommentBlock, type PairEval } from "@/lib/quality/proposal-eval";

const OUT = process.env.OUT ?? "eval-out";
const BRANCH = process.env.BRANCH ?? "";
const PR = Number(process.env.PR ?? "") || null;
const HEAD_SHA = process.env.HEAD_SHA?.trim() || null;
const RUN_URL = process.env.RUN_URL?.trim() || null;
const SB = process.env.STAGING_SUPABASE_URL ?? "";
const KEY = process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY ?? "";
const STAGING_URL = process.env.STAGING_URL?.trim() || "https://kniga-semyi-git-staging-kniga-semyi-team.vercel.app";

function readJson<T>(f: string): T | null {
  const p = path.join(OUT, f);
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, "utf8")) as T;
  } catch {
    return null;
  }
}

function output(kv: Record<string, string>) {
  const f = process.env.GITHUB_OUTPUT;
  if (!f) return;
  for (const [k, v] of Object.entries(kv)) appendFileSync(f, `${k}<<__EOF__\n${v}\n__EOF__\n`);
}

async function main() {
  const pair = pairOfBranch(BRANCH);
  if (!pair) {
    console.log(`Ветка ${BRANCH || "—"} — не quality/<пара>-<дата>, нечего записывать.`);
    return;
  }
  const report = readJson<EvalSummary>("report.json");
  if (!report) {
    console.log("Нет report.json — eval не досчитал, в quality_proposals не пишем.");
    return;
  }
  const beforeSummary = readJson<EvalSummary>("before.json");
  const golden = readJson<{ real: boolean; results: GoldenPairResult[] }>("golden.json");
  const g = golden?.results.find((r) => r.pair === pair);
  const after = pairEvalOf(report, pair, {
    golden: g ? goldenSummaryOf(g.verdicts, g.skipped) : null,
    headSha: HEAD_SHA,
    runUrl: RUN_URL,
    label: PR ? `PR #${PR}` : report.label,
  });
  const before: PairEval | null = beforeSummary ? pairEvalOf(beforeSummary, pair, { label: beforeSummary.label || "main" }) : null;
  console.log(
    `Пара ${pair}: смысл ${before?.meaning ?? "—"} → ${after.meaning ?? "—"}, флажков ${before?.check_flags ?? "—"} → ${after.check_flags ?? "—"}, ` +
      `золотой набор ${after.golden ? `лучше ${after.golden.closer} / хуже ${after.golden.farther}` : "—"}${after.mock ? " (mock)" : ""}`,
  );

  const comment = path.join(OUT, "comment.md");
  let proposalId: string | null = null;
  let notify = false;
  let reviews = 0;
  if (!SB || !KEY) {
    console.log("::warning::Нет секретов STAGING_SUPABASE_URL / STAGING_SUPABASE_SERVICE_ROLE_KEY — «до / после» в quality_proposals не записано");
  } else {
    const db = createClient(SB, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    let { data: rows, error } = await db.from("quality_proposals").select("id, status, findings, eval_after").eq("branch", BRANCH).limit(1);
    if (!error && !rows?.length && PR) ({ data: rows, error } = await db.from("quality_proposals").select("id, status, findings, eval_after").eq("pr_number", PR).limit(1));
    if (error) console.log(`::warning::quality_proposals: ${error.message}`);
    const row = rows?.[0] as { id: string; status: string; findings: string[]; eval_after: unknown } | undefined;
    if (row) {
      proposalId = row.id;
      const open = ["draft", "eval", "ready"].includes(row.status);
      const patch: Record<string, unknown> = { eval_before: before, eval_after: after };
      if (open) patch.status = "ready";
      const { error: e2 } = await db.from("quality_proposals").update(patch).eq("id", row.id);
      if (e2) {
        console.log(`::warning::quality_proposals ${row.id}: ${e2.message}`);
        proposalId = null;
      } else {
        console.log(`quality_proposals ${row.id}: ${row.status} → ${open ? "ready" : row.status}`);
        // уведомляем о новом результате (первый или для нового коммита), не о повторе того же
        const prev = asPairEval(row.eval_after);
        notify = open && (!prev || prev.head_sha !== after.head_sha);
      }
      if (row.findings?.length) {
        const { data: fs } = await db.from("quality_findings").select("feedback_ids, count").in("id", row.findings);
        const ids = new Set<string>();
        let counted = 0;
        for (const f of (fs ?? []) as { feedback_ids: string[] | null; count: number }[]) {
          if (f.feedback_ids?.length) for (const id of f.feedback_ids) ids.add(id);
          else counted += f.count ?? 1;
        }
        reviews = ids.size + counted || row.findings.length;
      }
    } else {
      console.log(`::warning::quality_proposals: строки для ветки ${BRANCH} (PR #${PR ?? "—"}) нет в staging`);
    }
  }

  const url = proposalId ? changesUrl(STAGING_URL, proposalId) : null;
  if (existsSync(comment)) appendFileSync(comment, prCommentBlock({ before, after, proposalId, url }), "utf8");
  if (notify && url) output({ notify: "1", text: botReadyText({ pair, reviews, before, after }), url });
}

main().catch((e: unknown) => {
  // не роняем eval: результат прогона уже в комментарии и артефакте
  console.log(`::warning::quality-eval-result: ${e instanceof Error ? e.message : String(e)}`);
});
