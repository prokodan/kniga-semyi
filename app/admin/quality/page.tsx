// #465 (контур качества B, docs/v2/QUALITY_LOOP.md): «Что сделать сейчас» — один экран Данила вместо пяти вкладок.
//   1. Выдать ссылку: пресет «носитель kk / ko, 10 минут» → ссылка + QR + готовый текст для WhatsApp.
//   2. Носители: кто открыл и сколько сделал, «Напоминание для WhatsApp» одной кнопкой.
//   3. Находки карточками «было / стало / где» → «Принять» / «Отклонить» / «Спросить второго носителя».
//      Автопорога нет: предложение (PR) собирается из принятых. Глоссарий и реалии — только решением человека.
//   4. Банк: «непонятен оригинал» от носителя и брак проверки банка → «В архив» / «Оставить».
// Банк переехал во вкладку /admin/quality/bank; прежние вкладки — как были.
import { Badge, Card, Notice, Section, btnCls, btnGhostCls, fmtTime } from "@/components/admin/ui";
import { COMPONENT_RU, SEVERITY_RU, type QualityFinding } from "@/lib/quality/findings";
import { PRESETS, findingCard, whatsappReminder } from "@/lib/quality/now";
import { PAIR_RU, isQualityPair } from "@/lib/quality/types";
import { loadNow, type ReviewerRow } from "./_lib/now";
import { PresetLink, Reminder } from "./_ui/NowClient";
import { bankDecisionAction, decideAction, proposeAcceptedAction } from "./now-actions";

export const dynamic = "force-dynamic";

type Search = Promise<{ msg?: string; tone?: string }>;

const PHASE: Record<ReviewerRow["phase"], { label: string; tone: "ok" | "near" | "off" | "info" | "over" }> = {
  open: { label: "не открывал(а)", tone: "off" },
  work: { label: "в работе", tone: "near" },
  done: { label: "готово", tone: "ok" },
  expired: { label: "истекла", tone: "off" },
  revoked: { label: "отозвана", tone: "off" },
};
const SEV_TONE = { minor: "info", major: "near", critical: "over" } as const;
const pairLabel = (p: string) => (isQualityPair(p) ? PAIR_RU[p] : p);

function Hidden({ name, value }: { name: string; value: string }) {
  return <input type="hidden" name={name} value={value} />;
}

function DecideButtons({ f }: { f: QualityFinding }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <form action={decideAction}>
        <Hidden name="id" value={f.id} />
        <Hidden name="verdict" value="accept" />
        <button type="submit" className={`${btnCls} w-full`} data-testid="decide-accept">
          Принять
        </button>
      </form>
      <form action={decideAction}>
        <Hidden name="id" value={f.id} />
        <Hidden name="verdict" value="reject" />
        <button type="submit" className={`${btnGhostCls} w-full`} data-testid="decide-reject">
          Отклонить
        </button>
      </form>
      <form action={decideAction}>
        <Hidden name="id" value={f.id} />
        <Hidden name="verdict" value="second" />
        <button type="submit" className={`${btnGhostCls} w-full`} data-testid="decide-second">
          Спросить второго носителя
        </button>
      </form>
    </div>
  );
}

