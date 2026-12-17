import "server-only";
// Л2e (#1306, флаг review_v2): «Решения» — одна карточка на экран (решение 16.12: решает Данил, админка не раздувается).
// Карточки — находки разбора (quality_findings), ждущие решения: тексты фраз и интерфейса, голос (Л1e), правки книги.
//   «Принять»            — decide accepted; правка ПРОМПТА → workflow quality-propose строит PR из этой находки и PR
//                          сливается при зелёных ci, e2e, flag-line и eval без 🔴 (settlePrompts при открытии экрана; красное —
//                          PR закрывается, карточка возвращается с причиной);
//   «Отклонить»          — rejected (скрыта); «Спросить второго» — second; «Позже» — ничего не пишет (только этот экран);
//   «Принять все безопасные» — текст и голос с ≥ 2 согласными носителями и зелёным eval языка;
//   «Принять озвучку»    — кнопка на карточке: workflow voice-promote (staging → прод, apply) для ОДНОЙ фразы карточки;
//                          язык целиком — «Перенести озвучку языка в прод» на слое «Голос · <язык>» (Л3b, #1341).
import { loadProposals, mergePr, mergeToken, prInfo, releaseFindings, closePr, updateProposal } from "@/app/admin/quality/changes/_lib/store";
import { canDispatch, digestRepo, dispatchPropose } from "@/app/admin/quality/findings/_lib/store";
import { createGithub } from "@/lib/bot/github";
import { BANK_COMPONENT, COMPONENT_RU, decide, needsDecision, type DecisionVerdict, type QualityFinding } from "@/lib/quality/findings";
import { approvalGate, asPairEval } from "@/lib/quality/proposal-eval";
import { kvGet, kvSet } from "./kv";
import {
  agreeing,
  evalGate,
  isPromptComponent,
  isSafe,
  langOfFindingPair,
  layerOfComponent,
  settleOf,
  type LangReport,
  type Layer,
} from "./model";
import type { ReviewTaskLang } from "@/lib/types";

export interface DecisionCard {
  id: string;
  lang: ReviewTaskLang;
  layer: Layer;
  component: string;
  componentRu: string;
  summary: string;
  before: string;
  after: string;
  /** Инициалы и надёжность каждого носителя (из доказательств) */
  who: { reviewer: string; note: string }[];
  /** Сколько носителей согласны с правкой */
  agree: number;
  /** Строка eval языка */
  evalLine: string;
  safe: boolean;
  prompt: boolean;
  /** Вернулась после красных проверок PR — причина */
  returned: string | null;
}

const RETURN_KEY = "decision.returned";
const AUTO_KEY = "decision.auto";

/** Находки, ждущие решения, — карточками. Без банка (у него свой экран в «Качестве»). */
export async function decisionCards(report: LangReport | null, filter?: { lang?: ReviewTaskLang; layer?: Layer }): Promise<DecisionCard[]> {
  const { repo } = digestRepo();
  let all: QualityFinding[] = [];
  try {
    all = await repo.findings({ statuses: ["new"] });
  } catch {
    return [];
  }
  const returned = (await kvGet<Record<string, string>>(RETURN_KEY).catch(() => null)) ?? {};
  // одна и та же правка от разных носителей может лечь в разные находки (разбор по ссылкам) — согласие считаем по группе
  const norm = (t: string) => t.replace(/\s+/g, " ").trim().toLowerCase();
  const keyOf = (f: QualityFinding) => `${f.pair}|${f.component}|${f.fix?.src ?? ""}|${norm(f.fix?.right || f.evidence?.[0]?.after || "")}`;
  const group = new Map<string, Set<string>>();
  for (const f of all) for (const e of f.evidence ?? []) group.set(keyOf(f), (group.get(keyOf(f)) ?? new Set()).add(e.link_id));
  const out: DecisionCard[] = [];
  for (const f of all) {
    if (f.component === BANK_COMPONENT || !needsDecision(f)) continue;
    const lang = langOfFindingPair(f.pair);
    const layer = layerOfComponent(f.component);
    if (!lang || !layer) continue;
    if (filter?.lang && filter.lang !== lang) continue;
    if (filter?.layer && filter.layer !== layer) continue;
    const same = [...(group.get(keyOf(f)) ?? [])];
    // согласные из соседних находок с той же правкой — как доказательства этой
    const ev = [
      ...(f.evidence ?? []).map((e) => ({ link_id: e.link_id, after: e.after ?? "", kind: e.kind })),
      ...same.map((link_id) => ({ link_id, after: f.fix?.right || f.evidence?.[0]?.after || "", kind: "edit" })),
    ];
    const evalG = evalGate(report?.langs[lang], report?.overall);
    const first = f.evidence?.[0];
    out.push({
      id: f.id,
      lang,
      layer,
      component: f.component,
      componentRu: COMPONENT_RU[f.component] ?? f.component,
      summary: f.summary,
      before: f.fix?.wrong || first?.before || "",
      after: f.fix?.right || first?.after || "",
      who: (f.evidence ?? []).slice(0, 6).map((e) => ({ reviewer: e.reviewer, note: e.note ?? "" })),
      agree: agreeing({ component: f.component, evidence: ev }),
      evalLine: evalG.line,
      safe: isSafe({ component: f.component, evidence: ev }, evalG.state === "ok"),
      prompt: isPromptComponent(f.component),
      returned: returned[f.id] ?? null,
    });
  }
  // вернувшиеся с красными проверками — первыми, потом безопасные, потом по числу согласных
  return out.sort((a, b) => Number(Boolean(b.returned)) - Number(Boolean(a.returned)) || Number(b.safe) - Number(a.safe) || b.agree - a.agree);
}

