// #355 (v2 Q4): «до / после» по паре → quality_proposals, условия «Одобрить», тексты бота, ветки quality/*.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { EvalSummary } from "@/eval/quality";
import {
  approvalGate,
  asPairEval,
  automergeEligible,
  botDecisionText,
  botReadyText,
  changesUrl,
  evalRows,
  evalVerdict,
  goldenSummaryOf,
  pairEvalOf,
  pairOfBranch,
  prCommentBlock,
  type CheckState,
  type PairEval,
  type PrState,
} from "./proposal-eval";

const run = (persona: string, o: Record<string, unknown> = {}) => ({
  persona,
  chapters: 2,
  errors: [],
  facts: { found: 5, distorted: 0, lost: 0, total: 5 },
  chapterQuality: [],
  krMajor: 0,
  krMinor: 0,
  ...o,
});
const summary = (runs: unknown[], o: Record<string, unknown> = {}) =>
  ({ runs, mock: false, label: "x", startedAt: "2026-11-28T10:00:00Z", commit: "abc", ...o }) as unknown as EvalSummary;

const kkRun = (flags: string[], back: { found: number; distorted: number; lost: number; total: number }) =>
  run("serik", { kk: { direction: "ru→kk", chapters: 2, flags: flags.map((rule) => ({ id: "c", rule, kk: "", issue: "", severity: "minor" })), major: 0, minor: flags.length, backFacts: back, backModels: [], samples: [] } });

describe("pairOfBranch", () => {
  it("ветки quality-propose → пара", () => {
    expect(pairOfBranch("quality/ru-kk-20261128")).toBe("ru-kk");
    expect(pairOfBranch("quality/ru-ko-20261128-2")).toBe("ru-ko");
    expect(pairOfBranch("quality/kk-ru-20261201-1764300000000")).toBe("kk-ru");
  });
  it("чужие ветки — null", () => {
    for (const b of ["z2/q4-changes", "quality/xx-yy-20261128", "quality/ru-kk", "quality/ru-kk-2026", null, undefined]) expect(pairOfBranch(b)).toBeNull();
  });
});

describe("pairEvalOf", () => {
  it("ru-ko: только персонажи пары, смысл по обратному переводу, регистр = стиль kr-check", () => {
    const s = summary([
      run("kim", { chapterQuality: [{ meaning: 4 }, { meaning: 5 }], krRules: { paren: 1, glossary: 0, style: 2, names: 1, cyrillic: 0, other: 0, issues: [] }, krMajor: 1, krMinor: 2 }),
      run("serik", { chapterQuality: [{ meaning: 1 }] }),
    ]);
    const e = pairEvalOf(s, "ru-ko", { headSha: "h1" });
    expect(e.personas).toEqual(["kim"]);
    expect(e.meaning).toBe(4.5);
    expect(e.register).toBe(2);
    expect(e.names).toBe(1);
    expect(e.check_flags).toBe(4);
    expect(e.judge_major).toBe(1);
    expect(e.head_sha).toBe("h1");
    expect(e.natural).toBeNull();
  });
  it("ru-kk: флажки kk-check, смысл из фактов обратного перевода 1–5", () => {
    const e = pairEvalOf(summary([kkRun(["style:grandkids", "style:sen", "names", "latin"], { found: 8, distorted: 2, lost: 0, total: 10 })]), "ru-kk");
    expect(e.register).toBe(2);
    expect(e.names).toBe(1);
    expect(e.check_flags).toBe(4);
    expect(e.meaning).toBe(4.6); // 1 + 4 · (8 + 1) / 10
    expect(e.meaning_how).toBe("back_facts");
    expect(e.facts_distorted).toBe(2);
    expect(e.judge_major).toBeNull();
  });
  it("jsonb из базы читается обратно", () => {
    const e = pairEvalOf(summary([kkRun([], { found: 1, distorted: 0, lost: 0, total: 1 })]), "ru-kk");
    expect(asPairEval(JSON.parse(JSON.stringify(e)))).toEqual(e);
    expect(asPairEval({ foo: 1 })).toBeNull();
    expect(asPairEval(null)).toBeNull();
  });
});

