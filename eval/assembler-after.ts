// eval сборщика книги 2.0 — «после» (#447, docs/v2/BOOK_ASSEMBLER.md §3.4–3.5, §4): глава с флагом book_assembler.
//
// «Без флага» (runAssembler, #425) — истории раздела карточками подряд, edit v1. «С флагом» — истории после edit v2
// (#426 / #463), шаг assemble и ТЕ ЖЕ проверки кодом, что на сервере (lib/book/assemble): факты, «Голос», слова семьи,
// «Перечень имён», оценщик «Связности». Глава не прошла проверки — читатель видит истории v2 карточками (как в продукте).
// Оценщик один и тот же в обоих прогонах и видит пары «вопрос → ответ» (как судья в #463).
//
// Ворота включения флага (§4): на том же оценщике «Связность» с флагом выше, чем без; «Перечень имён» → 0; факты не
// хуже; «потеряно при сборке» = 0. Плюс сравнение с базой «до» из #453 (eval/baseline/assembler-before.md, --compare).
import { AiUnavailableError } from "@/lib/ai/types";
import { assembleWithRetry, judgeChapter, readerText } from "@/lib/book/assemble/chapter";
import { COHERENCE_MIN, VOICE_MIN, namesMetricWithLadders, type ChapterChecks, type Composed } from "@/lib/book/assemble/checks";
import { chapterGaps, chapterTitle, orderStories, type ChapterSource, type SourceStory } from "@/lib/book/assemble/source";
import { narratorGender } from "@/lib/book/narrator";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type FamilyEntity, type LifeBlock } from "@/lib/types";
import {
  judgeCoherence,
  namesMetric,
  runAssembler,
  splitParagraphs,
  storiesFromScript,
  storiesFromSimulation,
  voiceMetric,
  type AsmOptions,
  type AsmRun,
  type AsmStory,
  type AsmSummary,
  type CoherenceScore,
} from "./assembler";
import { SimBudgetError, withBudget } from "./sim/budget";
import { checkFacts, tally, type FactCheck } from "./sim/facts";

export interface AfterChapter {
  block: LifeBlock;
  title: string;
  stories: number;
  /** assembled — глава собрана и прошла проверки; rejected — не прошла, читатель видит истории v2 карточками */
  status: "assembled" | "rejected";
  /** Почему отклонена (проверки кода и / или оценщик) */
  reasons: string[];
  /** Что исправлено без ИИ */
  fixed: string[];
  attempts: number;
  /** Связность того, что видит читатель (собранная глава или карточки v2) */
  coherence: CoherenceScore | null;
  /** Связность собранного текста, даже если глава отклонена, — для подбора порогов */
  assembledCoherence: number | null;
  /** «Голос» и длина собранного текста (до порога) — для подбора порога «Голоса» */
  assembledVoice: number | null;
  assembledLength: number | null;
  voice: { sentences: number; verbatim: number; share: number; lengthRatio: number } | null;
  names: { paragraphs: number; flagged: number; maxNew: number };
  ladders: number;
  captions: number;
  /** Пустые must-пункты костяка */
  gaps: string[];
  /** Потеряно при сборке по проверке кода (имена, места, годы историй, которых нет в собранном тексте) */
  lost: string[];
}

export interface AfterRun {
  chapters: AfterChapter[];
  coherence: number | null;
  axes: AsmRun["axes"];
  names: { paragraphs: number; flagged: number; share: number };
  voice: AsmRun["voice"];
  facts: AsmRun["facts"];
  factChecks: FactCheck[];
  /** Факты-якоря, которые были в историях v2, но пропали из того, что видит читатель */
  lostInAssembly: string[];
  assembled: number;
  rejected: number;
  aiCalls: number;
  errors: string[];
  texts: { block: LifeBlock; status: AfterChapter["status"]; subtitle: string; epigraph: string; text: string }[];
}

