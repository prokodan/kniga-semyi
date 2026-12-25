// #355 (docs/v2/QUALITY_LOOP.md §3.4, §5.4–5.5): вкладка «Изменения» — предложения правок (PR quality/<пара>-<дата>)
// с таблицей «было / стало» по eval этой пары, ссылками на PR и находки, кнопками «Слить в прод» (= слить PR squash через
// GitHub API — вопрос перед действием, только суперадмин, при зелёных ci + e2e + flag-line + eval без 🔴) и «Отклонить»
// (причина → комментарий в PR, PR закрывается). Авто-слияния нет — одобряет человек (решение Данила).
import Link from "next/link";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, Card, Notice, Section, btnCls, fmtTime } from "@/components/admin/ui";
import { allowed } from "@/lib/authz/server";
import { COMPONENT_RU, PROPOSAL_RU, SEVERITY_RU, type QualityProposal } from "@/lib/quality/findings";
import { REQUIRED_CHECKS, approvalGate, asPairEval, evalVerdict, latestCheck, type CheckState, type PrState } from "@/lib/quality/proposal-eval";
import { PAIR_RU, QUALITY_PAIRS, isQualityPair, type QualityPair } from "@/lib/quality/types";
import { approveAction, rejectAction } from "./actions";
import { EvalTable } from "./_lib/EvalTable";
import { RejectForm } from "./_lib/RejectForm";
import { loadProposals, mergeToken, prInfo, reviewsOf, type FindingBrief } from "./_lib/store";

export const dynamic = "force-dynamic";

type Search = Promise<{ pair?: string; id?: string; msg?: string; tone?: string }>;

const OPEN = ["draft", "eval", "ready"];
const chip = "inline-flex items-center rounded-button border border-line bg-paper px-2 py-0.5 text-xs text-ink-soft";

function CheckChips({ checks }: { checks: CheckState[] | null }) {
  if (!checks) return <span className="text-xs text-muted">проверки не прочитаны</span>;
  return (
    <span className="flex flex-wrap gap-1" data-testid="pr-checks">
      {[...REQUIRED_CHECKS, "eval"].map((n) => {
        const c = latestCheck(checks, n);
        const mark = !c ? "нет" : c.status !== "completed" ? "идёт" : c.conclusion === "success" ? "✓" : "✗";
        const cls = !c ? "text-muted" : c.status !== "completed" ? "text-ink-soft" : c.conclusion === "success" ? "text-success" : "text-danger";
        return (
          <span key={n} className={`${chip} ${cls}`}>
            {n} {mark}
          </span>
        );
      })}
    </span>
  );
}

function ProposalCard({
  p,
  findings,
  pr,
  checks,
  hasToken,
  canDecide,
  focus,
}: {
  p: QualityProposal;
  findings: Map<string, FindingBrief>;
  pr: PrState | null;
  checks: CheckState[] | null;
  hasToken: boolean;
  /** Выпускать и отклонять — только суперадмин */
  canDecide: boolean;
  focus: boolean;
}) {
  const before = asPairEval(p.eval_before);
  const after = asPairEval(p.eval_after);
  const gate = approvalGate({ status: p.status, prNumber: p.pr_number, hasToken, pr, checks, before, after });
  const v = evalVerdict(before, after);
  const fs = (p.findings ?? []).map((id) => findings.get(id)).filter((f): f is FindingBrief => Boolean(f));
  const pairName = isQualityPair(p.pair) ? PAIR_RU[p.pair] : p.pair;
  const reviews = reviewsOf(p, findings);
  return (
    <Card id={`p-${p.id.slice(0, 8)}`}>
      <div className={`flex flex-col gap-3 ${focus ? "rounded-card ring-2 ring-seal ring-offset-2" : ""}`} data-testid="proposal" data-status={p.status}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-serif text-lg">{pairName}</h3>
          <Badge tone={p.status === "ready" ? (v.red ? "over" : "ok") : "near"}>{PROPOSAL_RU[p.status]}</Badge>
          {p.pr_url ? (
            <a href={p.pr_url} className="text-sm underline" data-testid="proposal-pr">
              PR #{p.pr_number}
            </a>
          ) : (
            <span className="text-sm text-muted">PR ещё не открыт</span>
          )}
          <Link href={`/admin/quality/findings?pair=${p.pair}&all=1`} className="text-sm underline">
            Находки
          </Link>
          <span className="text-xs text-muted">
            {fmtTime(p.created_at)} · {p.branch ?? "ветки нет"}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-sm text-ink-soft">
            По {reviews || "—"} {reviews % 10 === 1 && reviews % 100 !== 11 ? "отзыву" : "отзывам"} · находок {p.findings.length} ·{" "}
            {p.components.map((c) => COMPONENT_RU[c as keyof typeof COMPONENT_RU] ?? c).join(", ") || "—"}
          </p>
          {fs.length ? (
            <ul className="flex flex-col gap-1 text-sm">
              {fs.slice(0, 6).map((f) => (
                <li key={f.id} className="rounded-card border border-line bg-paper-deep px-3 py-2">
                  <span className="text-muted">
                    {SEVERITY_RU[f.severity]} · ×{f.count} ·{" "}
                  </span>
                  {f.fix?.wrong || f.fix?.right ? (
                    <span className="mr-1" data-testid="proposal-finding-diff">
                      <del className="text-danger">{f.fix.wrong || "—"}</del> → <b>{f.fix.right || "—"}</b> ·{" "}
                    </span>
                  ) : null}
                  {f.summary}
                </li>
              ))}
            </ul>
          ) : null}
          {p.files.length ? <p className="text-xs text-muted">Файлы: {p.files.join(", ")}</p> : null}
          {p.error ? <p className="text-sm text-danger">{p.error.slice(0, 200)}</p> : null}
        </div>

        <EvalTable before={before} after={after} />
        {after ? (
          v.red ? (
            <Notice tone="err">🔴 {v.reasons.join("; ")}</Notice>
          ) : (
            <p className="text-sm">
              Итог eval по паре: лучше <b>{v.better}</b>, хуже <b>{v.worse}</b>
              {v.worse ? " — посмотрите строки «хуже» перед одобрением" : ""}.
            </p>
          )
        ) : null}

        {p.pr_number ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Проверки PR:</span>
            <CheckChips checks={checks} />
          </div>
        ) : null}

        {OPEN.includes(p.status) ? (
          <div className="flex flex-col gap-3 border-t border-line pt-3">
            {!canDecide ? (
              <p className="text-sm text-ink-soft">Выпускает и отклоняет правки только суперадмин.</p>
            ) : gate.ok ? (
              <Confirm
                action={approveAction}
                testId="approve"
                label={`Слить правку №${p.pr_number} в прод`}
                question={
                  <>
                    <p className="font-medium">Слить правку №{p.pr_number} в прод?</p>
                    <p>Новые главы и переводы у живых семей сразу пойдут по новому тексту. Вернуть прежний можно только новой правкой.</p>
                  </>
                }
                yes="Да, слить в прод"
                busy="send"
                fields={{ id: p.id }}
              />
            ) : (
              <div className="flex flex-col gap-1">
                <button type="button" className={btnCls} disabled data-testid="approve">
                  {p.pr_number ? `Слить правку №${p.pr_number} в прод` : "Слить правку в прод"}
                </button>
                <p className="text-sm text-ink-soft" data-testid="approve-reason">
                  Кнопка неактивна: {gate.reason}
                </p>
              </div>
            )}
            {canDecide ? <RejectForm id={p.id} pr={p.pr_number} action={rejectAction} /> : null}
          </div>
        ) : p.status === "rejected" && p.reject_reason ? (
          <p className="text-sm text-ink-soft">Отклонено: {p.reject_reason}</p>
        ) : null}
      </div>
    </Card>
  );
}

