// #477: решения и находки про банк — в схеме (колонка decision, status accepted, component bank). Код читает и старое
// (fix.decision, отметка kept), и новое; база до миграции — запасной путь без падения /admin/quality.
import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { decideBank, decidedBank, recordBankFindings } from "./bank-findings";
import { SupabaseDigestRepo } from "@/lib/db/quality/digest-supabase";
import { MemoryDigestRepo, beforeQualityB } from "./digest-repo";
import {
  BANK_COMPONENT,
  LIVE_STATUSES,
  OPEN_STATUSES,
  decide,
  decisionOf,
  groupByComponent,
  isAccepted,
  isFindingComponent,
  legacyDecisionShape,
  mergeInto,
  needsDecision,
  planMerge,
  undecide,
  type FindingFix,
  type QualityFinding,
  type RawUnit,
} from "./findings";
import { bankCards, bankDraft, bankFingerprint, decidedBankItems } from "./now";
import { selectForProposal } from "./propose";

const uuid = (n: number) => `${String(n).padStart(8, "0")}-0000-4000-8000-000000000000`;
const FIX: FindingFix = { kind: "glossary", rule: "", src: "трудармия", wrong: "еңбек армиясы", right: "еңбек әскері" };

function finding(o: Partial<QualityFinding> & { id: string }): QualityFinding {
  return {
    feedback_id: null,
    feedback_ids: [],
    item_ids: [],
    link_ids: [],
    pair: "ru-kk",
    component: "glossary",
    severity: "minor",
    summary: "s",
    evidence: [],
    fix: { ...FIX },
    fingerprint: o.id,
    count: 1,
    status: "new",
    proposal_id: null,
    digest_id: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...o,
  };
}

const unit = (item: string, terms: Record<string, unknown>, o: { paragraph?: number; fb?: string; title?: string } = {}): RawUnit => ({
  link: { id: uuid(900), pair: "ru-kk", reviewer_label: "А. К." },
  item: { id: item, title: o.title ?? "Жайлау", source_text: "Первый абзац.\n\nВторой абзац.", model_text: "Бірінші.\n\nЕкінші.", persona: "quality:saule", prompt_version: null, focus_terms: null },
  feedback: [{ id: o.fb ?? uuid(700), paragraph: o.paragraph ?? 0, edited_text: null, ratings: {}, comment: "даты не сходятся", skipped: false, terms: terms as RawUnit["feedback"][number]["terms"], updated_at: "2026-12-01T10:00:00Z" }],
});

