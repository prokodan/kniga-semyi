import "server-only";
// #572 вариант Г: живой синтез вопроса начинается на сервере сразу, как готов его текст, — в ручках интервью
// (POST /api/sessions, …/answer, …/skip), параллельно с отправкой ответа клиенту. Клиент через мгновение спросит
// /api/voice/speak и найдёт фразу готовой или в работе (voice_clips.status = pending), а не начнёт синтез второй раз.
// Флаг question_voice выключен — ничего не делаем. Ошибки — только в лог: озвучка не повод ронять интервью.
import { after } from "next/server";
import { voiceFamily, voiceOn } from "./family";
import { prepareSpeech } from "./synth";
import { spokenTextOfInterview } from "./text";

/** Одна строка в ручке интервью: `prepareInterviewVoice(res, token)` — после того как ответ интервью готов. */
export function prepareInterviewVoice(res: unknown, token: string | null | undefined): void {
  const text = spokenTextOfInterview(res);
  if (!text || !token) return;
  const work = (async () => {
    const family = await voiceFamily(token);
    if (!voiceOn(family)) return;
    await prepareSpeech(text, family.id);
  })().catch((e) => console.warn("[voice] prefetch:", e instanceof Error ? e.message : e));
  try {
    after(() => work); // работа уже идёт; after держит функцию живой, пока синтез не закончится
  } catch {
    // вне запроса Next (тесты, скрипты) — работа просто идёт своим промисом
  }
}
