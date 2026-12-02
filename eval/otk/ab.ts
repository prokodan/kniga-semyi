// ОТК: --mode ab — два варианта сборки попарно (две ветки или два промпта; docs/v2/QUALITY_OTK.md §8).
// На входе два артефакта прогонов (результаты по схеме lib/otk/result.ts с текстами глав). Для каждой главы, которая
// собрана в ОБОИХ вариантах, тот же судья в двух порядках выбирает лучший текст; статистика — как у главного вопроса
// (доля побед B с 95 % интервалом, вердикт лучше / не хуже / хуже / мало данных).
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { judgeSides } from "@/lib/otk/pairwise";
import { pct } from "@/lib/otk/passport";
import type { OtkPersonaResult, PairwiseResult } from "@/lib/otk/result";
import { VERDICT_ICON, VERDICT_RU, preference, type Calibration, type Preference } from "@/lib/otk/stats";

type Ai = Pick<AiRouter, "run"> & Partial<Pick<AiRouter, "runWithMeta">>;

export interface AbChapter {
  persona: string;
  block: string;
  title: string;
  /** «chapter» = лучше B, «stories» = лучше A (роли попарного судьи: B — то, что проверяем) */
  result: PairwiseResult | null;
  /** Тексты одинаковы — судью не зовём, «равно» */
  same: boolean;
  error?: string;
}

export interface AbReport {
  labelA: string;
  labelB: string;
  chapters: AbChapter[];
  /** Глав, собранных только в одном варианте */
  onlyA: string[];
  onlyB: string[];
  preference: Preference | null;
  markdown: string;
}

export async function runAb(ai: Ai, a: readonly OtkPersonaResult[], b: readonly OtkPersonaResult[], o: { labelA?: string; labelB?: string; calibration?: Calibration | null } = {}): Promise<AbReport> {
  const labelA = o.labelA ?? a[0]?.variant ?? "A";
  const labelB = o.labelB ?? b[0]?.variant ?? "B";
  const chapters: AbChapter[] = [];
  const onlyA: string[] = [];
  const onlyB: string[] = [];
  for (const ra of a) {
    const rb = b.find((x) => x.persona === ra.persona);
    if (!rb) continue;
    for (const ca of ra.chapters) {
      const cb = rb.chapters.find((x) => x.block === ca.block);
      const ta = ca.texts?.chapter.trim();
      const tb = cb?.texts?.chapter.trim();
      const id = `${ra.persona} · ${ca.title}`;
      if (ta && !tb) onlyA.push(id);
      if (!ta && tb) onlyB.push(id);
      if (!ta || !tb) continue;
      if (ta === tb) {
        chapters.push({ persona: ra.persona, block: ca.block, title: ca.title, result: null, same: true });
        continue;
      }
      try {
        // что рассказчик сказал — рассказы раздела (после редактуры они близки к его словам)
        const stories = [{ id: ca.block, question: "", answer: (ca.texts?.stories ?? cb?.texts?.stories ?? "").slice(0, 12000) || ta }];
        const result = await judgeSides(ai, { id: ca.block, title: ca.title, stories }, { chapter: tb, stories: ta });
        chapters.push({ persona: ra.persona, block: ca.block, title: ca.title, result, same: false });
      } catch (e) {
        if (!(e instanceof AiUnavailableError)) throw e;
        chapters.push({ persona: ra.persona, block: ca.block, title: ca.title, result: null, same: false, error: e.message.slice(0, 200) });
      }
    }
  }
  const verdicts = chapters.filter((c) => c.same || c.result).map((c) => (c.same ? ("tie" as const) : c.result!.verdict));
  const pref = verdicts.length ? preference(verdicts, { calibration: o.calibration }) : null;
  const L: string[] = [`## ОТК — A/B: «${labelB}» против «${labelA}»`, ""];
  if (!pref) L.push("Сравнивать нечего: нет глав, собранных в обоих вариантах.");
  else {
    L.push(
      `${VERDICT_ICON[pref.verdict]} **«${labelB}» ${VERDICT_RU[pref.verdict]}**, чем «${labelA}»: доля побед B ${pct(pref.share)} [${pct(pref.lo)}–${pct(pref.hi)}] · B лучше ${pref.wins} / равно ${pref.ties} / A лучше ${pref.losses} из ${pref.n} глав · допуск ±${pct(pref.margin)}${pref.calibrated ? "" : " (запасной — шум судьи не откалиброван)"}.`,
      "",
      "| Личность · глава | Лучше | Причина судьи |",
      "| --- | --- | --- |",
    );
    for (const c of chapters) {
      const who = c.same ? "тексты одинаковы" : !c.result ? "не оценено" : c.result.verdict === "chapter" ? `B — ${labelB}` : c.result.verdict === "stories" ? `A — ${labelA}` : c.result.agreed ? "равно" : "равно (порядки не согласились)";
      // в причине судьи «глава» = вариант B, «рассказы» = вариант A (роли попарного сравнения)
      const reason = (c.result?.reason ?? c.error ?? "").replace(/«глава»/g, "B").replace(/«рассказы»/g, "A");
      L.push(`| ${c.persona} · ${c.title} | ${who} | ${reason.replace(/\|/g, "/").replace(/\n/g, " ").slice(0, 300)} |`);
    }
  }
  if (onlyA.length) L.push("", `Собраны только в «${labelA}»: ${onlyA.join(", ")}`);
  if (onlyB.length) L.push("", `Собраны только в «${labelB}»: ${onlyB.join(", ")}`);
  return { labelA, labelB, chapters, onlyA, onlyB, preference: pref, markdown: L.join("\n") };
}
