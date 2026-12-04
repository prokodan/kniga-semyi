import "server-only";
// #593 e2e: «живой синтез медленный» — только без ключей (AI_MODE=mock) и только для семьи, в названии которой есть
// метка VOICE_MOCK_SLOW_MARK (e2e/env.ts): так тест проверяет фразу-ожидание и порог 8 с, не замедляя остальные тесты.
// На проде и превью не действует: там не mock.
import { getAiMode } from "@/lib/ai";
import { getDbOrNull } from "@/lib/db";

const slowFamilies = new Map<string, number>();

/**
 * U2 e2e (флаг voice_sync): задержка живого синтеза прямо в названии семьи — «[голос 2000 мс]» (0,5 / 2 / 5 с в
 * e2e/voice-sync.family.spec.ts). Тоже только в mock.
 */
const DELAY_MARK = /\[голос (\d{2,5}) мс\]/;

/** Задержка живого синтеза семьи в mock, мс (0 — без задержки). */
export function mockDelayOf(name: string | null | undefined, mark: string | undefined, markMs: number): number {
  const n = name ?? "";
  const m = n.match(DELAY_MARK);
  if (m) return Math.min(30_000, Number(m[1]));
  return mark && markMs && n.includes(mark) ? markMs : 0;
}

async function isSlow(familyId: string | null | undefined): Promise<number> {
  if (getAiMode() !== "mock" || !familyId) return 0;
  let ms = slowFamilies.get(familyId);
  if (ms === undefined) {
    const db = getDbOrNull();
    const { data } = db ? await db.from("families").select("name").eq("id", familyId).maybeSingle() : { data: null };
    ms = mockDelayOf((data as { name?: string } | null)?.name, process.env.VOICE_MOCK_SLOW_MARK, Number(process.env.VOICE_MOCK_LIVE_DELAY_MS ?? 0));
    slowFamilies.set(familyId, ms);
  }
  return ms;
}

export async function mockLiveDelay(req: { kind: string; familyId?: string | null }): Promise<void> {
  if (req.kind !== "live") return;
  const ms = await isSlow(req.familyId);
  if (ms) await new Promise((r) => setTimeout(r, ms));
}

/**
 * Номер дубля живой фразы: 0, а у «медленной» семьи в mock — свой (живые фразы кэшируются по тексту для всех семей:
 * уточнение заглушки, уже синтезированное другим тестом, иначе пришло бы из кэша мгновенно).
 */
const slowTakes = new Map<string, number>();
export async function mockLiveTake(familyId: string | null | undefined): Promise<number> {
  if (!familyId || !(await isSlow(familyId))) return 0;
  let t = slowTakes.get(familyId);
  if (t === undefined) slowTakes.set(familyId, (t = 9000 + slowTakes.size + (Date.now() % 997)));
  return t;
}
