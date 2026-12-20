// Ф2 (#1649): вопросы петли записи («Ответить на пропущенное») — на языке интервью рассказчика, а не всегда из банка ru.
// Тот же выбор текста, что у движка интервью (lib/interview/engine.ts → speaker → questionIn): kk / ko — поля вопроса банка,
// en / uk / tr — тексты пакетов (контракт Question их не хранит). Нет текста на языке — null: экран покажет русский.
// Без server-only: чистая функция, её читают и серверная модель (load.ts), и тесты.
import { packQuestionText } from "@/content/packs";
import type { PhraseLang } from "@/lib/interview/phrases";

export function loopQuestionText(lang: PhraseLang, packs: readonly string[] | null | undefined, q: { id: string; kk?: string | null; ko?: string | null }): string | null {
  if (lang === "ru") return null;
  const t = lang === "kk" ? q.kk : lang === "ko" ? q.ko : packQuestionText(packs, q.id, lang);
  return t?.trim() || null;
}
