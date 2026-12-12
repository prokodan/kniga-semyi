// ОТК: отчёт прогона — ОДНА функция buildQualityReport(results) (docs/v2/QUALITY_OTK.md §6–7).
//
// На входе — результаты книг по схеме lib/otk/result.ts (любое число, любой порядок: прогоны личностей независимы,
// их можно гонять параллельно и складывать файлы в одну папку). На выходе — вердикт ворот флага по набору «Полная
// книга», «Паспорт качества» (HTML-артефакт, один экран), короткий комментарий для PR и сводные цифры для слайда.
// Без вызовов ИИ и без чтения файлов: --mode rescore пересчитывает ворота по сохранённому артефакту этой же функцией.
import { LIFE_BLOCKS } from "@/lib/types";
import { aiFailureText, criterionRows, fullBookCounts, gateStatus, isFullBook, langShareText, langWhyText, passport, pct, runVerdict, STATUS_ICON, type CriterionRow, type GateStatus, type Passport } from "@/lib/otk/passport";
import { parseOtkResult, PAIRWISE_AXES, PAIRWISE_AXIS_RU, type OtkPersonaResult } from "@/lib/otk/result";
import { ACTION_RU, BOOK_VERSION_RU, LEVEL_RU, METHOD_RU, OTK_THRESHOLDS, PERSONA_SET_RU, type PersonaSetId } from "@/lib/otk/spec";
import { FALLBACK_CALIBRATION, VERDICT_ICON, VERDICT_RU, type Calibration, type Verdict } from "@/lib/otk/stats";
import { polishMarkdown } from "./polish";
import { q1Markdown } from "./q1";

export interface QualityReportOptions {
  /** Калибровка шума судьи (eval/otk/calibration.json); нет — запасной допуск, в отчёте пометка «не откалибровано» */
  calibration?: Calibration | null;
  /** Подпись прогона: «quick», «full», ветка */
  label?: string;
  commit?: string;
  /** Ссылка на прогон Actions */
  runUrl?: string;
}

export interface SetReport {
  id: PersonaSetId;
  title: string;
  /** Личности набора, вошедшие в расчёт */
  personas: string[];
  /** Личности набора, которые в расчёт не вошли, и почему («неполная книга: в „Любви“ 2 истории») */
  excluded: { persona: string; why: string }[];
  passport: Passport;
  rows: CriterionRow[];
}

export interface QualityReport {
  /** Вердикт — ответ на главный вопрос «глава против рассказов», только по набору «Полная книга» */
  verdict: Verdict;
  verdictText: string;
  /** Ворота флага: вердикт + остальные критерии-ворота (потеряно при сборке, голос, перечни, связки, вставки) */
  gates: GateStatus;
  /** Набор «Полная книга»: по нему решаем */
  gate: SetReport;
  /** Остальные наборы — отчёты без голосования */
  reports: SetReport[];
  /** Сводные цифры для слайда (по набору «Полная книга») */
  slide: { label: string; value: string }[];
  /** Короткий комментарий для PR (markdown) */
  markdown: string;
  /** «Паспорт качества» — самодостаточная HTML-страница */
  html: string;
  /** Сколько результатов разобрано / отброшено (чужая версия схемы) */
  parsed: number;
  rejected: string[];
}

const BLOCK_RU: Record<string, string> = { roots: "Корни", childhood: "Детство", youth: "Юность", work: "Работа", love: "Любовь", hardship: "Трудные времена", traditions: "Традиции", legacy: "Слова внукам" };
const LANG_RU: Record<string, string> = { ru: "русский", ko: "корейский", kk: "казахский" };
const f2 = (x: number | null | undefined) => (x === null || x === undefined ? "—" : x.toFixed(2).replace(".", ","));
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cell = (s: string) => s.replace(/\|/g, "/").replace(/\n/g, " ");

