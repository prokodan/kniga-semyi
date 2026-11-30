// #412 (флаг family_review): правка имени в тексте главы (/draft) → словарь имён. Чистые функции (без server-only).
//
// Семья поменяла в главе «Зейнеп кызы» → «Зейнеп Касымкызы». Если «Зейнеп кызы» есть в словаре, а в тексте главы его
// стало меньше, а нового написания — больше, это правка написания записи словаря: её переименуем (а словарь заменит имя
// в остальных главах и обновит их перевод). Только именительная форма: правка «Вовы» → «Володи» запись «Вова» не трогает —
// угадывать начальную форму опаснее, чем пропустить (как и замена в словаре, lib/entities/replace.ts).
import { isAlias, sameSpelling } from "@/lib/entities/alias";
import { countRu, replaceRu } from "@/lib/entities/replace";
import type { FamilyEntity } from "@/lib/types";
import { findSpan, hunks, words, type DraftFields } from "./draft";

export interface DraftRename {
  id: string;
  from: string;
  to: string;
}

type Texts = Pick<DraftFields, "title" | "quote" | "text_ru">;
type Entity = Pick<FamilyEntity, "id" | "kind" | "name_ru" | "source" | "story_ids"> & { same_as?: string | null };

const all = (t: Texts) => [t.title, t.quote, t.text_ru].join("\n");

/** Слова имени после правки одного куска текста (removed → added); null — правка не про это имя. */
function renamed(name: string[], removed: string[], added: string[]): string[] | null {
  if (!removed.length || !added.length) return null;
  for (let i = 0; i + removed.length <= name.length; i++) {
    if (removed.every((w, k) => name[i + k] === w)) return [...name.slice(0, i), ...added, ...name.slice(i + removed.length)];
  }
  if (removed.length !== added.length) return null;
  // соседние правки слились в один кусок («кызы литература» → «касымкызы литературу») — пословно
  let hit = false;
  const out = name.map((w) => {
    const k = removed.indexOf(w);
    if (k < 0) return w;
    hit = true;
    return added[k]!;
  });
  return hit ? out : null;
}

/** Какие записи словаря семья переименовала правкой текста главы. */
export function renamesFromDraft(before: Texts, after: Texts, entities: readonly Entity[]): DraftRename[] {
  const was = all(before);
  const now = all(after);
  if (was === now) return [];
  const pieces = hunks(words(was), words(now));
  const out: DraftRename[] = [];
  for (const e of entities) {
    if (isAlias(e)) continue;
    const gone = countRu(was, e.name_ru) - countRu(now, e.name_ru);
    if (gone <= 0) continue;
    const name = words(e.name_ru);
    for (const h of pieces) {
      const next = renamed(name, h.removed, h.added);
      if (!next || next.join(" ") === name.join(" ")) continue;
      const span = findSpan(now, next.join(" "));
      if (!span) continue;
      const to = now.slice(span.start, span.end);
      if (countRu(now, to) <= countRu(was, to)) continue; // нового написания не прибавилось
      // новое написание — уже другая запись словаря: это «Это тот же…», не правка написания
      if (entities.some((o) => o.id !== e.id && !isAlias(o) && sameSpelling(o.name_ru, to))) continue;
      if (out.some((r) => r.id === e.id || sameSpelling(r.to, to))) continue;
      out.push({ id: e.id, from: e.name_ru, to });
      break;
    }
  }
  return out;
}

/** Прежнее написание, оставшееся в этой же главе (в других местах текста), — тоже на новое. */
export function applyRenames<T extends Texts>(fields: T, renames: readonly DraftRename[]): T {
  const next = { ...fields };
  for (const r of renames) {
    for (const k of ["title", "quote", "text_ru"] as const) next[k] = replaceRu(next[k], r.from, r.to).text || next[k];
  }
  return next;
}
