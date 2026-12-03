// #632: через кого синтезирован дубль — и какие фразы библиотеки можно сравнить на слух «прежний ключ ↔ Vertex».
// Провайдер пишется в `voice_clips.audio.provider` с 03.12 (lib/voice/synth.ts); у дублей старше поля нет — все они
// сделаны через ключ Gemini API (другого пути тогда не было). Чистые функции: страница /admin/voice и тесты.

type ClipLike = { status?: string | null; audio?: unknown } | null | undefined;

/** Провайдер роутера ИИ, синтезировавший дубль; null — дубль старше 03.12 (ключ Gemini API) или не готов. */
export function clipProvider(clip: ClipLike): string | null {
  const a = clip?.audio;
  const p = a && typeof a === "object" ? (a as Record<string, unknown>).provider : null;
  return typeof p === "string" && p ? p : null;
}

const NAMES: Record<string, string> = { vertex: "Vertex", gemini: "ключ Gemini API", openai: "OpenAI", mock: "заглушка" };

/** Подпись к дублю в админке. */
export function providerLabel(clip: ClipLike): string {
  const p = clipProvider(clip);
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
 * и стиль, разный путь синтеза. Первые `max` в порядке библиотеки.
 */
export function comparePairs<T extends { takes: readonly ClipLike[] }>(items: readonly T[], max = 3): ComparePair<T>[] {
  const out: ComparePair<T>[] = [];
  for (const item of items) {
    const vertex: number[] = [];
    const before: number[] = [];
    item.takes.forEach((c, i) => {
      if (c?.status !== "ready") return;
      (clipProvider(c) === "vertex" ? vertex : before).push(i);
    });
    if (vertex.length && before.length) out.push({ item, vertex, before });
    if (out.length >= max) break;
  }
  return out;
}

/**
 * Каким путём пойдёт синтез модели голоса сейчас — подпись у кандидата в /admin/voice. Путь задаёт маршрут `tts` роутера
 * ИИ для модели, а не для отдельного голоса: все голоса одной модели идут одинаково.
 */
export function routeLabel(o: { mock: boolean; vertex: boolean }): { key: "mock" | "vertex" | "gemini"; text: string } {
  if (o.mock) return { key: "mock", text: "заглушка ИИ" };
  return o.vertex ? { key: "vertex", text: "через Vertex" } : { key: "gemini", text: "ключ Gemini API" };
}

/**
 * Пробный дубль чата V (#762, проба «голос через Vertex звучит площе» — закрыта, остаёмся на v38): фраза библиотеки с
 * номером дубля 900–902 и пометкой варианта в `audio.variant`. Только такие строки убирает уборка пробы
 * (POST /api/voice/vertex-probe?mode=compare-cleanup); дубли библиотеки (номера 0…) под признак не подходят.
 */
export const PROBE_TAKES = [900, 901, 902] as const;
const PROBE_VARIANT_KEYS = ["v38", "legacy", "v38-styled"];
export function isProbeClip(c: { kind?: string | null; take?: number | null; audio?: unknown } | null | undefined): boolean {
  if (!c || c.kind !== "library" || !(PROBE_TAKES as readonly number[]).includes(c.take ?? -1)) return false;
  const v = c.audio && typeof c.audio === "object" ? (c.audio as Record<string, unknown>).variant : null;
  return typeof v === "string" && PROBE_VARIANT_KEYS.includes(v);
}