describe("#477: решение по находке — колонка decision, статус accepted", () => {
  it("decide: решение в колонке, из fix прежняя копия убрана; accepted → status accepted", () => {
    const f = finding({ id: uuid(1), fix: { ...FIX, decision: { verdict: "second", at: "t0" } } });
    const acc = decide(f, "accepted", "2026-12-02T10:00:00Z", "  да  ");
    expect(acc).toEqual({ fix: FIX, status: "accepted", decision: { verdict: "accepted", at: "2026-12-02T10:00:00Z", note: "да" } });
    expect(decide(f, "second", "t").status).toBe("new");
    expect(decide(f, "rejected", "t").status).toBe("dismissed");
    expect(undecide({ ...f, ...acc })).toEqual({ fix: FIX, status: "new", decision: null });
  });

  it("decisionOf читает колонку, а без неё — прежнее fix.decision; мусор — не решение", () => {
    expect(decisionOf(finding({ id: uuid(1), decision: { verdict: "accepted", at: "t" } }))?.verdict).toBe("accepted");
    expect(decisionOf(finding({ id: uuid(1), fix: { ...FIX, decision: { verdict: "second", at: "t" } } }))?.verdict).toBe("second");
    // колонка важнее старой копии (решение поменяли после переноса)
    expect(decisionOf(finding({ id: uuid(1), decision: { verdict: "rejected", at: "t2" }, fix: { ...FIX, decision: { verdict: "accepted", at: "t1" } } }))?.verdict).toBe("rejected");
    expect(decisionOf({ decision: "да", fix: { decision: { verdict: "может быть" } } })).toBeNull();
    expect(decisionOf(finding({ id: uuid(1), decision: null }))).toBeNull();
  });

  it("принятые: новый вид (status accepted) и старый (new + fix.decision) — одинаково; в предложении и скрытые — нет", () => {
    const now = finding({ id: uuid(1), status: "accepted", decision: { verdict: "accepted", at: "t" } });
    const old = finding({ id: uuid(2), fix: { ...FIX, decision: { verdict: "accepted", at: "t" } } });
    const proposed = finding({ id: uuid(3), status: "proposed", proposal_id: uuid(50), decision: { verdict: "accepted", at: "t" } });
    const hidden = finding({ id: uuid(4), status: "dismissed", decision: { verdict: "accepted", at: "t" } });
    const fresh = finding({ id: uuid(5) });
    expect([now, old, proposed, hidden, fresh].map((f) => isAccepted(f))).toEqual([true, true, false, false, false]);
    expect([now, old, proposed, hidden, fresh].map((f) => needsDecision(f))).toEqual([false, false, false, false, true]);
    const pick = selectForProposal([now, old, proposed, hidden, fresh]);
    expect(pick.findings.map((f) => f.id)).toEqual([now.id, old.id]);
    expect(pick.notes.join(" ")).toMatch(/без решения «Принять».*: 1/);
    expect(groupByComponent([now, old, fresh, hidden]).find((g) => g.component === "glossary")!.open).toBe(3);
    expect(OPEN_STATUSES).toEqual(["new", "accepted"]);
    expect(LIVE_STATUSES).toContain("proposed");
  });

  it("слияние дублей решение не теряет — ни в колонке, ни в старом fix", () => {
    const draft = { ...finding({ id: uuid(9), item_ids: [uuid(31)], fingerprint: "fp" }), digest_id: null };
    const acc = finding({ id: uuid(1), fingerprint: "fp", status: "accepted", decision: { verdict: "accepted", at: "t" }, fix: { kind: "none", rule: "", src: "", wrong: "", right: "" }, item_ids: [uuid(30)] });
    const merged = mergeInto(acc, draft);
    expect(decisionOf(merged)?.verdict).toBe("accepted");
    expect(merged.fix.kind).toBe("glossary"); // правило из свежего разбора
    const plan = planMerge([acc], [{ draft, duplicateOf: null }]);
    expect(plan.update).toHaveLength(1);
    expect(plan.update[0]!.patch.decision).toEqual({ verdict: "accepted", at: "t" });
    expect("status" in plan.update[0]!.patch).toBe(false); // статус accepted слияние не сбрасывает
  });

  it("legacyDecisionShape: запись для базы до миграции — решение в fix, «принято» = new", () => {
    const f = finding({ id: uuid(1) });
    expect(legacyDecisionShape(decide(f, "accepted", "t"))).toEqual({ fix: { ...FIX, decision: { verdict: "accepted", at: "t" } }, status: "new" });
    expect(legacyDecisionShape(decide(f, "rejected", "t"))).toEqual({ fix: { ...FIX, decision: { verdict: "rejected", at: "t" } }, status: "dismissed" });
    expect(legacyDecisionShape(undecide({ fix: { ...FIX, decision: { verdict: "accepted", at: "t" } } }))).toEqual({ fix: FIX, status: "new" });
    expect(legacyDecisionShape({ status: "accepted" as const })).toEqual({ status: "new" });
  });
});

