// #355: таблица «было / стало» по eval пары (смысл, естественность, регистр, имена, флажки проверок, судья, факты,
// золотой набор) — вкладки «Изменения» и «История».
import { evalRows, evalVerdict, fmtMetric, type PairEval, type RowTone } from "@/lib/quality/proposal-eval";

const TONE: Record<RowTone, { cls: string; mark: string }> = {
  better: { cls: "text-success", mark: "лучше" },
  worse: { cls: "text-danger", mark: "хуже" },
  same: { cls: "text-muted", mark: "=" },
  none: { cls: "text-muted", mark: "" },
};

export function EvalTable({ before, after }: { before: PairEval | null; after: PairEval | null }) {
  if (!after) return <p className="text-sm text-muted">Отчёта проверок ещё нет, ждём его после прогона.</p>;
  const rows = evalRows(before, after);
  const g = after.golden;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm" data-testid="eval-table">
        <thead>
          <tr className="text-left text-xs text-muted">
            <th className="py-1 pr-2 font-normal">Метрика</th>
            <th className="py-1 pr-2 font-normal">Было</th>
            <th className="py-1 pr-2 font-normal">Стало</th>
            <th className="py-1 font-normal" />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-line" data-metric={r.key}>
              <td className="py-1.5 pr-2" title={r.hint}>
                {r.label}
              </td>
              <td className="py-1.5 pr-2">{fmtMetric(r.before, r.score)}</td>
              <td className="py-1.5 pr-2 font-medium">{fmtMetric(r.after, r.score)}</td>
              <td className={`py-1.5 text-xs ${TONE[r.tone].cls}`}>{TONE[r.tone].mark}</td>
            </tr>
          ))}
          <tr className="border-t border-line" data-metric="golden">
            <td className="py-1.5 pr-2" title="Новый перевод абзацев, которые правил носитель: ближе к его правке или дальше (сравнивает ИИ по смыслу)">
              Эталонные примеры: ближе к правке носителя
            </td>
            <td className="py-1.5 pr-2 text-muted">—</td>
            <td className="py-1.5 pr-2 font-medium" colSpan={2}>
              {g && g.total ? (
                <>
                  лучше <b className="text-success">{g.closer}</b> · хуже <b className={g.farther ? "text-danger" : ""}>{g.farther}</b> · как было {g.same}
                  {g.facts_red ? <span className="text-danger"> · 🔴 факты правки потеряны: {g.facts_red}</span> : null}
                </>
              ) : (
                <span className="text-muted">не проверено{g?.skipped ? ` (${g.skipped} абз. пропущено)` : ""}</span>
              )}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="mt-1 text-xs text-muted">
        Только персонажи пары ({after.personas.join(", ") || "—"}), глав {after.chapters}
        {after.meaning_how === "back_facts" ? " · смысл kk — по фактам обратного перевода" : ""}
        {after.mock ? " · учебный прогон, не показательно" : ""}
        {after.run_url ? (
          <>
            {" "}
            ·{" "}
            <a href={after.run_url} className="underline">
              прогон проверок
            </a>
          </>
        ) : null}
      </p>
    </div>
  );
}

/** Одна строка для истории и списка: «смысл 4.1 → 4.4 · флажков 7 → 3 · золотой лучше 5 / хуже 0». */
export function evalBrief(before: PairEval | null, after: PairEval | null): string {
  if (!after) return "отчёта проверок нет";
  const rows = evalRows(before, after);
  const pick = (k: string) => rows.find((r) => r.key === k);
  const parts: string[] = [];
  for (const [k, name] of [
    ["meaning", "смысл"],
    ["register", "регистр"],
    ["names", "имена"],
    ["check_flags", "флажков"],
  ] as const) {
    const r = pick(k);
    if (r && r.after !== null) parts.push(`${name} ${fmtMetric(r.before, r.score)} → ${fmtMetric(r.after, r.score)}`);
  }
  if (after.golden?.total) parts.push(`эталонные примеры лучше ${after.golden.closer} / хуже ${after.golden.farther}`);
  const v = evalVerdict(before, after);
  if (v.red) parts.push(`🔴 ${v.reasons.join("; ")}`);
  return parts.join(" · ") || "без цифр";
}