export type AsmRunCompared = AsmRun & { after?: AfterRun };

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function toSource(persona: AsmOptions["persona"], block: LifeBlock, stories: AsmStory[], entities: FamilyEntity[]): ChapterSource {
  const own: SourceStory[] = stories
    .filter((s) => s.block === block && s.text_ru)
    .map((s, i) => ({
      id: s.id,
      questionId: s.questionId,
      question: s.question,
      title: s.title ?? "",
      text: s.text_ru!,
      quote: s.quote ?? "",
      facts: s.facts ?? [],
      answers: [s.answer, ...s.followups.map((f) => f.a)].filter((a) => a.trim()),
      followups: s.followups.map((f) => ({ question: f.q, answer: f.a })),
      // порядок записи = порядок, в котором спрашивали
      createdAt: new Date(Date.UTC(2026, 0, 1) + (stories.indexOf(s) * 60 + i) * 1000).toISOString(),
    }));
  return {
    block,
    storytellerName: persona.name,
    gender: persona.gender ?? narratorGender({ answers: own.map((s) => s.text), name: persona.name }),
    packs: persona.packs ?? DEFAULT_CULTURE_PACKS,
    stories: own,
    entities: entities.map((e) => ({ kind: e.kind, name_ru: e.name_ru, description: e.description })),
  };
}

/** Истории v2 карточками в порядке костяка — то, что видит читатель, если глава не прошла проверки. */
function cards(src: ChapterSource) {
  const ordered = orderStories(src.stories);
  return { text: ordered.map((s) => `## ${s.title}\n\n${s.text}`).join("\n\n"), paragraphs: ordered.flatMap((s) => splitParagraphs(s.text)) };
}

