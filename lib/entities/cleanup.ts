// #778 (хвост U3 #781): словари семей, собранные ДО правил U3, этих правил не знают — в них остались бытовые слова
// местами («Товарнике», «Рисе»), «Амани» человеком, мама без имени рядом с мамой по имени, корейское написание от
// ошибочного русского («Посьет · 퐛포시»), «на Рисе» в готовых текстах.
//
// Здесь — разбор без ИИ и без базы: что поменять в словаре и главах семьи, чтобы они стали такими, какими их собрали бы
// сегодняшние правила. Сами правила не повторяем — зовём те же функции, что и конвейер:
//   • места        — `properName` / `cleanFacts` (lib/pipeline/entities.ts): место есть только со строчной в расшифровке;
//   • слова семьи  — `koryoKin` (lib/interview/names.ts): «амани», «омони» → слово «омани»;
//   • склейка      — `planTree` с правилом U3 (lib/tree/build.ts, `merges`): человек без имени + названный с той же ролью;
//   • корейское    — `respell` (lib/entities/service.ts): глоссарий → прежнее, если похоже → транслитерация;
//   • тексты       — `lowerCommonWords`, только для слов, которые чистка убрала из мест: «на Рисе» → «на рисе».
// Правки семьи («✓ проверено семьёй», source = family) не меняем: ни имя, ни вид, ни корейское, ни описание — такой
// записи только дописываются главы (как делает автоматика, mergeEntities). Текст главы, который правила семья, не трогаем.
// Чистые функции: скрипт scripts/entities-cleanup.ts и тесты.
import { koryoKin } from "@/lib/interview/names";
import { cleanFacts, entityKey, lowerCommonWords, properName, sameEntity } from "@/lib/pipeline/entities";
import { planTree, type TreeEdge, type TreePerson, type TreeStoryteller } from "@/lib/tree/build";
import type { FamilyEntity, StoryFact } from "@/lib/types";
import { isAlias } from "./alias";
import { replaceKo } from "./replace";
import { respell } from "./service";

export const CLEANUP_RULES = ["places", "kin", "merge", "ko", "text"] as const;
export type CleanupRule = (typeof CLEANUP_RULES)[number];

/** Готовая глава семьи (без ответов на уточнения). */
export interface CleanupChapter {
  id: string;
  storyteller_id: string;
  question_id?: string | null;
  text_ru: string | null;
  title_ko?: string | null;
  quote_ko?: string | null;
  text_ko?: string | null;
  facts: StoryFact[] | null;
  /** Расшифровка: ответ + ответы на уточнения (как источник шага edit). Пусто — главу не судим */
  source: string;
  /** Русский текст не трогаем: его правила семья (family) или у главы есть перевод ИИ без колонок — он бы удалился (translations) */
  textLocked?: "family" | "translations" | null;
}

export type CleanupEntity = Pick<FamilyEntity, "id" | "family_id" | "kind" | "name_ru" | "name_ko" | "description" | "story_ids" | "source"> &
  Partial<Pick<FamilyEntity, "same_as" | "gender" | "birth_year" | "death_year">>;

export interface CleanupInput {
  familyId: string;
  entities: CleanupEntity[];
  chapters: CleanupChapter[];
  storytellers: TreeStoryteller[];
  relations: TreeEdge[];
  /** Какие правила применять; нет — все */
  rules?: readonly CleanupRule[];
  /** #1702: у семьи включён kin_phrases — родство читаем так же, как древо («дочь брата» — не дочь) */
  kin?: boolean;
}

export type WordAction =
  /** слова в словаре нет — добавить (source = auto) */
  | { do: "insert"; word: string; storyIds: string[] }
  /** слово есть — дописать главы */
  | { do: "stories"; id: string; word: string; storyIds: string[] }
  /** слово записано вариантом («амани») — переименовать */
  | { do: "rename"; id: string; word: string }
  /** слово записано вариантом, а написание пакета уже есть — главы ему, вариант удалить */
  | { do: "fold"; id: string; into: string; word: string; storyIds: string[] };

