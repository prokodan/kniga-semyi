import "server-only";
// P1b (флаг bot_v2): событие продукта → public.product_events через public.product_track() (миграция 20261207140000).
// Вызов — одной строкой в точке события, ответ ручки не ждёт (after()); ошибка — только код в лог, страницу не роняет.
// Принцип приватности №1: в props только числа и короткие коды (cleanProps), семья — по id / токену / истории
// (А1б: токен сайт сам переводит в id семьи по хэшу, в базу он не уходит), демо-семьи база не записывает.
import { after } from "next/server";
import { getDbOrNullFor } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { familyIdByToken } from "@/lib/db/access";
import { analyticsRepo } from "@/lib/db/analytics";
import { flag } from "@/lib/flags";
import { cleanProps, type EventKind } from "./props";

/** Кто: id семьи, токен ссылки семьи или история (семья — по ней, story_id — в props). */
export type TrackWho = string | { familyId?: string | null; token?: string | null; storyId?: string | null };

export type TrackOpts = {
  /** Одно событие на семью (с историей — на историю): «книга записана», «история готова», «PDF открыт». */
  once?: boolean;
};

/** Запись события; промис не отклоняется никогда. Без флага bot_v2 или без базы — ничего. */
export async function trackNow(kind: EventKind, who: TrackWho, props: Record<string, unknown> = {}, opts: TrackOpts = {}): Promise<boolean> {
  try {
    if (!flag("bot_v2")) return false;
    const w = typeof who === "string" ? { familyId: who } : who;
    if (!w.familyId && !w.token && !w.storyId) return false;
    const familyId = w.familyId ?? (w.token ? await familyIdByToken(w.token) : null); // А2г-2: по токену ставит регион семьи
    if (!familyId && !w.storyId) return false;
    const region = familyRegion();
    const repo = analyticsRepo(getDbOrNullFor(region), region);
    if (!repo) return false;
    const r = await repo.track({ kind, family: familyId, story: w.storyId ?? null, props: cleanProps(props), once: Boolean(opts.once) });
    // до migrate функции нет (PGRST202 / 42883) — молчим; остальное — код без текста
    if (r.code && !r.missing) console.warn(`[analytics] ${kind}: ${r.code}`);
    return r.saved;
  } catch {
    return false;
  }
}

/** Событие в фоне после ответа (after). Вне запроса Next (тесты, скрипты) — сразу, без ожидания. */
export function track(kind: EventKind, who: TrackWho, props: Record<string, unknown> = {}, opts: TrackOpts = {}): void {
  try {
    after(() => trackNow(kind, who, props, opts).then(() => undefined));
  } catch {
    void trackNow(kind, who, props, opts);
  }
}

/** «Книга записана» (веха 1B): одно событие на семью, когда веха впервые посчитана выполненной. Возвращает вход как есть. */
export function trackBookRecorded<T extends { complete: boolean }>(familyId: string, completion: T): T {
  if (completion.complete) track("book_recorded", familyId, {}, { once: true });
  return completion;
}

/** История готова (конвейер дошёл до ready): одно событие на историю. Возвращает результат шага как есть. */
export function trackStoryReady<T extends { storyId: string; status: string }>(result: T): T {
  if (result.status === "ready") track("story_ready", { storyId: result.storyId }, {}, { once: true });
  return result;
}