export async function runAssemblerAfter(o: AsmOptions): Promise<AfterRun> {
  const budget = withBudget(o.ai, o.maxCalls);
  const judge = withBudget(o.judgeAi ?? o.ai, LIFE_BLOCKS.length * 2);
  const errors: string[] = [];
  const scripted = o.persona.script.length > 0;
  const entities: FamilyEntity[] = [];
  const stories = scripted
    ? await storiesFromScript(o.persona, budget.ai, { blocks: o.blocks, v2: true, entitiesOut: entities })
    : await storiesFromSimulation(o.persona, budget.ai, { questions: o.questions ?? 4, maxCalls: o.maxCalls, bookAssembler: true });
  for (const s of stories) if (s.error) errors.push(`${s.questionId}: ${s.error}`);
  const kkOriginal = !scripted && o.persona.bookLangs?.[0] === "kk";

  const chapters: AfterChapter[] = [];
  const texts: AfterRun["texts"] = [];
  const storiesText: string[] = [];
  for (const block of LIFE_BLOCKS) {
    const src = toSource(o.persona, block, stories, entities);
    if (!src.stories.length) continue;
    storiesText.push(src.stories.map((s) => s.text).join("\n\n"));
    const answers = orderStories(src.stories).flatMap((s) => s.answers);
    let composed: Composed | null = null;
    let checks: ChapterChecks | null = null;
    let attempts = 0;
    const reasons: string[] = [];
    try {
      const a = await assembleWithRetry(budget.ai, src);
      composed = a.composed;
      checks = a.checks;
      attempts = a.attempts;
      if (!checks.ok) reasons.push(...checks.issues.filter((i) => i.severity === "fail").map((i) => `${i.check}: ${i.detail}`));
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      errors.push(`сборка «${chapterTitle(block)}»: ${e.message}`);
      reasons.push(`сборка не удалась: ${e.message.slice(0, 160)}`);
    }
    // оценщик — тот же, что у «без флага»; собранный текст оцениваем всегда (порог подбираем на всех главах)
    let assembledScore: CoherenceScore | null = null;
    if (composed?.text.trim()) {
      try {
        const c = await judgeChapter(judge.ai, src, readerText(composed));
        assembledScore = { ...c, id: block };
        if (c.avg < COHERENCE_MIN) reasons.push(`coherence: связность ${c.avg.toFixed(2)} ниже порога ${COHERENCE_MIN}`);
      } catch (e) {
        if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
        errors.push(`связность «${chapterTitle(block)}»: ${e.message}`);
        reasons.push("coherence: оценщик не ответил");
      }
    }
    const ok = Boolean(composed && checks?.ok && assembledScore && assembledScore.avg >= COHERENCE_MIN);
    let coherence = assembledScore;
    let shown: { text: string; names: AfterChapter["names"]; voiceText: string };
    if (ok && composed) {
      const n = namesMetricWithLadders(composed.paragraphs, o.persona.people);
      shown = { text: readerText(composed), names: { paragraphs: n.paragraphs, flagged: n.flagged, maxNew: n.maxNew }, voiceText: composed.text };
    } else {
      // как в продукте: глава не прошла — истории (уже v2) карточками; их связность судит тот же оценщик
      const c = cards(src);
      const n = namesMetric(c.paragraphs, o.persona.people);
      shown = { text: c.text, names: { paragraphs: n.paragraphs, flagged: n.flagged, maxNew: n.maxNew }, voiceText: c.text };
      try {
        coherence = await judgeCoherence(judge.ai, { block, title: chapterTitle(block), stories: orderStories(src.stories).map((s) => stories.find((x) => x.id === s.id)!), text: c.text, paragraphs: c.paragraphs });
      } catch (e) {
        if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
        errors.push(`связность карточек «${chapterTitle(block)}»: ${e.message}`);
        coherence = null;
      }
    }
    const voice = kkOriginal ? null : voiceMetric(shown.voiceText, answers);
    chapters.push({
      block,
      title: chapterTitle(block),
      stories: src.stories.length,
      status: ok ? "assembled" : "rejected",
      reasons,
      fixed: composed?.fixed ?? [],
      attempts,
      coherence,
      assembledCoherence: assembledScore?.avg ?? null,
      assembledVoice: checks && !kkOriginal ? checks.scores.voice.share : null,
      assembledLength: checks ? checks.scores.lengthRatio : null,
      voice,
      names: shown.names,
      ladders: ok && composed ? composed.paragraphs.filter((p) => p.ladder).length : 0,
      captions: ok && composed ? composed.captions.length : 0,
      gaps: chapterGaps(src).map((g) => `${g.item} ${g.title}`),
      lost: checks?.scores.facts.lost ?? [],
    });
    texts.push({ block, status: ok ? "assembled" : "rejected", subtitle: ok ? composed!.subtitle : "", epigraph: ok ? composed!.epigraph : "", text: shown.text });
  }

  const judged = chapters.filter((c) => c.coherence);
  const axes = judged.length
    ? { seams: mean(judged.map((c) => c.coherence!.seams)), flow: mean(judged.map((c) => c.coherence!.flow)), order: mean(judged.map((c) => c.coherence!.order)), consistency: mean(judged.map((c) => c.coherence!.consistency)), repeats: mean(judged.map((c) => c.coherence!.repeats)) }
    : null;
  const np = chapters.reduce((n, c) => n + c.names.paragraphs, 0);
  const nf = chapters.reduce((n, c) => n + c.names.flagged, 0);
  const voiced = chapters.filter((c) => c.voice);
  const vs = voiced.reduce((n, c) => n + c.voice!.sentences, 0);
  const vv = voiced.reduce((n, c) => n + c.voice!.verbatim, 0);
  const allText = texts.map((t) => t.text).join("\n\n");
  const factChecks = checkFacts(o.persona.keyFacts, allText);
  // «потеряно при сборке»: якорь был в историях v2, а в том, что видит читатель, его нет (или год исказился)
  const inStories = checkFacts(o.persona.keyFacts, storiesText.join("\n\n"));
  const lostInAssembly = factChecks.filter((f, i) => f.status !== "found" && inStories[i]?.status === "found").map((f) => f.fact);
  return {
    chapters,
    coherence: judged.length ? mean(judged.map((c) => c.coherence!.avg)) : null,
    axes,
    names: { paragraphs: np, flagged: nf, share: np ? nf / np : 0 },
    voice: voiced.length ? { sentences: vs, verbatim: vv, share: vs ? vv / vs : 0, lengthRatio: mean(voiced.map((c) => c.voice!.lengthRatio)) } : null,
    facts: tally(factChecks),
    factChecks,
    lostInAssembly,
    assembled: chapters.filter((c) => c.status === "assembled").length,
    rejected: chapters.filter((c) => c.status === "rejected").length,
    aiCalls: budget.used() + judge.used(),
    errors,
    texts,
  };
}

/** «Без флага» и «с флагом» одним прогоном: тот же персонаж, тот же оценщик. */
export async function runAssemblerCompared(o: AsmOptions): Promise<AsmRunCompared> {
  const before = await runAssembler(o);
  const after = await runAssemblerAfter(o);
  return { ...before, after };
}

// ---------------- база «до» из #453 ----------------

export interface BaselineRow {
  persona: string;
  coherence: number | null;
  namesFlagged: number;
  namesParagraphs: number;
  voice: number | null;
  facts: { found: number; distorted: number; lost: number };
}