function setReport(id: PersonaSetId, all: readonly OtkPersonaResult[], calibration: Calibration | null): SetReport {
  const inSet = all.filter((r) => r.sets.includes(id));
  const excluded: SetReport["excluded"] = [];
  let used = inSet;
  if (id === "full-book") {
    used = [];
    for (const r of inSet) {
      if (isFullBook(r, LIFE_BLOCKS)) used.push(r);
      else {
        // #727: с флагом multi_topic считаем пункты костяка (рассказано или задето), а не истории
        const { per, unit } = fullBookCounts(r);
        const short = LIFE_BLOCKS.filter((b) => (per[b] ?? 0) < OTK_THRESHOLDS.fullBookMinStories).map((b) => `«${BLOCK_RU[b]}» — ${per[b] ?? 0}`);
        excluded.push({ persona: r.persona, why: `неполная книга (нужно ≥ ${OTK_THRESHOLDS.fullBookMinStories} ${unit === "items" ? "пунктов костяка в разделе — рассказано или задето" : "историй в разделе"}): ${short.join(", ")}` });
      }
    }
  }
  const p = passport(used, { calibration });
  return { id, title: PERSONA_SET_RU[id], personas: used.map((r) => r.persona), excluded, passport: p, rows: criterionRows(p) };
}

function slide(p: Passport, all?: Passport): QualityReport["slide"] {
  const pr = p.preference;
  // #615 / #600: перевод главой — от глав, показанных главой на языке рассказа (по всем книгам прогона с переводом)
  const langTiles = (all?.byLang ?? [])
    .filter((l) => l.kind === "translation" && l.base > 0 && (l.lang === "ko" || l.lang === "kk"))
    .map((l) => ({ label: `Перевод главой: ${LANG_RU[l.lang] ?? l.lang} (из ${l.base} глав)`, value: pct(l.shareOfBase ?? 0) }));
  return [
    { label: "Книг проверено", value: String(p.books) },
    { label: "Глав проверено", value: String(p.chapters) },
    { label: "Показано главой", value: pct(p.shown.share) },
    { label: "Глава не хуже рассказов", value: pr ? pct((pr.wins + pr.ties) / Math.max(1, pr.n)) : "—" },
    { label: "Глава лучше рассказов", value: pr ? pct(pr.wins / Math.max(1, pr.n)) : "—" },
    { label: "Голос рассказчика", value: p.voice ? pct(p.voice.share) : "—" },
    { label: "Фактов потеряно при сборке", value: String(p.lostInAssembly.length) },
    { label: "Выдуманных фактов в связках", value: p.book ? String(p.book.links.violations.length) : "—" },
    // Q3 (#1162): «связка повторяет начало главы / голос ведущего» — разделы, без текстов; «—» — прогон до Q3
    { label: "Связок: повтор начала главы · голос ведущего", value: p.book?.links.echo ? `${p.book.links.echo.length} · ${p.book.links.host?.length ?? 0}` : "—" },
    // Q4 (#1174): «согласование в связке» («я … растёт») — разделы и вид ошибки, без текстов; «—» — прогон до Q4
    { label: "Связок не согласовано (лицо · число · род)", value: p.book?.links.agree ? `${p.book.links.agree.length}${p.book.links.agree.length ? ` (${p.book.links.agree.slice(0, 3).join("; ")})` : ""}` : "—" },
    ...langTiles,
  ];
}

// ---------------- markdown: комментарий PR ----------------

function gateLines(s: SetReport): string[] {
  return s.rows.filter((r) => r.criterion.eval.gate).map((r) => `- ${STATUS_ICON[r.status]} **${r.criterion.title}** (${r.target}): ${cell(r.metric.text)}`);
}

