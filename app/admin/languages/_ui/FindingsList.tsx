import "server-only";
// «Решить» списком: замечания по местам правки (была вкладка «Находки» #354 раздела «Качество», 3А). Сверху — что ждёт решения (./Decide.tsx),
// ниже — все замечания пары: сколько нашли, сколько раз, примеры «было → правка носителя», «Собрать правку». Разбор — раз в час, сразу
// после «Готово» у проверяющего и кнопкой «Разобрать сейчас». Только вымышленные тексты.
import Link from "next/link";
import { Badge, Card, Notice, Section, btnCls, btnGhostCls, fmtTime, fmtUsd } from "@/components/admin/ui";
import { digestDailyUsd } from "@/lib/quality/digest";
import {
  BANK_COMPONENT,
  COMPONENT_RU,
  COMPONENT_WHERE,
  PROPOSAL_RU,
  diffExcerpt,
  SEVERITY_RU,
  groupByComponent,
  isOpen,
  type FindingSeverity,
  type QualityDigest,
  type QualityFinding,
  type QualityProposal,
} from "@/lib/quality/findings";
import { PAIR_RU, QUALITY_PAIRS, type QualityPair } from "@/lib/quality/types";
import { digestAction, proposeAction, setFindingAction } from "@/app/admin/quality/findings/actions";
import { QUALITY_PROPOSE_URL, canDispatch, digestRepo } from "@/app/admin/quality/findings/_lib/store";
import { voicePhraseOf } from "@/app/admin/quality/findings/_lib/voice";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { Decide } from "./Decide";
import { one } from "./Shell";

const SEV_TONE: Record<FindingSeverity, "ok" | "near" | "over"> = { minor: "ok", major: "near", critical: "over" };
const DIGEST_RU: Record<QualityDigest["status"], string> = {
  running: "идёт",
  ok: "готово",
  partial: "частично",
  budget: "лимит $",
  idle: "нечего разбирать",
  error: "ошибка",
};
const chip = "inline-flex items-center rounded-button border border-line bg-paper px-2 py-0.5 text-xs text-ink-soft";

function Evidence({ f }: { f: QualityFinding }) {
  const ev = f.evidence.filter((e) => e.before || e.after).slice(0, 2);
  if (!ev.length) return null;
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {ev.map((e, i) => {
        const d = diffExcerpt(e.before, e.after);
        return (
        <li key={i} className="rounded-card border border-line bg-paper-deep px-3 py-2" data-testid="finding-example">
          {e.kind === "term" ? <span className="text-muted">слово: </span> : e.paragraph !== undefined ? <span className="text-muted">абз. {e.paragraph + 1}: </span> : null}
          <span className="text-danger line-through">{d.before}</span> <span aria-hidden>→</span>{" "}
          <b className="text-success">{d.after}</b>
          {e.note ? <span className="text-muted"> · {e.note.slice(0, 120)}</span> : null}
          <span className="text-muted"> · {e.reviewer}</span>
        </li>
        );
      })}
    </ul>
  );
}

function fixLine(f: QualityFinding): string {
  const x = f.fix;
  if (x.rule) return x.rule;
  if (x.wrong || x.right) return `${x.src ? `«${x.src}»: ` : ""}${x.wrong ? `не «${x.wrong}», ` : ""}а «${x.right}»`;
  return "";
}

function FindingRow({ f, pair, prs, canDecide }: { f: QualityFinding; pair: QualityPair; prs: Map<string, QualityProposal>; canDecide: boolean }) {
  const pr = f.proposal_id ? prs.get(f.proposal_id) : undefined;
  const fix = fixLine(f);
  return (
    <li className="flex flex-col gap-2 border-t border-line pt-3" data-finding={f.component} data-status={f.status}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={SEV_TONE[f.severity]}>{SEVERITY_RU[f.severity]}</Badge>
        <span className={chip} title="в скольких текстах нашли">
          ×{f.count}
        </span>
        {f.status === "proposed" ? (
          <span className={chip}>
            в правке{pr?.pr_url ? (
              <>
                {" "}
                <a href={pr.pr_url} className="ml-1 underline">
                  PR #{pr.pr_number}
                </a>
              </>
            ) : null}
          </span>
        ) : f.status === "dismissed" ? (
          <span className={chip}>скрыта</span>
        ) : f.status === "accepted" ? (
          <span className={chip}>принята, ждёт общей правки</span>
        ) : null}
        <span className="text-xs text-muted">{fmtTime(f.updated_at)}</span>
      </div>
      <p className="text-base" data-testid="finding-summary">
        {f.summary}
      </p>
      {fix ? <p className="text-sm text-ink-soft">Правка: {fix}</p> : null}
      <Evidence f={f} />
      {canDecide && f.status !== "proposed" ? (
        <ActionForm action={setFindingAction}>
          <input type="hidden" name="pair" value={pair} />
          <input type="hidden" name="id" value={f.id} />
          <input type="hidden" name="status" value={f.status === "dismissed" ? "new" : "dismissed"} />
          <SubmitButton busy="wait" className={btnGhostCls}>
            {f.status === "dismissed" ? "Вернуть" : "Скрыть"}
          </SubmitButton>
        </ActionForm>
      ) : null}
    </li>
  );
}

