// #355 (docs/v2/QUALITY_LOOP.md §3.5): вкладка «История» — что меняли (файлы PR), по каким отзывам (находки и число
// отзывов) и как изменились метрики eval пары (было → стало), с решением: одобрено и слито / отклонено с причиной.
// Сверху — итог по парам: сколько одобрено / отклонено и смысл после последнего одобренного.
import Link from "next/link";
import { Badge, Card, Notice, Section, fmtTime } from "@/components/admin/ui";
import { COMPONENT_RU, PROPOSAL_RU, type QualityProposal } from "@/lib/quality/findings";
import { asPairEval } from "@/lib/quality/proposal-eval";
import { PAIR_RU, QUALITY_PAIRS, isQualityPair, type QualityPair } from "@/lib/quality/types";
import { EvalTable, evalBrief } from "../changes/_lib/EvalTable";
import { loadProposals, reviewsOf, type FindingBrief } from "../changes/_lib/store";

export const dynamic = "force-dynamic";

type Search = Promise<{ pair?: string; id?: string }>;

const DONE = ["approved", "rejected"];

function Row({ p, findings, open }: { p: QualityProposal; findings: Map<string, FindingBrief>; open: boolean }) {
  const before = asPairEval(p.eval_before);
  const after = asPairEval(p.eval_after);
  const fs = (p.findings ?? []).map((id) => findings.get(id)).filter((f): f is FindingBrief => Boolean(f));
  const reviews = reviewsOf(p, findings);
  return (
    <li id={`p-${p.id.slice(0, 8)}`} className="flex flex-col gap-2 border-t border-line pt-3" data-testid="history-row" data-status={p.status}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={p.status === "approved" ? "ok" : "off"}>{PROPOSAL_RU[p.status as keyof typeof PROPOSAL_RU] ?? p.status}</Badge>
        <b>{isQualityPair(p.pair) ? PAIR_RU[p.pair] : p.pair}</b>
        {p.pr_url ? (
          <a href={p.pr_url} className="text-sm underline">
            PR #{p.pr_number}
          </a>
        ) : null}
        <span className="text-xs text-muted">решено {fmtTime(p.updated_at)}</span>
      </div>
      <p className="text-sm">
        <span className="text-muted">Что меняли: </span>
        {p.files.length ? p.files.join(", ") : "—"}
        {p.components.length ? <span className="text-muted"> ({p.components.map((c) => COMPONENT_RU[c as keyof typeof COMPONENT_RU] ?? c).join(", ")})</span> : null}
      </p>
      <p className="text-sm">
        <span className="text-muted">По отзывам: </span>
        {reviews || "—"} · находки: {fs.length ? fs.map((f) => `${f.summary} (×${f.count})`).join(" · ") : `${p.findings.length}`}
      </p>
      <p className="text-sm" data-testid="history-metrics">
        <span className="text-muted">Метрики: </span>
        {evalBrief(before, after)}
      </p>
      {p.status === "rejected" && p.reject_reason ? <p className="text-sm text-ink-soft">Причина: {p.reject_reason}</p> : null}
      {open ? (
        <EvalTable before={before} after={after} />
      ) : after ? (
        <Link href={`/admin/quality/history?${new URLSearchParams({ ...(isQualityPair(p.pair) ? { pair: p.pair } : {}), id: p.id })}#p-${p.id.slice(0, 8)}`} className="text-sm underline">
          Было / стало подробно
        </Link>
      ) : null}
    </li>
  );
}

export default async function QualityHistoryPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const pair: QualityPair | undefined = isQualityPair(sp.pair) ? sp.pair : undefined;
  let proposals: QualityProposal[] = [];
  let findings = new Map<string, FindingBrief>();
  let failed = false;
  try {
    ({ proposals, findings } = await loadProposals({ pair, statuses: DONE, limit: 50 }));
  } catch (e) {
    failed = true;
    console.error("[admin/quality/history]", e instanceof Error ? e.message : e);
  }
  proposals.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const href = (p?: QualityPair) => (p ? `/admin/quality/history?pair=${p}` : "/admin/quality/history");
  const byPair = QUALITY_PAIRS.map((q) => {
    const mine = proposals.filter((p) => p.pair === q);
    const lastOk = mine.find((p) => p.status === "approved");
    return { pair: q, approved: mine.filter((p) => p.status === "approved").length, rejected: mine.filter((p) => p.status === "rejected").length, meaning: asPairEval(lastOk?.eval_after)?.meaning ?? null };
  }).filter((x) => x.approved + x.rejected > 0);

  return (
    <div className="flex flex-col gap-4" data-testid="quality-history">
      {failed ? <Notice tone="err">Не удалось прочитать историю. Прошла ли миграция #354 (workflow migrate)?</Notice> : null}
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Языковая пара">
        {[undefined, ...QUALITY_PAIRS].map((p) => (
          <Link
            key={p ?? "all"}
            href={href(p)}
            aria-current={p === pair ? "page" : undefined}
            className={`flex min-h-12 items-center rounded-button border px-4 ${p === pair ? "border-jade bg-paper font-medium text-jade" : "border-line bg-paper"}`}
          >
            {p ? PAIR_RU[p] : "Все пары"}
          </Link>
        ))}
      </nav>
      <Section title="История" hint="Решённые предложения правок: что меняли, по каким отзывам, как изменились метрики eval пары. Открытые — во вкладке «Изменения».">
        {byPair.length ? (
          <ul className="flex flex-col gap-1 text-sm" data-testid="history-pairs">
            {byPair.map((x) => (
              <li key={x.pair}>
                <b>{PAIR_RU[x.pair]}</b>: одобрено {x.approved}, отклонено {x.rejected}
                {x.meaning !== null ? ` · смысл после последнего одобренного ${x.meaning.toFixed(1)}` : ""}
              </li>
            ))}
          </ul>
        ) : !failed ? (
          <p className="text-sm text-muted">Пока ничего не решали — первые записи появятся после «Одобрить» или «Отклонить».</p>
        ) : null}
      </Section>
      {proposals.length ? (
        <Card>
          <ul className="flex flex-col gap-3">
            {proposals.map((p) => (
              <Row key={p.id} p={p} findings={findings} open={sp.id === p.id} />
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
