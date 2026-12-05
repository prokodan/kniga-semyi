// asr_v2 (флаг asr_v2): контекст двух расшифровок — вопрос истории, прошлые ответы рассказчика, сомнения модели.
// Чистые функции без ИИ и базы: их зовут шаги transcribe (живая) и transcribe_book (книжная), eval и тесты.
import type { AsrUnsure, Story } from "@/lib/types";

/** Сколько ждём книжную расшифровку на все попытки (маршрут — 40 с на попытку). Дольше — остаётся живая. */
export const BOOK_ASR_MS = 40_000;
/** Сколько прошлых ответов рассказчика идёт в контекст и сколько знаков каждого. */
export const BOOK_PREV_ANSWERS = 3;
export const BOOK_PREV_CHARS = 1200;
/** Конец прошлого ответа для живой расшифровки — ≈ 200 знаков. */
export const LIVE_PREV_CHARS = 200;

/** Вопрос, на который отвечает история: прозвучавшая формулировка, иначе вопрос банка. */
export function questionOf(story: Pick<Story, "question_text" | "question_id">, bank: { get(id: string): { ru: string } | undefined }): string | undefined {
  const asked = story.question_text?.trim();
  if (asked) return asked.slice(0, 600);
  const q = story.question_id ? bank.get(story.question_id)?.ru?.trim() : "";
  return q ? q.slice(0, 600) : undefined;
}

/** Хвост текста ≤ n знаков — с начала слова. */
export function tail(text: string, n: number): string {
  const t = text.trim().replace(/\s+/g, " ");
  if (t.length <= n) return t;
  const cut = t.slice(t.length - n);
  const sp = cut.indexOf(" ");
  return (sp > 0 && sp < 40 ? cut.slice(sp + 1) : cut).trim();
}

/** Начало текста ≤ n знаков — до конца слова. */
export function head(text: string, n: number): string {
  const t = text.trim().replace(/\s+/g, " ");
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  const sp = cut.lastIndexOf(" ");
  return (sp > n - 40 ? cut.slice(0, sp) : cut).trim();
}

/** Прошлые ответы рассказчика (старые → новые): последние `k` непустых расшифровок. */
export function prevAnswers(earlier: readonly Pick<Story, "transcript" | "created_at">[], k = BOOK_PREV_ANSWERS): string[] {
  return [...earlier]
    .filter((e) => e.transcript?.trim())
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .slice(-k)
    .map((e) => e.transcript!);
}

/** Сомнения модели → stories.asr_unsure (пусто — null). */
export function unsureOf(list: readonly AsrUnsure[] | undefined): AsrUnsure[] | null {
  const out = (list ?? []).filter((u) => u.heard.trim()).slice(0, 5);
  return out.length ? out : null;
}