export type CleanupNote =
  /** человек-слово родства остаётся на древе: человека с именем и той же ролью нет */
  | { why: "kin-stays"; id: string }
  /** слово семьи не добавить: такое имя уже занято другой записью */
  | { why: "word-taken"; id: string }
  /** запись семьи: корейское не похоже на русское — решает человек, сами не меняем */
  | { why: "ko-family"; id: string; how: "glossary" | "translit" }
  /** в тексте главы есть бытовое слово с заглавной, но текст не трогаем */
  | { why: "text-locked"; id: string; lock: "family" | "translations"; words: number };

export interface CleanupPlan {
  /** Места-бытовые слова — удалить из словаря */
  places: { id: string; name: string; chapters: string[] }[];
  /** Новые facts глав: places — сколько мест выпало, people — у скольких людей убрано слово родства перед именем */
  facts: { id: string; facts: StoryFact[]; places: number; people: number }[];
  words: WordAction[];
  /** «Это один человек»: id → прежнее написание (скрытый псевдоним) записи into; storyIds — главы into после склейки */
  merges: { id: string; into: string; storyIds: string[] }[];
  /** Корейское написание места; chapters — id глав, где прежнее написание заменено в корейском тексте */
  respell: { id: string; from: string | null; to: string; how: "glossary" | "translit"; chapters: string[] }[];
  /** Корейский текст этих глав после всех замен (в главе может быть несколько мест) */
  ko: { id: string; title_ko: string | null; quote_ko: string | null; text_ko: string | null }[];
  /** Русский текст глав: слова, убранные из мест как бытовые, — со строчной */
  texts: { id: string; text_ru: string; fixed: string[] }[];
  notes: CleanupNote[];
}

const uniq = <T>(list: readonly T[]) => [...new Set(list)];
const auto = (e: CleanupEntity) => e.source === "auto" && !e.same_as && !isAlias(e);

/** Справочник имён собственных семьи — тот же, что у шага edit: имена рассказчиков и записи, которые правила семья. */
export function cleanupReference(input: Pick<CleanupInput, "entities" | "storytellers">): string[] {
  return [...input.storytellers.map((s) => s.name), ...input.entities.filter((e) => e.source === "family" && e.kind !== "word").map((e) => e.name_ru)].filter(Boolean);
}

/**
 * Место — бытовое слово: ни одно его слово расшифровка не называет с заглавной и ни одного нет в справочнике.
 * `properName` судит по первому слову — для новых глав этого хватает, а удалять из готового словаря по нему нельзя:
 * «шахта имени Ленина», «улица Бая Жорокова», «педагогический институт имени Абая» (staging, dry run 04.12) — места,
 * хотя первое слово у них со строчной. Поэтому здесь — каждое слово названия.
 */
export function commonPlace(name: string, source: string, reference: readonly string[]): boolean {
  if (properName(name, source, reference)) return false;
  const words = name.split(/[\s,]+/).filter((w) => /\p{L}{3,}/u.test(w));
  return words.length > 0 && words.every((w) => !properName(w, source, reference));
}