export class DecisionError extends Error {}

async function forgetReturned(ids: readonly string[]): Promise<void> {
  const r = (await kvGet<Record<string, string>>(RETURN_KEY)) ?? {};
  if (!ids.some((id) => id in r)) return;
  for (const id of ids) delete r[id];
  await kvSet(RETURN_KEY, r);
}

/** Записать решение. Правка промпта при «Принять» — ещё и запуск quality-propose (PR) с авто-слиянием по зелёному. */
export async function decideCard(id: string, verdict: DecisionVerdict): Promise<string> {
  const { repo } = digestRepo();
  const [f] = await repo.findings({ ids: [id] });
  if (!f) throw new DecisionError("Нет такой находки.");
  if (f.proposal_id) throw new DecisionError("Находка уже в предложении (PR) — ждём проверок.");
  await repo.updateFinding(id, decide(f, verdict, new Date().toISOString(), "Л2e · Решения"));
  await forgetReturned([id]);
  if (verdict !== "accepted") return verdict === "rejected" ? "Отклонено." : "Спросим второго носителя.";
  if (!isPromptComponent(f.component)) return "Принято.";
  if (!canDispatch()) return `Принято. PR не запущен: нет GITHUB_TOKEN — Actions → quality-propose вручную (pair ${f.pair}, ids ${id}).`;
  await dispatchPropose(f.pair, "prompt", "button", [id]);
  const auto = (await kvGet<string[]>(AUTO_KEY)) ?? [];
  await kvSet(AUTO_KEY, [...new Set([id, ...auto])].slice(0, 100));
  return "Принято. PR с правкой промпта строится (2–4 мин) и сольётся сам при зелёных проверках и eval без 🔴.";
}

/** «Принять все безопасные (N)». Возвращает, сколько принято. */
export async function acceptSafe(report: LangReport | null): Promise<number> {
  const safe = (await decisionCards(report)).filter((c) => c.safe && !c.prompt);
  for (const c of safe) await decideCard(c.id, "accepted");
  return safe.length;
}

export interface SettleLine {
  pr: number;
  result: "merged" | "returned" | "wait";
  reason?: string;
}

/**
 * PR правок промпта, принятых в «Решениях»: зелёное — слить, красное — закрыть с причиной и вернуть карточку, идёт — ждать.
 * Вызывается при открытии «Решений» и «Языков» (без своего cron).
 */
export async function settlePrompts(): Promise<SettleLine[]> {
  const auto = (await kvGet<string[]>(AUTO_KEY).catch(() => null)) ?? [];
  if (!auto.length) return [];
  const { proposals } = await loadProposals({ statuses: ["draft", "eval", "ready"], limit: 50 }).catch(() => ({ proposals: [] }));
  const out: SettleLine[] = [];
  const done = new Set<string>();
  for (const p of proposals) {
    const mine = (p.findings ?? []).filter((id) => auto.includes(id));
    if (!mine.length || !p.pr_number) continue;
    const { pr, checks } = await prInfo(p.pr_number).catch(() => ({ pr: null, checks: null }));
    const s = settleOf(
      approvalGate({
        status: p.status,
        prNumber: p.pr_number,
        hasToken: Boolean(mergeToken()),
        pr,
        checks,
        before: asPairEval(p.eval_before),
        after: asPairEval(p.eval_after),
      }),
    );
    if (s.kind === "merge" && pr) {
      try {
        await mergePr(p.pr_number, pr.head_sha, `[Л2e] ${p.pair}: правка промпта по «Решениям»`);
        await updateProposal(p.id, { status: "approved", error: null });
        mine.forEach((id) => done.add(id));
        out.push({ pr: p.pr_number, result: "merged" });
      } catch (e) {
        out.push({ pr: p.pr_number, result: "wait", reason: e instanceof Error ? e.message.slice(0, 120) : "слияние не удалось" });
      }
    } else if (s.kind === "return") {
      const reason = `PR #${p.pr_number}: ${s.reason}`;
      await updateProposal(p.id, { status: "rejected", reject_reason: reason.slice(0, 500) });
      await releaseFindings(p, "reopen").catch(() => 0);
      if (mergeToken() && pr?.state === "open") await closePr(p.pr_number, reason).catch(() => undefined);
      // находки снова без решения → карточка вернётся в «Решения» с причиной
      const { repo } = digestRepo();
      for (const id of mine) await repo.updateFinding(id, { decision: null, status: "new" }).catch(() => undefined);
      const r = (await kvGet<Record<string, string>>(RETURN_KEY)) ?? {};
      for (const id of mine) r[id] = reason.slice(0, 300);
      await kvSet(RETURN_KEY, r);
      mine.forEach((id) => done.add(id));
      out.push({ pr: p.pr_number, result: "returned", reason: s.reason });
    } else out.push({ pr: p.pr_number, result: "wait", reason: s.kind === "wait" ? s.reason : "GitHub не ответил" });
  }
  if (done.size) await kvSet(AUTO_KEY, auto.filter((id) => !done.has(id)));
  return out;
}

