import "server-only";
// В2b (#1485, флаг book_editions): вход конвейера для записи родного («Голоса семьи»). Те же шаги ИИ, что у истории, — через
// роутер: расшифровка (transcribe, язык — по записи: подсказка — язык интерфейса записавшего) и лёгкая правка (edit; не
// русский — с lang, редактор пишет на языке записи). Истории в stories нет: это не рассказ рассказчика, а слова родного о нём.
// Правка не удалась — в книгу идёт расшифровка (слова родного как есть); расшифровка не удалась — исключение, запись failed.
import { ai } from "@/lib/ai";
import { TRANSCRIBE_HINTS, type TranscribeHint } from "@/lib/ai/types";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";

/** Языки, на которых редактор правит текст «как есть» (edit с lang). ru — без lang (вход как у историй). #1931: из реестра. */
const EDIT_LANGS: readonly BookLang[] = ALL_BOOK_LANGS.filter((l) => l !== "ru");

export interface FamilyVoiceInput {
  familyId: string;
  audio: Uint8Array;
  mime: string;
  durationSec: number;
  /** Язык интерфейса записавшего (ru / en / kk / ko / uk) */
  hint?: string | null;
  /** Кто записывает («Анна, внучка») — для редактора вместо имени рассказчика */
  speaker: string;
  /** Вопрос, на который отвечал родной: «Расскажите о <рассказчик>» */
  question: string;
}

export interface FamilyVoiceText {
  transcript: string;
  text: string;
  lang: string;
}

const hintOf = (h: string | null | undefined): TranscribeHint => ((TRANSCRIBE_HINTS as readonly string[]).includes(h ?? "") ? (h as TranscribeHint) : "ru");

/** Язык ответа расшифровки → двухбуквенный код (ru-RU → ru). */
export function voiceLang(raw: string | null | undefined, fallback: string): string {
  const l = (raw ?? "").toLowerCase().split(/[-_]/)[0] ?? "";
  return /^[a-z]{2}$/.test(l) ? l : fallback;
}

export async function transcribeFamilyVoice(v: FamilyVoiceInput, deadline?: number): Promise<FamilyVoiceText> {
  const hint = hintOf(v.hint);
  const heard = await ai.run(
    "transcribe",
    { audioBase64: Buffer.from(v.audio).toString("base64"), mimeType: v.mime, durationSec: Math.max(1, Math.min(600, v.durationSec)), languageHint: hint },
    { familyId: v.familyId, ...(deadline ? { deadline } : {}) },
  );
  const transcript = heard.text.trim();
  const lang = voiceLang(heard.language, hint === "mixed" ? "ru" : hint);
  if (!transcript) return { transcript, text: "", lang };
  try {
    const native = (EDIT_LANGS as readonly string[]).includes(lang) ? (lang as BookLang) : null;
    const input = { transcript, storytellerName: v.speaker, questionText: v.question, block: null, ...(native ? { lang: native } : {}) };
    const out = await ai.run("edit", input, { familyId: v.familyId, ...(deadline ? { deadline } : {}) });
    return { transcript, text: out.text_ru.trim() || transcript, lang };
  } catch (e) {
    console.warn(`[voices] ${v.familyId.slice(0, 8)}: правка не удалась — в книгу идёт расшифровка (${e instanceof Error ? e.message.slice(0, 80) : "ошибка"})`);
    return { transcript, text: transcript, lang };
  }
}
