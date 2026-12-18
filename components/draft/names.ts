// #412 (флаг family_review): правка имени в тексте главы (/draft) → словарь имён. Чистые функции (без server-only).
//
// Семья поменяла в главе «Зейнеп кызы» → «Зейнеп Касымкызы». Если «Зейнеп кызы» есть в словаре, а в тексте главы его
// стало меньше, а нового написания — больше, это правка написания записи словаря: её переименуем (а словарь заменит имя
// в остальных главах и обновит их перевод). Только именительная форма: правка «Вовы» → «Володи» запись «Вова» не трогает —
// угадывать начальную форму опаснее, чем пропустить (как и замена в словаре, lib/entities/replace.ts).
import { isAlias, sameSpelling } from "@/lib/entities/alias";
import { countName, nameBase, replaceName } from "@/lib/book/names";
import type { BookLang, FamilyEntity } from "@/lib/types";
import { findSpan, hunks, words, type DraftFields } from "./draft";

export interface DraftRename {
  id: string;
  from: string;
  to: string;
  /** Л5b (#1375): какое написание записи поправили — у истории на корейском / казахском свои; нет — name_ru, как было */
  field?: "name_ru" | "name_ko" | "name_kk";
}

type Texts = Pick<DraftFields, "title" | "quote" | "text_ru">;
type Entity = Pick<FamilyEntity, "id" | "kind" | "name_ru" | "source" | "story_ids"> & { same_as?: string | null; name_ko?: string | null; name_kk?: string | null };

/**
 * Л5b (#1375): написание записи в тексте на языке `lang` — корейский текст пишет name_ko, казахский — name_kk (если есть),
 * остальные — name_ru (у историй на языке рассказа словарь учится по их фактам, на их письме). ru — name_ru, как было.
 */
function spellingIn(e: Entity, lang: BookLang): { name: string; field: NonNullable<DraftRename["field"]> } | null {
  if (lang === "ko") return e.name_ko ? { name: e.name_ko, field: "name_ko" } : null;
  if (lang === "kk" && e.name_kk) return { name: e.name_kk, field: "name_kk" };
  return { name: e.name_ru, field: "name_ru" };
}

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
export function renamesFromDraft(before: Texts, after: Texts, entities: readonly Entity[], lang: BookLang = "ru"): DraftRename[] {
  const was = all(before);
  const now = all(after);
  if (was === now) return [];
  // Л5b: не по-русски слово правки — форма имени (영숙이 → 영수가, Асанға → Хасанға): сравниваем основы
  const base = (w: string) => nameBase(w, lang);
  const pieces = lang === "ru" ? hunks(words(was), words(now)) : hunks(words(was), words(now)).map((h) => ({ removed: h.removed.map(base), added: h.added.map(base) }));
  const out: DraftRename[] = [];
  const count = (t: string, n: string) => countName(t, n, lang);
  for (const e of entities) {
    if (isAlias(e)) continue;
    const sp = spellingIn(e, lang);
    if (!sp) continue;
    const gone = count(was, sp.name) - count(now, sp.name);
    if (gone <= 0) continue;
    const name = words(sp.name);
    for (const h of pieces) {
      const next = renamed(name, h.removed, h.added);
      if (!next || next.join(" ") === name.join(" ")) continue;
      const span = findSpan(now, next.join(" "));
      const to = span ? now.slice(span.start, span.end) : lang !== "ru" && next.length === 1 ? baseIn(now, next[0]!, lang) : null;
      if (!to) continue;
      if (count(now, to) <= count(was, to)) continue; // нового написания не прибавилось
      // новое написание — уже другая запись словаря: это «Это тот же…», не правка написания
      if (entities.some((o) => o.id !== e.id && !isAlias(o) && sameSpelling(spellingIn(o, lang)?.name ?? o.name_ru, to))) continue;
      if (out.some((r) => r.id === e.id || sameSpelling(r.to, to))) continue;
      out.push(lang === "ru" ? { id: e.id, from: e.name_ru, to } : { id: e.id, from: sp.name, to, field: sp.field });
      break;
    }
  }
  return out;
}

/** Л5b: новое написание имени из текста — основа слова в форме («영수가» → «영수»), с регистром как в тексте. */
function baseIn(text: string, lower: string, lang: BookLang): string | null {
  for (const m of text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) {
    const b = nameBase(m[0], lang);
    if (b.toLowerCase().replace(/ё/g, "е") === lower) return b; // i18n-ok: разбор имён
  }
  return null;
}

/** Прежнее написание, оставшееся в этой же главе (в других местах текста), — тоже на новое. */
export function applyRenames<T extends Texts>(fields: T, renames: readonly DraftRename[], lang: BookLang = "ru"): T {
  const next = { ...fields };
  for (const r of renames) {
    for (const k of ["title", "quote", "text_ru"] as const) next[k] = replaceName(next[k], r.from, r.to, lang).text || next[k];
  }
  return next;
}
