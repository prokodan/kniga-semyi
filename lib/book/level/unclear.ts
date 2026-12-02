// Волна 5, чат E (#428; флаг book_assembler): «здесь было неразборчивое место». Расшифровка пометила слова, которые не
// расслышала, — «[неразборчиво]» / «[…]». В текст книги пометка не попадает: предложение с ней выпадает (#418, dropUnclear),
// и семья не видит, что фраза выпала. Здесь — список таких мест ДЛЯ СЕМЬИ (блок «Решения» на /f) и для команды
// (/admin/chapters): где выпало и какие слова вокруг расслышали — семья может досказать. В ТЕКСТ КНИГИ НИЧЕГО НЕ ПИШЕМ.
// Чистые функции.
import type { FollowUp, LifeBlock } from "@/lib/types";

export interface UnclearStory {
  id: string;
  block: LifeBlock | null;
  title: string | null;
  /** Расшифровка ответа (stories.transcript) */
  transcript: string | null;
  followups?: readonly Pick<FollowUp, "answer">[] | null;
  /** Текст истории после редактора — чтобы знать, выпало ли место из текста */
  text: string | null;
}

export interface UnclearPlace {
  storyId: string;
  block: LifeBlock | null;
  title: string | null;
  /** Сколько мест не расслышали */
  count: number;
  /** Что расслышали вокруг — «…поехали в … на лошадях…» (не больше двух отрывков) */
  around: string[];
  /** Пометка осталась и в тексте истории (без флага spoken_mixed предложение не выпадает) */
  inText: boolean;
}

const MARK = /\[\s*(?:неразборчиво|…|\.\.\.)\s*\]/giu;
const WORDS_AROUND = 8;

/** Слова того же предложения до и после пометки: «…запрягали лошадь и ехали в … целый день…». */
function around(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(MARK)) {
    // до пометки — от начала её предложения; после — до конца предложения (и не дальше следующей пометки)
    const before = (text.slice(0, m.index).replace(MARK, " ").split(/[.!?…]\s+/).at(-1) ?? "").split(/\s+/).filter(Boolean).slice(-WORDS_AROUND).join(" ");
    const after = (text.slice(m.index + m[0].length).split(MARK)[0]!.split(/[.!?…](?:\s|$)/)[0] ?? "").split(/\s+/).filter(Boolean).slice(0, WORDS_AROUND).join(" ");
    const s = `…${before ? `${before} ` : ""}…${after ? ` ${after}` : ""}…`.replace(/\s+/g, " ");
    // два места подряд дают один и тот же отрывок — один раз
    if ((before || after) && !out.includes(s)) out.push(s);
  }
  return out;
}

/** Истории, где расшифровка не расслышала место. Порядок — как переданы (порядок книги). */
export function unclearPlaces(stories: readonly UnclearStory[]): UnclearPlace[] {
  const out: UnclearPlace[] = [];
  for (const s of stories) {
    const heard = [s.transcript ?? "", ...(s.followups ?? []).map((f) => f.answer ?? "")].join("\n");
    const count = [...heard.matchAll(MARK)].length;
    if (!count) continue;
    out.push({ storyId: s.id, block: s.block, title: s.title?.trim() || null, count, around: around(heard).slice(0, 2), inText: [...(s.text ?? "").matchAll(MARK)].length > 0 });
  }
  return out;
}

/** Текст для семьи — тёплый, на «вы». */
export function unclearText(p: UnclearPlace): string {
  const where = p.title ? `В рассказе «${p.title}»` : "В одном рассказе";
  const what = p.count === 1 ? "одно место в записи мы не расслышали" : "несколько мест в записи мы не расслышали";
  return `${where} ${what} — ${p.inText ? "в тексте оно помечено" : "этих слов нет в тексте"}. Если помните, что там было, — допишите.`;
}
