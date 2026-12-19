import "server-only";
// Г2: автопроверка дубля библиотеки на сервере. Дубль (итоговый MP3 из бакета) распознаётся нашим шагом расшифровки —
// ai.run("transcribe"), как записи семей: подсказка языка и spokenLangs — язык фразы (свой промпт языка). Сравнение — чистые
// функции lib/voice/check.ts. Итог — в строке клипа (voice_clips.check_status / check_score / check_note, миграция Г2).
// Ответ расшифровки кэшируется по хэшу входа (ai_cache): повторная проверка того же файла денег не стоит.
// Заглушка ИИ (mock): синтез — тихий файл, распознавать нечего — «слышим» сам текст синтеза (проверка проходит; e2e и
// локальный прогон не плодят ложный брак). Тесты подменяют слух (opts.hear).
import { ai, getAiMode } from "@/lib/ai";
import { errorText } from "@/lib/ai/error-code";
import type { PhraseLang } from "@/lib/interview/phrases/types";
import { checkError, checkOf, compareHeard, type ClipCheck } from "./check";
import type { ClipRow, VoiceStore } from "./store-types";

/** Что услышало распознавание: текст и (если провайдер сам определил) язык. */
export interface Heard {
  text: string;
  language?: string | null;
}

export type HearFn = (clip: ClipRow, audio: Buffer, lang: PhraseLang) => Promise<Heard>;

/** Слух по умолчанию: шаг transcribe через роутер (как записи семей); mock — текст синтеза. */
export const routerHear: HearFn = async (clip, audio, lang) => {
  if (getAiMode() === "mock") return { text: clip.synth_text, language: lang };
  const durationSec = Math.max(0.5, Math.min(600, (clip.duration_ms ?? 0) / 1000 || 5));
  const out = await ai.run("transcribe", {
    audioBase64: audio.toString("base64"),
    mimeType: clip.mime ?? "audio/mpeg",
    durationSec,
    languageHint: lang,
    spokenLangs: [lang],
  });
  return { text: out.text, language: out.language };
};

export interface CheckOptions {
  /** Язык фразы (у русской библиотеки проверки нет — путь ru не меняется) */
  lang: PhraseLang;
  /** Текст фразы (что должно прозвучать) */
  text: string;
  /** Инструкция стиля голоса — чтобы назвать лишние слова «из стиля» */
  style?: string;
  hear?: HearFn;
}

/**
 * Проверить готовый дубль и записать итог в строку клипа. Файл не скачался / распознавание недоступно — check_status
 * error (не брак: следующая пачка проверит снова). Ошибки наружу не идут.
 */
export async function checkClip(clip: ClipRow, o: CheckOptions, store: VoiceStore): Promise<ClipCheck> {
  let result: ClipCheck;
  try {
    if (clip.status !== "ready" || !clip.path) throw new Error("дубль не готов");
    const audio = await store.download(clip.public ? "public" : "private", clip.path);
    const heard = await (o.hear ?? routerHear)(clip, audio, o.lang);
    result = checkOf(compareHeard(o.text, heard.text, o.lang, o.style ?? ""), heard.text);
  } catch (e) {
    result = checkError(errorText(e));
  }
  try {
    await store.setCheck(clip.hash, result);
  } catch (e) {
    console.warn("[voice-check] запись итога:", errorText(e));
  }
  return result;
}
