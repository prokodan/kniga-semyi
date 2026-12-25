import "server-only";
// «Решить» списком (3А; был экран «Сейчас» #465 раздела «Качество»): замечания носителей карточками «было / стало / где» → «Принять» /
// «Отклонить» / «Спросить второго носителя»; из принятых собирается правка. Автопорога нет, глоссарий и реалии — только решением человека.
// Решает суперадмин (canDecide); у «Лаборатории» — только чтение (3А, А-2).
import { Badge, Card, Notice, Section, btnCls, btnGhostCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { COMPONENT_RU, SEVERITY_RU, type QualityFinding } from "@/lib/quality/findings";
import { findingCard } from "@/lib/quality/now";
import { PAIR_RU, isQualityPair } from "@/lib/quality/types";
import { loadFindings } from "@/app/admin/quality/_lib/now";
import { decideAction, proposeAcceptedAction } from "@/app/admin/quality/now-actions";

const SEV_TONE = { minor: "info", major: "near", critical: "over" } as const;
const pairLabel = (p: string) => (isQualityPair(p) ? PAIR_RU[p] : p);

function Hidden({ name, value }: { name: string; value: string }) {
  return <input type="hidden" name={name} value={value} />;
}

function DecideButtons({ f }: { f: QualityFinding }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <ActionForm action={decideAction}>
        <Hidden name="id" value={f.id} />
        <Hidden name="verdict" value="accept" />
        <SubmitButton busy="wait" className={`${btnCls} w-full`} data-testid="decide-accept">
          Принять
        </SubmitButton>
      </ActionForm>
      <ActionForm action={decideAction}>
        <Hidden name="id" value={f.id} />
        <Hidden name="verdict" value="reject" />
        <SubmitButton busy="wait" className={`${btnGhostCls} w-full`} data-testid="decide-reject">
          Отклонить
        </SubmitButton>
      </ActionForm>
      <ActionForm action={decideAction}>
        <Hidden name="id" value={f.id} />
        <Hidden name="verdict" value="second" />
        <SubmitButton busy="wait" className={`${btnGhostCls} w-full`} data-testid="decide-second">
          Спросить второго носителя
        </SubmitButton>
      </ActionForm>
    </div>
  );
}

function Reopen({ id, label = "Вернуть к решению" }: { id: string; label?: string }) {
  return (
    <ActionForm action={decideAction}>
      <Hidden name="id" value={id} />
      <Hidden name="verdict" value="reopen" />
      <SubmitButton busy="wait" className={btnGhostCls}>
        {label}
      </SubmitButton>
    </ActionForm>
  );
}

function FindingBody({ f }: { f: QualityFinding }) {
  const c = findingCard(f);
  return (
    <div className="flex flex-col gap-2">
      <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <Badge tone={SEV_TONE[c.severity]}>{SEVERITY_RU[c.severity]}</Badge>
        <span>{pairLabel(c.pair)}</span>
        <span>· {COMPONENT_RU[c.component]}</span>
        <span>· текстов {c.count}</span>
        {c.reviewer ? <span>· {c.reviewer}</span> : null}
      </p>
      <p className="text-lg" data-testid="card-diff">
        <span className="text-xs text-muted">было </span>
        <del className="text-danger">{c.before || "—"}</del>
        <span className="text-muted"> → </span>
        <span className="text-xs text-muted">стало </span>
        <b className="text-ink">{c.after || "—"}</b>
        {c.reason ? <span className="ml-2 rounded-button bg-ink px-2 py-0.5 text-xs text-paper">{c.reason}</span> : null}
      </p>
      <p className="text-sm text-ink-soft">{c.summary}</p>
      <p className="text-xs text-muted" data-testid="card-where">
        где: {c.where}
        {c.title ? ` · текст «${c.title}»` : ""}
      </p>
      {c.warning ? (
        <p className="rounded-card border border-warning p-2 text-sm text-warning" data-testid="card-realia">
          ⚠️ {c.warning}
        </p>
      ) : null}
      {c.human ? <p className="text-xs text-ink-soft">Глоссарий и реалии меняются только вашим решением.</p> : null}
      <p className="font-mono text-xs break-all text-muted">id {f.id}</p>
    </div>
  );
}

export async function Decide({ canDecide }: { canDecide: boolean }) {
  const d = await loadFindings().catch((e) => {
    console.error("[admin/languages/decisions] замечания:", e instanceof Error ? e.message : e);
    return null;
  });
  if (!d) return <Notice tone="err">Не удалось прочитать замечания. Обновите страницу.</Notice>;
  const pairsAccepted = [...new Set(d.accepted.map((f) => f.pair))];
  return (
    <>
      {canDecide ? null : <Notice tone="info">Принимает и отклоняет замечания только суперадмин. Вам они видны.</Notice>}
      <Section id="decide" title={`Ждут решения (${d.decide.length})`} hint="Каждая правка носителя отдельно. Принятые войдут в общую правку и в образцы для проверок, спорные уйдут второму носителю.">
        {d.decide.length === 0 ? <p className="text-ink-soft">Новых замечаний нет. Они появятся, когда носитель нажмёт «Готово»: разбор идёт сам, сразу или раз в час.</p> : null}
        <div className="flex flex-col gap-3">
          {d.decide.map((f) => (
            <Card key={f.id} id={`f-${f.id.slice(0, 8)}`}>
              <div className="flex flex-col gap-3" data-finding-card={f.id}>
                <FindingBody f={f} />
                {canDecide ? <DecideButtons f={f} /> : null}
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={`Принято, ждёт общей правки (${d.accepted.length})`} hint="Правка собирается только из принятых. Проверка «было / стало» идёт сама, выпуск — на странице «Правки перед выпуском».">
        {d.accepted.length === 0 ? <p className="text-ink-soft">Пока ничего не принято.</p> : null}
        {pairsAccepted.map((pair) => {
          const fs = d.accepted.filter((f) => f.pair === pair);
          return (
            <div key={pair} className="flex flex-col gap-2 rounded-card border border-line p-3" data-accepted-pair={pair}>
              <ul className="flex flex-col gap-2 text-sm">
                {fs.map((f) => {
                  const c = findingCard(f);
                  return (
                    <li key={f.id} className="flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <del className="text-danger">{c.before}</del> → <b>{c.after}</b> <span className="text-muted">· {COMPONENT_RU[c.component]}</span>
                      </span>
                      {canDecide ? <Reopen id={f.id} /> : null}
                    </li>
                  );
                })}
              </ul>
              {canDecide ? (
              <ActionForm action={proposeAcceptedAction}>
                <Hidden name="pair" value={pair} />
                <SubmitButton busy="wait" className={`${btnCls} w-full`} data-testid={`propose-${pair}`}>
                  Собрать правку {pairLabel(pair)}: принятых {fs.length}
                </SubmitButton>
              </ActionForm>
              ) : null}
            </div>
          );
        })}
      </Section>

      {d.second.length ? (
        <Section title={`Спросить второго носителя (${d.second.length})`} hint="Эти слова сами попадут в следующую ссылку «слова» этой пары.">
          <ul className="flex flex-col gap-2 text-sm">
            {d.second.map((f) => {
              const c = findingCard(f);
              return (
                <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line p-2">
                  <span>
                    {pairLabel(f.pair)}: <del className="text-danger">{c.before}</del> → <b>{c.after}</b>?
                  </span>
                  {canDecide ? <Reopen id={f.id} /> : null}
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}

    </>
  );
}