export function planCleanup(input: CleanupInput): CleanupPlan {
  const on = (r: CleanupRule) => !input.rules || input.rules.includes(r);
  const plan: CleanupPlan = { places: [], facts: [], words: [], merges: [], respell: [], ko: [], texts: [], notes: [] };
  const reference = cleanupReference(input);
  const byId = new Map(input.entities.map((e) => [e.id, e]));
  const chapterById = new Map(input.chapters.map((c) => [c.id, c]));
  /** на запись ссылается «это один человек» / прежнее написание — не трогаем */
  const pointedAt = new Set(input.entities.map((e) => e.same_as).filter((x): x is string => !!x));

  // 1. места: запись автоматики, которую расшифровка каждой её главы называет только со строчной
  const dropped = new Set<string>();
  if (on("places")) {
    for (const e of input.entities) {
      if (e.kind !== "place" || !auto(e) || pointedAt.has(e.id)) continue;
      const linked = (e.story_ids ?? []).map((id) => chapterById.get(id)).filter((c): c is CleanupChapter => !!c?.source.trim());
      if (!linked.length || linked.some((c) => !commonPlace(e.name_ru, c.source, reference))) continue;
      dropped.add(e.id);
      plan.places.push({ id: e.id, name: e.name_ru, chapters: linked.map((c) => c.id) });
    }
  }

  // 2. facts глав — теми же правилами, что после редактуры. Людей из facts не выбрасываем (на древе они уже стоят):
  // у человека только убираем слово родства перед именем («Амани Пак Ён Сук» → «Пак Ён Сук», relation «мама»)
  const factsOf = new Map<string, StoryFact[]>();
  for (const ch of input.chapters) {
    if (!ch.source.trim() || !ch.facts?.length) continue;
    let places = 0;
    let people = 0;
    const next: StoryFact[] = [];
    for (const f of ch.facts) {
      if (f.type === "place" && on("places")) {
        // правило то же (cleanFacts), но выбрасываем, только если и по каждому слову названия это не имя собственное
        if (cleanFacts([f], ch.source, reference).length || !commonPlace(f.value ?? "", ch.source, reference)) next.push(f);
        else places += 1;
        continue;
      }
      if (f.type === "person" && on("kin")) {
        const [c] = cleanFacts([f], ch.source, reference);
        if (c && (c.value !== f.value || (c.relation ?? null) !== (f.relation ?? null))) {
          next.push(c);
          people += 1;
          continue;
        }
      }
      next.push(f);
    }
    if (places + people === 0) continue;
    factsOf.set(ch.id, next);
    plan.facts.push({ id: ch.id, facts: next, places, people });
  }

  // 3. слова родства корё мар: «Амани» (человек) / «амани» (слово) → слово семьи «омани»
  const kinPeople: CleanupEntity[] = [];
  if (on("kin")) {
    const wordRow = (main: string, except?: string) => input.entities.find((e) => e.id !== except && e.kind === "word" && !e.same_as && entityKey(e.name_ru) === main);
    const taken = (main: string, except?: string) => input.entities.some((e) => e.id !== except && entityKey(e.name_ru) === main);
    /** написание пакета → что уже решили с его записью в этом плане */
    const pending = new Map<string, Extract<WordAction, { do: "insert" | "stories" | "rename" }>>();
    const give = (main: string, row: CleanupEntity | undefined, ids: readonly string[], from: CleanupEntity): boolean => {
      // человек подписан самим словом семьи («Хальмони» — бабушка без имени): слово занято им же, второй записи не нужно
      if (!row && from.kind === "person" && entityKey(from.name_ru) === main) return false;
      const cur = pending.get(main);
      if (cur) {
        if (cur.do !== "rename") cur.storyIds = uniq([...cur.storyIds, ...ids]);
        return true;
      }
      if (row) {
        const storyIds = uniq([...(row.story_ids ?? []), ...ids]);
        if (storyIds.length === (row.story_ids ?? []).length) return true;
        const a: WordAction = { do: "stories", id: row.id, word: main, storyIds };
        pending.set(main, a);
        plan.words.push(a);
        return true;
      }
      if (taken(main, from.id)) {
        plan.notes.push({ why: "word-taken", id: from.id });
        return false;
      }
      const a: WordAction = { do: "insert", word: main, storyIds: uniq(ids) };
      pending.set(main, a);
      plan.words.push(a);
      return true;
    };
    // сначала слова (вариант → написание пакета), потом люди — чтобы главы людей дописались уже нужной записи
    for (const e of input.entities) {
      if (e.kind !== "word" || !auto(e)) continue;
      const main = koryoKin(e.name_ru);
      if (!main || entityKey(e.name_ru) === main) continue;
      const row = wordRow(main, e.id);
      if (row) {
        const storyIds = uniq([...(row.story_ids ?? []), ...(e.story_ids ?? [])]);
        plan.words.push({ do: "fold", id: e.id, into: row.id, word: main, storyIds });
        row.story_ids = storyIds; // дальше считаем от нового списка (вход — копия, см. planCleanup ниже)
      } else if (taken(main, e.id) || pending.has(main)) {
        plan.notes.push({ why: "word-taken", id: e.id });
      } else {
        const a: WordAction = { do: "rename", id: e.id, word: main };
        pending.set(main, a);
        plan.words.push(a);
      }
    }
    for (const e of input.entities) {
      if (e.kind !== "person" || !auto(e)) continue;
      const main = koryoKin(e.name_ru);
      if (!main) continue;
      kinPeople.push(e);
      const renamed = pending.get(main);
      if (renamed?.do === "rename") {
        // слово только что переименовано из варианта — главы человека ему же
        const row = byId.get(renamed.id)!;
        const storyIds = uniq([...(row.story_ids ?? []), ...(e.story_ids ?? [])]);
        if (storyIds.length !== (row.story_ids ?? []).length) plan.words.push({ do: "stories", id: row.id, word: main, storyIds });
        row.story_ids = storyIds;
        continue;
      }
      give(main, wordRow(main), e.story_ids ?? [], e);
    }
  }

  // 4. склейка «человек без имени + названный с той же ролью» — правилом древа (U3, planTree с assembler)
  const merged = new Set<string>();
  if (on("merge")) {
    const people = structuredClone(input.entities.filter((e) => !dropped.has(e.id))) as TreePerson[];
    let n = 0;
    const tree = planTree(
      {
        familyId: input.familyId,
        assembler: true,
        storytellers: input.storytellers,
        entities: people,
        chapters: input.chapters.map((c) => ({ id: c.id, storyteller_id: c.storyteller_id, facts: factsOf.get(c.id) ?? c.facts ?? [], question_id: c.question_id ?? null, text_ru: c.text_ru })),
        relations: input.relations,
        kin: input.kin ?? false,
      },
      () => `cleanup-new-${++n}`,
    );
    for (const m of tree.merges ?? []) {
      const e = byId.get(m.id);
      const into = byId.get(m.into); // названный человек, которого ещё нет в словаре (его поставит древо), — не наш случай
      if (!e || !into || e.kind !== "person" || !auto(e) || pointedAt.has(e.id) || into.kind !== "person" || into.same_as) continue;
      merged.add(e.id);
      plan.merges.push({ id: e.id, into: into.id, storyIds: uniq([...(into.story_ids ?? []), ...(e.story_ids ?? [])]) });
    }
  }
  for (const e of kinPeople) if (!merged.has(e.id)) plan.notes.push({ why: "kin-stays", id: e.id });

  // 5. корейское написание мест: запись автоматики — пересчитать; запись семьи — только сказать человеку
  if (on("ko")) {
    for (const e of input.entities) {
      if (e.kind !== "place" || e.same_as || isAlias(e) || dropped.has(e.id)) continue;
      const to = respell(e.name_ru, e.name_ko);
      if (!to) continue;
      const how = respell(e.name_ru, null) === to ? "glossary" : "translit";
      if (e.source === "family") {
        if (e.name_ko?.trim()) plan.notes.push({ why: "ko-family", id: e.id, how });
        continue;
      }
      const chapters: string[] = [];
      for (const ch of e.name_ko ? input.chapters : []) {
        const done = plan.ko.find((k) => k.id === ch.id);
        const kr = done ?? { id: ch.id, title_ko: ch.title_ko ?? null, quote_ko: ch.quote_ko ?? null, text_ko: ch.text_ko ?? null };
        let hits = 0;
        for (const k of ["title_ko", "quote_ko", "text_ko"] as const) {
          const r = replaceKo(kr[k], e.name_ko, to);
          if (r.count > 0) {
            kr[k] = r.text;
            hits += r.count;
          }
        }
        if (hits === 0) continue;
        chapters.push(ch.id);
        if (!done) plan.ko.push(kr);
      }
      plan.respell.push({ id: e.id, from: e.name_ko, to, how, chapters });
    }
  }

  // 6. русский текст глав: слово, которое эта чистка убирает из мест как бытовое, с заглавной посреди фразы — со
  // строчной, как в расшифровке («на Рисе» → «на рисе»). Правило — lowerCommonWords, но в готовых текстах правим только
  // такие слова: по всему тексту оно задевает имена, которые расшифровка записала со строчной («бабка пелагея»), и
  // праздники («Первое мая») — staging, dry run 04.12. Всё прочее, что правило хотело бы опустить, отдаём ему справочником.
  if (on("text")) {
    const gone = [...plan.places.map((p) => p.name)];
    const goneIn = new Map<string, string[]>();
    for (const ch of input.chapters) {
      const after = new Set((factsOf.get(ch.id) ?? ch.facts ?? []).filter((f) => f.type === "place").map((f) => f.value));
      goneIn.set(ch.id, factsOf.has(ch.id) ? (ch.facts ?? []).filter((f) => f.type === "place" && !after.has(f.value)).map((f) => f.value ?? "") : []);
    }
    for (const ch of input.chapters) {
      if (!ch.text_ru || !ch.source.trim()) continue;
      const mine = [...gone, ...(goneIn.get(ch.id) ?? [])].filter((n) => n && !/\s/.test(n.trim()));
      if (!mine.length) continue;
      const all = lowerCommonWords(ch.text_ru, ch.source, reference);
      const keep = all.fixed.filter((w) => !mine.some((n) => sameEntity(n, w)));
      const r = keep.length ? lowerCommonWords(ch.text_ru, ch.source, [...reference, ...keep]) : all;
      if (!r.fixed.length) continue;
      if (ch.textLocked) plan.notes.push({ why: "text-locked", id: ch.id, lock: ch.textLocked, words: r.fixed.length });
      else plan.texts.push({ id: ch.id, text_ru: r.text, fixed: r.fixed });
    }
  }
  return plan;
}