/** База из отчёта eval (markdown-таблица «Личность | … |», как в комментарии PR #453) или из assembler.json. */
export function parseBaseline(raw: string): BaselineRow[] {
  if (raw.trim().startsWith("{")) {
    const s = JSON.parse(raw) as AsmSummary;
    return s.runs.map((r) => ({ persona: r.persona, coherence: r.coherence, namesFlagged: r.names.flagged, namesParagraphs: r.names.paragraphs, voice: r.voice?.share ?? null, facts: r.facts }));
  }
  const rows: BaselineRow[] = [];
  for (const line of raw.split("\n")) {
    const m = /^\|\s*[^|]*\(([a-z]+)\)\s*\|[^|]*\|[^|]*\|[^|]*\|\s*\*\*([\d.]+|—)\*\*\s*\|[^|]*\|\s*(\d+) из (\d+)[^|]*\|\s*([^|]*)\|[^|]*\|\s*(\d+) (\d+) (\d+)\s*\|/.exec(line);
    if (!m) continue;
    const voice = /(\d+)\s*%/.exec(m[5]!);
    rows.push({
      persona: m[1]!,
      coherence: m[2] === "—" ? null : Number(m[2]),
      namesFlagged: Number(m[3]),
      namesParagraphs: Number(m[4]),
      voice: voice ? Number(voice[1]) / 100 : null,
      facts: { found: Number(m[6]), distorted: Number(m[7]), lost: Number(m[8]) },
    });
  }
  return rows;
}

// ---------------- ворота и отчёт ----------------

export interface Gate {
  name: string;
  ok: boolean;
  detail: string;
}

export function gates(runs: AsmRunCompared[]): Gate[] {
  const both = runs.filter((r) => r.after && r.coherence !== null && r.after.coherence !== null);
  const cb = mean(both.map((r) => r.coherence!));
  const ca = mean(both.map((r) => r.after!.coherence!));
  const withAfter = runs.filter((r) => r.after);
  const nf = withAfter.reduce((n, r) => n + r.after!.names.flagged, 0);
  const np = withAfter.reduce((n, r) => n + r.after!.names.paragraphs, 0);
  const fb = withAfter.reduce((a, r) => ({ found: a.found + r.facts.found, distorted: a.distorted + r.facts.distorted }), { found: 0, distorted: 0 });
  const fa = withAfter.reduce((a, r) => ({ found: a.found + r.after!.facts.found, distorted: a.distorted + r.after!.facts.distorted }), { found: 0, distorted: 0 });
  const lost = withAfter.flatMap((r) => r.after!.lostInAssembly.map((f) => `${r.persona}: ${f}`));
  return [
    { name: "«Связность» с флагом выше, чем без (тот же оценщик)", ok: both.length > 0 && ca > cb, detail: `${cb.toFixed(2)} → ${ca.toFixed(2)}` },
    { name: "«Перечень имён» → 0", ok: nf === 0, detail: `${nf} из ${np} абзацев` },
    { name: "Факты не хуже", ok: fa.found >= fb.found && fa.distorted <= fb.distorted, detail: `✅ ${fb.found} → ${fa.found}, ⚠️ ${fb.distorted} → ${fa.distorted}` },
    { name: "«Потеряно при сборке» = 0", ok: lost.length === 0, detail: lost.length ? lost.slice(0, 6).join("; ") : "0" },
  ];
}

const f2 = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toFixed(2));
const pct = (n: number | null | undefined) => (n === null || n === undefined ? "—" : `${Math.round(n * 100)} %`);