function markdownOf(verdict: Verdict, gs: GateStatus, gate: SetReport, reports: readonly SetReport[], o: QualityReportOptions, cal: Calibration, results: readonly OtkPersonaResult[], all: Passport): string {
  const L: string[] = [];
  const p = gate.passport;
  L.push(`## ОТК книги — ${VERDICT_ICON[verdict]} ${VERDICT_RU[verdict]}${o.label ? ` · ${o.label}` : ""}`, "");
  L.push(
    `**Глава против рассказов по отдельности — ${VERDICT_RU[verdict]}.** Ворота флага: ${gs.ok ? "🟢 пройдены" : "🔴 не пройдены"} (${gs.passed} из ${gs.total} критериев)` +
      `${gs.failed.length ? ` — не пройдено: ${gs.failed.map((t) => `«${t}»`).join(", ")}` : ""}${gs.nodata.length ? ` — нет данных: ${gs.nodata.map((t) => `«${t}»`).join(", ")}` : ""}.`,
    "",
  );
  if (p.mock) L.push("> ⚠️ **mock — оценка не показательна**: судья-заглушка отвечает «равно», сборка — истории подряд.", "");
  L.push(`Ворота флага — набор «${gate.title}»: ${gate.personas.join(", ") || "нет личностей"} · глав ${p.chapters}${o.commit ? ` · коммит ${o.commit.slice(0, 7)}` : ""}${o.runUrl ? ` · [прогон](${o.runUrl})` : ""}`, "");
  L.push(...gateLines(gate), "");
  if (gate.excluded.length) L.push(`Не вошли в ворота: ${gate.excluded.map((e) => `${e.persona} — ${e.why}`).join("; ")}`, "");
  const pr = p.preference;
  if (pr) {
    L.push(
      `Допуск «не хуже»: ±${pct(pr.margin)} — ${pr.calibrated ? `калибровка шума судьи (σ ${f2(cal.sd)}, ${cal.chapters} глав × ${cal.repeats}${cal.measuredAt ? `, ${cal.measuredAt.slice(0, 10)}` : ""})` : "⚠️ запасной: шум судьи ещё не откалиброван (`--mode calibrate`)"}.`,
      "",
    );
  }
  L.push("| | Показано главой | Глава против рассказов | Факты ✅ ⚠️ ❌ | Голос | Потеряно при сборке | Перечень имён |", "| --- | --- | --- | --- | --- | --- | --- |");
  for (const s of [gate, ...reports]) {
    if (!s.personas.length) continue;
    const q = s.passport;
    L.push(
      `| ${s.id === "full-book" ? `**${s.title}** (ворота)` : `${s.title} (отчёт)`} | ${pct(q.shown.share)} (${q.shown.chapter} из ${q.chapters}) | ` +
        `${q.preference ? `${pct(q.preference.share)} [${pct(q.preference.lo)}–${pct(q.preference.hi)}], n = ${q.preference.n}` : "—"} | ` +
        `${q.facts ? `${q.facts.found} ${q.facts.distorted} ${q.facts.lost}` : "—"} | ${q.voice ? pct(q.voice.share) : "—"} | ${q.lostInAssembly.length} | ${q.names.flagged} из ${q.names.paragraphs} |`,
    );
  }
  L.push("");
  // #576: сбой ИИ («ответ не JSON», «неверный формат») — отдельно от отклонённых глав
  for (const s of [gate, ...reports]) {
    const t = s.personas.length ? aiFailureText(s.passport) : "";
    if (t) L.push(`⚠️ ${s.title}: ${t}.`, "");
  }
  const langs = all.byLang.filter((l) => l.kind === "translation");
  if (langs.length) {
    // #615: две доли — от глав, показанных главой по-русски (зависит от перевода), и от всех разделов (что видит читатель)
    L.push("Перевод главой, все книги прогона (от глав, показанных главой на языке рассказа · от всех разделов · смысл · major): " + langs.map((l) => `${langShareText(l)} · смысл ${f2(l.meaning)} · major ${l.major ?? "—"}`).join("; "), "");
    for (const l of langs) {
      const why = langWhyText(l);
      if (why) L.push(`- ${l.lang}: ${why}`);
    }
    L.push("");
  }
  // чат D (#850): литературная запись — только когда она была в прогоне (иначе комментарий как раньше)
  const polish = polishMarkdown(results);
  if (polish) L.push(polish);
  // чат Q1 (#1083 #1084 #1085): повторы соседнего абзаца, «лесенка» коротких абзацев, раздел по субъекту
  const q1 = q1Markdown(results);
  if (q1) L.push(q1);
  const live = results.reduce((n, r) => n + r.calls.live, 0);
  const cached = results.reduce((n, r) => n + r.calls.cached, 0);
  const usd = results.map((r) => r.calls.usd).filter((x): x is number => x !== null);
  const errors = results.reduce((n, r) => n + r.errors.length, 0);
  L.push(`Вызовы ИИ: ${live} живых, ${cached} из кэша${usd.length ? ` · ≈ $${usd.reduce((a, b) => a + b, 0).toFixed(2)}` : ""}${errors ? ` · ⚠️ сбоев ${errors}` : ""}. Полный паспорт — HTML-артефакт прогона.`);
  return L.join("\n");
}

