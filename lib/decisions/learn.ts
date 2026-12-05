// Чат C (флаг asr_review): дописать слова в словарь семьи (family_entities) — без server-only, хранилище снаружи.
// Словарь семьи — подсказки расшифровке (nameHints → hints шага transcribe; записи семьи — первыми, lib/pipeline/entities.ts)
// и источник произношения (family_word_voice). Только добавление: есть такое написание (и среди прежних
// написаний-псевдонимов) — пропускаем, дубликатов не плодим. Запись — source = family (автоматика её не перезапишет).
import { sameSpelling } from "@/lib/entities/alias";
import type { FamilyEntity, FamilyEntityKind } from "@/lib/types";

export interface LearnDeps {
  /** Все записи словаря семьи, с псевдонимами */
  all(familyId: string): Promise<Pick<FamilyEntity, "name_ru">[]>;
  add(familyId: string, input: { kind: FamilyEntityKind; name_ru: string }): Promise<unknown>;
}

/** Дописать слова. Возвращает то, что действительно добавили. Сбой одной записи остальным не мешает. */
export async function learnWords(deps: LearnDeps, familyId: string, list: readonly { kind: FamilyEntityKind; name_ru: string }[]): Promise<string[]> {
  if (!list.length) return [];
  const known = (await deps.all(familyId)).map((e) => e.name_ru);
  const added: string[] = [];
  for (const w of list) {
    const name = w.name_ru.normalize("NFC").replace(/\s+/g, " ").trim();
    if (!name || known.some((k) => sameSpelling(k, name))) continue;
    try {
      await deps.add(familyId, { kind: w.kind, name_ru: name });
      known.push(name);
      added.push(name);
    } catch (e) {
      // conflict — ту же запись только что добавили рядом (другая правка): это и есть «без дубликатов»
      console.warn(`[words] словарь «${name}»:`, e instanceof Error ? e.message : e);
    }
  }
  return added;
}
