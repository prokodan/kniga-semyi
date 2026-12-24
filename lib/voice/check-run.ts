import "server-only";
// Г2: автопроверка дубля библиотеки на сервере. Дубль (итоговый MP3 из бакета) распознаётся нашим шагом расшифровки —
// ai.run("transcribe"), как записи семей: подсказка языка и spokenLangs — язык фразы (свой промпт языка). Сравнение — чистые
// функции lib/voice/check.ts. Итог — в строке клипа (voice_clips.check_status / check_score / check_note, миграция Г2).
// Ответ расшифровки кэшируется по хэшу входа (ai_cache): повторная проверка того же файла денег не стоит.
// Заглушка ИИ (mock): синтез — тихий файл, распознавать нечего — «слышим» сам текст синтеза (проверка проходит; e2e и
// локальный прогон не плодят ложный брак). Тесты подменяют слух (opts.hear).
// [П3]: дубль, проверенный прежними правилами, второй раз не распознаётся — распознанный текст берётся из заметки. Высота
// голоса (lib/voice/pitch.ts) считается по оригиналу WAV и вместе с версией правил пишется в audio клипа (f0, check_v).
import { ai, getAiMode } from "@/lib/ai";
import { errorText } from "@/lib/ai/error-code";
import type { PhraseLang } from "@/lib/interview/phrases/types";
import { decodeWav } from "./audio";
import { CHECK_RULES, checkError, checkHeard, checkOf, compareHeard, type ClipCheck } from "./check";
import { clipF0, medianF0, pitchFault } from "./pitch";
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
  /** [П3] Норма высоты голоса диктора, Гц (pitchNorm); нет — высоту измеряем, но не судим */
  norm?: number | null;
}

/** Распознанное из заметки прежней проверки — чтобы не распознавать тот же файл ещё раз; заметка обрезана — null. */
function heardBefore(clip: ClipRow): Heard | null {
  if (clip.check_status !== "ok" && clip.check_status !== "fail") return null;
  const text = clip.check_note?.endsWith("»") ? checkHeard(clip.check_note) : null;
  return text === null ? null : { text };
}

/** Высота голоса дубля: из строки или по оригиналу WAV. Нет оригинала, не читается, тишина — null (не брак). */
async function measureF0(clip: ClipRow, store: VoiceStore): Promise<number | null> {
  const known = clipF0(clip);
  if (known || !clip.orig_path) return known;
  try {
    return medianF0(decodeWav(await store.download("private", clip.orig_path)));
  } catch (e) {
    console.warn("[voice-check] высота голоса:", errorText(e));
    return null;
  }
}

/**
 * Проверить готовый дубль и записать итог в строку клипа. Файл не скачался / распознавание недоступно — check_status
 * error (не брак: следующая пачка проверит снова). Ошибки наружу не идут.
 */
export async function checkClip(clip: ClipRow, o: CheckOptions, store: VoiceStore): Promise<ClipCheck & Pick<ClipRow, "audio">> {
  let result: ClipCheck;
  let audio = clip.audio ?? null;
  try {
    if (clip.status !== "ready" || !clip.path) throw new Error("дубль не готов");
    const heard = heardBefore(clip) ?? (await (o.hear ?? routerHear)(clip, await store.download(clip.public ? "public" : "private", clip.path), o.lang));
    const f0 = await measureF0(clip, store);
    result = checkOf(compareHeard(o.text, heard.text, o.lang, o.style ?? ""), heard.text, null, pitchFault(f0, o.norm ?? null));
    audio = { ...audio, ...(f0 ? { f0 } : {}), check_v: CHECK_RULES };
  } catch (e) {
    result = checkError(errorText(e));
  }
  try {
    await store.setCheck(clip.hash, result);
    if (result.check_status !== "error") await store.updateClip(clip.hash, { audio });
  } catch (e) {
    console.warn("[voice-check] запись итога:", errorText(e));
  }
  return { ...result, audio };
}