// ---------------- голос в прод (Л3b, #1341): по выбору, не всю библиотеку ----------------

const PROMOTE_LOG_KEY = "voice_promote_log";

export interface PromoteLogEntry {
  at: string;
  /** Кто — вид и 8 знаков id сотрудника (actorTag), без имён */
  by: string;
  /** Что: «языки kk» / «id фраз: 1 (3f2a…)», без текстов */
  what: string;
  /** Язык для страницы слоя (у одной фразы — её язык) */
  lang: string | null;
  phrases: number;
}

/** Фраза карточки в библиотеке: ключ и язык. null — фразы нет в студийной библиотеке (её озвучивает живой синтез). */
export async function libraryPhraseOf(text: string): Promise<{ key: string; lang: string; ref: string } | null> {
  if (!text.trim()) return null;
  const { libraryTexts } = await import("@/lib/voice/library-texts");
  const { normalizeText, textKey } = await import("@/lib/voice/text");
  const { libraryLang } = await import("@/lib/voice/promote-select");
  const key = textKey(normalizeText(text));
  const t = libraryTexts().find((x) => x.key === key);
  return t ? { key: t.key, lang: libraryLang(t), ref: t.ref } : null;
}

/** Сколько фраз языка в студийной библиотеке (столько уедет «Перенести озвучку языка в прод», если все готовы на staging). */
export async function libraryCount(lang: string): Promise<number> {
  const { libraryTexts } = await import("@/lib/voice/library-texts");
  const { libraryLang } = await import("@/lib/voice/promote-select");
  return libraryTexts().filter((t) => libraryLang(t) === lang).length;
}

export async function promoteLog(lang?: string): Promise<PromoteLogEntry[]> {
  const log = (await kvGet<PromoteLogEntry[]>(PROMOTE_LOG_KEY).catch(() => null)) ?? [];
  return log.filter((e) => !lang || e.lang === lang).slice(0, 20);
}

/**
 * «Принять озвучку» (одна фраза, карточка «Решений») и «Перенести озвучку языка в прод» (слой «Голос · <язык>»):
 * workflow voice-promote (staging → прод, apply) ТОЛЬКО с выбором — всю библиотеку отсюда не перенести (это — Actions,
 * langs: all). Запись в журнал l2e.voice_promote_log. Проверка «суперадмин» — в действии (danil()).
 */
export async function promoteVoice(sel: { langs?: string[]; ids?: string[] }, log: { by: string; phrases: number; lang: string | null }): Promise<void> {
  const { parseSelection, selectionInputs, selectionLine } = await import("@/lib/voice/promote-select");
  const selection = parseSelection((sel.langs ?? []).join(","), (sel.ids ?? []).join(","));
  if (selection.all) throw new DecisionError("Всю библиотеку из админки не переносим — только язык или фразу.");
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new DecisionError(`Нет GITHUB_TOKEN — Actions → voice-promote вручную: apply, ${selectionLine(selection)}.`);
  const gh = createGithub({ repo: process.env.GITHUB_REPO ?? "prokodan/kniga-semyi", token });
  await gh.dispatch("voice-promote.yml", { target: "prod", apply: "true", partial: "false", comment: "1341", ...selectionInputs(selection) });
  const entry: PromoteLogEntry = {
    at: new Date().toISOString(),
    by: log.by,
    what: selectionLine(selection),
    lang: log.lang,
    phrases: log.phrases,
  };
  const prev = (await kvGet<PromoteLogEntry[]>(PROMOTE_LOG_KEY)) ?? [];
  await kvSet(PROMOTE_LOG_KEY, [entry, ...prev].slice(0, 200));
  console.log(`[languages] voice-promote: ${entry.what} (${log.by})`);
}