export default async function QualityChangesPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const pair: QualityPair | undefined = isQualityPair(sp.pair) ? sp.pair : undefined;
  let proposals: QualityProposal[] = [];
  let findings = new Map<string, FindingBrief>();
  let memory = false;
  let failed = false;
  try {
    ({ proposals, findings, memory } = await loadProposals({ pair, statuses: OPEN, limit: 10 }));
  } catch (e) {
    failed = true;
    console.error("[admin/quality/changes]", e instanceof Error ? e.message : e);
  }
  const hasToken = Boolean(mergeToken());
  const canDecide = await allowed("staff", { action: "platform_manage" });
  // PR и проверки — только у открытых предложений с PR (≤ 10 запросов к GitHub параллельно)
  const infos = await Promise.all(proposals.map((p) => prInfo(p.pr_number)));
  const href = (p?: QualityPair) => (p ? `/admin/quality/changes?pair=${p}` : "/admin/quality/changes");

  return (
    <div className="flex flex-col gap-4" data-testid="quality-changes">
      {sp.msg ? <Notice tone={sp.tone === "err" ? "err" : "ok"}>{sp.msg}</Notice> : null}
      {memory ? <Notice tone="info">База не настроена — предложений нет (локальный режим).</Notice> : null}
      {failed ? <Notice tone="err">Не удалось прочитать предложения. Прошла ли миграция #354 (workflow migrate)?</Notice> : null}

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

      <Section
        title="Изменения"
        hint={
          <>
            Предложения правок из вкладки «Находки»: PR quality/&lt;пара&gt;-&lt;дата&gt; → eval только по этой паре и её золотому
            набору → «было / стало». «Слить в прод» — только когда все проверки зелёные; само ничего не сливается.
            Решённые — во вкладке{" "}
            <Link href="/admin/quality/history" className="underline">
              «История»
            </Link>
            .
          </>
        }
      >
        {!hasToken ? (
          <Notice tone="info">
            На этом окружении нет QUALITY_MERGE_TOKEN — «Слить в прод» и закрытие PR не работают (инструкция для Данила — в issue про
            токен). «Отклонить» отметит предложение в базе, PR закройте руками.
          </Notice>
        ) : null}
        {!proposals.length && !failed ? <p className="text-sm text-muted">Открытых предложений нет — новые появятся из «Находок».</p> : null}
      </Section>

      {proposals.map((p, i) => (
        <ProposalCard key={p.id} p={p} findings={findings} pr={infos[i]?.pr ?? null} checks={infos[i]?.checks ?? null} hasToken={hasToken} canDecide={canDecide} focus={sp.id === p.id} />
      ))}
    </div>
  );
}
