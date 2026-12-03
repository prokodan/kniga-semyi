// ОТК: «разбор красного» — то, что нужно, чтобы разобрать красный критерий по ЖУРНАЛУ задачи, без артефактов прогона
// (хранилище артефактов Actions агентам закрыто; журнал и комментарий PR они читают).
//
// Блок = одно красное место: абзац-перечень имён (целиком), потерянный или искажённый факт эталона (и ~300 знаков текста
// вокруг места), глава, которую судья счёл хуже рассказов (причина и начало главы), кусок, который раскладка #677 не
// нашла в тексте после редактора (пункт, цитата куска, ~300 знаков текста после редактора вокруг ожидаемого места).
// Печатает CLI (eval/otk/cli.ts): в журнал задачи личности и разделом «Разбор красного» в отчёт (он же комментарий PR).
// Не больше DIAG_LIMIT блоков на прогон — журнал не раздувается.
//
// Только вымышленные личности eval (eval/personas): тексты живых семей сюда не попадают никогда — блоки строит прогон
// eval (eval/otk/run.ts), CLI печатает блок, только если его личность есть в eval/personas (onlyEvalPersonas).
import { namesMetric } from "@/lib/book/assemble/metrics";
import { normalize, stems, type FactCheck } from "../sim/facts";

/** Сколько блоков разбора печатаем на прогон (и в журнал задачи личности, и в общий отчёт). */
export const DIAG_LIMIT = 30;
/** Сколько знаков текста показываем вокруг места. */
export const DIAG_AROUND = 300;
/** Потолок длины одного блока: абзац целиком, но не простыня (глава, которую судья счёл хуже, — началом). */
const BLOCK_MAX = 1800;

export type DiagKind = "names" | "fact" | "worse" | "piece";

export interface DiagBlock {
  kind: DiagKind;
  /** Ключ личности eval (pak, serik, kim-talker) */
  persona: string;
  /** Раздел книги (roots … legacy) — если блок о разделе */
  block?: string;
  /** Одна строка: что красное */
  head: string;
  /** Строки блока: «подпись: текст» */
  lines: string[];
}

const KIND_RU: Record<DiagKind, string> = { names: "Абзац-перечень имён", fact: "Факт", worse: "Глава хуже рассказов", piece: "Кусок не перенесён" };
const KIND_ORDER: DiagKind[] = ["names", "fact", "worse", "piece"];
const BLOCK_RU: Record<string, string> = { roots: "Корни", childhood: "Детство", youth: "Юность", work: "Работа", love: "Любовь", hardship: "Трудные времена", traditions: "Традиции", legacy: "Слова внукам" };
export const blockRu = (b: string | null | undefined) => (b ? (BLOCK_RU[b] ?? b) : "—");

