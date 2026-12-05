// Чат D (#850, флаг chapter_polish): литературная запись в отчёте ОТК — блок комментария PR и строки журнала.
// Цель (задача чата D): запись выигрывает у текущей главы у попарного судьи ≥ 60 % применённых глав, факты 0 ❌ (судья
// фактов у применённых и эталон личности — не хуже книги без записи), фраз с новыми словами — 0. Ворота флага ОТК это не
// меняет: блок — отчёт, а решение о выкатке флага — за Данилом.
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import type { OtkPersonaResult } from "@/lib/otk/result";
import { chapterTitle } from "@/lib/book/assemble/source";

export const POLISH_WIN_TARGET: number = OTK_THRESHOLDS.polish.winTarget;

const pct = (x: number | null) => (x === null ? "—" : `${Math.round(x * 100)} %`);
const one = (s: string) => s.replace(/\s*\n+\s*/g, " ⏎ ").replace(/\|/g, "∣");

export interface PolishSummary {
  /** Глав, показанных главой, которые шли в запись */
  tried: number;
  applied: number;
  /** Попарный судья у применённых: запись / равно / текущая глава */
  wins: number;
  ties: number;
  losses: number;
  judged: number;
  winShare: number | null;
  /** Отказы по правилам (code: numbers, names…; judge — судья фактов) */
  rejects: Record<string, number>;
  /** ❌ судьи фактов у всех записей, дошедших до него (у применённых — 0 по построению) */
  factIssues: number;
  /** Эталон личностей: потеряно без записи → с записью */
  lostBase: number;
  lostPolished: number;
  newWords: string[];
}

export function polishSummary(results: readonly OtkPersonaResult[]): PolishSummary | null {
  const chapters = results.flatMap((r) => r.chapters.filter((c) => c.polish).map((c) => ({ persona: r.persona, c })));
  if (!chapters.length) return null;
  const applied = chapters.filter((x) => x.c.polish!.applied);
  const judged = applied.filter((x) => x.c.polish!.pairwise);
  const v = (k: string) => judged.filter((x) => x.c.polish!.pairwise!.verdict === k).length;
  const rejects: Record<string, number> = {};
  for (const x of chapters) if (!x.c.polish!.applied) for (const r of new Set(x.c.polish!.reasons.map((s) => s.split(":")[0]!.trim()))) rejects[r] = (rejects[r] ?? 0) + 1;
  const withFacts = results.filter((r) => r.polishFacts);
  return {
    tried: chapters.length,
    applied: applied.length,
    wins: v("chapter"),
    ties: v("tie"),
    losses: v("stories"),
    judged: judged.length,
    winShare: judged.length ? v("chapter") / judged.length : null,
    rejects,
    factIssues: chapters.reduce((n, x) => n + (x.c.polish!.facts?.issues ?? 0), 0),
    lostBase: withFacts.reduce((n, r) => n + r.polishFacts!.base.lost, 0),
    lostPolished: withFacts.reduce((n, r) => n + r.polishFacts!.polished.lost, 0),
    newWords: applied.flatMap((x) => x.c.polish!.newWords.map((w) => `${x.persona} · ${x.c.title}: ${w}`)),
  };
}

/** Блок комментария PR; null — записи в прогоне не было (отчёт как раньше). */
export function polishMarkdown(results: readonly OtkPersonaResult[]): string | null {
  const s = polishSummary(results);
  if (!s) return null;
  const winOk = s.winShare !== null && s.winShare >= POLISH_WIN_TARGET;
  const factsOk = s.lostPolished <= s.lostBase;
  const L = [
    `### Литературная запись (chapter_polish) — ${winOk && factsOk && !s.newWords.length ? "🟢" : "🟡"}`,
    "",
    `- Применена: **${s.applied} из ${s.tried}** глав, показанных главой${Object.keys(s.rejects).length ? ` · не применена: ${Object.entries(s.rejects).map(([k, n]) => `${k} ${n}`).join(", ")}` : ""}`,
    `- ${winOk ? "✅" : "⚠️"} Запись против текущей главы (попарный судья, два порядка): **запись ${pct(s.winShare)}** (цель ≥ ${pct(POLISH_WIN_TARGET)}) · запись ${s.wins} / равно ${s.ties} / глава ${s.losses} из ${s.judged}`,
    `- ${factsOk ? "✅" : "🔴"} Факты: у применённых судья фактов — 0 ❌ (по правилу показа); всего ❌ у записей, дошедших до судьи: ${s.factIssues} · эталон личностей ❌ без записи ${s.lostBase} → с записью ${s.lostPolished}`,
    `- ${s.newWords.length ? "⚠️" : "✅"} Связки без новых фактов: фраз записи с новыми словами — ${s.newWords.length}${s.newWords.length ? ` (посмотреть глазами: ${s.newWords.slice(0, 3).map(one).join("; ")})` : ""}`,
    "",
  ];
  return L.join("\n");
}

/** Строки журнала личности: итог записи по главам и тексты «до / после» (агент читает журнал, артефакты ему недоступны). */
export function polishLog(r: OtkPersonaResult): string {
  const out: string[] = [];
  for (const c of r.chapters) {
    if (!c.polish) continue;
    const p = c.polish;
    const pw = p.pairwise ? ` · судья: ${{ chapter: "запись", tie: "равно", stories: "глава" }[p.pairwise.verdict]}` : "";
    out.push(`  ✍️ ${r.persona} · ${chapterTitle(c.block)}: ${p.applied ? "применена" : `не применена — ${p.reasons.join("; ").slice(0, 300)}`}${p.lengthRatio !== null ? ` · длина ${Math.round(p.lengthRatio * 100)} %` : ""}${pw}`);
    for (const w of p.newWords.slice(0, 3)) out.push(`    ⚠️ новые слова: ${w}`);
  }
  // «до / после» — целиком, группой журнала: из них берутся примеры для PR
  for (const c of r.chapters) {
    if (!c.polish?.before || !c.polish.after) continue;
    out.push(`::group::POLISH ${r.persona} ${c.block}`, `=== ДО (${chapterTitle(c.block)})`, c.polish.before, `=== ПОСЛЕ${c.polish.applied ? "" : " (не применена)"}`, c.polish.after, "::endgroup::");
  }
  return out.join("\n");
}
