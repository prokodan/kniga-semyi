// Google Gemini API (AI Studio). Ключ: GEMINI_API_KEY (должен быть в проекте с биллингом — см. docs/adr/0001 §5).
// Текст и аудио — generateContent с responseMimeType=application/json.
import { env } from "@/lib/env";
import { ProviderError, type AiProvider, type AiStep, type ProviderCall } from "../types";
import { parseJsonLoose } from "../util";
import { fetchJson } from "./http";
import { pcmRate, pcmToWav, wavDurationSec } from "./wav";

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const INTERACTIONS = "https://generativelanguage.googleapis.com/v1beta/interactions";

/**
 * А1д, принцип приватности №1: каждый запрос к Gemini API — с `store: false` (поле верхнего уровня и у generateContent,
 * и у Interactions API). Interactions хранит запросы по умолчанию (store=true, платный уровень — до 55 дней), generateContent —
 * у проектов, созданных с 26.10.2026; настройка запроса важнее настройки проекта в AI Studio, поэтому флаг — в коде, даже
 * если журналы в AI Studio выключены. Модель не приняла поле (HTTP 400 со словом store) — один повтор без него: журнал
 * проекта тогда решает настройка AI Studio (её выключение — ручная проверка Данила), запрос семьи не теряем.
 */
export const NO_STORE = { store: false } as const;

/** POST к Gemini API с `store: false`; HTTP 400 про store — один повтор без поля (код в журнал, без текста запроса). */
export async function postGemini(url: string, key: string, body: Record<string, unknown>, signal: AbortSignal): Promise<unknown> {
  const send = (b: Record<string, unknown>) =>
    fetchJson("gemini", url, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(b), signal });
  try {
    return await send({ ...body, ...NO_STORE });
  } catch (e) {
    if (!(e instanceof ProviderError) || !/^HTTP 400/.test(e.message) || !/\bstore\b/i.test(e.message) || signal.aborted) throw e;
    console.warn("[ai] gemini: store_unsupported — повтор без store:false");
    return send(body);
  }
}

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
  // Л2d (флаги spoken_en / spoken_uk): рассказ по-английски / по-украински — своя инструкция, слова других языков без перевода
  // Л3b (#1328): languageHint en / uk — тот же язык, что spokenLangs (подсказка честнее; прежний вход mixed + spokenLangs — как был)
  // Л9b (#1423, флаг spoken_ko): рассказ по-корейски — только по spokenLangs (подсказка ko без него — прежний вход, кэш не меняем)
  const own = input.spokenLangs?.includes("kk")
    ? null
    : input.languageHint === "uk" || input.spokenLangs?.includes("uk")
      ? "uk"
      : input.languageHint === "en" || input.spokenLangs?.includes("en")
        ? "en"
        : input.spokenLangs?.includes("ko")
          ? "ko"
          : // ТР2 (#1540, флаг spoken_tr): рассказ по-турецки — по spokenLangs или подсказке tr
            input.languageHint === "tr" || input.spokenLangs?.includes("tr")
            ? "tr"
            : null;
  const lang = own === "tr"
    ? "Konuşmayı kelimesi kelimesine, konuşulan dilde yaz: Türkçe konuşma Türk alfabesiyle (ç, ğ, ı, İ, ö, ş, ü), özel isimlere gelen ekler kesme işaretiyle (Ahmet'in, Kızılorda'da). Rusça, Kazakça, Korece (Koryo-mar) kelimeler söylendiği gibi, kendi alfabesiyle, çevirmeden. İsimleri Türkçeleştirme. "
    : own === "ko"
    ? "Расшифруй запись дословно, на языке речи: корейская речь — хангылем, с обычными пробелами между словами и корейской пунктуацией; русские слова и слова корё мар — как сказаны, кириллицей, без перевода. Имена людей не переводи и не заменяй корейскими. "
    : own === "uk"
    ? "Расшифруй запись дословно, на языке речи: украинская речь — по-украински (і, ї, є, ґ, апостроф), русские слова и фразы — по-русски, как сказаны, без перевода и без исправления суржика. "
    : own === "en"
      ? "Transcribe the recording verbatim in the language spoken: English speech in English; words in Russian, Korean (Koryo-mar), Kazakh or Ukrainian — in their own script, as said, without translation. Do not anglicize names. "
      : input.spokenLangs?.includes("kk")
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
  hosts: () => [new URL(BASE).host, new URL(INTERACTIONS).host],

  async call<S extends AiStep>(req: ProviderCall<S>) {
    const key = env.geminiApiKey();
    if (!key) throw new ProviderError("GEMINI_API_KEY не задан", "unsupported", "gemini");
    if (req.step === "tts") return geminiTts(req as ProviderCall<"tts">, key); // #572: озвучка вопросов — ниже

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
          ...(input.context ? { context: input.context } : {}), // asr_v2: вопрос и конец прошлого ответа
        }),
      });
    } else if (req.step === "transcribe_book") {
      // asr_v2: вторая расшифровка для книги — то же аудио, контекст книги текстом рядом (без аудио в JSON)
      const { audioBase64, mimeType, ...rest } = req.input as ProviderCall<"transcribe_book">["input"];
      parts.push({ inline_data: { mime_type: mimeType.split(";")[0]!.trim(), data: audioBase64 } });
      parts.push({ text: JSON.stringify(rest) });
    } else if (req.step === "voice_judge") {
      // Г4 (#1634): дубль библиотеки озвучки — аудио и рядом язык и текст фразы (без base64 в JSON)
      const { audioBase64, mimeType, ...rest } = req.input as ProviderCall<"voice_judge">["input"];
      parts.push({ inline_data: { mime_type: mimeType.split(";")[0]!.trim(), data: audioBase64 } });
      parts.push({ text: JSON.stringify(rest) });
    } else {
      parts.push({ text: JSON.stringify(req.input) });
    }

    const url = `${BASE}/${encodeURIComponent(req.model)}:generateContent`;
    if (req.step === "transcribe" && isTranscribeModel(req.model)) {
      const input = req.input as ProviderCall<"transcribe">["input"];
      const json = (await postGemini(url, key, transcribeModelBody(input), req.signal)) as GeminiResponse;
      const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim() ?? "";
      if (!text) throw new ProviderError(`пустой ответ (${json.candidates?.[0]?.finishReason ?? "empty"})`, "bad_output", "gemini");
      return {
        output: { text, language: input.languageHint },
        usage: { inputTokens: json.usageMetadata?.promptTokenCount, outputTokens: outputTokens(json), audioSeconds: input.durationSec },
      };
    }
    const send = (thinking: boolean) =>
      postGemini(
        url,
        key,
        {
          systemInstruction: { parts: [{ text: req.systemPrompt }] },
          contents: [{ role: "user", parts }],
          generationConfig: generationConfig(req.model, thinking),
        },
        req.signal,
      );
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
          req.step === "transcribe" || req.step === "transcribe_book" ? (req.input as ProviderCall<"transcribe">["input"]).durationSec : undefined,
      },
    };
  },
};

