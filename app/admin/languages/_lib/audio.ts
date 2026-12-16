import "server-only";
// Л2e (#1306): ▶ голос фразы в «Решениях» — только студийная библиотека (как на экране записи и у носителя v2).
// Живого синтеза нет: он стоит денег. «Старый» — текст до правки, «новый» — после (если он уже озвучен на этом окружении).

export async function libraryAudio(text: string): Promise<string | null> {
  if (!text.trim()) return null;
  try {
    const { libraryKeySet } = await import("@/lib/voice/library-texts");
    const { normalizeText, textKey } = await import("@/lib/voice/text");
    if (!libraryKeySet().has(textKey(normalizeText(text)))) return null;
    const { planSpeech } = await import("@/lib/voice/synth");
    const plan = await planSpeech(text, { familyId: null, waitMs: 0 });
    return plan.parts.find((p) => p.kind === "library" && p.url)?.url ?? null;
  } catch {
    return null;
  }
}
