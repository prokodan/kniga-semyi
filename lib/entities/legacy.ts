// #441: правки имён, сделанные ДО #412, — прежнее написание не сохранено. С #412 правка словаря оставляет прежнее
// написание скрытым псевдонимом (same_as), а с #441 переписывает и facts глав. У старых правок нет ни того ни другого:
// в `stories.facts` — старое имя («Зейнеп қызы»), в тексте главы — новое («Зейнеп Касымкызы»). Древо и шаг edit при
// пересборке главы читают facts и возвращают старое имя в словарь отдельной строкой.
//
// Здесь — разбор без ИИ и без базы: по словарю и главам семьи найти такие пары «старое → новое» и восстановить прежнее
// написание как псевдоним — ТОЛЬКО там, где это однозначно. Что неоднозначно — в `unclear`, решает человек
// («Это тот же…» в словаре семьи). Чистые функции: скрипт scripts/entity-aliases-backfill.ts и тесты.
import type { FamilyEntity, StoryFact } from "@/lib/types";
import { canonicalEntity, isAlias, sameSpelling } from "./alias";
import { mentionsRu, normName, renameFacts } from "./replace";

export interface LegacyChapter {
  id: string;
  title: string | null;
  quote: string | null;
  text_ru: string | null;
  facts: StoryFact[] | null;
}

export type LegacyEntity = Pick<FamilyEntity, "id" | "kind" | "name_ru" | "source" | "story_ids"> & { same_as?: string | null };

/** Что сделать со старым написанием в словаре */
export type LegacyAliasAction =
  /** псевдоним уже есть (правка после #412) — чинить только facts */
  | { do: "none" }
  /** записи со старым написанием нет — добавить псевдоним */
  | { do: "insert" }
  /** «вернувшаяся строка»: автоматическая запись со старым написанием, которой нет ни в одном тексте, — сделать псевдонимом */
  | { do: "convert"; rowId: string; storyIds: string[] };

export interface LegacyRename {
  /** Старое написание — как в facts */
  from: string;
  /** Главная запись (правка семьи) и её написание */
  entityId: string;
  to: string;
  kind: "person" | "place";
  /** Главы, где в facts осталось старое написание */
  chapters: string[];
  alias: LegacyAliasAction;
}

export interface LegacyUnclear {
  value: string;
  kind: "person" | "place";
  chapters: string[];
  /** id записей-кандидатов (0 — не нашли, ≥ 2 — не выбрать) */
  candidates: string[];
  why: "ambiguous" | "taken" | "conflict";
}

export interface LegacyPlan {
  renames: LegacyRename[];
  unclear: LegacyUnclear[];
}

const fold = (s: string) => normName(s).toLowerCase().replace(/ё/g, "е");
const tokens = (s: string) => fold(s).split(/[\s-]+/).filter((t) => t.length >= 3);

/** Расстояние Левенштейна (имена короткие — без оптимизаций). */
export function editDistance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]!;
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j]!;
      prev[j] = Math.min(up + 1, prev[j - 1]! + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return prev[b.length]!;
}

/**
 * Доля правок по буквам, при которой два написания ещё считаем одним именем: не больше одной правки на три буквы.
 * «У штабе» → «Уштобе» — 0,17, «Тамбор» → «Тамбов» — 0,17; «Вова» → «Володя» — 0,67 (не правка написания, а другое имя).
 */
export const LEGACY_MAX_EDIT_SHARE = 1 / 3;

/**
 * Похоже ли старое написание на новое: общее слово («Зейнеп қызы» → «Зейнеп Касымкызы»), общее начало ≥ 3 букв
 * («Ерлан» → «Ерланбек») или мало правок по буквам (без пробелов и дефисов). «Вова» → «Володя», «Шура» → «Александра» —
 * нет: уменьшительное имя — не опечатка, такое решает человек («Это тот же…» в словаре).
 */
export function looksLikeRespelling(oldName: string, newName: string): boolean {
  const a = fold(oldName);
  const b = fold(newName);
  if (!a || !b || a === b) return false;
  const ta = tokens(oldName);
  const tb = new Set(tokens(newName));
  if (ta.some((t) => tb.has(t))) return true;
  const ca = a.replace(/[\s-]+/g, "");
  const cb = b.replace(/[\s-]+/g, "");
  if (ca.slice(0, 3) === cb.slice(0, 3) && Math.min(ca.length, cb.length) >= 3) return true;
  return editDistance(ca, cb) / Math.max(ca.length, cb.length) <= LEGACY_MAX_EDIT_SHARE;
}

const inText = (ch: LegacyChapter, name: string) => [ch.title, ch.quote, ch.text_ru].some((t) => mentionsRu(t, name));
const isName = (f: StoryFact): f is StoryFact & { type: "person" | "place" } => (f.type === "person" || f.type === "place") && typeof f.value === "string" && normName(f.value).length >= 2;

