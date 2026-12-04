import "server-only";
// #572 вариант Г: живой синтез вопроса начинается на сервере сразу, как готов его текст, — в ручках интервью
// (POST /api/sessions, …/answer, …/skip), параллельно с отправкой ответа клиенту. Клиент через мгновение спросит
// /api/voice/speak и найдёт фразу готовой или в работе (voice_clips.status = pending), а не начнёт синтез второй раз.
// Флаг question_voice выключен — ничего не делаем. Ошибки — только в лог: озвучка не повод ронять интервью.
//
// U2 (флаг voice_sync): экран просит мостик и вопрос двумя запросами — значит и синтез запускаем двумя кусками,
// параллельно, сразу по готовности текста (иначе живой «мостик + вопрос» синтезировался одним куском, а экран ждал
// синтеза мостика отдельно, с нуля). Без флага — как было: одним текстом.
import { after } from "next/server";
import { spokenOfAnswer, type AnswerLike } from "@/components/recorder/voice-sync";
import { flag } from "@/lib/flags";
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
    const parts = flag("voice_sync", { familyId: family.id, labs: family.labs }) ? splitSpoken(res) : null;
    if (parts) await Promise.all([prepareSpeech(parts.bridge, family.id), prepareSpeech(parts.question, family.id)]);
    else await prepareSpeech(text, family.id);
  })().catch((e) => console.warn("[voice] prefetch:", e instanceof Error ? e.message : e));
  try {
    after(() => work); // работа уже идёт; after держит функцию живой, пока синтез не закончится
  } catch {
    // вне запроса Next (тесты, скрипты) — работа просто идёт своим промисом
  }
}

/** U2: мостик и вопрос — как их разделит экран (speak.ts → voiceSyncGate): текст начинается с мостика. Нет мостика — null. */
export function splitSpoken(res: unknown): { bridge: string; question: string } | null {
  if (!res || typeof res !== "object" || !("type" in res)) return null;
  const s = spokenOfAnswer(res as AnswerLike);
  const b = s?.bridge?.trim();
  if (!s || !b || !s.text.startsWith(b) || s.text.length <= b.length) return null;
  return { bridge: b, question: s.text.slice(b.length).trim() };
}
