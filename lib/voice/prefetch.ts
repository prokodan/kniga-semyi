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
    const parts = splitSpoken(res);
    const lang = speechLangOfText(text); // Л4c: вопрос на языке рассказа — синтез как есть, как попросит экран
    if (parts) await Promise.all([prepareSpeech(parts.bridge, family.id, undefined, lang), prepareSpeech(parts.question, family.id, undefined, lang)]);
    else await prepareSpeech(text, family.id, undefined, lang);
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

/**
 * Л4c (#1352): язык речи по самому тексту — только для заблаговременного синтеза (ошибка стоит лишь повторного синтеза:
 * экран всё равно спросит со своим языком). Без кириллицы, с латиницей — en (ТР4: турецкие буквы ç ğ ı İ ş или ö / ü
 * с частыми турецкими словами — tr); с хангылем — ko; украинские буквы (ї, є, ґ или і без казахских букв) — uk.
 * Иначе — ru (undefined): русские правила произношения, как было.
 */
export function speechLangOfText(text: string): "ko" | "en" | "uk" | "tr" | undefined {
  if (/[\uAC00-\uD7AF]/u.test(text)) return "ko";
  const cyr = /[\u0400-\u04FF]/u.test(text);
  if (!cyr) {
    if (!/[A-Za-z]/.test(text)) return undefined;
    return looksTurkish(text) ? "tr" : "en";
  }
  if (/[їєґЇЄҐ]/u.test(text)) return "uk";
  if (/[іІ]/u.test(text) && !/[әөүұқғңһӘӨҮҰҚҒҢҺ]/u.test(text) && !/[ыэъё]/iu.test(text)) return "uk";
  return undefined;
}

/** ТР4: частые турецкие слова, которых нет в английской речи интервью (служебные слова и обороты вопросов на «Siz»). */
const TR_WORDS: ReadonlySet<string> = new Set([
  "ve", "bir", "bu", "ne", "mi", "mı", "mu", "mü", "ile", "için", "gibi", "nasıl", "neler", "peki", "evet", "hayır",
  "sizin", "siz", "size", "daha", "sonra", "önce", "devam", "edelim", "teşekkürler", "teşekkür", "ederiz", "lütfen",
]);

/** ТР4: латиница по-турецки — буквы ç ğ ı İ ş (в английском их нет) или ö / ü с турецким словом, или два турецких слова. */
function looksTurkish(text: string): boolean {
  if (/[çğışÇĞŞİ]/u.test(text)) return true;
  const words = text.toLocaleLowerCase("tr").match(/\p{L}+/gu) ?? [];
  const hits = new Set(words.filter((w) => TR_WORDS.has(w))).size;
  return hits >= 2 || (hits >= 1 && /[öüÖÜ]/u.test(text));
}
