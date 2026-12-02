import "server-only";
// #593 e2e: «живой синтез медленный» — только без ключей (AI_MODE=mock) и только для семьи, в названии которой есть
// метка VOICE_MOCK_SLOW_MARK (e2e/env.ts): так тест проверяет фразу-ожидание и порог 8 с, не замедляя остальные тесты.
// На проде и превью не действует: там не mock.
import { getAiMode } from "@/lib/ai";
import { getDbOrNull } from "@/lib/db";

const slowFamilies = new Map<string, boolean>();

export async function mockLiveDelay(req: { kind: string; familyId?: string | null }): Promise<void> {
  const mark = process.env.VOICE_MOCK_SLOW_MARK;
  const ms = Number(process.env.VOICE_MOCK_LIVE_DELAY_MS ?? 0);
  if (getAiMode() !== "mock" || !mark || !ms || req.kind !== "live" || !req.familyId) return;
  let slow = slowFamilies.get(req.familyId);
  if (slow === undefined) {
    const db = getDbOrNull();
    const { data } = db ? await db.from("families").select("name").eq("id", req.familyId).maybeSingle() : { data: null };
    slow = Boolean((data as { name?: string } | null)?.name?.includes(mark));
    slowFamilies.set(req.familyId, slow);
  }
  if (slow) await new Promise((r) => setTimeout(r, ms));
}