describe("#477: находки про банк («непонятен оригинал»)", () => {
  const A = uuid(101);
  const B = uuid(102);

  it("bank — не компонент перевода: нет во вкладке «Находки», в предложениях и среди «решить»", () => {
    const bank = finding({ id: uuid(1), component: BANK_COMPONENT, fingerprint: bankFingerprint(A), status: "accepted", decision: { verdict: "accepted", at: "t" } });
    expect(isFindingComponent("bank")).toBe(false);
    expect(groupByComponent([bank]).every((g) => g.findings.length === 0)).toBe(true);
    expect(selectForProposal([bank]).findings).toEqual([]);
    expect(needsDecision(finding({ id: uuid(2), component: BANK_COMPONENT }))).toBe(false);
  });

  it("bankDraft: одна находка на текст, в feedback_ids — только настоящие uuid", () => {
    const d = bankDraft({ item_id: A, link_id: uuid(900), pair: "ru-kk", title: "  ", feedback_ids: [`${A}:0`, uuid(700)] }, uuid(800));
    expect(d).toMatchObject({ component: "bank", fingerprint: `bank:${A}`, item_ids: [A], link_ids: [uuid(900)], feedback_id: uuid(700), feedback_ids: [uuid(700)], summary: "Непонятен оригинал: текст без названия", digest_id: uuid(800), count: 1 });
    expect(d.fix.kind).toBe("none");
  });

  it("разбор записывает находку про банк один раз, без ИИ; обычные отзывы — мимо", async () => {
    const repo = new MemoryDigestRepo();
    const units = [unit(A, { $: { orig: true } }), unit(B, { $: { verdict: "ok" } }, { fb: uuid(701) })];
    expect(await recordBankFindings(repo, units, uuid(800))).toBe(1);
    expect(await recordBankFindings(repo, units, uuid(801))).toBe(0);
    const rows = await repo.findings({ component: BANK_COMPONENT });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ fingerprint: `bank:${A}`, status: "new", feedback_ids: [uuid(700)], pair: "ru-kk" });
  });

  it("«Оставить»: находка закрыта с решением, отзыв не трогаем; карточка уходит и после нового разбора не возвращается", async () => {
    const repo = new MemoryDigestRepo();
    const u = unit(A, { $: { skip: "orig_unclear" } }, { paragraph: -1 });
    await recordBankFindings(repo, [u], null);
    const before = structuredClone(u);
    expect(await decideBank(repo, { item_id: A }, "rejected", "2026-12-02T12:00:00Z", "текст оставлен")).toBe("finding");
    expect(u).toEqual(before); // ни kept в terms, ни updated_at — digest не разберёт текст заново
    const [f] = await repo.findings({ component: BANK_COMPONENT });
    expect(f).toMatchObject({ status: "dismissed", decision: { verdict: "rejected", at: "2026-12-02T12:00:00Z", note: "текст оставлен" } });
    const decided = await decidedBank(repo);
    expect([...decided]).toEqual([A]);
    const input = { link: u.link, item: { id: A, title: "Жайлау", source_text: u.item.source_text, item_ref: null, persona: "quality:saule" }, feedback: u.feedback };
    expect(bankCards([input])).toHaveLength(1); // без решений карточка есть
    expect(bankCards([input], decided)).toEqual([]);
    expect(await recordBankFindings(repo, [u], null)).toBe(0); // решённую не плодим заново
  });

  it("решение раньше разбора: находка создаётся из карточки; о карточке известен только текст — запасной путь", async () => {
    const repo = new MemoryDigestRepo();
    expect(await decideBank(repo, { item_id: A, link_id: uuid(900), pair: "ru-kk", title: "Той" }, "accepted", "t", "текст в архив")).toBe("finding");
    expect((await repo.findings({ component: BANK_COMPONENT }))[0]).toMatchObject({ status: "dismissed", summary: "Непонятен оригинал: Той", decision: { verdict: "accepted" } });
    expect(await decideBank(repo, { item_id: B }, "rejected", "t")).toBe("legacy");
    expect(decidedBankItems(await repo.findings())).toEqual(new Set([A]));
  });

  it("решения до миграции (kept в отметке) по-прежнему скрывают карточку", () => {
    const u = unit(A, { $: { orig: true, kept: true } });
    const input = { link: u.link, item: { id: A, title: "Жайлау", source_text: u.item.source_text, item_ref: null, persona: "quality:saule" }, feedback: u.feedback };
    expect(bankCards([input])).toEqual([]);
  });
});

// ---- база до миграции: PostgREST отвечает ошибкой на колонку decision / новые значения проверок ----

