// Д9: что озвучить на вопрос рассказчику «По-казахски». `voice` — казахские тексты с готовым клипом (lib/voice/kk.ts).

import { parseDeepening } from "@/lib/interview/phrases/recall";

/** «Углубление» (prompts/next_question.v2.md) спрашивает другое, чем вопрос банка, — его озвучиваем как на экране. */
const DEEPENING = /^Вы (?:рассказывали:|уже (?:вспоминали|немного рассказывали))/; // i18n-ok: разбор русского текста углубления

export function spokenPrompt(o: { kind: string; prompt: string; kk?: string | null }, voice: Record<string, string> | undefined): string {
  if (o.kind !== "question" || !o.kk || DEEPENING.test(o.prompt) || parseDeepening(o.prompt)) return o.prompt; // Ф2 (#1649): и на языке рассказа
  return voice?.[o.kk] ?? o.prompt;
}
