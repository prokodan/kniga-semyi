// #412: прежнее написание имени после правки семьи. Чистые функции без server-only — словарь, конвейер и тесты.
//
// Причина «вернувшейся строки» (staging, «Книга семьи Ахметқызы», 29.11): семья исправила «Зейнеп қызы» → «Зейнеп Касымкызы».
// Словарь заменил имя в текстах глав, но в `stories.facts` глав осталось «Зейнеп қызы». В 13:15 древо (loadTree с записью —
// страница древа / сборка книги / конвейер) снова прочитало facts, не нашло такого человека в словаре и добавило его
// новой строкой `source=auto`. Тот же путь у шага edit при пересборке главы (mergeEntities).
//
// Решение: при правке написания (и при «Это тот же…») прежнее написание остаётся в словаре скрытой записью-псевдонимом:
// `same_as` → главная запись (правка семьи), `source=auto`, без глав. Новые извлечения того же человека находят псевдоним
// по имени и сливаются в главную запись (её story_ids), а не плодят строку. Древо уже понимает same_as (lib/tree/build.ts:
// canonical) — псевдоним там показывается главной записью. В словаре семьи, подсказках и входах ИИ псевдонимов нет.
import type { FamilyEntity } from "@/lib/types";

export type AliasLike = Pick<FamilyEntity, "same_as" | "source" | "story_ids">;

/** Скрытая запись «прежнее написание»: ссылка same_as, автоматическая, без глав. */
export function isAlias(e: Partial<AliasLike> | null | undefined): boolean {
  return Boolean(e?.same_as) && e?.source === "auto" && (e?.story_ids?.length ?? 0) === 0;
}

/** Главная запись по цепочке same_as (с защитой от петли). Нет ссылки / цель пропала — сама запись. */
export function canonicalEntity<T extends Pick<FamilyEntity, "id"> & { same_as?: string | null }>(list: readonly T[], e: T): T {
  const byId = new Map(list.map((x) => [x.id, x]));
  let cur = e;
  const seen = new Set<string>([cur.id]);
  while (cur.same_as) {
    const next = byId.get(cur.same_as);
    if (!next || seen.has(next.id)) break;
    seen.add(next.id);
    cur = next;
  }
  return cur;
}

/** Одно и то же написание (без регистра, ё = е, лишних пробелов): псевдоним не нужен. */
export function sameSpelling(a: string, b: string): boolean {
  const n = (s: string) => s.normalize("NFC").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
  return n(a) === n(b);
}