// ---------------- #572: озвучка вопросов (шаг tts) ----------------

/** Аудио-токенов в секунду звука (Google: «25 tokens per second of audio») — если ответ не вернул usage. */
export const TTS_TOKENS_PER_SEC = 25;

/** Модели 3.8+ — Interactions API (POST /v1beta/interactions); старше — generateContent с responseModalities AUDIO. */
export function usesInteractionsTts(model: string): boolean {
  const m = /^gemini-(\d+)\.(\d+)/.exec(model);
  if (!m) return false;
  const [maj, min] = [Number(m[1]), Number(m[2])];
  return maj > 3 || (maj === 3 && min >= 8);
}

/** Тело запроса Interactions API: текст — дословная расшифровка, стиль — speech_metadata, ответ — WAV 24 кГц. */
export function interactionsTtsBody(model: string, input: { text: string; voice: string; style?: string }) {
  return {
    model,
    input: [
      {
        type: "user_input",
        content: [
          {
            type: "text",
            text: input.text,
            ...(input.style?.trim() ? { annotations: [{ type: "speech_metadata", style: input.style.trim() }] } : {}),
          },
        ],
      },
    ],
    response_format: { type: "audio", mime_type: "audio/wav", sample_rate: 24_000 },
    generation_config: { speech_config: [{ voice: input.voice }] },
  };
}