const oneLine = (s: string) => s.replace(/\s*\n+\s*/g, " ⏎ ").replace(/[ \t]+/g, " ").trim();
const clip = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/u, "")}… (ещё ${s.length - max} зн.)`);

// ---------------- место в тексте ----------------

export interface Around {
  /** ~width знаков текста вокруг места, по границам слов */
  snippet: string;
  /** сколько опорных слов запроса нашлось в этом окне / сколько их всего */
  hits: number;
  total: number;
  /** позиция середины окна в тексте */
  at: number;
}

/**
 * Место в тексте, где плотнее всего стоят слова запроса (основы слов от 4 букв и годы цифрами), и ~width знаков вокруг.
 * null — ни одного слова запроса в тексте нет (или не о чем спрашивать).
 */
export function around(text: string, query: string, width = DIAG_AROUND): Around | null {
  const want = [...new Set([...stems(query), ...(query.match(/(?<!\d)(1[89]\d{2}|20\d{2})(?!\d)/g) ?? [])])];
  if (!want.length || !text.trim()) return null;
  const flat = normalize(text);
  // позиции слов текста и какая основа запроса в них узнаётся
  const marks: { at: number; stem: string }[] = [];
  for (const m of flat.matchAll(/[\p{L}\d]+/gu)) {
    const w = m[0];
    const stem = want.find((s) => (/^\d+$/.test(s) ? w === s : w.startsWith(s)));
    if (stem) marks.push({ at: m.index, stem });
  }
  if (!marks.length) return null;
  let best = { at: marks[0]!.at, hits: 0 };
  for (let i = 0; i < marks.length; i++) {
    const seen = new Set<string>();
    let last = marks[i]!.at;
    for (let j = i; j < marks.length && marks[j]!.at - marks[i]!.at <= width; j++) {
      seen.add(marks[j]!.stem);
      last = marks[j]!.at;
    }
    if (seen.size > best.hits) best = { at: Math.round((marks[i]!.at + last) / 2), hits: seen.size };
  }
  return { snippet: window(text, best.at, width), hits: best.hits, total: want.length, at: best.at };
}

/** ~width знаков текста вокруг позиции, по границам слов, с «…» на обрезанных краях. */
export function window(text: string, center: number, width = DIAG_AROUND): string {
  const from = Math.max(0, Math.min(center - Math.floor(width / 2), text.length - width));
  const to = Math.min(text.length, from + width);
  let s = text.slice(from, to);
  if (from > 0) s = s.replace(/^\S*\s+/u, "");
  if (to < text.length) s = s.replace(/\s+\S*$/u, "");
  return `${from > 0 ? "…" : ""}${oneLine(s)}${to < text.length ? "…" : ""}`;
}

const found = (a: Around | null, none: string) => (a ? `«${a.snippet}» (слов факта рядом: ${a.hits} из ${a.total})` : none);

// ---------------- блоки ----------------

/**
 * Абзацы-перечни: в каком абзаце появились ≥ threshold новых людей, названных по имени, и кто именно. Тот же счёт, что у
 * метрики «Перечень имён» (namesMetric), но с абзацем целиком и для каждого красного абзаца.
 */
export function flaggedParagraphs(paragraphs: readonly string[], people: readonly (readonly string[])[], threshold = 3): { index: number; text: string; people: string[] }[] {
  const out: { index: number; text: string; people: string[] }[] = [];
  let before = 0;
  for (let i = 0; i < paragraphs.length; i++) {
    const now = namesMetric(paragraphs.slice(0, i + 1) as string[], people, threshold).flagged;
    if (now > before) {
      // кто новый именно здесь: всё до абзаца — одним «абзацем» (его люди уже виденные), потом сам абзац
      const two = namesMetric([paragraphs.slice(0, i).join("\n"), paragraphs[i]!], people, threshold);
      out.push({ index: i, text: paragraphs[i]!, people: two.examples.at(-1)?.people ?? [] });
    }
    before = now;
  }
  return out;
}

/** Как раздел показан читателю и почему не главой (причины проверок кодом и судьи) — одной строкой. */
export function shownLine(shown: "chapter" | "stories" | "unrated", reasons: readonly string[] = []): string {
  const how = shown === "chapter" ? "главой" : shown === "stories" ? "рассказами" : "не оценено";
  return `показано: ${how}${shown !== "chapter" && reasons.length ? ` — почему: ${clip(reasons.map(oneLine).join("; "), 500)}` : ""}`;
}

export function namesBlocks(o: { persona: string; block: string; shown: "chapter" | "stories" | "unrated"; reasons?: readonly string[]; paragraphs: readonly string[]; people: readonly (readonly string[])[]; threshold?: number }): DiagBlock[] {
  return flaggedParagraphs(o.paragraphs, o.people, o.threshold).map((p) => ({
    kind: "names" as const,
    persona: o.persona,
    block: o.block,
    head: `абзац ${p.index + 1} из ${o.paragraphs.length} — новых людей по имени: ${p.people.length || "≥ 3"}${p.people.length ? ` (${p.people.join(", ")})` : ""}`,
    lines: [shownLine(o.shown, o.reasons), `абзац целиком: «${clip(oneLine(p.text), BLOCK_MAX)}»`],
  }));
}

/**
 * Потерянные и искажённые факты эталона личности: сам факт, место в книге (что видит читатель), место в рассказах после
 * редактора и в словах рассказчика — видно, где факт пропал: не рассказан, потерян редактором или при сборке главы.
 */
export function factBlocks(o: {
  persona: string;
  checks: readonly FactCheck[];
  /** что видит читатель — по разделам */
  reader: readonly { block: string; text: string }[];
  /** рассказы после редактора — по разделам */
  stories: readonly { block: string; text: string }[];
  /** слова рассказчика (ответы и ответы на уточнения) — по разделам */
  answers: readonly { block: string; text: string }[];
  lostInAssembly?: readonly string[];
}): DiagBlock[] {
  const best = (parts: readonly { block: string; text: string }[], fact: string) =>
    parts.map((p) => ({ block: p.block, a: around(p.text, fact) })).filter((x): x is { block: string; a: Around } => x.a !== null).sort((x, y) => y.a.hits - x.a.hits)[0] ?? null;
  return o.checks
    .filter((c) => c.status !== "found")
    .map((c) => {
      const inBook = best(o.reader, c.fact);
      const inStories = best(o.stories, c.fact);
      const said = best(o.answers, c.fact);
      const where = !said ? "не рассказан: в словах рассказчика слов факта нет (вопрос не задан или закрыт)" : o.lostInAssembly?.includes(c.fact) ? "есть в рассказах, пропал при сборке главы" : inStories ? "см. места ниже" : "рассказан, но в рассказах после редактора слов факта нет";
      return {
        kind: "fact" as const,
        persona: o.persona,
        ...(inBook ? { block: inBook.block } : said ? { block: said.block } : {}),
        head: `${c.status === "lost" ? "потерян" : "искажён"} факт эталона: «${c.fact}»${c.detail ? ` — ${c.detail}` : ""}`,
        lines: [
          `где пропал: ${where}`,
          `в книге${inBook ? ` («${blockRu(inBook.block)}»)` : ""}: ${found(inBook?.a ?? null, "слов факта в книге нет")}`,
          `в рассказах после редактора${inStories ? ` («${blockRu(inStories.block)}»)` : ""}: ${found(inStories?.a ?? null, "слов факта нет")}`,
          `в словах рассказчика${said ? ` («${blockRu(said.block)}»)` : ""}: ${found(said?.a ?? null, "слов факта нет")}`,
        ],
      };
    });
}

/** Проверка главы кодом: факт рассказа не дошёл до собранной главы (scores.facts.lost) — факт и места в главе и рассказах. */
export function chapterLostBlocks(o: { persona: string; block: string; lost: readonly string[]; chapterText: string; storiesText: string; shown?: "chapter" | "stories" | "unrated"; reasons?: readonly string[] }): DiagBlock[] {
  return o.lost.map((fact) => ({
    kind: "fact" as const,
    persona: o.persona,
    block: o.block,
    head: `факт рассказа не дошёл до собранной главы: «${clip(oneLine(fact), 200)}»`,
    lines: [...(o.shown ? [shownLine(o.shown, o.reasons)] : []), `в собранной главе: ${found(around(o.chapterText, fact), "слов факта нет")}`, `в рассказах раздела: ${found(around(o.storiesText, fact), "слов факта нет")}`],
  }));
}

/** Глава, которую попарный судья счёл хуже рассказов: причина судьи, оси и начало главы. */
export function worseBlock(o: { persona: string; block: string; reason: string; axes?: Record<string, string> | null; judge?: string | null; chapterText: string }): DiagBlock {
  const axes = o.axes ? Object.entries(o.axes).map(([k, v]) => `${k} — ${v === "chapter" ? "глава" : v === "stories" ? "рассказы" : "равно"}`).join(", ") : "";
  return {
    kind: "worse",
    persona: o.persona,
    block: o.block,
    head: `судья предпочёл рассказы${o.judge ? ` (${o.judge})` : ""}`,
    lines: [`причина судьи: ${clip(oneLine(o.reason || "—"), 600)}`, ...(axes ? [`оси: ${axes}`] : []), `глава (начало): «${clip(oneLine(o.chapterText), 900)}»`],
  };
}

/** Причины, по которым кусок не нашёлся в тексте: по ним нужен текст вокруг. Остальные («в разделе нет своих рассказов», «кусок — весь рассказ») понятны и так. */
export const pieceNeedsText = (reason: string): boolean => /не найден|не найдено|не подряд|покрывает|не один раз/i.test(reason);

/**
 * Кусок, который раскладка #677 оставила на месте, потому что не нашла его в тексте: пункт, цитата куска (начало и конец),
 * ~300 знаков текста после редактора вокруг ожидаемого места и то же место в расшифровке (словах рассказчика).
 */
export function pieceBlock(o: {
  persona: string;
  block: string;
  item: string;
  reason: string;
  /** вопрос рассказа, в котором кусок */
  questionId?: string | null;
  quote?: { start: string; end: string } | null;
  cue?: string | null;
  /** текст рассказа после редактора */
  text: string;
  /** ответы рассказчика: основной и на уточнения */
  answers: readonly string[];
}): DiagBlock {
  const query = [o.quote?.start, o.cue, o.quote?.end].filter(Boolean).join(" ");
  const said = o.answers.join("\n\n");
  const inText = around(o.text, query);
  const inSaid = around(said, query);
  // слов цитаты в тексте после редактора нет — показываем то место текста, где кусок стоял бы по доле расшифровки
  const share = inSaid && said.length ? inSaid.at / said.length : 0.5;
  const fallback = o.text.trim() ? `слов цитаты нет; по месту в расшифровке (≈ ${Math.round(share * 100)} % текста): «${window(o.text, Math.round(o.text.length * share))}»` : "текста после редактора нет";
  return {
    kind: "piece",
    persona: o.persona,
    block: o.block,
    head: `пункт ${o.item}${o.questionId ? ` · рассказ на ${o.questionId}` : ""} — ${o.reason}`,
    lines: [
      `цитата куска: начало «${oneLine(o.quote?.start ?? "—")}» … конец «${oneLine(o.quote?.end ?? "—")}»${o.cue ? ` · cue «${clip(oneLine(o.cue), 140)}»` : ""}`,
      `текст после редактора вокруг места: ${inText ? `«${inText.snippet}» (слов цитаты рядом: ${inText.hits} из ${inText.total})` : fallback}`,
      `в расшифровке: ${inSaid ? `«${inSaid.snippet}» (слов цитаты рядом: ${inSaid.hits} из ${inSaid.total})` : "слов цитаты нет — модель привела слова, которых рассказчик не говорил"}`,
    ],
  };
}

// ---------------- вывод ----------------

/** Блоки только личностей eval (eval/personas): всё остальное отбрасываем — текстам живых семей в журнале не место. */
export function onlyEvalPersonas(blocks: readonly DiagBlock[], evalPersonas: readonly string[]): DiagBlock[] {
  const known = new Set(evalPersonas);
  return blocks.filter((b) => known.has(b.persona));
}

/** Порядок: перечни имён, факты, главы хуже рассказов, куски; внутри вида — как пришли. Сверх лимита — счётом по видам. */
export function pickDiag(blocks: readonly DiagBlock[], limit = DIAG_LIMIT): { shown: DiagBlock[]; rest: Partial<Record<DiagKind, number>> } {
  const sorted = [...blocks].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
  // каждому виду — сначала по четверти лимита, остаток — по порядку видов: 40 кусков не вытеснят единственный факт
  const share = Math.max(1, Math.floor(limit / KIND_ORDER.length));
  const take = new Set<DiagBlock>(KIND_ORDER.flatMap((k) => sorted.filter((b) => b.kind === k).slice(0, share)));
  for (const b of sorted) if (take.size < limit) take.add(b);
  const picked = sorted.filter((b) => take.has(b)).slice(0, limit);
  const rest: Partial<Record<DiagKind, number>> = {};
  for (const b of sorted) if (!picked.includes(b)) rest[b.kind] = (rest[b.kind] ?? 0) + 1;
  return { shown: picked, rest };
}

const restLine = (rest: Partial<Record<DiagKind, number>>) => {
  const parts = KIND_ORDER.filter((k) => rest[k]).map((k) => `${KIND_RU[k].toLowerCase()} — ${rest[k]}`);
  return parts.length ? `Не показано (лимит ${DIAG_LIMIT} блоков на прогон): ${parts.join(", ")}.` : "";
};

/** Блоки для журнала задачи: простой текст, блок начинается с «🔎». Пусто — пустая строка. */
export function renderDiagLog(blocks: readonly DiagBlock[], limit = DIAG_LIMIT): string {
  if (!blocks.length) return "";
  const { shown, rest } = pickDiag(blocks, limit);
  const out = shown.map((b) => [`🔎 ${KIND_RU[b.kind]} · ${b.persona}${b.block ? ` · ${blockRu(b.block)}` : ""} — ${b.head}`, ...b.lines.map((l) => `     ${l}`)].join("\n"));
  const tail = restLine(rest);
  return [`Разбор красного (блоков ${shown.length}${blocks.length > shown.length ? ` из ${blocks.length}` : ""}; только личности eval):`, ...out, ...(tail ? [tail] : [])].join("\n");
}

/** Раздел отчёта (он же комментарий PR и summary прогона). Пусто — пустая строка. */
export function renderDiagMarkdown(blocks: readonly DiagBlock[], limit = DIAG_LIMIT): string {
  if (!blocks.length) return "";
  const { shown, rest } = pickDiag(blocks, limit);
  const L: string[] = ["### 🔎 Разбор красного", "", `Что стоит за красными критериями — чтобы разобрать по журналу, без артефактов. Блоков: ${shown.length}${blocks.length > shown.length ? ` из ${blocks.length}` : ""}. Только вымышленные личности eval.`, ""];
  for (const b of shown) {
    L.push(`- **${KIND_RU[b.kind]} · ${b.persona}${b.block ? ` · ${blockRu(b.block)}` : ""}** — ${b.head}`);
    for (const l of b.lines) L.push(`  - ${l}`);
  }
  const tail = restLine(rest);
  if (tail) L.push("", tail);
  return L.join("\n");
}
