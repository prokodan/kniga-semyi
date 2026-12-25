// А3 (флаг audiobook_v1, #1552): логика плеера аудиокниги без React — место прослушивания, следующая глава, скорость, время.
// Место хранится в localStorage телефона (на сервер не уходит): ключ по id дорожки, глава и секунда.
import type { PlayerChapter } from "./types";

export const RATES = [1, 1.25] as const;
export type Rate = (typeof RATES)[number];
export const RATE_KEY = "ab-rate";
export const posKey = (trackId: string) => `ab-pos:${trackId}`;

export interface Position {
  n: number;
  t: number;
}

/** Прочитать место из строки хранилища; мусор — null. Секунды < 5 — с начала (не «продолжаем» с нуля). */
export function parsePosition(raw: string | null | undefined): Position | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<Position>;
    if (!Number.isInteger(p.n) || (p.n as number) < 1 || typeof p.t !== "number" || !Number.isFinite(p.t) || p.t < 0) return null;
    return { n: p.n as number, t: p.t };
  } catch {
    return null;
  }
}

/** Запись места: глава, секунда и когда слушали — по времени находим дорожку, на которой остановились (#1971). */
export const packPosition = (pos: Position, now: number): string => JSON.stringify({ n: pos.n, t: Math.floor(pos.t), at: now });

/** Когда слушали эту дорожку: мс; место записано до #1971 (без времени) — 0; места нет или мусор — null. */
export function listenedAt(raw: string | null | undefined): number | null {
  if (!raw || !parsePosition(raw)) return null;
  const at = (JSON.parse(raw) as { at?: unknown }).at;
  return typeof at === "number" && Number.isFinite(at) && at > 0 ? at : 0;
}

/**
 * #1971: дорожка (голос и язык), которую слушали последней, — с неё открывается плеер. Нигде не останавливались — null
 * (первая по порядку). У мест без времени (старые записи) побеждает первая по порядку.
 */
export function lastListened<T extends { id: string }>(tracks: readonly T[], read: (key: string) => string | null): T | null {
  let best: { track: T; at: number } | null = null;
  for (const track of tracks) {
    const at = listenedAt(read(posKey(track.id)));
    if (at !== null && (!best || at > best.at)) best = { track, at };
  }
  return best?.track ?? null;
}

/** С какой главы и секунды начать: сохранённое место, если глава готова; иначе первая готовая. */
export function startAt(chapters: readonly PlayerChapter[], saved: Position | null): Position | null {
  const ready = chapters.filter((c) => c.done && c.src);
  if (!ready.length) return null;
  if (saved) {
    const c = ready.find((x) => x.n === saved.n);
    if (c) {
      // дослушали главу до конца (≤ 3 с до конца) — следующая, если есть
      if (c.durationSec && saved.t >= c.durationSec - 3) {
        const next = nextReady(chapters, c.n);
        return next ? { n: next.n, t: 0 } : { n: c.n, t: 0 };
      }
      return saved;
    }
  }
  return { n: ready[0]!.n, t: 0 };
}

/** Следующая готовая глава после n (готовые могут идти с пропуском, пока книга собирается). */
export function nextReady(chapters: readonly PlayerChapter[], n: number): PlayerChapter | null {
  return chapters.find((c) => c.n > n && c.done && c.src) ?? null;
}

export function prevReady(chapters: readonly PlayerChapter[], n: number): PlayerChapter | null {
  return [...chapters].reverse().find((c) => c.n < n && c.done && c.src) ?? null;
}

export function parseRate(raw: string | null | undefined): Rate {
  const x = Number(raw);
  return (RATES as readonly number[]).includes(x) ? (x as Rate) : 1;
}

export const nextRate = (r: Rate): Rate => RATES[(RATES.indexOf(r) + 1) % RATES.length]!;

/** 0:42 · 12:05 · 1:02:07 */
export function clock(sec: number | null | undefined): string {
  const s = Math.max(0, Math.floor(sec ?? 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}