/** План считается на копии входа: вызывающему его данные возвращаются нетронутыми. */
export function planDictionaryCleanup(input: CleanupInput): CleanupPlan {
  return planCleanup(structuredClone(input));
}

/** Нечего записывать (заметки человеку — не запись). */
export function cleanupIsEmpty(plan: CleanupPlan): boolean {
  return !plan.places.length && !plan.facts.length && !plan.words.length && !plan.merges.length && !plan.respell.length && !plan.texts.length;
}

/** Применить план к данным в памяти — для тестов (повторный план на результате пуст) и проверки скрипта. */
export function applyCleanup(input: CleanupInput, plan: CleanupPlan, newId: () => string = () => crypto.randomUUID()): CleanupInput {
  const out = structuredClone(input);
  const entity = (id: string) => out.entities.find((e) => e.id === id);
  const chapter = (id: string) => out.chapters.find((c) => c.id === id);
  for (const f of plan.facts) chapter(f.id)!.facts = f.facts;
  for (const t of plan.texts) chapter(t.id)!.text_ru = t.text_ru;
  for (const w of plan.words) {
    if (w.do === "insert") out.entities.push({ id: newId(), family_id: out.familyId, kind: "word", name_ru: w.word, name_ko: null, description: null, story_ids: w.storyIds, source: "auto", same_as: null });
    else if (w.do === "stories") entity(w.id)!.story_ids = w.storyIds;
    else if (w.do === "rename") entity(w.id)!.name_ru = w.word;
    else {
      entity(w.into)!.story_ids = w.storyIds;
      out.entities = out.entities.filter((e) => e.id !== w.id);
    }
  }
  for (const m of plan.merges) {
    Object.assign(entity(m.id)!, { same_as: m.into, source: "auto", story_ids: [], description: null, name_ko: null });
    entity(m.into)!.story_ids = m.storyIds;
  }
  for (const r of plan.respell) {
    entity(r.id)!.name_ko = r.to;
  }
  for (const k of plan.ko) Object.assign(chapter(k.id)!, k);
  const gone = new Set(plan.places.map((p) => p.id));
  out.entities = out.entities.filter((e) => !gone.has(e.id));
  return out;
}