// ---------------- HTML: «Паспорт качества» ----------------

const CSS = `
:root{--paper:#fbf7f0;--deep:#f2eadc;--ink:#2b2420;--soft:#4a403a;--muted:#8a7f76;--line:#e3d8c8;--seal:#b8402f;--jade:#4f7a6a;--gold:#b88a3e;--ok:#3f7d4e;--bad:#b42318}
@media (prefers-color-scheme:dark){:root{--paper:#1f1a17;--deep:#2a231f;--ink:#f2eadc;--soft:#d9cdbc;--muted:#a3978c;--line:#3d342d;--seal:#e0705e;--jade:#8cb8a6;--gold:#d7ad66;--ok:#7fc08d;--bad:#f08a80}}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.45 "Noto Serif",Georgia,"Times New Roman",serif}
main{max-width:1120px;margin:0 auto;padding:20px 20px 36px}
h1{font-size:22px;margin:0;letter-spacing:.01em}h2{font-size:13px;margin:22px 0 8px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.09em;font-family:system-ui,sans-serif}
.sub{color:var(--muted);font:13px system-ui,sans-serif;margin-top:4px}
.top{display:grid;grid-template-columns:minmax(240px,300px) 1fr;gap:14px;margin-top:14px}
.seal{border:2px solid var(--seal);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;justify-content:center}
.seal .k{font:600 12px system-ui,sans-serif;color:var(--seal);text-transform:uppercase;letter-spacing:.1em}
.seal .v{font-size:34px;font-weight:700;line-height:1.1;margin:4px 0}.seal.better .v,.seal.not_worse .v{color:var(--ok)}.seal.worse .v{color:var(--bad)}.seal.insufficient .v{color:var(--gold)}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.tile{background:var(--deep);border-radius:12px;padding:10px 12px}.tile .n{font-size:24px;font-weight:700;line-height:1.15}.tile .l{font:12px system-ui,sans-serif;color:var(--soft)}
.bar{position:relative;height:26px;background:var(--deep);border-radius:13px;overflow:hidden;display:flex;margin:6px 0 2px}
.bar i{display:block;height:100%}.bar .w{background:var(--jade)}.bar .t{background:var(--gold);opacity:.55}.bar .s{background:var(--seal);opacity:.75}
.ci{position:relative;height:14px}.ci b{position:absolute;top:5px;height:3px;background:var(--ink);border-radius:2px}.ci u{position:absolute;top:0;width:2px;height:13px;background:var(--ink)}.ci s{position:absolute;top:0;left:50%;width:0;height:13px;border-left:1px dashed var(--muted)}
.note{font:12.5px system-ui,sans-serif;color:var(--soft)}
table{width:100%;border-collapse:collapse;font:13px system-ui,sans-serif}th{text-align:left;color:var(--muted);font-weight:600;padding:5px 8px;border-bottom:1px solid var(--line)}td{padding:5px 8px;border-bottom:1px solid var(--line);vertical-align:top}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}.tag{font:600 11px system-ui,sans-serif;padding:1px 7px;border-radius:9px;background:var(--deep);color:var(--soft);white-space:nowrap}
.pass{color:var(--ok)}.fail{color:var(--bad);font-weight:600}.warn{background:var(--deep);border-left:3px solid var(--gold);padding:8px 12px;border-radius:6px;margin-top:12px;font:13px system-ui,sans-serif}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:18px}details{margin-top:8px}summary{cursor:pointer;font:600 13px system-ui,sans-serif;color:var(--soft)}
@media (max-width:820px){.top,.cols{grid-template-columns:1fr}.tiles{grid-template-columns:repeat(2,1fr)}}
@media print{main{padding:0}details{display:none}}
`;