export async function FindingsList({ sp, canDecide, cards }: { sp: Record<string, string | string[] | undefined>; canDecide: boolean; /** Включён ли вид по одной карточке */ cards: boolean }) {
  const pair: QualityPair = (QUALITY_PAIRS as readonly string[]).includes(one(sp.pair)) ? (one(sp.pair) as QualityPair) : "ru-kk";
  const showAll = one(sp.all) === "1";
  const { repo, memory } = digestRepo();
  let findings: QualityFinding[] = [];
  let digests: QualityDigest[] = [];
  let proposals: QualityProposal[] = [];
  let spent = 0;
  let failed = false;
  try {
    [findings, digests, proposals, spent] = await Promise.all([
      repo.findings({ pair }),
      repo.digests(5),
      repo.proposals({ pair, limit: 10 }),
      repo.spentSince(new Date(Date.now() - 24 * 3600_000)),
    ]);
  } catch (e) {
    failed = true;
    console.error("[admin/quality/findings]", e instanceof Error ? e.message : e);
  }
  // Л4c: находки «голос» — по всем парам; у каждой — фраза студийной библиотеки (или нет — живой синтез)
  const voiceFound = await repo.findings({ component: "voice" }).catch(() => [] as QualityFinding[]);
  const voiceRows = voiceFound.filter((f) => showAll || isOpen(f)).map((f) => ({ f, phrase: voicePhraseOf(f) }));
  const daily = digestDailyUsd();
  const groups = groupByComponent(findings);
  const prs = new Map(proposals.map((p) => [p.id, p]));
  // #477: находки про банк («непонятен оригинал») — не про перевод, решаются на экране «Сейчас» → «Банк»
  const translation = findings.filter((f) => f.component !== BANK_COMPONENT);
  // «новых» — открытые: ждут решения (new) или предложения (accepted, #477)
  const count = (s: "new" | "proposed" | "dismissed") => translation.filter((f) => (s === "new" ? isOpen(f) : f.status === s)).length;
  const last = digests[0];
  const dispatchOk = canDispatch();
  const href = (q: { pair?: string; all?: boolean }) => {
    const u = new URLSearchParams({ view: "list", pair: q.pair ?? pair, ...((q.all ?? showAll) ? { all: "1" } : {}) });
    return `/admin/languages/decisions?${u}`;
  };

  return (
    <div className="flex flex-col gap-4" data-testid="quality-findings">
      {memory ? <Notice tone="info">База не настроена: разбор живёт в памяти сервера, отзывов в нём нет.</Notice> : null}
      {failed ? <Notice tone="err">Не удалось прочитать замечания. Обновите страницу.</Notice> : null}

      <Decide canDecide={canDecide} />

      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Языковая пара">
        {QUALITY_PAIRS.map((p) => (
          <Link
            key={p}
            href={href({ pair: p })}
            aria-current={p === pair ? "page" : undefined}
            className={`flex min-h-12 items-center rounded-button border px-4 ${p === pair ? "border-jade bg-paper font-medium text-jade" : "border-line bg-paper"}`}
          >
            {PAIR_RU[p]}
          </Link>
        ))}
      </nav>

      <Section
        title={`Все замечания ${PAIR_RU[pair]}`}
        hint="Разбор ответов проверяющих: раз в час и сразу после «Готово». Одинаковые ошибки сливаются. Решает каждый раз человек, правка собирается только из принятых."
      >
        <p className="text-sm" data-testid="findings-summary">
          Новых <b>{count("new")}</b> · в правках <b>{count("proposed")}</b> · скрытых <b>{count("dismissed")}</b> · на разбор за
          сутки <b>{fmtUsd(spent)}</b> из {fmtUsd(daily)}
          {last ? (
            <span className="text-muted">
              {" "}
              · последний разбор {fmtTime(last.started_at)} — {DIGEST_RU[last.status]}
              {last.items_analyzed ? `, текстов ${last.items_analyzed}` : ""}
            </span>
          ) : null}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ActionForm action={digestAction}>
            <input type="hidden" name="pair" value={pair} />
            <SubmitButton busy="check" className={btnCls} data-testid="digest-now">
              Разобрать сейчас
            </SubmitButton>
          </ActionForm>
          <Link href={href({ all: !showAll })} className="flex min-h-12 items-center text-sm underline">
            {showAll ? "Показать только новые" : "Показать все, со скрытыми"}
          </Link>
        </div>
        {!dispatchOk && canDecide ? (
          <Notice tone="info">
            Правки с этого сайта сами не собираются: запустите сборку{" "}
            <a className="underline" href={QUALITY_PROPOSE_URL}>
              вручную
            </a>
            .
          </Notice>
        ) : null}
      </Section>

      {/* Л4c (#1343 п. 4): находки «голос» (все пары: ko / en / uk живут вне пар перевода) — «Принять озвучку», как в «Решениях» */}
      {voiceRows.length ? (
        <Card>
          <div className="flex flex-col gap-3" data-component="voice">
            <h3 className="font-serif text-lg">Голос</h3>
            <p className="text-xs text-muted">
              Отметки носителей о том, как звучат фразы. Варианты записи — на странице{" "}
              <Link href="/admin/voice" className="underline">
                «Голос вопросов»
              </Link>
              .
            </p>
            <ul className="flex flex-col gap-3">
              {voiceRows.map(({ f, phrase }) => (
                <li key={f.id} className="flex flex-col gap-2 border-t border-line pt-3" data-finding="voice" data-status={f.status}>
                  <p className="text-base" data-testid="finding-summary">
                    {f.summary}
                  </p>
                  {phrase && cards ? (
                    <Link href={`/admin/languages/decisions?lang=${phrase.lang}`} className="flex min-h-12 items-center underline">
                      Послушать и решить: фраза «{phrase.ref}»
                    </Link>
                  ) : !phrase ? (
                    <p className="text-xs text-muted">Готовой записи этой фразы нет: её озвучивает живой голос.</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      ) : null}

      {groups.map((g) => {
        const shown = g.findings.filter((f) => showAll || isOpen(f));
        return (
          <Card key={g.component}>
            <div className="flex flex-col gap-3" data-component={g.component}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg">{COMPONENT_RU[g.component]}</h3>
                  <p className="text-sm text-ink-soft" data-testid="component-counters">
                    замечаний <b className="text-ink">{g.findings.length}</b> · новых <b className="text-ink">{g.open}</b> · нашли раз{" "}
                    <b className="text-ink">{g.hits}</b>
                    {g.worst ? (
                      <>
                        {" "}
                        · <Badge tone={SEV_TONE[g.worst]}>{SEVERITY_RU[g.worst]}</Badge>
                      </>
                    ) : null}
                  </p>
                  <p className="text-xs text-muted">Куда правка: {COMPONENT_WHERE[g.component]}</p>
                </div>
                {canDecide ? (
                <ActionForm action={proposeAction}>
                  <input type="hidden" name="pair" value={pair} />
                  <input type="hidden" name="component" value={g.component} />
                  <SubmitButton busy="wait" className={btnCls} disabled={!g.open} data-testid={`propose-${g.component}`}>
                    {g.component === "model_route" ? "Завести задачу" : "Собрать правку"}
                  </SubmitButton>
                </ActionForm>
                ) : null}
              </div>
              {shown.length ? (
                <ul className="flex flex-col gap-3">
                  {shown.slice(0, 30).map((f) => (
                    <FindingRow key={f.id} f={f} pair={pair} prs={prs} canDecide={canDecide} />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">{g.findings.length ? "Новых нет: остальные в правках или скрыты." : "Пока ничего не нашли."}</p>
              )}
            </div>
          </Card>
        );
      })}

      <Section title="Собранные правки" hint="Сравнение «было / стало» и выпуск — на странице «Правки перед выпуском».">
        {proposals.length ? (
          <ul className="flex flex-col gap-2 text-sm" data-testid="proposals">
            {proposals.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
                <span className={chip}>{PROPOSAL_RU[p.status]}</span>
                {p.pr_url ? (
                  <a href={p.pr_url} className="underline">
                    PR #{p.pr_number} · {p.branch}
                  </a>
                ) : (
                  <span>{p.branch ?? "ещё собирается"}</span>
                )}
                <span className="text-muted">
                  замечаний {p.findings.length} · {p.components.join(", ")} · {fmtTime(p.created_at)}
                </span>
                {p.error ? <span className="text-danger">{p.error.slice(0, 160)}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">Правок по этой паре ещё не было.</p>
        )}
      </Section>
    </div>
  );
}