function Reopen({ id, label = "Вернуть к решению" }: { id: string; label?: string }) {
  return (
    <form action={decideAction}>
      <Hidden name="id" value={id} />
      <Hidden name="verdict" value="reopen" />
      <button type="submit" className={btnGhostCls}>
        {label}
      </button>
    </form>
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

export default async function QualityNowPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const d = await loadNow();
  const pairsAccepted = [...new Set(d.accepted.map((f) => f.pair))];

  return (
    <div className="flex flex-col gap-4" data-testid="quality-now">
      {sp.msg ? <Notice tone={sp.tone === "err" ? "err" : "ok"}>{sp.msg}</Notice> : null}
      {d.memory ? <Notice tone="info">База не настроена — всё живёт в памяти сервера (локальный режим).</Notice> : null}
      {d.errors.map((e) => (
        <Notice key={e} tone="err">
          Не удалось прочитать {e}
        </Notice>
      ))}

      <Section title="1 · Выдать ссылку" hint="5 текстов банка без брака (≈ 10 минут), интерфейс на языке носителя. Готовый текст для WhatsApp — сразу под ссылкой.">
        <PresetLink presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))} />
      </Section>

      <Section title="2 · Носители" hint="Кто открыл и сколько сделал. Ссылку целиком мы не храним — напоминание без ссылки («по той же ссылке»).">
        {d.reviewers.length === 0 ? <p className="text-ink-soft">Ссылок пока нет.</p> : null}
        <ul className="flex flex-col gap-2">
          {d.reviewers.slice(0, 10).map((r) => {
            const p = PHASE[r.phase];
            return (
              <li key={r.id} className="flex flex-col gap-2 rounded-card border border-line p-3" data-reviewer={r.id}>
                <p className="flex flex-wrap items-center gap-2">
                  <b>{r.label}</b>
                  <span className="text-sm text-ink-soft">
                    {pairLabel(r.pair)} · {r.kind}
                  </span>
                  <Badge tone={p.tone}>{p.label}</Badge>
                </p>
                <p className="text-sm text-ink-soft" data-testid="reviewer-progress">
                  сделано <b className="text-ink">{r.done}</b> из {r.total}
                  {r.fixes ? ` · правок слов ${r.fixes}` : ""}
                  {r.skipped ? ` · пропущено ${r.skipped}` : ""}
                  {r.lastAt ? ` · последнее действие ${fmtTime(r.lastAt)}` : ` · выдана ${fmtTime(r.createdAt)}`}
                </p>
                {r.phase === "open" || r.phase === "work" || r.phase === "done" ? (
                  <Reminder id={r.id} text={whatsappReminder({ done: r.done, total: r.total, minutesLeft: r.minutesLeft })} />
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="decide" title={`3 · Решить: находки (${d.decide.length})`} hint="Каждая правка носителя — отдельно. Принятые войдут в предложение (PR) и в золотой набор eval; спорные — второму носителю.">
        {d.decide.length === 0 ? <p className="text-ink-soft">Новых находок нет. Они появятся после «Готово» у носителя (разбор — сам, раз в час или сразу).</p> : null}
        <div className="flex flex-col gap-3">
          {d.decide.map((f) => (
            <Card key={f.id} id={`f-${f.id.slice(0, 8)}`}>
              <div className="flex flex-col gap-3" data-finding-card={f.id}>
                <FindingBody f={f} />
                <DecideButtons f={f} />
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={`4 · Принято — собрать предложение (${d.accepted.length})`} hint="PR quality/<пара>-<дата> собирается только из принятых. eval «до / после» — сам; одобрение — во вкладке «Изменения».">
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
                      <Reopen id={f.id} />
                    </li>
                  );
                })}
              </ul>
              <form action={proposeAcceptedAction}>
                <Hidden name="pair" value={pair} />
                <button type="submit" className={`${btnCls} w-full`} data-testid={`propose-${pair}`}>
                  Собрать предложение {pairLabel(pair)} из {fs.length} принятых
                </button>
              </form>
            </div>
          );
        })}
      </Section>

      {d.second.length ? (
        <Section title={`Спросить второго носителя (${d.second.length})`} hint="Эти слова сами попадут в режим «слова» следующей ссылки этой пары.">
          <ul className="flex flex-col gap-2 text-sm">
            {d.second.map((f) => {
              const c = findingCard(f);
              return (
                <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line p-2">
                  <span>
                    {pairLabel(f.pair)}: <del className="text-danger">{c.before}</del> → <b>{c.after}</b>?
                  </span>
                  <Reopen id={f.id} />
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}

      <Section id="bank" title={`5 · Банк: «непонятен оригинал» (${d.bank.length})`} hint="Это находка про текст банка, а не про перевод: плохой оригинал — в архив, носителям больше не выдаём.">
        {d.bank.length === 0 ? <p className="text-ink-soft">Носители не отмечали непонятный оригинал.</p> : null}
        <div className="flex flex-col gap-3">
          {d.bank.map((b) => (
            <Card key={b.item_id}>
              <div className="flex flex-col gap-2" data-bank-card={b.item_id}>
                <p className="text-xs text-muted">
                  {pairLabel(b.pair)} · {b.persona} · {b.reviewer} · {b.whole ? "весь текст (пропуск)" : `абзац ${b.paragraphs.join(", ")}`}
                </p>
                <p className="font-medium">{b.title}</p>
                <p className="text-sm text-ink-soft" lang="ru">
                  {b.excerpt}
                </p>
                {b.comment ? <p className="text-sm">💬 {b.comment}</p> : null}
                <div className="grid grid-cols-2 gap-2">
                  <form action={bankDecisionAction}>
                    <Hidden name="item" value={b.item_id} />
                    <Hidden name="ref" value={b.item_ref ?? ""} />
                    <Hidden name="link" value={b.link_id} />
                    <Hidden name="pair" value={b.pair} />
                    <Hidden name="title" value={b.title} />
                    <Hidden name="choice" value="archive" />
                    <button type="submit" className={`${btnCls} w-full`} data-testid="bank-archive">
                      Текст в архив
                    </button>
                  </form>
                  <form action={bankDecisionAction}>
                    <Hidden name="item" value={b.item_id} />
                    <Hidden name="link" value={b.link_id} />
                    <Hidden name="pair" value={b.pair} />
                    <Hidden name="title" value={b.title} />
                    <Hidden name="choice" value="keep" />
                    <button type="submit" className={`${btnGhostCls} w-full`} data-testid="bank-keep">
                      Оставить
                    </button>
                  </form>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {d.defects.length ? (
        <Section title={`Брак банка — не выдаём (${d.defects.length})`} hint="Проверка до показа носителю: даты и возраст, служебные слова, длина 100–250 слов, живая речь.">
          <ul className="flex flex-col gap-2 text-sm">
            {d.defects.slice(0, 20).map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line p-2" data-defect={m.id}>
                <span>
                  <b>{m.title ?? "Без названия"}</b> <span className="text-muted">· {m.persona}</span>
                  <span className="block text-danger">{m.defect}</span>
                </span>
                {m.textId ? (
                  <form action={bankDecisionAction}>
                    <Hidden name="text" value={m.textId} />
                    <Hidden name="choice" value="archive" />
                    <button type="submit" className={btnGhostCls}>
                      В архив
                    </button>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}
