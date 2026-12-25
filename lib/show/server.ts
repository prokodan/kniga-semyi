import "server-only";
// Ф3: закрытый показ на сервере — ЕДИНСТВЕННОЕ место, где решается, кому видны центры и Род. Страницы, ручки, ссылки, письма и
// фоновые задания спрашивают отсюда (через lib/centers/shown.ts и lib/rod/shown.ts); сторож — lib/show/doors.test.ts.
//
// Состояние читается на каждом запросе заново (React cache живёт один запрос): убрали аккаунт — следующий же запрос закрыт, в том числе
// с уже открытого планшета. База не ответила — закрыто.
import { cache } from "react";
import { platformStore } from "@/lib/db/staff";
import { env } from "@/lib/env";
import { CLOSED, OPEN, SHOW_KEY, parseShow, type ShowRecord } from "./state";

/** Строки в базе ещё нет: Production — закрыто всем; остальные сайты — открыто, пока SHOW_CLOSED=1 не попросит «как в проде». */
export const showByDefault = (): ShowRecord => (env.vercelEnv() === "production" || env.showClosed() ? CLOSED : OPEN);

/** Состояние и его исходная строка — для правки (swapSetting сверяет, что её не поменяли). Ошибка базы — исключение. */
export async function readShow(): Promise<{ raw: string | null; record: ShowRecord }> {
  const raw = (await platformStore()?.getSetting(SHOW_KEY)) ?? null;
  return { raw, record: parseShow(raw, showByDefault()) };
}

export const showNow = cache(async (): Promise<ShowRecord> => {
  try {
    return (await readShow()).record;
  } catch (e) {
    console.error("[show] список показа:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return CLOSED;
  }
});
