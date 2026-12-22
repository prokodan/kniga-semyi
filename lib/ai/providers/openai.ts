// OpenAI — платный резерв с лимитом расходов. Ключ: OPENAI_API_KEY.
import { env } from "@/lib/env";
import { ProviderError, type AiProvider, type AiStep, type ProviderCall } from "../types";
import { parseJsonLoose } from "../util";
import { fetchJson } from "./http";
import { wavDurationSec } from "./wav";

const BASE = "https://api.openai.com/v1";

interface ChatResponse {
  choices?: { message?: { content?: string } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

/** Формат картинки по первым байтам base64: PNG, JPEG, WebP; не узнали — null. */
export function sniffImageMime(b64: string): "image/png" | "image/jpeg" | "image/webp" | null {
  const head = Buffer.from(b64.slice(0, 24), "base64");
  if (head.length >= 4 && head[0] === 0x89 && head.toString("latin1", 1, 4) === "PNG") return "image/png";
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head.length >= 12 && head.toString("latin1", 0, 4) === "RIFF" && head.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

/** Форматы, которые OpenAI принимает в /audio/transcriptions (имя файла решает, каким декодером читать). */
const OPENAI_AUDIO_EXT: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mpeg3": "mp3",
  "audio/x-mpeg": "mp3",
  "audio/x-mp3": "mp3",
  "audio/mpga": "mp3",
  "audio/wav": "wav",
  "audio/wave": "wav",
  "audio/x-wav": "wav",
  "audio/vnd.wave": "wav",
  "audio/webm": "webm",
  "video/webm": "webm",
  "audio/ogg": "ogg",
  "audio/opus": "ogg",
  "application/ogg": "ogg",
  "audio/flac": "flac",
  "audio/x-flac": "flac",
};

/**
 * Г3 (#1637): имя и тип файла для /audio/transcriptions по mimeType. Раньше расширение бралось из подтипа как есть, и MP3
 * (audio/mpeg — дубли библиотеки голоса, загруженные .mp3) уходил как «audio.mpeg»: gpt-4o-transcribe читает его
 * не как MP3 и отвечает 400 invalid_request_error invalid_value на каждый такой файл (staging с 10.12: 16 из 16 .mp3 — отказ,
 * 16 из 16 .m4a — успех; 566 дублей голоса 19.12 — отказ). Теперь audio/mpeg → audio.mp3. mp4 / m4a / webm — имя прежнее (audio.m4a, audio.webm).
 */
export function openaiAudioFile(mimeType: string): { name: string; type: string } {
  const base = mimeType.split(";")[0]!.trim().toLowerCase();
  const ext = base.includes("mp4") || base.includes("m4a") ? "m4a" : (OPENAI_AUDIO_EXT[base] ?? (/^[a-z0-9]{2,5}$/.test(base.split("/")[1] ?? "") ? base.split("/")[1]! : "webm"));
  return { name: `audio.${ext}`, type: mimeType };
}

function auth(): string {
  const key = env.openaiApiKey();
  if (!key) throw new ProviderError("OPENAI_API_KEY не задан", "unsupported", "openai");
  return `Bearer ${key}`;
}

export const openaiProvider: AiProvider = {
  name: "openai",
  isConfigured: () => Boolean(env.openaiApiKey()),
  // #593: tts — кандидат голоса в /admin/voice (gpt-4o-mini-tts; OpenAI снимает её 06.01.2027 — см. lib/voice/settings.ts).
  // Голос выбирается один на всё интервью: lib/voice зовёт tts только выбранной моделью (avoidModels), без смешивания.
  // asr_v2: transcribe_book — аудио с контекстом книги, только Gemini (у OpenAI расшифровки нет промпта под контекст)
  // Г4 (#1634): voice_judge — аудио на вход чат-модели; у провайдера OpenAI в роутере такого пути нет (только расшифровка
  // /audio/transcriptions) — шаг только у Gemini
  supports: (step: AiStep) => step !== "transcribe_book" && step !== "voice_judge",
  hosts: () => [new URL(BASE).host],

  async call<S extends AiStep>(req: ProviderCall<S>) {
    if (req.step === "tts") return openaiTts(req as ProviderCall<"tts">); // #593 — ниже
    if (req.step === "transcribe") {
      const input = req.input as ProviderCall<"transcribe">["input"];
      const form = new FormData();
      const file = openaiAudioFile(input.mimeType);
      form.append("file", new Blob([Buffer.from(input.audioBase64, "base64")], { type: file.type }), file.name);
      form.append("model", req.model);
      form.append("response_format", "json");
      // Л2d (флаги spoken_en / spoken_uk): рассказ целиком по-английски / по-украински — язык модели задаём. Л3b (#1328): из
      // languageHint en / uk; прежний вход (hint mixed + spokenLangs из одного en / uk) — так же, ключ кэша старых записей не меняем
      const own =
        input.languageHint === "en" || input.languageHint === "uk" || input.languageHint === "tr"
          ? input.languageHint
          : input.spokenLangs?.length === 1 && (input.spokenLangs[0] === "en" || input.spokenLangs[0] === "uk" || input.spokenLangs[0] === "tr")
            ? input.spokenLangs[0]
            : null;
      if (own) form.append("language", own);
      else if (input.languageHint !== "mixed") form.append("language", input.languageHint);
      // prompt у моделей расшифровки — словарь: имена и места семьи пишутся так (≈ 200 токенов максимум)
      const vocab = (input.hints ?? []).slice(0, 45).join(", ");
      // #300 (флаг spoken_kk): рассказ с казахским — свой словарь-подсказка; без spokenLangs — как раньше
      // ТР2 (#1540): рассказ по-турецки
      const about = own === "tr"
        ? "Rusça veya Kazakça kelimeler geçebilir — söylendiği gibi."
        : own === "uk"
        ? "Рассказ по-украински, возможны русские слова и фразы — как сказаны."
        : own === "en"
          ? "The story is in English; Russian, Korean, Kazakh or Ukrainian words may occur — keep them in their own script."
          : input.spokenLangs?.includes("kk")
        ? "Возможны казахские слова и фразы — казахскими буквами."
        : input.languageHint === "mixed" // #418 (флаг spoken_mixed): пакеты kz / ua
          ? "Возможны казахские и украинские слова и фразы — их буквами."
          : "Возможны слова на корё мар.";
      // ТР2: у турецкого рассказа подсказка модели целиком по-турецки (русское начало тянет расшифровку к кириллице)
      form.append(
        "prompt",
        own === "tr"
          ? `Yaşlı bir anlatıcı hayatını Türkçe anlatıyor. ${about}${vocab ? ` İsimler ve yerler: ${vocab}.` : ""}`
          : `Пожилой рассказчик вспоминает жизнь. ${about}${vocab ? ` Имена и места: ${vocab}.` : ""}`,
      );
      const json = (await fetchJson("openai", `${BASE}/audio/transcriptions`, {
        method: "POST",
        headers: { authorization: auth() },
        body: form,
        signal: req.signal,
      })) as { text?: string };
      return { output: { text: json.text ?? "", language: input.languageHint }, usage: { audioSeconds: input.durationSec } };
    }

    // #677 C.5: метки слов — whisper-1, verbose_json с timestamp_granularities[]=word (секунды начала и конца слова)
    if (req.step === "align") {
      const input = req.input as ProviderCall<"align">["input"];
      const form = new FormData();
      const file = openaiAudioFile(input.mimeType);
      form.append("file", new Blob([Buffer.from(input.audioBase64, "base64")], { type: file.type }), file.name);
      form.append("model", req.model);
      form.append("response_format", "verbose_json");
      form.append("timestamp_granularities[]", "word");
      if (input.languageHint !== "mixed") form.append("language", input.languageHint);
      const json = (await fetchJson("openai", `${BASE}/audio/transcriptions`, {
        method: "POST",
        headers: { authorization: auth() },
        body: form,
        signal: req.signal,
      })) as { text?: string; words?: { word?: string; start?: number; end?: number }[] };
      const words = (json.words ?? [])
        .filter((w) => typeof w.word === "string" && Number.isFinite(w.start) && Number.isFinite(w.end))
        .map((w) => ({ word: w.word!, start: w.start!, end: w.end! }));
      return { output: { text: json.text ?? "", words }, usage: { audioSeconds: input.durationSec } };
    }

    if (req.step === "illustrate") {
      const input = req.input as ProviderCall<"illustrate">["input"];
      // #475: портрет на всю страницу — 1024×1536, сразу JPEG (PNG такого размера ≈ 3 МБ: PDF на 10 страниц был бы 30 МБ;
      // react-pdf встраивает только PNG / JPEG). Без size — запрос 1.0 байт в байт: квадрат, формат по умолчанию.
      const portrait = input.size === "portrait";
      const json = (await fetchJson("openai", `${BASE}/images/generations`, {
        method: "POST",
        headers: { authorization: auth(), "content-type": "application/json" },
        body: JSON.stringify({
          model: req.model,
          prompt: `${input.style}\n\n${input.prompt}`,
          size: portrait ? "1024x1536" : "1024x1024",
          // #532: у двух новых сказок качество приходит во входе (medium); без поля — как в 1.0, из OPENAI_IMAGE_QUALITY
          quality: input.quality ?? env.openaiImageQuality(),
          n: 1,
          ...(portrait ? { output_format: "jpeg", output_compression: 88 } : {}),
        }),
        signal: req.signal,
      })) as { data?: { b64_json?: string }[]; usage?: { input_tokens?: number; output_tokens?: number } };
      const b64 = json.data?.[0]?.b64_json;
      if (!b64) throw new ProviderError("нет картинки в ответе", "bad_output", "openai");
      // формат — по первым байтам ответа, а не по тому, что просили (#475: вдруг webp)
      return {
        output: { imageBase64: b64, mimeType: sniffImageMime(b64) ?? (portrait ? "image/jpeg" : "image/png") },
        usage: { images: 1, inputTokens: json.usage?.input_tokens, outputTokens: json.usage?.output_tokens },
      };
    }

    const json = (await fetchJson("openai", `${BASE}/chat/completions`, {
      method: "POST",
      headers: { authorization: auth(), "content-type": "application/json" },
      body: JSON.stringify({
        model: req.model,
        // А1д: не сохранять ответ в «Stored completions» / Logs проекта (по документации default false, но на деле
        // бывало и иначе — ставим явно). У /audio/transcriptions, /audio/speech и /images/generations параметра store нет.
        store: false,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: req.systemPrompt },
          { role: "user", content: JSON.stringify(req.input) },
        ],
      }),
      signal: req.signal,
    })) as ChatResponse;

    const text = json.choices?.[0]?.message?.content ?? "";
    let output: unknown;
    try {
      output = parseJsonLoose(text);
    } catch {
      throw new ProviderError("ответ не JSON", "bad_output", "openai");
    }
    return {
      output,
      usage: { inputTokens: json.usage?.prompt_tokens, outputTokens: json.usage?.completion_tokens },
    };
  },
};

