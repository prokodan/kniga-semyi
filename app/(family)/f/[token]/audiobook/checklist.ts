// А3 (флаг audiobook_v1, #1552): чек-лист перед озвучкой «Книги вслух» — главы, имена, города, годы. Чистые функции: страница
// подаёт словарь семьи и факты глав, здесь — что показать (на языке дорожки, без повторов, по алфавиту языка).
import { audiobookChapters, chapterLabel } from "@/lib/audiobook/intro";
import type { Edition } from "@/content/editions";
import type { FamilyEntity, StoryFact } from "@/lib/types";

export { mustTick } from "./must-tick";

export interface ConfirmChecklist {
  chapters: string[];
  people: string[];
  places: string[];
  dates: string[];
}

type Entity = Pick<FamilyEntity, "kind" | "name_ru" | "name_ko"> & Partial<Pick<FamilyEntity, "name_kk" | "birth_year" | "death_year" | "same_as">>;

/** Написание имени на языке дорожки из словаря семьи: ko / kk — своё поле, если вписано; иначе основное. */
export function nameIn(e: Entity, lang: string): string {
  const own = lang === "ko" ? e.name_ko : lang === "kk" ? e.name_kk : null;
  return (own?.trim() || e.name_ru).trim();
}

/** Сортировка по правилам языка (tr — «İ / ı» на своих местах); неизвестный Intl язык — как есть. */
export function sortIn(list: Iterable<string>, lang: string): string[] {
  let coll: Intl.Collator;
  try {
    coll = new Intl.Collator(lang);
  } catch {
    coll = new Intl.Collator("ru");
  }
  return [...new Set([...list].map((s) => s.trim()).filter(Boolean))].sort(coll.compare);
}

const yearOk = (y: unknown): y is number => typeof y === "number" && Number.isInteger(y) && y > 1700 && y < 2200;

export function buildChecklist(i: {
  edition: Edition | null;
  lang: string;
  /** #1981: подписи глав, которые прочитает диктор (план дорожки); нет (текст не прочитался) — все главы версии */
  chapters?: readonly string[] | null;
  entities: readonly Entity[];
  facts: readonly StoryFact[];
  storyteller?: { birth_year?: number | null; death_year?: number | null } | null;
}): ConfirmChecklist {
  const live = i.entities.filter((e) => !e.same_as);
  const years = new Set<number>();
  for (const y of [i.storyteller?.birth_year, i.storyteller?.death_year]) if (yearOk(y)) years.add(y);
  for (const e of live) for (const y of [e.birth_year, e.death_year]) if (yearOk(y)) years.add(y);
  for (const f of i.facts) {
    if (yearOk(f.year)) years.add(f.year);
    else if (f.type === "date") for (const m of f.value.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)) years.add(Number(m[1]));
  }
  return {
    chapters: i.chapters ? [...i.chapters] : audiobookChapters(i.edition).map((c, n) => chapterLabel(c, i.lang, n + 1)),
    people: sortIn(
      live.filter((e) => e.kind === "person").map((e) => nameIn(e, i.lang)),
      i.lang,
    ),
    places: sortIn(
      live.filter((e) => e.kind === "place").map((e) => nameIn(e, i.lang)),
      i.lang,
    ),
    dates: [...years].sort((a, b) => a - b).map(String),
  };
}

/** Показать первые max, остальное — числом («и ещё N»). */
export function head(list: readonly string[], max = 12): { shown: string[]; more: number } {
  return { shown: list.slice(0, max), more: Math.max(0, list.length - max) };
}
