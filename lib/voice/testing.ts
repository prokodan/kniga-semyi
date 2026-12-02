import "server-only";
// #593 e2e: «живой синтез медленный» — только без ключей (AI_MODE=mock) и только для семьи, в названии которой есть
// метка VOICE_MOCK_SLOW_MARK (e2e/env.ts): так тест проверяет фразу-ожидание и порог 8 с, не замедляя остальные тесты.
// На проде и превью не действует: там не mock.
import { getAiMode } from "@/lib/ai";
import { getDbOrNull } from "@/lib/db";

const slowFamilies = new Map<string, boolean>();

async function isSlow(familyId: string | null | undefined): Promise<number> {
  const mark = process.env.VOICE_MOCK_SLOW_MARK;
  const ms = Number(process.env.VOICE_MOCK_LIVE_DELAY_MS ?? 0);
  if (getAiMode() !== "mock" || !mark || !ms || !familyId) return 0;
  let slow = slowFamilies.get(familyId);
  if (slow === undefined) {
    const db = getDbOrNull();
    const { data } = db ? await db.from("families").select("name").eq("id", familyId).maybeSingle() : { data: null };
    slow = Boolean((data as { name?: string } | null)?.name?.includes(mark));
    slowFamilies.set(familyId, slow);
  }
  return slow ? ms : 0;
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