// ---------------- #593: озвучка вопросов (шаг tts) ----------------

/** Аудио-токенов gpt-4o-mini-tts в секунду звука (≈ $0,015 за минуту при $12 за 1M) — если ответ не вернул usage. */
export const OPENAI_TTS_TOKENS_PER_SEC = 1250 / 60;

/** POST /v1/audio/speech: текст, голос, instructions (стиль), ответ — WAV 24 кГц моно 16 бит. */
export function openaiTtsBody(model: string, input: { text: string; voice: string; style?: string }) {
  return {
    model,
    input: input.text,
    voice: input.voice,
    ...(input.style?.trim() ? { instructions: input.style.trim() } : {}),
    response_format: "wav",
  };
}

async function openaiTts(req: ProviderCall<"tts">) {
  let res: Response;
  try {
    res = await fetch(`${BASE}/audio/speech`, {
      method: "POST",
      headers: { authorization: auth(), "content-type": "application/json" },
      body: JSON.stringify(openaiTtsBody(req.model, req.input)),
      signal: req.signal,
    });
  } catch (e) {
    if (req.signal.aborted) throw new ProviderError("timeout", "timeout", "openai");
    throw new ProviderError(`network: ${(e as Error).message}`, "error", "openai");
  }
  if (res.status === 429) throw new ProviderError("429 rate limited", "rate_limited", "openai");
  if (!res.ok) throw new ProviderError(`HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`, "error", "openai");
  const wav = Buffer.from(await res.arrayBuffer());
  const durationSec = wavDurationSec(wav) ?? 0;
  if (durationSec < 0.2) throw new ProviderError("слишком короткое аудио", "bad_output", "openai");
  return {
    output: { audioBase64: wav.toString("base64"), mimeType: "audio/wav", durationSec: Math.round(durationSec * 100) / 100 },
    usage: {
      inputTokens: Math.ceil(((req.input.style?.length ?? 0) + req.input.text.length) / 4),
      outputTokens: Math.ceil(durationSec * OPENAI_TTS_TOKENS_PER_SEC),
    },
  };
}