function prefBar(p: Passport): string {
  const pr = p.preference;
  if (!pr) return `<p class="note">Судья не сравнил ни одной главы.</p>`;
  const w = (x: number) => `${((x / Math.max(1, pr.n)) * 100).toFixed(1)}%`;
  return (
    `<div class="bar" role="img" aria-label="глава ${pr.wins}, равно ${pr.ties}, рассказы ${pr.losses}"><i class="w" style="width:${w(pr.wins)}"></i><i class="t" style="width:${w(pr.ties)}"></i><i class="s" style="width:${w(pr.losses)}"></i></div>` +
    `<div class="ci"><s></s><b style="left:${(pr.lo * 100).toFixed(1)}%;width:${((pr.hi - pr.lo) * 100).toFixed(1)}%"></b><u style="left:${(pr.share * 100).toFixed(1)}%"></u></div>` +
    `<p class="note">Глава лучше — <b>${pr.wins}</b>, равно — <b>${pr.ties}</b>, рассказы лучше — <b>${pr.losses}</b> из ${pr.n} глав. Доля побед главы <b>${pct(pr.share)}</b>, 95 % интервал ${pct(pr.lo)}–${pct(pr.hi)} (bootstrap по главам); пунктир — 50 %. ` +
    `Допуск «не хуже» ±${pct(pr.margin)}${pr.calibrated ? " — из калибровки шума судьи" : " — запасной, шум судьи не откалиброван"}.</p>`
  );
}

function rowsTable(rows: readonly CriterionRow[], gateOnly: boolean): string {
  const list = rows.filter((r) => (gateOnly ? r.criterion.eval.gate : !r.criterion.eval.gate));
  return (
    `<table><tr><th></th><th>Критерий</th><th>Уровень · метод</th><th>Порог</th><th>Значение</th><th>В продукте</th></tr>` +
    list
      .map(
        (r) =>
          `<tr><td>${STATUS_ICON[r.status]}</td><td>${esc(r.criterion.title)}${r.criterion.pending ? ` <span class="tag">ждёт ${esc(r.criterion.pending)}</span>` : ""}</td>` +
          `<td><span class="tag">${LEVEL_RU[r.criterion.level]}</span> <span class="tag">${METHOD_RU[r.criterion.method]}</span></td><td>${esc(r.target)}</td>` +
          `<td class="${r.status === "fail" ? "fail" : ""}">${esc(r.metric.text)}</td><td>${r.criterion.product ? ACTION_RU[r.criterion.product.onFail] : "только eval"}</td></tr>`,
      )
      .join("") +
    `</table>`
  );
}