/**
 * План восстановления. Старое написание — значение факта (человек или место), которого нет в тексте своей главы. Новое —
 * запись словаря, для которой верно всё сразу:
 *   • её правила или подтвердила семья (source = family), это не псевдоним, тот же вид (человек / место);
 *   • её написание есть в тексте этой главы, а в facts главы его нет (иначе это другой человек той же главы);
 *   • написания похожи (looksLikeRespelling);
 *   • такая запись у главы одна, и во всех главах старое написание ведёт к одной и той же записи.
 * Со старым написанием в словаре: псевдоним уже есть — чиним только facts; записи нет — добавить псевдоним; есть
 * автоматическая строка, которой нет ни в одном тексте семьи («вернувшаяся»), — сделать её псевдонимом; строка семьи или
 * строка, которая где-то в тексте есть, — не трогаем (unclear: «taken»).
 */
export function planLegacyAliases(entities: readonly LegacyEntity[], chapters: readonly LegacyChapter[]): LegacyPlan {
  const mains = entities.filter((e) => !isAlias(e) && e.source === "family" && (e.kind === "person" || e.kind === "place"));
  // старое написание (в нижнем регистре) → где встретилось и какие кандидаты
  const found = new Map<string, { value: string; kind: "person" | "place"; chapters: string[]; picks: (string | null)[]; candidates: Set<string> }>();
  for (const ch of chapters) {
    if (!ch.text_ru?.trim()) continue;
    const facts = (Array.isArray(ch.facts) ? ch.facts : []).filter(isName);
    for (const f of facts) {
      const value = normName(f.value);
      if (inText(ch, value)) continue; // написание в тексте есть — факт живой
      const candidates = mains.filter(
        (e) =>
          e.kind === f.type &&
          !sameSpelling(e.name_ru, value) &&
          inText(ch, e.name_ru) &&
          !facts.some((x) => x.type === f.type && mentionsRu(x.value, e.name_ru)) &&
          looksLikeRespelling(value, e.name_ru),
      );
      if (!candidates.length) continue; // обычный факт без дословного имени в тексте («Дальний Восток» при «на Дальнем Востоке»)
      const key = `${f.type}|${fold(value)}`;
      const cur = found.get(key) ?? { value, kind: f.type, chapters: [], picks: [], candidates: new Set<string>() };
      if (!cur.chapters.includes(ch.id)) cur.chapters.push(ch.id);
      cur.picks.push(candidates.length === 1 ? candidates[0]!.id : null);
      for (const c of candidates) cur.candidates.add(c.id);
      found.set(key, cur);
    }
  }

  const plan: LegacyPlan = { renames: [], unclear: [] };
  for (const hit of found.values()) {
    const unclear = (why: LegacyUnclear["why"]) => plan.unclear.push({ value: hit.value, kind: hit.kind, chapters: hit.chapters, candidates: [...hit.candidates], why });
    const picked = new Set(hit.picks);
    if (picked.has(null)) {
      unclear("ambiguous");
      continue;
    }
    if (picked.size !== 1) {
      unclear("conflict");
      continue;
    }
    const main = mains.find((e) => e.id === [...picked][0])!;
    const row = entities.find((e) => sameSpelling(e.name_ru, hit.value));
    let alias: LegacyAliasAction;
    if (!row) alias = { do: "insert" };
    else if (isAlias(row)) {
      if (canonicalEntity(entities as LegacyEntity[], row).id !== main.id) {
        unclear("taken"); // прежнее написание другой записи
        continue;
      }
      alias = { do: "none" };
    } else if (row.source === "auto" && row.kind === main.kind && !chapters.some((c) => inText(c, row.name_ru))) {
      alias = { do: "convert", rowId: row.id, storyIds: [...(row.story_ids ?? [])] };
    } else {
      unclear("taken"); // запись семьи или живая запись, которая есть в текстах, — не наше дело
      continue;
    }
    plan.renames.push({ from: hit.value, entityId: main.id, to: main.name_ru, kind: hit.kind, chapters: hit.chapters, alias });
  }
  return plan;
}

/** Новые facts глав по плану: id главы → facts (только главы, где что-то поменялось). */
export function legacyFacts(plan: LegacyPlan, chapters: readonly LegacyChapter[]): Map<string, StoryFact[]> {
  const out = new Map<string, StoryFact[]>();
  for (const ch of chapters) {
    let facts = Array.isArray(ch.facts) ? ch.facts : [];
    let changed = 0;
    for (const r of plan.renames) {
      if (!r.chapters.includes(ch.id)) continue;
      const res = renameFacts(facts, r.from, r.to);
      facts = res.facts;
      changed += res.count;
    }
    if (changed > 0) out.set(ch.id, facts);
  }
  return out;
}