const ev = (o: Partial<PairEval> = {}): PairEval => ({
  v: 1,
  pair: "ru-kk",
  label: "",
  at: "",
  commit: null,
  head_sha: "h1",
  mock: false,
  run_url: null,
  personas: ["serik"],
  chapters: 3,
  errors: 0,
  meaning: 4.1,
  meaning_how: "back_facts",
  natural: null,
  register: 3,
  names: 1,
  check_flags: 6,
  judge_major: null,
  judge_minor: null,
  facts_lost: 0,
  facts_distorted: 1,
  golden: null,
  ...o,
});

describe("было / стало и 🔴", () => {
  it("строки: лучше / хуже по направлению метрики", () => {
    const rows = evalRows(ev(), ev({ meaning: 4.4, register: 1, check_flags: 8 }));
    const t = Object.fromEntries(rows.map((r) => [r.key, r.tone]));
    expect(t.meaning).toBe("better");
    expect(t.register).toBe("better");
    expect(t.check_flags).toBe("worse");
    expect(t.names).toBe("same");
    expect(t.natural).toBe("none");
  });
  it("🔴 — потеряны / искажены факты, смысл упал на ≥ 0.5, золотой набор потерял факты правки", () => {
    expect(evalVerdict(ev(), ev({ meaning: 4.4 })).red).toBe(false);
    expect(evalVerdict(ev(), ev({ facts_lost: 1 })).reasons[0]).toMatch(/потеряно 0 → 1/);
    expect(evalVerdict(ev(), ev({ facts_distorted: 2 })).red).toBe(true);
    expect(evalVerdict(ev(), ev({ meaning: 3.5 })).red).toBe(true);
    expect(evalVerdict(ev(), ev({ meaning: 3.7 })).red).toBe(false);
    const g = goldenSummaryOf([{ verdict: "closer", missing: ["1937"], method: "judge" }]);
    expect(evalVerdict(ev(), ev({ golden: g })).red).toBe(true);
  });
  it("золотой набор: ближе / дальше / как было", () => {
    const g = goldenSummaryOf(
      [
        { verdict: "closer", missing: [], method: "judge" },
        { verdict: "closer", missing: [], method: "chrF" },
        { verdict: "farther", missing: [], method: "judge" },
        { verdict: "same", missing: [], method: "judge" },
      ],
      2,
    );
    expect(g).toMatchObject({ closer: 2, farther: 1, same: 1, total: 4, skipped: 2, facts_red: 0, method: "mixed" });
  });
  it("авто-слияние: функция есть, но только «лучше везде и 0 🔴» — и нигде не вызывается", () => {
    expect(automergeEligible(ev(), ev({ meaning: 4.4 }))).toBe(true);
    expect(automergeEligible(ev(), ev({ meaning: 4.4, check_flags: 7 }))).toBe(false);
    expect(automergeEligible(ev(), ev({ meaning: 4.4, mock: true }))).toBe(false);
    for (const f of ["app/admin/quality/changes/actions.ts", "scripts/quality-eval-result.ts", ".github/workflows/eval.yml"])
      expect(readFileSync(f, "utf8")).not.toMatch(/automergeEligible/);
  });
});