function htmlOf(verdict: Verdict, gs: GateStatus, gate: SetReport, reports: readonly SetReport[], o: QualityReportOptions, cal: Calibration, results: readonly OtkPersonaResult[], slideRows: QualityReport["slide"], all: Passport): string {
  const p = gate.passport;
  const tiles: { n: string; l: string }[] = [
    { n: pct(p.shown.share), l: `глав показано главой (${p.shown.chapter} из ${p.chapters})` },
    { n: p.facts ? `${p.facts.found} · ${p.facts.distorted} · ${p.facts.lost}` : "—", l: "факты ✅ найдено · ⚠️ искажено · ❌ потеряно" },
    { n: p.voice ? pct(p.voice.share) : "—", l: `голос рассказчика (порог ${pct(OTK_THRESHOLDS.voiceMin)})` },
    { n: String(p.lostInAssembly.length), l: "потеряно при сборке" },
    { n: `${p.names.flagged}`, l: `абзацев-перечней имён из ${p.names.paragraphs}` },
    { n: p.book ? `${p.book.links.made} / ${p.book.links.total}` : "—", l: `связок между главами · с новыми фактами ${p.book?.links.violations.length ?? "—"}${p.book?.links.echo ? ` · повтор начала главы ${p.book.links.echo.length} · голос ведущего ${p.book.links.host?.length ?? 0}` : ""}${p.book?.links.agree ? ` · не согласовано ${p.book.links.agree.length}` : ""}` },
    { n: p.book?.readable ? f2(p.book.readable.avg) : "—", l: "читается как книга, 1–5 (диагностика)" },
    { n: p.rubric ? f2(p.rubric.avg) : "—", l: "связность глав, 1–5 (диагностика)" },
  ];
  // язык рассказа — у набора-ворот; переводы — по всем книгам прогона (их даёт набор «Языки»)
  const langRows = [
    ...gate.passport.byLang.filter((l) => l.kind === "story" && l.total > 0).map((l) => ({ where: `«${gate.title}»`, l, own: true })),
    ...all.byLang.filter((l) => l.kind === "translation" && l.total > 0).map((l) => ({ where: "все книги прогона", l, own: false })),
  ];
  const personaRows = results.map((r) => {
    const judged = r.chapters.filter((c) => c.pairwise);
    const w = judged.filter((c) => c.pairwise!.verdict === "chapter").length;
    const t = judged.filter((c) => c.pairwise!.verdict === "tie").length;
    const l = judged.filter((c) => c.pairwise!.verdict === "stories").length;
    const shown = r.chapters.filter((c) => c.shown === "chapter").length;
    return `<tr><td>${esc(r.name)} <span class="tag">${esc(r.persona)}</span></td><td>${r.sets.map((s) => esc(PERSONA_SET_RU[s as PersonaSetId] ?? s)).join(", ") || "—"}</td><td>${r.source === "script" ? "таблица" : r.source === "simulation" ? "симулятор" : "семья"}</td><td class="num">${shown} из ${r.chapters.length}</td><td class="num">${w} · ${t} · ${l}</td><td class="num">${r.facts ? `${r.facts.found} · ${r.facts.distorted} · ${r.facts.lost}` : "—"}</td><td class="num">${r.calls.live} / ${r.calls.cached}</td><td class="num">${Math.round(r.durationMs / 1000)} с</td></tr>`;
  });
  const lost = results.flatMap((r) =>
    r.chapters
      .filter((c) => c.shown !== "chapter")
      .map((c) => `<tr><td>${esc(r.persona)} · ${esc(c.title)}</td><td>${c.shown === "unrated" ? (c.aiFailure === "assemble" ? "не собрана: сбой ИИ" : "ждёт оценщика: сбой ИИ") : c.thin ? "не собиралась" : c.pairwise?.verdict === "stories" ? "судья предпочёл рассказы" : "проверки кодом"}</td><td>${esc((c.pairwise?.verdict === "stories" ? [c.pairwise.reason] : c.reasons).join("; ").slice(0, 260))}</td><td>${c.rubric ? `${c.rubric.seams} · ${c.rubric.flow} · ${c.rubric.order} · ${c.rubric.consistency} · ${c.rubric.repeats}` : "—"}</td></tr>`),
  );
  const axes = PAIRWISE_AXES.map((k) => `<tr><td>${PAIRWISE_AXIS_RU[k]}</td><td class="num">${p.axes[k]?.chapter ?? 0}</td><td class="num">${p.axes[k]?.tie ?? 0}</td><td class="num">${p.axes[k]?.stories ?? 0}</td></tr>`).join("");
  const meta = [o.label, o.commit ? `коммит ${o.commit.slice(0, 7)}` : "", `версия книги: ${BOOK_VERSION_RU[results[0]?.bookVersion ?? "standard"]}`, `книг ${results.length}`].filter(Boolean).join(" · ");
  return `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Паспорт качества — Книга семьи</title><style>${CSS}</style></head>
<body><main>
<h1>Паспорт качества книги</h1>
<div class="sub">ОТК «Книги семьи» · ${esc(meta)}${o.runUrl ? ` · <a href="${esc(o.runUrl)}">прогон</a>` : ""}</div>
${p.mock ? `<div class="warn">⚠️ Прогон на заглушке ИИ (mock): судья отвечает «равно», сборка — истории подряд. Числа показывают, что отчёт собирается, а не качество.</div>` : ""}
<div class="top">
  <div class="seal ${verdict}"><span class="k">Вердикт · набор «${esc(gate.title)}»</span><span class="v">${VERDICT_RU[verdict]}</span><span class="note">Глава против рассказов по отдельности${gate.personas.length ? ` · ${esc(gate.personas.join(", "))}` : ""}</span>
  <span class="note" style="margin-top:8px"><b class="${gs.ok ? "pass" : "fail"}">Ворота флага ${gs.ok ? "пройдены" : "не пройдены"}</b> — ${gs.passed} из ${gs.total} критериев${gs.failed.length ? `. Не пройдено: ${esc(gs.failed.join("; "))}` : ""}${gs.nodata.length ? `. Нет данных: ${esc(gs.nodata.join("; "))}` : ""}</span></div>
  <div><div class="tiles">${tiles.map((t) => `<div class="tile"><div class="n">${esc(t.n)}</div><div class="l">${esc(t.l)}</div></div>`).join("")}</div></div>
</div>
<h2>Главный вопрос: глава против рассказов по отдельности</h2>
${prefBar(p)}
<div class="cols">
  <div><h2>Ворота флага</h2>${rowsTable(gate.rows, true)}${gate.excluded.length ? `<p class="note">Не вошли в ворота: ${esc(gate.excluded.map((e) => `${e.persona} — ${e.why}`).join("; "))}</p>` : ""}</div>
  <div><h2>По осям: кого предпочёл судья</h2><table><tr><th>Ось</th><th class="num">глава</th><th class="num">равно</th><th class="num">рассказы</th></tr>${axes}</table>
  <h2>По языкам книги</h2><table><tr><th>Книги</th><th>Язык</th><th class="num">Показано главой</th><th class="num">От всех разделов</th><th class="num">Смысл 1–5</th><th class="num">major</th><th class="num">Имена не по словарю</th></tr>${
    langRows.map(({ where, l, own }) => `<tr><td>${esc(where)}</td><td>${LANG_RU[l.lang] ?? esc(l.lang)}${own ? " (рассказ)" : ""}</td><td class="num">${own ? `${pct(l.share)} (${l.chapter} из ${l.total})` : `${l.shareOfBase === null ? "—" : pct(l.shareOfBase)} (${l.chapter} из ${l.base} глав)`}</td><td class="num">${own ? "—" : `${pct(l.share)} (${l.chapter} из ${l.total})`}</td><td class="num">${own ? "—" : f2(l.meaning)}</td><td class="num">${own ? "—" : (l.major ?? "—")}</td><td class="num">${own ? "—" : (l.namesWrong ?? "—")}</td></tr>`).join("") || `<tr><td colspan="7">нет данных</td></tr>`
  }</table>${langRows.filter((x) => !x.own && langWhyText(x.l)).map((x) => `<p class="note">${LANG_RU[x.l.lang] ?? esc(x.l.lang)} — ${esc(langWhyText(x.l))}</p>`).join("")}</div>
</div>
<h2>Для слайда</h2>
<div class="tiles">${slideRows.map((t) => `<div class="tile"><div class="n">${esc(t.value)}</div><div class="l">${esc(t.label)}</div></div>`).join("")}</div>
<details><summary>Остальные критерии (отчёт без голосования)</summary>${rowsTable(gate.rows, false)}</details>
${reports
  .filter((s) => s.personas.length)
  .map((s) => `<details><summary>Набор «${esc(s.title)}» — отчёт без голосования (${esc(s.personas.join(", "))})</summary>${rowsTable(s.rows, true)}${rowsTable(s.rows, false)}</details>`)
  .join("")}
<details><summary>Книги прогона</summary><table><tr><th>Личность</th><th>Наборы</th><th>Источник</th><th class="num">Главой</th><th class="num">глава · равно · рассказы</th><th class="num">Факты ✅ ⚠️ ❌</th><th class="num">ИИ живых / кэш</th><th class="num">Время</th></tr>${personaRows.join("")}</table></details>
<details><summary>Разделы, показанные рассказами: почему и где чинить (${lost.length})</summary><table><tr><th>Раздел</th><th>Почему</th><th>Причина</th><th>Рубрика: швы · ход · порядок · противоречия · повторы</th></tr>${lost.join("") || `<tr><td colspan="4">все разделы показаны главой</td></tr>`}</table></details>
<p class="note">Шум судьи: ${cal.source === "measured" ? `σ очка главы ${f2(cal.sd)}, вердикт менялся у ${pct(cal.flipShare)} глав в повторах (${cal.chapters} глав × ${cal.repeats}${cal.measuredAt ? `, замер ${esc(cal.measuredAt.slice(0, 10))}` : ""}${cal.judge ? `, ${esc(cal.judge)}` : ""})` : "не откалиброван — допуск запасной; замер: npm run eval:assembler -- --mode calibrate"}. Спецификация — lib/otk/spec.ts, как читать — docs/v2/QUALITY_OTK.md.</p>
</main></body></html>`;
}

