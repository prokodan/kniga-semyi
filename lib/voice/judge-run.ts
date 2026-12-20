import "server-only";
// Г4 (#1634): оценка дубля библиотеки «звучит как носитель» на сервере. Дубль (итоговый MP3 из бакета) слушает шаг ИИ
// voice_judge через роутер (ai.runWithMeta — модель оценки пишется в строку клипа). Только фразы библиотеки (kind library):
// записи семей этим шагом не оцениваются. Ответ кэшируется по хэшу входа (ai_cache): повторная оценка того же файла денег не
// стоит. Итог — voice_clips.judge_* (миграция Г4). Только подсказка: повтор синтеза по оценке здесь не делается.
import { ai } from "@/lib/ai";
import { errorText } from "@/lib/ai/error-code";
import type { AiOutput } from "@/lib/ai/types";
import type { PhraseLang } from "@/lib/interview/phrases/types";
import { judgeOf, type ClipJudge } from "./judge";
import type { ClipRow, VoiceStore } from "./store-types";

/** Оценка: ответ шага и модель (cache — из ai_cache). */
export type JudgeFn = (clip: ClipRow, audio: Buffer, o: { lang: PhraseLang; text: string }) => Promise<{ output: AiOutput<"voice_judge">; model: string }>;

/** По умолчанию — шаг voice_judge через роутер (mock — ответ заглушки «как носитель»). */
export const routerJudge: JudgeFn = async (clip, audio, o) => {
  const durationSec = Math.max(0.5, Math.min(60, (clip.duration_ms ?? 0) / 1000 || 5));
  const r = await ai.runWithMeta("voice_judge", { audioBase64: audio.toString("base64"), mimeType: clip.mime ?? "audio/mpeg", durationSec, lang: o.lang, text: o.text });
  return { output: r.output, model: r.model };
};

export type JudgeResult = { ok: true; judge: ClipJudge } | { ok: false; error: string };

/**
 * Оценить готовый дубль библиотеки и записать итог в строку клипа. Не библиотека / не готов / файл не скачался / шаг
 * недоступен — { ok: false } (в базу ничего не пишется: следующая пачка оценит снова). Ошибки наружу не идут.
 */
export async function judgeClip(clip: ClipRow, o: { lang: PhraseLang; text: string; judge?: JudgeFn }, store: VoiceStore): Promise<JudgeResult> {
  let judge: ClipJudge;
  try {
    if (clip.kind !== "library") throw new Error("не фраза библиотеки");
    if (clip.status !== "ready" || !clip.path) throw new Error("дубль не готов");
    const audio = await store.download(clip.public ? "public" : "private", clip.path);
    const r = await (o.judge ?? routerJudge)(clip, audio, { lang: o.lang, text: o.text });
    // ответ из кэша — модель прежнего вызова неизвестна роутеру: оставляем прежнюю из строки, если была
    judge = judgeOf(r.output, r.model === "cache" ? (clip.judge_model ?? "cache") : r.model);
  } catch (e) {
    return { ok: false, error: errorText(e) };
  }
  try {
    await store.setJudge(clip.hash, judge);
  } catch (e) {
    console.warn("[voice-judge] запись итога:", errorText(e));
    return { ok: false, error: "запись итога" };
  }
  return { ok: true, judge };
}
