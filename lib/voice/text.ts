// #572: текст вопроса для озвучки — нормализация, ключ, разбиение на фразы и сборка «плейлиста»: куски из студийной
// библиотеки (готовые файлы, без задержки) + остальное — живым синтезом. Чистые функции: их зовут сервер и тесты.
import { createHash } from "node:crypto";
import { normalizeText, segmentWith } from "./segment";

export { normalizeText, splitSentences } from "./segment";

/** Ключ фразы в библиотеке: хэш нормализованного текста. */
export function textKey(text: string): string {
  return createHash("sha256").update(normalizeText(text)).digest("hex").slice(0, 32);
}

export type Segment = { kind: "library"; text: string; key: string } | { kind: "live"; text: string };

/** Куски текста; кусок библиотеки — с ключом (lib/voice/segment.ts → segmentWith). */
export function segmentText(text: string, inLibrary: (key: string) => boolean, maxRun = 4): Segment[] {
  return segmentWith(text, (t) => inLibrary(textKey(t)), maxRun).map((p) =>
    p.kind === "library" ? { kind: "library" as const, text: p.text, key: textKey(p.text) } : { kind: "live" as const, text: p.text },
  );
}

/** То, что озвучивает экран интервью: мостик + вопрос / уточнение (RecordFlow и KioskSession склеивают так же). */
export function spokenText(bridge: string | null | undefined, prompt: string | null | undefined): string | null {
  const t = normalizeText([bridge, prompt].filter(Boolean).join(" "));
  return t || null;
}

type Q = { ru?: string } | null | undefined;
/**
 * Текст, который клиент озвучит после ответа API интервью (POST /api/sessions, …/answer, …/skip). Повторяет сборку в
 * RecordFlow / KioskSession (applyNow / start): уточнение — только его текст; следующий вопрос — мостик + вопрос.
 */
export function spokenTextOfInterview(res: unknown): string | null {
  if (!res || typeof res !== "object") return null;
  const r = res as {
    type?: string;
    text?: string;
    bridge?: string;
    question?: Q;
    nextQuestion?: Q;
    followup?: { text?: string } | null;
    paywall?: unknown;
  };
  if (r.paywall) return null;
  switch (r.type) {
    case "followup":
      return spokenText(null, r.text);
    case "nextQuestion":
      return spokenText(r.bridge, r.question?.ru);
    case "blockDone":
      return r.nextQuestion ? spokenText(r.bridge, r.nextQuestion.ru) : null;
    case "finished":
      return null;
    case undefined:
      // старт сессии: { question, followup?, bridge? }
      if (r.followup?.text) return spokenText(r.bridge, r.followup.text);
      return r.question?.ru ? spokenText(r.bridge, r.question.ru) : null;
    default:
      return null;
  }
}