describe("approvalGate — «Одобрить» только при зелёных ci + e2e + flag-line + eval без 🔴", () => {
  const pr: PrState = { state: "open", merged: false, draft: false, head_sha: "h1", mergeable: true };
  const green: CheckState[] = ["ci", "e2e", "flag-line", "eval"].map((name) => ({ name, status: "completed", conclusion: "success" }));
  const base = { status: "ready", prNumber: 385, hasToken: true, pr, checks: green, before: ev(), after: ev({ meaning: 4.4 }) };

  it("всё зелёное — можно", () => expect(approvalGate(base)).toEqual({ ok: true }));
  it("нет токена — причина про QUALITY_MERGE_TOKEN", () => {
    const g = approvalGate({ ...base, hasToken: false });
    expect(g.ok).toBe(false);
    if (!g.ok) expect(g.reason).toMatch(/QUALITY_MERGE_TOKEN/);
  });
  it("нет проверок (PR открыт токеном Actions) — причина", () => {
    const g = approvalGate({ ...base, checks: green.filter((c) => c.name !== "e2e") });
    if (!g.ok) expect(g.reason).toMatch(/Нет проверки e2e/);
    else throw new Error("должно быть нельзя");
  });
  it("красная / идущая проверка, перезапуск зелёный", () => {
    expect(approvalGate({ ...base, checks: [...green.slice(1), { name: "ci", status: "completed", conclusion: "failure" }] }).ok).toBe(false);
    expect(approvalGate({ ...base, checks: [...green, { name: "flag-line", status: "in_progress", conclusion: null }] }).ok).toBe(false);
    expect(approvalGate({ ...base, checks: [{ name: "ci", status: "completed", conclusion: "failure" }, ...green] }).ok).toBe(true);
  });
  it("eval: нет / старый коммит / mock / 🔴", () => {
    expect(approvalGate({ ...base, after: null }).ok).toBe(false);
    expect(approvalGate({ ...base, after: ev({ head_sha: "old" }) }).ok).toBe(false);
    expect(approvalGate({ ...base, after: ev({ mock: true }) }).ok).toBe(false);
    const g = approvalGate({ ...base, after: ev({ facts_lost: 2 }) });
    if (!g.ok) expect(g.reason).toMatch(/🔴/);
    else throw new Error("🔴 — нельзя");
  });
  it("решённое / закрытое / конфликт — нельзя", () => {
    expect(approvalGate({ ...base, status: "approved" }).ok).toBe(false);
    expect(approvalGate({ ...base, status: "rejected" }).ok).toBe(false);
    expect(approvalGate({ ...base, pr: { ...pr, state: "closed" } }).ok).toBe(false);
    expect(approvalGate({ ...base, pr: { ...pr, mergeable: false } }).ok).toBe(false);
    expect(approvalGate({ ...base, prNumber: null }).ok).toBe(false);
  });
});

describe("тексты бота и комментарий", () => {
  const g = goldenSummaryOf(Array.from({ length: 5 }, () => ({ verdict: "closer" as const, missing: [], method: "judge" as const })));
  it("§5.5: «Пара ru→kk: предложение по 6 отзывам, eval: смысл 4.1 → 4.4, золотой набор лучше 5 / хуже 0»", () => {
    expect(botReadyText({ pair: "ru-kk", reviews: 6, before: ev(), after: ev({ meaning: 4.4, golden: g }) })).toBe(
      "🧪 Пара ru→kk: предложение по 6 отзывам, eval: смысл 4.1 → 4.4, золотой набор лучше 5 / хуже 0",
    );
    expect(botReadyText({ pair: "ru-ko", reviews: 1, before: null, after: ev({ pair: "ru-ko", meaning: 4 }) })).toContain("по 1 отзыву");
    expect(botReadyText({ pair: "ru-kk", reviews: 3, before: ev(), after: ev({ facts_lost: 1 }) })).toMatch(/^🔴/);
  });
  it("после слияния / отклонения", () => {
    expect(botDecisionText({ pair: "ru-kk", pr: 385, merged: true, before: ev(), after: ev({ meaning: 4.4 }) })).toMatch(/^✅ Пара ru→kk: предложение одобрено и слито \(PR #385\)/);
    expect(botDecisionText({ pair: "ru-kk", pr: 385, merged: false, reason: "тест", before: null, after: null })).toBe("✖️ Пара ru→kk: предложение отклонено (PR #385): тест");
  });
  it("ссылка «Открыть» и блок в комментарий eval", () => {
    expect(changesUrl("https://s.example/", "5198a56c-731a-412b-95e1-3249741229f3")).toBe(
      "https://s.example/admin/quality/changes?id=5198a56c-731a-412b-95e1-3249741229f3#p-5198a56c",
    );
    const md = prCommentBlock({ before: ev(), after: ev({ meaning: 4.4, golden: g }), proposalId: "p1", url: "https://s/x" });
    expect(md).toContain("| Смысл, 1–5 | 4.1 | 4.4 | 🟢 |");
    expect(md).toContain("лучше 5 / хуже 0");
    expect(md).toContain("quality_proposals.p1");
    expect(prCommentBlock({ before: ev(), after: ev(), proposalId: null, url: null })).toMatch(/не найдена/);
  });
});
