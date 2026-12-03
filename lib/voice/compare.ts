// #632: через кого синтезирован дубль — и какие фразы библиотеки можно сравнить на слух «прежний ключ ↔ Vertex».
// Провайдер пишется в `voice_clips.audio.provider` с 03.12 (lib/voice/synth.ts); у дублей старше поля нет — все они
// сделаны через ключ Gemini API (другого пути тогда не было). Чистые функции: страница /admin/voice и тесты.

//
// Чат V «голос через Vertex звучит площе»: пробные дубли пяти фраз тремя видами запроса к Vertex (PROBE_VARIANTS) лежат
// в voice_clips рядом с дублями библиотеки — в строку библиотеки не входят, выбранный дубль и маршрут tts не меняют.
// Их синтезирует только проба (POST /api/voice/vertex-probe?mode=compare, не прод; lib/voice/compare-run.ts).
import { createHash } from "node:crypto";
import { meanProsody, type Prosody } from "./prosody";

type ClipLike = { status?: string | null; audio?: unknown } | null | undefined;

/** Провайдер роутера ИИ, синтезировавший дубль; null — дубль старше 03.12 (ключ Gemini API) или не готов. */
export function clipProvider(clip: ClipLike): string | null {
  const a = clip?.audio;
  const p = a && typeof a === "object" ? (a as Record<string, unknown>).provider : null;
  return typeof p === "string" && p ? p : null;
}

const NAMES: Record<string, string> = { vertex: "Vertex", gemini: "ключ Gemini API", openai: "OpenAI", mock: "заглушка" };

/** Виды запроса пробы: ключ (пишется в `voice_clips.audio.variant`), вид тела запроса Vertex и подпись в админке. */
export const PROBE_VARIANTS = [
  { key: "v38", schema: "v38", label: "проба: v38 — как сейчас", what: "стиль только в speech_metadata (так идёт озвучка сейчас)" },
  { key: "legacy", schema: "legacy", label: "проба: legacy — стиль словами", what: "стиль словами перед текстом, без speech_metadata" },
  { key: "v38-styled", schema: "v38-styled", label: "проба: v38 + стиль словами", what: "стиль и в speech_metadata, и словами перед текстом" },
] as const;
export type ProbeVariant = (typeof PROBE_VARIANTS)[number]["key"];

/** Вариант пробы, которым сделан дубль; null — обычный дубль библиотеки. */
export function clipVariant(clip: ClipLike): ProbeVariant | null {
  const a = clip?.audio;
  const v = a && typeof a === "object" ? (a as Record<string, unknown>).variant : null;
  return PROBE_VARIANTS.find((x) => x.key === v)?.key ?? null;
}

/** Хэш пробного дубля: свой счёт, с дублями библиотеки и живого синтеза не пересекается. Повтор — тот же файл. */
export function probeHash(variant: ProbeVariant, synthText: string, spec: { voice: string; style: string; model: string }): string {
  return createHash("sha256").update(`tts-probe|v1|${variant}|${synthText}|${spec.voice}|${spec.style}|${spec.model}`).digest("hex");
}

/** Подпись к дублю в админке. */
export function providerLabel(clip: ClipLike): string {
  const p = clipProvider(clip);
  const variant = clipVariant(clip);
  if (variant) return `${NAMES[p ?? "vertex"] ?? p} · ${PROBE_VARIANTS.find((x) => x.key === variant)!.label}`;
  return p ? (NAMES[p] ?? p) : "прежний ключ, до Vertex";
}

export interface ComparePair<T> {
  item: T;
  /** Номера дублей (с нуля): сделанные через Vertex и остальные готовые */
  vertex: number[];
  before: number[];
}

/**
 * Фразы, у которых есть и готовый дубль через Vertex, и готовый дубль не через Vertex — одна и та же фраза, тот же голос
 * и стиль, разный путь синтеза. Первые `max` в порядке библиотеки. Фразы с пробными дублями (чат V) идут первыми и все,
 * сверх `max`, — даже если прежнего дубля у фразы нет: там сравнивают варианты пробы между собой.
 */
export function comparePairs<T extends { takes: readonly ClipLike[] }>(items: readonly T[], max = 3): ComparePair<T>[] {
  const probed: ComparePair<T>[] = [];
  const out: ComparePair<T>[] = [];
  for (const item of items) {
    const vertex: number[] = [];
    const before: number[] = [];
    let probes = 0;
    item.takes.forEach((c, i) => {
      if (c?.status !== "ready") return;
      if (clipVariant(c)) probes++;
      (clipProvider(c) === "vertex" ? vertex : before).push(i);
    });
    if (probes) probed.push({ item, vertex, before });
    else if (vertex.length && before.length && out.length < max) out.push({ item, vertex, before });
  }
  return [...probed, ...out];
}

// ---------------- чат V: какие фразы пробуем и отчёт ----------------