/** Тело generateContent для TTS 2.5 / 3.1: стиль — словами перед текстом (так советует Google), голос — prebuiltVoiceConfig. */
export function generateContentTtsBody(input: { text: string; voice: string; style?: string }) {
  const style = input.style?.trim();
  return {
    contents: [{ role: "user", parts: [{ text: style ? `Прочитай вслух по-русски (${style}):\n${input.text}` : input.text }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: input.voice } } },
    },
  };
}

interface InteractionsResponse {
  steps?: { type?: string; content?: { type?: string; data?: string; mime_type?: string; mimeType?: string }[] }[];
  output_audio?: { data?: string; mime_type?: string };
  usage?: { input_tokens?: number; output_tokens?: number; total_input_tokens?: number; total_output_tokens?: number };
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
}

/** Аудио из ответа Interactions API: последний блок audio шага model_output (как в примере Google). */
export function interactionsAudio(json: InteractionsResponse): { data: string; mime: string } | null {
  if (json.output_audio?.data) return { data: json.output_audio.data, mime: json.output_audio.mime_type ?? "audio/wav" };
  const blocks = (json.steps ?? []).filter((s) => s.type === "model_output").flatMap((s) => s.content ?? []).filter((c) => c.type === "audio" && c.data);
  const last = blocks.at(-1);
  return last?.data ? { data: last.data, mime: last.mime_type ?? last.mimeType ?? "audio/wav" } : null;
}

/** WAV из ответа любого вида: WAV — как есть, сырой L16 — в RIFF. */
export function toWav(b64: string, mime: string): Buffer {
  const buf = Buffer.from(b64, "base64");
  if (buf.toString("latin1", 0, 4) === "RIFF") return buf;
  if (/l16|pcm/i.test(mime) || !/wav/i.test(mime)) return pcmToWav(buf, { sampleRate: pcmRate(mime), channels: 1, bitsPerSample: 16 });
  return buf;
}

async function geminiTts(req: ProviderCall<"tts">, key: string) {
  const { text, voice, style } = req.input;
  let audio: { data: string; mime: string } | null;
  let inputTokens: number | undefined;
  let outTokens: number | undefined;
  if (usesInteractionsTts(req.model)) {
    const json = (await postGemini(INTERACTIONS, key, interactionsTtsBody(req.model, { text, voice, style }), req.signal)) as InteractionsResponse;
    audio = interactionsAudio(json);
    inputTokens = json.usage?.total_input_tokens ?? json.usage?.input_tokens ?? json.usageMetadata?.promptTokenCount;
    outTokens = json.usage?.total_output_tokens ?? json.usage?.output_tokens ?? json.usageMetadata?.candidatesTokenCount;
  } else {
    const json = (await postGemini(`${BASE}/${encodeURIComponent(req.model)}:generateContent`, key, generateContentTtsBody({ text, voice, style }), req.signal)) as { candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] }; finishReason?: string }[]; usageMetadata?: GeminiResponse["usageMetadata"] };
    const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
    audio = part?.data ? { data: part.data, mime: part.mimeType ?? "audio/L16;codec=pcm;rate=24000" } : null;
    inputTokens = json.usageMetadata?.promptTokenCount;
    outTokens = json.usageMetadata?.candidatesTokenCount;
  }
  if (!audio) throw new ProviderError("нет аудио в ответе", "bad_output", "gemini");
  const wav = toWav(audio.data, audio.mime);
  const durationSec = wavDurationSec(wav) ?? 0;
  if (durationSec < 0.2) throw new ProviderError("слишком короткое аудио", "bad_output", "gemini");
  return {
    output: { audioBase64: wav.toString("base64"), mimeType: "audio/wav", durationSec: Math.round(durationSec * 100) / 100 },
    usage: {
      // нет usage в ответе — оценка: текст ≈ 4 символа на токен, звук — 25 токенов в секунду
      inputTokens: inputTokens ?? Math.ceil(((style?.length ?? 0) + text.length) / 4),
      // audioSeconds не пишем: в ai_usage это минуты расшифровки (вход), у tts звук — выход, он в outputTokens
      outputTokens: outTokens ?? Math.ceil(durationSec * TTS_TOKENS_PER_SEC),
    },
  };
}
