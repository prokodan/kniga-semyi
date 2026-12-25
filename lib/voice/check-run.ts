import "server-only";
// Г2: автопроверка дубля библиотеки на сервере. Дубль (итоговый MP3 из бакета) распознаётся нашим шагом расшифровки —
// ai.run("transcribe"), как записи семей: подсказка языка и spokenLangs — язык фразы (свой промпт языка). Сравнение — чистые
// функции lib/voice/check.ts. Итог — в строке клипа (voice_clips.check_status / check_score / check_note, миграция Г2).
// Ответ расшифровки кэшируется по хэшу входа (ai_cache): повторная проверка того же файла денег не стоит.
// Заглушка ИИ (mock): синтез — тихий файл, распознавать нечего — «слышим» сам текст синтеза (проверка проходит; e2e и
// локальный прогон не плодят ложный брак). Тесты подменяют слух (opts.hear).
// [П3]: дубль, проверенный прежними правилами, второй раз не распознаётся — распознанный текст берётся из заметки. Высота
// голоса (lib/voice/pitch.ts) считается по оригиналу WAV и вместе с версией правил пишется в audio клипа (f0, check_v).
// [А4]: по тому же оригиналу — придыхание и шёпот (lib/voice/breath.ts, audio.breath). ИИ для этого не нужен, поэтому так
// проверяется и русская библиотека (checkSound), которую распознаванием не проверяем.
import { ai, getAiMode } from "@/lib/ai";
import { errorText } from "@/lib/ai/error-code";
import type { PhraseLang } from "@/lib/interview/phrases/types";
import { decodeWav } from "./audio";
import { BREATH_V, breathVerdict, clipBreath, isBreathFault, measureBreath, type Breath } from "./breath";
import { CHECK_RULES, checkError, checkHeard, checkOf, compareHeard, isVouched, soundCheck, type ClipCheck } from "./check";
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
export function heardBefore(clip: ClipRow): Heard | null {
  if (clip.check_status !== "ok" && clip.check_status !== "fail") return null;
  const text = clip.check_note?.endsWith("»") ? checkHeard(clip.check_note) : null;
  return text === null ? null : { text };
}

/**
 * Высота и чистота голоса дубля: из строки или по оригиналу WAV (скачиваем один раз на оба замера). Нет оригинала, не читается,
 * тишина — чисел нет (не брак); о дыхании помним и это — пустым замером, чтобы не качать файл каждый раз.
 */
async function measureSound(clip: ClipRow, store: VoiceStore): Promise<{ f0: number | null; breath: Breath | null }> {
  let f0 = clipF0(clip);
  let breath = clipBreath(clip);
  if (breath !== undefined || !clip.orig_path) return { f0, breath: breath ?? null };
  try {
    const pcm = decodeWav(await store.download("private", clip.orig_path));
    f0 ??= medianF0(pcm);
    breath = measureBreath(pcm);
  } catch (e) {
    console.warn("[voice-check] замер голоса:", errorText(e));
  }
  return { f0, breath: breath ?? null };
}

const soundAudio = (clip: ClipRow, m: { f0: number | null; breath: Breath | null }) => ({ ...clip.audio, ...(m.f0 ? { f0: m.f0 } : {}), breath: m.breath ?? { v: BREATH_V } });

/**
 * [А4] Проверить дубль русской библиотеки: только придыхание и шёпот, без распознавания. Чистый дубль остаётся без отметки (как и
 * был), шёпот — не прошёл, придыхание в конце — «на слух». Прежняя отметка о дыхании снимается, если порог сменился.
 */
export async function checkSound(clip: ClipRow, store: VoiceStore): Promise<ClipCheck & Pick<ClipRow, "audio">> {
  const m = await measureSound(clip, store);
  const audio = { ...clip.audio, breath: m.breath ?? { v: BREATH_V } }; // высота не нужна: норма диктора — по дублям не по-русски
  const verdict = breathVerdict(m.breath);
  const was: ClipCheck = { check_status: clip.check_status ?? null, check_score: clip.check_score ?? null, check_note: clip.check_note ?? null };
  const result: ClipCheck = isVouched(clip) ? was : verdict ? soundCheck(verdict) : isBreathFault(clip.check_note) ? { check_status: null, check_score: null, check_note: null } : was;
  try {
    if (result !== was) await store.setCheck(clip.hash, result);
    await store.updateClip(clip.hash, { audio });
  } catch (e) {
    console.warn("[voice-check] запись итога:", errorText(e));
  }
  return { ...result, audio };
}

/**
 * Проверить готовый дубль и записать итог в строку клипа. Файл не скачался / распознавание недоступно — check_status
 * error (не брак: следующая пачка проверит снова). Ошибки наружу не идут.
 */
export async function checkClip(clip: ClipRow, o: CheckOptions, store: VoiceStore): Promise<ClipCheck & Pick<ClipRow, "audio">> {
  let result: ClipCheck;
  let audio = clip.audio ?? null;
  if (isVouched(clip)) {
    // #1822: человек послушал и сказал «Звучит верно» — ни новые правила, ни уточнённая норма голоса этого не отменяют
    audio = { ...audio, check_v: CHECK_RULES };
    await store.updateClip(clip.hash, { audio }).catch((e: unknown) => console.warn("[voice-check] запись итога:", errorText(e)));
    return { check_status: "ok", check_score: clip.check_score ?? null, check_note: clip.check_note ?? null, audio };
  }
  try {
    if (clip.status !== "ready" || !clip.path) throw new Error("дубль не готов");
    const heard = heardBefore(clip) ?? (await (o.hear ?? routerHear)(clip, await store.download(clip.public ? "public" : "private", clip.path), o.lang));
    const m = await measureSound(clip, store);
    const breath = breathVerdict(m.breath);
    const sound = [pitchFault(m.f0, o.norm ?? null), breath?.listen ? null : breath?.text].filter(Boolean).join("; ");
    result = checkOf(compareHeard(o.text, heard.text, o.lang, o.style ?? ""), heard.text, null, sound || null, breath?.listen ? breath.text : null);
    audio = { ...soundAudio(clip, m), check_v: CHECK_RULES };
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