export const COMPARE_ROLES = ["приветствие", "мостик", "бережный вопрос", "возврат «Продолжим разговор о …»", "длинный вопрос"] as const;
export type CompareRole = (typeof COMPARE_ROLES)[number];
/** Жёсткий предел пробы: пять фраз × три варианта = 15 синтезов */
export const COMPARE_MAX_PHRASES = COMPARE_ROLES.length;

interface PhraseLike {
  key: string;
  text: string;
  kind: string;
  ref: string | null;
  takes: readonly ClipLike[];
}

/** Мостики по убыванию пользы для сравнения: длинный бережный (в нём слышны паузы), потом короткие. */
const BRIDGE_REFS = ["pause", "saved", "refused"];

/**
 * Пять фраз библиотеки для пробы — по одной на роль. В каждой роли первой берём фразу, у которой есть готовый дубль не
 * через Vertex (прежний ключ AI Studio — с ним и сравниваем), потом — с любыми готовыми дублями, потом — первую по порядку.
 * `gentleRefs` — id вопросов банка у пунктов костяка с бережной припиской.
 */
export function pickComparePhrases<T extends PhraseLike>(items: readonly T[], gentleRefs: readonly string[]): { role: CompareRole; item: T }[] {
  const taken = new Set<string>();
  const hasBefore = (it: T) => it.takes.some((c) => c?.status === "ready" && clipProvider(c) !== "vertex");
  const hasAny = (it: T) => it.takes.some((c) => c?.status === "ready");
  const best = (cands: readonly T[]) => {
    const free = cands.filter((c) => !taken.has(c.key));
    return free.find(hasBefore) ?? free.find(hasAny) ?? free[0] ?? null;
  };
  const byRefs = (refs: readonly string[]) => refs.flatMap((r) => items.filter((it) => it.ref === r));
  const questions = items.filter((it) => it.kind === "question");
  const roles: [CompareRole, () => readonly T[]][] = [
    ["приветствие", () => byRefs(["greeting", "welcomeBack"])],
    ["мостик", () => [...byRefs(BRIDGE_REFS), ...items.filter((it) => it.kind === "neutral")]],
    ["бережный вопрос", () => [...byRefs(gentleRefs).filter((it) => it.kind === "question"), ...items.filter((it) => it.kind === "gentle")]],
    ["возврат «Продолжим разговор о …»", () => items.filter((it) => it.ref?.startsWith("resume:"))],
    // пять самых длинных — чтобы было из чего выбрать фразу с прежним дублем
    ["длинный вопрос", () => [...questions].sort((a, b) => b.text.length - a.text.length).slice(0, 5)],
  ];
  const out: { role: CompareRole; item: T }[] = [];
  for (const [role, cands] of roles) {
    const item = best(cands());
    if (!item) continue;
    taken.add(item.key);
    out.push({ role, item });
  }
  return out;
}

/** Настройка `voice_settings.compare`: какие фразы пробуем этим голосом (чтобы повторный запуск шёл по тем же). */
export interface CompareSetting {
  spec_key: string;
  phrases: { key: string; role: string }[];
}

export function parseCompareSetting(v: unknown): CompareSetting | null {
  const o = (v && typeof v === "object" ? v : {}) as Partial<CompareSetting>;
  if (typeof o.spec_key !== "string" || !Array.isArray(o.phrases)) return null;
  const phrases = o.phrases.filter((p): p is { key: string; role: string } => Boolean(p) && typeof p.key === "string" && typeof p.role === "string").slice(0, COMPARE_MAX_PHRASES);
  return phrases.length ? { spec_key: o.spec_key, phrases } : null;
}

/** Группа дубля в отчёте: прежний ключ, дубль библиотеки через Vertex или вариант пробы. */
export type CompareGroup = "before" | "library-vertex" | ProbeVariant;

export interface CompareTake {
  group: CompareGroup;
  label: string;
  status: "ready" | "failed" | "pending" | "none";
  /** Номер дубля в карточке фразы /admin/voice (с единицы) */
  n: number;
  /** Играет в продукте (выбранный дубль библиотеки) */
  playing?: boolean;
  prosody: Prosody | null;
  error?: string | null;
}

export interface ComparePhrase {
  key: string;
  role: string;
  text: string;
  takes: CompareTake[];
}

const GROUPS: { key: CompareGroup; name: string }[] = [
  { key: "before", name: "Прежний ключ AI Studio (дубли библиотеки)" },
  { key: "library-vertex", name: "Vertex — дубли библиотеки (v38)" },
  { key: "v38", name: "(а) Vertex v38 — как сейчас, новый дубль" },
  { key: "legacy", name: "(б) Vertex legacy — стиль словами" },
  { key: "v38-styled", name: "(в) Vertex v38 + стиль словами" },
];