type Call = { op: string; cols?: string; body?: unknown };
/** Заглушка клиента Supabase: схема «до» (нет decision, проверки не знают accepted / bank) или «после». */
function fakeDb(migrated: boolean, rows: Record<string, unknown>[] = []) {
  const calls: Call[] = [];
  const noCol = { code: "42703", message: "column quality_findings.decision does not exist" };
  const noColWrite = { code: "PGRST204", message: "Could not find the 'decision' column of 'quality_findings' in the schema cache" };
  const check = (what: string) => ({ code: "23514", message: `new row for relation "quality_findings" violates check constraint "quality_findings_${what}_check"` });
  const violates = (body: Record<string, unknown>) => {
    if (migrated) return null;
    if ("decision" in body) return noColWrite;
    if (body.status === "accepted") return check("status");
    if (body.component === "bank") return check("component");
    return null;
  };
  const builder = (call: Call, result: () => { data: unknown; error: unknown }) => {
    const b: Record<string, unknown> = {};
    for (const m of ["order", "eq", "in", "limit"]) b[m] = () => b;
    b.select = (cols: string) => {
      call.cols = cols;
      return b;
    };
    b.then = (ok: (v: unknown) => unknown) => {
      calls.push({ ...call });
      const r = result();
      const badCols = !migrated && /\bdecision\b/.test(call.cols ?? "");
      return Promise.resolve(ok(badCols && !r.error ? { data: null, error: noCol } : r));
    };
    return b;
  };
  const db = {
    from: () => ({
      select: (cols: string) => builder({ op: "select", cols }, () => ({ data: rows, error: null })),
      insert: (body: Record<string, unknown>[]) => builder({ op: "insert", body }, () => ({ data: body, error: body.map(violates).find(Boolean) ?? null })),
      update: (body: Record<string, unknown>) => builder({ op: "update", body }, () => ({ data: null, error: violates(body) })),
    }),
  };
  return { db: db as unknown as SupabaseClient, calls };
}

describe("#477: база до миграции — запасной путь, после — прямой", () => {
  const row = finding({ id: uuid(1) });

  it("чтение: без колонки decision повторяем без неё (страницы /admin/quality не падают)", async () => {
    const { db, calls } = fakeDb(false, [row as unknown as Record<string, unknown>]);
    const got = await new SupabaseDigestRepo(db).findings({ pair: "ru-kk" });
    expect(got).toHaveLength(1);
    expect(calls.map((c) => /\bdecision\b/.test(c.cols ?? ""))).toEqual([true, false]);
  });

  it("запись решения: до миграции — в fix.decision и status new; после — колонка и accepted", async () => {
    const patch = decide(row, "accepted", "t");
    const old = fakeDb(false);
    await new SupabaseDigestRepo(old.db).updateFinding(row.id, patch);
    expect(old.calls.map((c) => c.body)).toEqual([patch, { fix: { ...FIX, decision: { verdict: "accepted", at: "t" } }, status: "new" }]);
    const now = fakeDb(true);
    await new SupabaseDigestRepo(now.db).updateFinding(row.id, patch);
    expect(now.calls.map((c) => c.body)).toEqual([patch]);
  });

  it("находка про банк до миграции: «legacy» (вызывающий ставит прежнюю отметку), разбор не падает", async () => {
    const { db } = fakeDb(false);
    const repo = new SupabaseDigestRepo(db);
    expect(await decideBank(repo, { item_id: uuid(101), link_id: uuid(900), pair: "ru-kk", title: "Той" }, "rejected", "t")).toBe("legacy");
    const logs: string[] = [];
    expect(await recordBankFindings(repo, [unit(uuid(101), { $: { orig: true } })], null, (l) => logs.push(l))).toBe(0);
    expect(logs.join(" ")).toMatch(/нет миграции #477/);
  });

  it("чужая ошибка базы — не «до миграции»: не глотаем", async () => {
    expect(beforeQualityB({ code: "23514", message: 'violates check constraint "quality_findings_summary_check"' })).toBe(false);
    expect(beforeQualityB({ code: "42501", message: "permission denied for table quality_findings" })).toBe(false);
    expect(beforeQualityB({ code: "42703", message: "column quality_findings.decision does not exist" })).toBe(true);
    expect(beforeQualityB(null)).toBe(false);
  });
});