/**
 * Отчёт ОТК по результатам книг. `results` — объекты по схеме lib/otk/result.ts (разобранные или сырые из JSON-файлов;
 * чужая версия схемы — в `rejected`, отчёт строится по остальным).
 */
export function buildQualityReport(results: readonly unknown[], o: QualityReportOptions = {}): QualityReport {
  const parsed: OtkPersonaResult[] = [];
  const rejected: string[] = [];
  for (const raw of results) {
    try {
      parsed.push(parseOtkResult(raw));
    } catch (e) {
      rejected.push(`${(raw as { persona?: string } | null)?.persona ?? "?"}: ${e instanceof Error ? e.message.slice(0, 200) : String(e)}`);
    }
  }
  // порядок файлов не важен: отчёт одинаков при любом
  parsed.sort((a, b) => a.persona.localeCompare(b.persona));
  const cal = o.calibration ?? FALLBACK_CALIBRATION;
  const gate = setReport("full-book", parsed, cal);
  const reports = (["langs", "hard"] as const).map((id) => setReport(id, parsed, cal));
  const verdict = gate.personas.length ? runVerdict(gate.rows) : "insufficient";
  const all = passport(parsed, { calibration: cal });
  const slideRows = slide(gate.passport, all);
  const gs: GateStatus = gate.personas.length ? gateStatus(gate.rows) : { total: 0, passed: 0, failed: [], nodata: [], ok: false };
  const verdictText = `${VERDICT_ICON[verdict]} ${VERDICT_RU[verdict]} — глава против рассказов, набор «${gate.title}», ${gate.passport.chapters} глав · ворота флага ${gs.ok ? "🟢 пройдены" : `🔴 не пройдены${gs.failed.length ? `: ${gs.failed.join("; ")}` : ""}`} (${gs.passed} из ${gs.total})`;
  return {
    verdict,
    verdictText,
    gates: gs,
    gate,
    reports,
    slide: slideRows,
    markdown: markdownOf(verdict, gs, gate, reports, o, cal, parsed, all),
    html: htmlOf(verdict, gs, gate, reports, o, cal, parsed, slideRows, all),
    parsed: parsed.length,
    rejected,
  };
}
