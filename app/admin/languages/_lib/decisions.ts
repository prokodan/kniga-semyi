import "server-only";
// Л2e (#1306, флаг review_v2): «Решения» — одна карточка на экран (решение 16.12: решает Данил, админка не раздувается).
// Карточки — находки разбора (quality_findings), ждущие решения: тексты фраз и интерфейса, голос (Л1e), правки книги.
//   «Принять»            — decide accepted; правка ПРОМПТА → workflow quality-propose строит PR из этой находки. Сам он НЕ сливается
//                          (решение Данила 25.12): открыть экран — только посмотреть (promptQueue), слить — кнопка «Слить в прод»
//                          на «Правки перед выпуском», проверки красные — кнопка «Вернуть карточку» (returnPrompt);
//   «Отклонить»          — rejected (скрыта); «Спросить второго» — second; «Позже» — ничего не пишет (только этот экран);
//   «Принять все безопасные» — текст и голос с ≥ 2 согласными носителями и зелёным eval языка;
//   «Принять озвучку»    — кнопка на карточке: workflow voice-promote (staging → прод, apply) для ОДНОЙ фразы карточки;
//                          язык целиком — «Перенести озвучку языка в прод» на слое «Голос · <язык>» (Л3b, #1341).
import { closePr, getProposal, loadProposals, mergeToken, prInfo, releaseFindings, updateProposal } from "@/app/admin/quality/changes/_lib/store";
import { canDispatch, digestRepo, dispatchPropose } from "@/app/admin/quality/findings/_lib/store";
import { createGithub } from "@/lib/bot/github";
import { BANK_COMPONENT, COMPONENT_RU, decide, needsDecision, type DecisionVerdict, type QualityFinding, type QualityProposal } from "@/lib/quality/findings";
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

/** Записать решение. Правка промпта при «Принять» — ещё и запуск quality-propose (PR); в прод — только кнопкой. */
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
  return "Принято. Правка готовится (2–4 мин) и проверяется. В прод она уйдёт только по вашей кнопке: «Правки перед выпуском».";
}

/** «Принять все безопасные (N)». Возвращает, сколько принято. */
export async function acceptSafe(report: LangReport | null): Promise<number> {
  const safe = (await decisionCards(report)).filter((c) => c.safe && !c.prompt);
  for (const c of safe) await decideCard(c.id, "accepted");
  return safe.length;
}

export interface PromptLine {
  /** id предложения — для ссылки на кнопку и «Вернуть карточку» */
  id: string;
  pr: number;
  /** ready — можно слить кнопкой; failed — проверки красные, карточку надо вернуть; wait — проверки идут */
  state: "ready" | "failed" | "wait";
  reason?: string;
}

async function promptState(p: QualityProposal): Promise<{ state: PromptLine["state"]; reason?: string; open: boolean }> {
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
  const open = pr?.state === "open";
  if (s.kind === "merge") return { state: "ready", open };
  return { state: s.kind === "return" ? "failed" : "wait", reason: s.reason, open };
}

const autoIds = async () => (await kvGet<string[]>(AUTO_KEY).catch(() => null)) ?? [];

/**
 * Правки промпта, принятые в «Решить»: готова, проверки красные или ещё идут. ТОЛЬКО читает: зовётся при открытии страниц,
 * поэтому ничего не сливает, не закрывает и не пишет.
 */
export async function promptQueue(): Promise<PromptLine[]> {
  const auto = await autoIds();
  if (!auto.length) return [];
  const { proposals } = await loadProposals({ statuses: ["draft", "eval", "ready"], limit: 50 }).catch(() => ({ proposals: [] }));
  const mine = proposals.filter((p) => p.pr_number && (p.findings ?? []).some((id) => auto.includes(id)));
  return Promise.all(
    mine.map(async (p) => {
      const { state, reason } = await promptState(p);
      return { id: p.id, pr: p.pr_number!, state, ...(reason ? { reason } : {}) };
    }),
  );
}

/** Карточки отклонённой правки — снова без решения, с причиной. Только те, что приняты в «Решить» (остальными занята «Находки»). */
export async function reopenCards(findings: readonly string[], reason: string): Promise<void> {
  const auto = await autoIds();
  const mine = findings.filter((id) => auto.includes(id));
  if (!mine.length) return;
  const { repo } = digestRepo();
  for (const id of mine) await repo.updateFinding(id, { decision: null, status: "new" });
  const r = (await kvGet<Record<string, string>>(RETURN_KEY)) ?? {};
  for (const id of mine) r[id] = reason.slice(0, 300);
  await kvSet(RETURN_KEY, r);
  await kvSet(AUTO_KEY, auto.filter((id) => !mine.includes(id)));
}

/** «Вернуть карточку»: проверки правки красные — закрыть её и показать карточку в «Решить» снова, с причиной. */
export async function returnPrompt(id: string): Promise<string> {
  const p = await getProposal(id);
  if (!p?.pr_number || !["draft", "eval", "ready"].includes(p.status)) throw new DecisionError("Этой правки уже нет среди открытых.");
  const s = await promptState(p);
  if (s.state === "ready") throw new DecisionError(`Правка №${p.pr_number} уже готова: проверки зелёные. Решите её на «Правки перед выпуском».`);
  if (s.state === "wait") throw new DecisionError(`Правка №${p.pr_number} ещё проверяется: ${s.reason ?? "подождите"}`);
  const reason = `Правка №${p.pr_number}: ${s.reason}`;
  await updateProposal(p.id, { status: "rejected", reject_reason: reason.slice(0, 500) });
  await releaseFindings(p, "reopen");
  await reopenCards(p.findings ?? [], reason);
  if (mergeToken() && s.open)
    try {
      await closePr(p.pr_number, reason);
    } catch {
      return `Карточка вернулась с причиной. GitHub не закрыл правку №${p.pr_number} — закройте её там руками.`;
    }
  return `Карточка вернулась с причиной. Правка №${p.pr_number} закрыта.`;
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