export function renderCompareReport(s: Omit<AsmSummary, "runs"> & { runs: AsmRunCompared[] }, o: { baseline?: BaselineRow[]; print?: { persona: string; block: LifeBlock }[] } = {}): string {
  const L: string[] = [];
  const base = new Map((o.baseline ?? []).map((b) => [b.persona, b]));
  L.push("# Сборщик книги 2.0 — «до / после» (#447)", "");
  L.push(`- Дата: ${s.startedAt.slice(0, 16).replace("T", " ")} UTC · режим ИИ: ${s.mode}${s.commit ? ` · коммит ${s.commit.slice(0, 7)}` : ""}`);
  if (s.models) L.push(`- Модели: истории и сборка — ${s.models.edit.join(", ") || "кэш"}; оценщик связности — ${s.models.judge.join(", ") || "кэш"}`);
  if (s.mode === "mock") L.push("- ⚠️ **mock, оценка не показательна**: оценщик ставит 3, сборка — истории подряд без связок.");
  L.push(`- «Без флага» — истории карточками (edit v1). «С флагом» — истории edit v2 → assemble → проверки кодом → оценщик; не прошла — истории v2 карточками. Пороги: «Голос» ≥ ${pct(VOICE_MIN)}, «Связность» ≥ ${COHERENCE_MIN}.`, "");
  const g = gates(s.runs);
  L.push("## Ворота включения флага (§4)", "");
  for (const x of g) L.push(`- ${x.ok ? "🟢" : "🔴"} ${x.name}: ${x.detail}`);
  L.push("");
  L.push("## До / после по личностям", "");
  L.push("| Личность | Связность: база #453 → без флага → с флагом | Перечень имён: база → без → с | Голос: база → без → с | Длина с флагом | Факты ✅ ⚠️ ❌: без → с | Потеряно при сборке | Глав собрано / отклонено | ИИ |");
  L.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of s.runs) {
    const a = r.after;
    const b = base.get(r.persona);
    L.push(
      `| ${r.name} (${r.persona}) | ${f2(b?.coherence)} → ${f2(r.coherence)} → **${f2(a?.coherence)}** | ${b ? `${b.namesFlagged}/${b.namesParagraphs}` : "—"} → ${r.names.flagged}/${r.names.paragraphs} → **${a ? `${a.names.flagged}/${a.names.paragraphs}` : "—"}** | ` +
        `${pct(b?.voice)} → ${pct(r.voice?.share)} → **${pct(a?.voice?.share)}** | ${a?.voice ? a.voice.lengthRatio.toFixed(2) : "—"} | ${r.facts.found} ${r.facts.distorted} ${r.facts.lost} → ${a ? `${a.facts.found} ${a.facts.distorted} ${a.facts.lost}` : "—"} | ` +
        `${a ? a.lostInAssembly.length : "—"} | ${a ? `${a.assembled} / ${a.rejected}` : "—"} | ${r.aiCalls + (a?.aiCalls ?? 0)} |`,
    );
  }
  const withAfter = s.runs.filter((r) => r.after);
  const both = withAfter.filter((r) => r.coherence !== null && r.after!.coherence !== null);
  const sum = (f: (r: AsmRunCompared) => number) => withAfter.reduce((n, r) => n + f(r), 0);
  const bl = o.baseline ?? [];
  const vS = sum((r) => r.voice?.sentences ?? 0);
  const vaS = sum((r) => r.after!.voice?.sentences ?? 0);
  L.push(
    `| **Итого** | ${bl.length ? f2(mean(bl.filter((b) => b.coherence !== null).map((b) => b.coherence!))) : "—"} → ${f2(mean(both.map((r) => r.coherence!)))} → **${f2(mean(both.map((r) => r.after!.coherence!)))}** | ` +
      `${bl.length ? `${bl.reduce((n, b) => n + b.namesFlagged, 0)}/${bl.reduce((n, b) => n + b.namesParagraphs, 0)}` : "—"} → ${sum((r) => r.names.flagged)}/${sum((r) => r.names.paragraphs)} → **${sum((r) => r.after!.names.flagged)}/${sum((r) => r.after!.names.paragraphs)}** | ` +
      `— → ${pct(vS ? sum((r) => r.voice?.verbatim ?? 0) / vS : null)} → **${pct(vaS ? sum((r) => r.after!.voice?.verbatim ?? 0) / vaS : null)}** | | ` +
      `${sum((r) => r.facts.found)} ${sum((r) => r.facts.distorted)} ${sum((r) => r.facts.lost)} → ${sum((r) => r.after!.facts.found)} ${sum((r) => r.after!.facts.distorted)} ${sum((r) => r.after!.facts.lost)} | ` +
      `${sum((r) => r.after!.lostInAssembly.length)} | ${sum((r) => r.after!.assembled)} / ${sum((r) => r.after!.rejected)} | ${sum((r) => r.aiCalls + r.after!.aiCalls)} |`,
  );
  L.push("");

  // подбор порога «Голоса»: собранные тексты всех глав (до порога), по возрастанию
  const all = withAfter.flatMap((r) => r.after!.chapters.filter((c) => c.assembledVoice !== null).map((c) => ({ p: r.persona, ...c })));
  if (all.length) {
    const sorted = [...all].sort((x, y) => x.assembledVoice! - y.assembledVoice!);
    L.push("## Порог «Голоса» — собранные главы (до порога)", "");
    L.push(`Собранных текстов: ${all.length}. Мин. ${pct(sorted[0]!.assembledVoice)}, медиана ${pct(sorted[Math.floor(sorted.length / 2)]!.assembledVoice)}, макс. ${pct(sorted.at(-1)!.assembledVoice)}.`);
    for (const t of [0.6, 0.7, 0.75, 0.8, 0.85, 0.9]) L.push(`- порог ${pct(t)}: проходят ${all.filter((c) => c.assembledVoice! >= t).length} из ${all.length}`);
    L.push("", "| Личность · глава | Голос | Длина | Связность собранного | Итог | Почему отклонена |", "| --- | --- | --- | --- | --- | --- |");
    for (const c of sorted) L.push(`| ${c.p} · ${c.title} | ${pct(c.assembledVoice)} | ${f2(c.assembledLength)} | ${f2(c.assembledCoherence)} | ${c.status === "assembled" ? "собрана" : "отклонена"} | ${c.reasons.join("; ").replace(/\|/g, "/").replace(/\n/g, " ").slice(0, 300)} |`);
    L.push("");
  }

  for (const r of withAfter) {
    const a = r.after!;
    L.push(`## ${r.name} (${r.persona})`, "");
    L.push("| Глава | Историй | Итог | Попыток | Связность: без → с | швы · ход · порядок · противоречия · повторы | Перечень имён | Голос | Лесенок · подзаголовков | Пробелы (must) | Комментарий оценщика |");
    L.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
    for (const c of a.chapters) {
      const b = r.chapters.find((x) => x.block === c.block);
      const k = c.coherence;
      L.push(
        `| ${c.title} | ${c.stories} | ${c.status === "assembled" ? "собрана" : "отклонена"} | ${c.attempts} | ${f2(b?.coherence?.avg)} → ${f2(k?.avg)} | ${k ? `${k.seams} · ${k.flow} · ${k.order} · ${k.consistency} · ${k.repeats}` : "—"} | ` +
          `${c.names.flagged}/${c.names.paragraphs} (макс. ${c.names.maxNew}) | ${pct(c.voice?.share)} | ${c.ladders} · ${c.captions} | ${c.gaps.join("; ") || "—"} | ${(k?.comment ?? "").replace(/\|/g, "/").replace(/\n/g, " ")} |`,
      );
    }
    const fixed = a.chapters.flatMap((c) => c.fixed.map((f) => `«${c.title}»: ${f}`));
    if (fixed.length) L.push("", `Исправлено без ИИ: ${fixed.slice(0, 8).join(" · ")}`);
    if (a.lostInAssembly.length) L.push("", `🔴 Потеряно при сборке: ${a.lostInAssembly.join("; ")}`);
    const bad = a.factChecks.filter((x) => x.status !== "found");
    if (bad.length) L.push("", `Факты не на месте (с флагом): ${bad.map((x) => `${x.status === "distorted" ? "⚠️" : "❌"} ${x.fact} (${x.detail})`).join("; ")}`);
    if ([...r.errors, ...a.errors].length) L.push("", `⚠️ ${[...r.errors, ...a.errors].slice(0, 6).join(" · ")}`);
    L.push("");
  }

  for (const p of o.print ?? []) {
    const r = s.runs.find((x) => x.persona === p.persona);
    const after = r?.after?.texts.find((t) => t.block === p.block);
    const before = r?.texts.find((t) => t.block === p.block);
    if (!r || !after) continue;
    L.push(`## Текст: ${r.name} — «${chapterTitle(p.block)}» с флагом (${after.status === "assembled" ? "собранная глава" : "отклонена — истории карточками"})`, "");
    if (after.subtitle) L.push(`**${after.subtitle}**`, "");
    if (after.epigraph) L.push(`> ${after.epigraph}`, "");
    L.push("=== CHAPTER-BEGIN", after.text, "=== CHAPTER-END", "");
    if (before) L.push(`<details><summary>Без флага — истории карточками</summary>`, "", before.text, "", "</details>", "");
  }
  return L.join("\n");
}