const num = (x: number | null | undefined, digits = 2) => (typeof x === "number" && Number.isFinite(x) ? x.toFixed(digits).replace(".", ",") : "—");
const cells = (p: Prosody | null) =>
  p
    ? [num(p.speechSec), num(p.pauses, 1), num(p.pauseSec), `${num(p.pauseShare * 100, 0)} %`, num(p.longestPauseSec), num(p.loudnessSdDb, 1), num(p.pitchHz, 0), num(p.pitchSdSt), num(p.pitchRangeSt, 1)]
    : Array.from({ length: 9 }, () => "—");
const HEAD = "Речь, с | Пауз | Паузы, с | Доля пауз | Самая длинная, с | Разброс громкости, дБ | Высота, Гц | Разброс высоты, пт | Размах высоты p10–p90, пт";

/** Среднее группы: сначала по дублям внутри фразы, потом по фразам — фраза с тремя дублями не перевешивает фразу с одним. */
export function groupMean(phrases: readonly ComparePhrase[], group: CompareGroup, only?: ReadonlySet<string>): { prosody: Prosody | null; phrases: number; takes: number } {
  const perPhrase: Prosody[] = [];
  let takes = 0;
  for (const ph of phrases) {
    if (only && !only.has(ph.key)) continue;
    const list = ph.takes.filter((t) => t.group === group && t.status === "ready" && t.prosody).map((t) => t.prosody!);
    const m = meanProsody(list);
    if (!m) continue;
    perPhrase.push(m);
    takes += list.length;
  }
  return { prosody: meanProsody(perPhrase), phrases: perPhrase.length, takes };
}

/**
 * Отчёт пробы в Markdown (Summary workflow и PR): средние по вариантам и строки по фразам. Вторая таблица средних —
 * только по фразам, где есть и прежний дубль, и все три варианта: длительность у разных фраз разная, сравнивать средние
 * можно лишь по одному набору фраз.
 */
export function compareReport(r: { voice: string; model: string; env: string; phrases: readonly ComparePhrase[] }): string {
  const lines: string[] = [`Голос **${r.voice}** · ${r.model} · база ${r.env} · фраз ${r.phrases.length}`, ""];
  const table = (title: string, only?: ReadonlySet<string>) => {
    lines.push(`**${title}**`, "", `| Вариант | Фраз / дублей | ${HEAD} |`, `| --- | --- | ${HEAD.split("|").map(() => "---").join(" | ")} |`);
    for (const g of GROUPS) {
      const m = groupMean(r.phrases, g.key, only);
      if (!m.takes && (g.key === "before" || g.key === "library-vertex")) continue;
      lines.push(`| ${g.name} | ${m.phrases} / ${m.takes} | ${cells(m.prosody).join(" | ")} |`);
    }
    lines.push("");
  };
  table("Среднее по вариантам (все фразы, где вариант получился)");
  const variants: CompareGroup[] = ["before", ...PROBE_VARIANTS.map((v) => v.key)];
  const common = new Set(r.phrases.filter((ph) => variants.every((g) => ph.takes.some((t) => t.group === g && t.status === "ready" && t.prosody))).map((ph) => ph.key));
  if (common.size && common.size < r.phrases.length) table(`Среднее по вариантам — только ${common.size} фраз(ы), где есть и прежний дубль, и все три варианта`, common);
  lines.push("**По фразам**", "", `| Фраза | Дубль | ${HEAD} |`, `| --- | --- | ${HEAD.split("|").map(() => "---").join(" | ")} |`);
  for (const ph of r.phrases) {
    const short = ph.text.length > 60 ? `${ph.text.slice(0, 57)}…` : ph.text;
    for (const t of ph.takes) {
      if (t.status === "none") continue;
      const what = t.status === "ready" ? cells(t.prosody).join(" | ") : `${t.status === "failed" ? `не вышло: ${(t.error ?? "").replace(/\|/g, "/").slice(0, 120)}` : "синтезируется"}${" | —".repeat(8)}`;
      lines.push(`| ${ph.role}: «${short.replace(/\|/g, "/")}» | ${t.n} · ${t.label}${t.playing ? " · играет" : ""} | ${what} |`);
    }
  }
  lines.push(
    "",
    "Считано по оригиналу провайдера (WAV до обработки). Речь — от первого до последнего звука; паузы — тихие отрезки внутри речи от 150 мс; разброс — стандартное отклонение по окнам 20 мс; пт — полутоны. У «живого» голоса паузы длиннее и разброс больше.",
  );
  return lines.join("\n");
}

/**
 * Каким путём пойдёт синтез модели голоса сейчас — подпись у кандидата в /admin/voice. Путь задаёт маршрут `tts` роутера
 * ИИ для модели, а не для отдельного голоса: все голоса одной модели идут одинаково.
 */
export function routeLabel(o: { mock: boolean; vertex: boolean }): { key: "mock" | "vertex" | "gemini"; text: string } {
  if (o.mock) return { key: "mock", text: "заглушка ИИ" };
  return o.vertex ? { key: "vertex", text: "через Vertex" } : { key: "gemini", text: "ключ Gemini API" };
}
