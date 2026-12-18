// Д9: что озвучить на вопрос рассказчику «По-казахски». `voice` — казахские тексты с готовым клипом (lib/voice/kk.ts).

/** «Углубление» (prompts/next_question.v2.md) спрашивает другое, чем вопрос банка, — его озвучиваем как на экране. */
const DEEPENING = /^Вы рассказывали:/; // i18n-ok: разбор русского текста углубления

export function spokenPrompt(o: { kind: string; prompt: string; kk?: string | null }, voice: Record<string, string> | undefined): string {
  if (o.kind !== "question" || !o.kk || DEEPENING.test(o.prompt)) return o.prompt;
  return voice?.[o.kk] ?? o.prompt;
}
