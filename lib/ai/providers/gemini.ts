// Google Gemini (AI Studio, бесплатная квота). Ключ: GEMINI_API_KEY.
// Текст и аудио — generateContent с responseMimeType=application/json.
import { env } from "@/lib/env";
import { ProviderError, type AiProvider, type AiStep, type ProviderCall } from "../types";
import { parseJsonLoose } from "../util";
import { fetchJson } from "./http";

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * #194: Google берёт за выход вместе с «мыслями» (output price including thinking tokens), а candidatesTokenCount
 * их не включает — складываем, иначе расход и бюджет занижены.
 */
export function outputTokens(json: Pick<GeminiResponse, "usageMetadata">): number | undefined {
  const u = json.usageMetadata;
  if (u?.candidatesTokenCount === undefined && u?.thoughtsTokenCount === undefined) return undefined;
  return (u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0);
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  promptFeedback?: { blockReason?: string };
}

/**
 * Отдельная модель расшифровки (gemini-3.5-transcribe, #52): принимает только аудио + текст в user.
 * На systemInstruction отвечает 400 «Developer instruction is not enabled», на responseMimeType JSON —
 * «JSON mode is not enabled», на thinkingConfig — «Thinking level is not supported» (проба 23.11).
 */
export function isTranscribeModel(model: string): boolean {
  return /transcri/i.test(model);
}

/** Gemini 3.x думают по умолчанию долго; для расшифровки и редактуры хватает низкого уровня — быстрее и в лимит 60 с. */
export function usesThinkingLevel(model: string): boolean {
  return /^gemini-[3-9]/.test(model) && !isTranscribeModel(model);
}

/** Тело запроса к модели расшифровки: инструкция (с подсказками имён) и аудио в user, без config. Ответ — простой текст. */
export function transcribeModelBody(input: { mimeType: string; audioBase64: string; hints?: string[]; spokenLangs?: string[]; languageHint?: string }) {
  const vocab = (input.hints ?? []).slice(0, 60).join(", ");
  // #300 (флаг spoken_kk): рассказ с казахским — казахские слова казахскими буквами; без spokenLangs — как раньше
  const lang = input.spokenLangs?.includes("kk")
    ? input.spokenLangs.includes("ru")
      ? "Расшифруй запись дословно, на языке речи: русская речь — по-русски, казахские слова и фразы — казахской кириллицей (ә, і, ң, ғ, ү, ұ, қ, ө, һ), как сказаны, без перевода. "
      : "Расшифруй запись дословно, на языке речи: казахская речь — казахской кириллицей (ә, і, ң, ғ, ү, ұ, қ, ө, һ), русские слова — по-русски, без перевода. "
    : input.languageHint === "mixed"
      ? // #418 (флаг spoken_mixed): пакеты kz / ua — слова других языков их буквами, без перевода
        "Расшифруй запись дословно, на языке речи: русская речь — по-русски; казахские слова — казахской кириллицей (ә, і, ң, ғ, ү, ұ, қ, ө, һ), украинские — по-украински (і, ї, є, ґ), как сказаны, без перевода. "
      : "Расшифруй запись дословно, на языке речи (обычно русский, иногда слова на корё мар — пиши их кириллицей так, как звучат). ";
  const instruction =
    lang +
    "Только текст расшифровки, без пояснений." +
    (vocab ? ` Имена, места и слова, которые могут прозвучать (пиши так): ${vocab}.` : "");
  return {
    contents: [{ role: "user", parts: [{ text: instruction }, { inline_data: { mime_type: input.mimeType.split(";")[0]!.trim(), data: input.audioBase64 } }] }],
  };
}

export function generationConfig(model: string, thinking = true): Record<string, unknown> {
  const cfg: Record<string, unknown> = { responseMimeType: "application/json", temperature: 0.4 };
  if (thinking && usesThinkingLevel(model)) cfg.thinkingConfig = { thinkingLevel: "low" };
  return cfg;
}

export const geminiProvider: AiProvider = {
  name: "gemini",
  isConfigured: () => Boolean(env.geminiApiKey()),
  supports: (step: AiStep) => step !== "illustrate",

  async call<S extends AiStep>(req: ProviderCall<S>) {
    const key = env.geminiApiKey();
    if (!key) throw new ProviderError("GEMINI_API_KEY не задан", "unsupported", "gemini");

    const parts: Record<string, unknown>[] = [];
    if (req.step === "transcribe") {
      const input = req.input as ProviderCall<"transcribe">["input"];
      parts.push({ inline_data: { mime_type: input.mimeType.split(";")[0]!.trim(), data: input.audioBase64 } });
      parts.push({
        text: JSON.stringify({
          languageHint: input.languageHint,
          durationSec: input.durationSec,
          ...(input.hints?.length ? { hints: input.hints } : {}),
          ...(input.spokenLangs ? { spokenLangs: input.spokenLangs } : {}), // #300: только рассказ с kk
        }),
      });
    } else {
      parts.push({ text: JSON.stringify(req.input) });
    }

    const url = `${BASE}/${encodeURIComponent(req.model)}:generateContent`;
    if (req.step === "transcribe" && isTranscribeModel(req.model)) {
      const input = req.input as ProviderCall<"transcribe">["input"];
      const json = (await fetchJson("gemini", url, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(transcribeModelBody(input)),
        signal: req.signal,
      })) as GeminiResponse;
      const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim() ?? "";
      if (!text) throw new ProviderError(`пустой ответ (${json.candidates?.[0]?.finishReason ?? "empty"})`, "bad_output", "gemini");
      return {
        output: { text, language: input.languageHint },
        usage: { inputTokens: json.usageMetadata?.promptTokenCount, outputTokens: outputTokens(json), audioSeconds: input.durationSec },
      };
    }
    const send = (thinking: boolean) =>
      fetchJson("gemini", url, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: req.systemPrompt }] },
          contents: [{ role: "user", parts }],
          generationConfig: generationConfig(req.model, thinking),
        }),
        signal: req.signal,
      });
    let json: GeminiResponse;
    try {
      try {
        json = (await send(true)) as GeminiResponse;
      } catch (e) {
        // 503 «high demand» обычно проходит за секунду — один повтор той же модели, потом следующая в маршруте.
        if (!(e instanceof ProviderError) || !/^HTTP 503/.test(e.message) || req.signal.aborted) throw e;
        await new Promise((r) => setTimeout(r, 1_200));
        json = (await send(true)) as GeminiResponse;
      }
    } catch (e) {
      // Модель не приняла thinkingConfig (HTTP 400 про thinking) — повторяем один раз без него.
      if (!usesThinkingLevel(req.model) || !(e instanceof ProviderError) || !/HTTP 400.*thinking/is.test(e.message)) throw e;
      json = (await send(false)) as GeminiResponse;
    }

    const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    if (!text) {
      const reason = json.promptFeedback?.blockReason ?? json.candidates?.[0]?.finishReason ?? "empty";
      throw new ProviderError(`пустой ответ (${reason})`, "bad_output", "gemini");
    }
    let output: unknown;
    try {
      output = parseJsonLoose(text);
    } catch {
      throw new ProviderError("ответ не JSON", "bad_output", "gemini");
    }
    return {
      output,
      usage: {
        inputTokens: json.usageMetadata?.promptTokenCount,
        outputTokens: outputTokens(json),
        audioSeconds:
          req.step === "transcribe" ? (req.input as ProviderCall<"transcribe">["input"]).durationSec : undefined,
      },
    };
  },
};
