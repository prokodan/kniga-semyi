// #102: словарь семьи (таблица family_entities, контракт — #104). После каждой собранной главы в него попадают
// люди и места из facts главы и слова корё мар из её текста; для следующих глав словарь — подсказка
// расшифровке (hints, первыми), редактуре (entities: кто есть кто) и переводу (names: как писать по-корейски).
// Записи source='family' (правка семьи, #104) автоматика не меняет — только дописывает главу в story_ids.
// Чистые функции: разбор главы и слияние со словарём; запись в базу — repo.saveEntities.
// #412: прежнее написание после правки семьи — скрытый псевдоним (same_as → главная запись, lib/entities/alias.ts):
// совпадение с ним дописывает главу главной записи; в подсказки и входы ИИ псевдонимы не попадают.
import { canonicalEntity, isAlias } from "@/lib/entities/alias";
import { GLOSSARY_KORYO, GLOSSARY_PLACES, GLOSSARY_SURNAMES, KORYO_KIN_VARIANTS, koryoKin } from "@/lib/interview/names";
import type { FamilyEntity, FamilyEntityKind, StoryFact } from "@/lib/types";
import { wordsInText } from "./asr";
import { entityKo } from "./surname-ko";

export interface EntityDraft {
  kind: FamilyEntityKind;
  name_ru: string;
  description: string | null;
}

const yo = (s: string) => s.toLowerCase().replace(/ё/g, "е").trim();
export const entityKey = yo;

/** Слова корё мар, которые легко спутать с русскими или слишком короткие — в словарь семьи сами не попадают. */
const KORYO_SKIP = new Set(["пап", "хе", "чеса", "морковча", "корё мар", "корё-сарам"]);

function clean(v: string): string {
  return v.replace(/[«»"“”()]/g, "").replace(/\s+/g, " ").trim();
}

/** «Олег и Лена», «Олег, Лена» → два имени; длинные описания и значения с цифрами — не имена. */
function splitNames(v: string): string[] {
  return clean(v)
    .split(/\s*(?:,|;|\sи\s)\s*/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 2 && p.length <= 40 && !/\d/.test(p) && p.split(" ").length <= 4);
}

/** U3: слово родства корё мар перед именем — обращение, не часть имени: «Амани Пак Ён Сук» → «Пак Ён Сук». */
export function dropKinPrefix(name: string): string {
  const [first, ...rest] = name.split(" ");
  return rest.length && first && koryoKin(first) ? rest.join(" ") : name;
}

/**
 * #235: люди одного факта главы («Олег и Лена» → два имени) — тот же разбор, что у словаря, чтобы древо и словарь
 * понимали факт одинаково. Не person — пусто. U3: «Амани Пак Ён Сук» — один человек «Пак Ён Сук».
 */
export function factPeople(f: Pick<StoryFact, "type" | "value">): string[] {
  return f.type === "person" ? [...new Set(splitNames(f.value ?? "").map(dropKinPrefix))] : [];
}

// ---------------- U3: имя собственное — только по расшифровке или справочнику ----------------

const LETTERS = /\p{L}[\p{L}-]*/gu;
const SENTENCE_END = /[.!?…]["»)]?\s*$/;
/** Справочник: топонимы и фамилии глоссария корё-сарам — их пишем с заглавной, даже если расшифровка ошиблась. */
const REFERENCE: readonly string[] = [...GLOSSARY_PLACES, ...GLOSSARY_SURNAMES];

interface Seen {
  /** Слово с заглавной не в начале фразы */
  capital: boolean;
  /** Слово со строчной */
  lower: boolean;
  /** Только в начале фразы с заглавной (по одной букве не поймёшь) */
  start: boolean;
}

/** Как слово (по основе) записано в расшифровке. Основа — без последней гласной, не короче трёх букв. */
/** Для сравнения: казахские буквы — как русские («Сәуле» ≈ «Сауле»). */
const KK_FOLD: Record<string, string> = { ә: "а", і: "и", ң: "н", ғ: "г", ү: "у", ұ: "у", қ: "к", ө: "о", һ: "х" };
const fold = (s: string) => [...yo(s)].map((c) => KK_FOLD[c] ?? c).join("");

function seenIn(source: string, word: string): Seen {
  const w = fold(word);
  const base = w.length > 4 && /[аеиоуыэюяй]$/u.test(w) ? w.slice(0, -1) : w;
  // основа с запасом на падеж и беглую гласную: «Товарнике» ↔ «товарняке», «Посьета» ↔ «Посьет»
  const prefix = base.slice(0, Math.max(4, base.length - 3));
  const out: Seen = { capital: false, lower: false, start: false };
  for (const m of source.matchAll(LETTERS)) {
    const t = m[0];
    const f = fold(t);
    if (!f.startsWith(prefix) || f.length - prefix.length > 6) continue;
    // Л6a (#1382): письмо без заглавных (хангыль) о «бытовом слове» ничего не говорит — не считаем ни заглавной, ни строчной
    if (t[0]!.toLowerCase() === t[0]!.toUpperCase()) continue;
    const upper = t[0] !== t[0]!.toLowerCase();
    if (!upper) out.lower = true;
    else if (m.index === 0 || SENTENCE_END.test(source.slice(0, m.index))) out.start = true;
    else out.capital = true;
  }
  return out;
}

/**
 * U3 (багфикс, без флага): место или имя из facts — имя собственное, только если оно есть в справочнике (глоссарий,
 * `reference` — словарь семьи, правленный семьёй, имя рассказчика) или в расшифровке названо с заглавной буквы.
 * «в товарняке» → «Товарнике», «на рисе» → «Рисе» — бытовые слова, не места (в расшифровке только со строчной).
 * Нет расшифровки — как раньше.
 */
export function properName(name: string, source: string | null | undefined, reference: readonly string[] = []): boolean {
  if (!source?.trim()) return true;
  if ([...REFERENCE, ...reference].some((r) => sameEntity(r, name) || yo(r).split(" ").includes(yo(name)))) return true;
  const first = name.trim().split(/\s+/)[0] ?? "";
  if (!first) return false;
  const s = seenIn(source, first);
  // со строчной в расшифровке и ни разу с заглавной посреди фразы — бытовое слово; не нашли вовсе (расшифровка написала
  // иначе, казахскими буквами) — оставляем: потерять человека хуже, чем лишняя строка словаря
  if (s.capital || !s.lower) return true;
  // #800: название из нескольких слов — не только по первому: «шахта имени Ленина», «улица Бая Жорокова»
  const rest = name.trim().split(/\s+/).slice(1);
  if (rest.length && /(?:^|\s)(?:имени|им\.)\s+\p{Lu}/u.test(name)) return true;
  const known = [...REFERENCE, ...reference];
  return rest.some((w) => w.length > 2 && (seenIn(source, w).capital || known.some((r) => sameEntity(r, w))));
}

/** Слово родства или «звали» прямо перед именем: в расшифровке без заглавных «бабка пелагея» — человек, а не бытовое слово */
const BEFORE_NAME =
  "(?:баб(?:к|ушк|ул)\\p{L}{0,3}|дед(?:а|у|ом|ушк\\p{L}{1,2})?|т[её]т(?:я|и|е|ю|ей|к\\p{L}{1,2})|дяд(?:я|и|е|ю|ей|ьк\\p{L}{1,2})|брат(?:а|у|ом|ишк\\p{L})?|сестр(?:а|ы|е|у|ой)|сестр[её]нк\\p{L}{1,2}|мам(?:а|ы|е|у|ой)|пап(?:а|ы|е|у|ой)|мать|отец|отца|муж(?:а|у|ем)?|жен(?:а|ы|е|у|ой)|сын(?:а|у|ом|ок)?|доч(?:ь|ка|ку|ки|ери)|внук(?:а|у)?|внучк\\p{L}|звали|зовут|назвали)";

/**
 * #800: человек, чьё имя расшифровка записала со строчной («бабка пелагея»), — всё же человек, если он уже есть в словаре
 * семьи (`people`, и записи автоматики) или его имя стоит сразу за словом родства. Иначе — как properName.
 */
export function properPerson(name: string, source: string | null | undefined, reference: readonly string[] = [], people: readonly string[] = []): boolean {
  if (properName(name, source, [...reference, ...people])) return true;
  const first = name.trim().split(/\s+/)[0] ?? "";
  if (!/^\p{Lu}/u.test(first) || first.length < 3) return false;
  const base = yo(/[аеиоуыэюяйь]$/iu.test(first) ? first.slice(0, -1) : first).replace(/[^\p{L}-]/gu, "");
  return base.length > 2 && new RegExp(`(?<!\\p{L})${BEFORE_NAME}\\s+${base}\\p{L}{0,3}(?!\\p{L})`, "iu").test(yo(source ?? ""));
}

/** То же слово в другом падеже — и короткое («рис» ↔ «рисе»), которое sameEntity не сравнивает. */
const sameWord = (a: string, b: string): boolean => {
  if (sameEntity(a, b)) return true;
  const [x, y] = [yo(a), yo(b)].sort((p, q) => p.length - q.length) as [string, string];
  return x.length === 3 && y.startsWith(x) && /^(?:[аеиоуыюя]|ом|ем|ой|ам|ах|ов)$/u.test(y.slice(3));
};

/**
 * U3: бытовое слово, которое редактор написал с заглавной («бригадир на Рисе»), — со строчной, как в расшифровке.
 * Только слово не в начале фразы, которое в расшифровке есть ровно в этой форме или падеже и всегда со строчной,
 * и которого нет в справочнике.
 * #798: `only` — трогать лишь эти слова (в любом падеже). Само по себе правило задевает имя, которое расшифровка
 * записала со строчной («бабка пелагея»), и праздники («Первое мая») — конвейер зовёт его через `lowerDroppedPlaces`.
 */
export function lowerCommonWords(
  text: string,
  source: string | null | undefined,
  reference: readonly string[] = [],
  only?: readonly string[],
): { text: string; fixed: string[] } {
  if (!text || !source?.trim()) return { text, fixed: [] };
  const tokens = [...source.matchAll(LETTERS)].map((m) => ({ w: m[0], i: m.index! }));
  const lower = new Set(tokens.filter((t) => t.w[0] === t.w[0]!.toLowerCase()).map((t) => yo(t.w)));
  const capital = tokens.filter((t) => t.w[0] !== t.w[0]!.toLowerCase()).map((t) => yo(t.w));
  const ref = [...REFERENCE, ...reference];
  const fixed: string[] = [];
  const out = text.replace(LETTERS, (w: string, at: number) => {
    if (w[0] === w[0]!.toLowerCase() || w.length < 3 || /^[А-ЯЁA-Z]{2,}$/u.test(w)) return w;
    if (at === 0 || SENTENCE_END.test(text.slice(0, at)) || /[«"—–:]\s*$/.test(text.slice(0, at))) return w;
    const y = yo(w);
    if (only && !only.some((o) => sameWord(o, y))) return w;
    if (!lower.has(y) && ![...lower].some((l) => sameWord(l, y))) return w;
    if (capital.some((c) => c === y || sameWord(c, y))) return w;
    if (ref.some((r) => sameEntity(r, w) || yo(r).split(" ").includes(y))) return w;
    fixed.push(w);
    return w[0]!.toLowerCase() + w.slice(1);
  });
  return { text: out, fixed };
}

/**
 * #798: места из facts, которые `cleanFacts` выбросит как бытовые слова («Товарняке», «Рисе»), — по одному слову.
 * Название из нескольких слов по первому слову не судим (#798 п. 2) — в текст за ним не идём.
 */
export function droppedPlaces(facts: readonly Pick<StoryFact, "type" | "value">[], source: string | null | undefined, reference: readonly string[] = []): string[] {
  const out: string[] = [];
  for (const f of facts ?? []) {
    if (f.type !== "place") continue;
    const names = splitNames(f.value ?? "");
    if (names.some((n) => properName(n, source, reference))) continue;
    for (const n of names) if (!/\s/.test(n) && !out.includes(n)) out.push(n);
  }
  return out;
}

/**
 * #798 (багфикс, без флага): текст главы после редактуры — как в чистке словарей (#799, lib/entities/cleanup.ts, правило
 * text). Со строчной пишем только бытовое слово, которое редактор назвал местом, а `cleanFacts` из мест убрал («в
 * Товарняке» → «в товарняке», «на Рисе» → «на рисе»). Имя, которое расшифровка записала со строчной («бабка пелагея» →
 * редактор: «бабка Пелагея»), и праздник («Первое мая») остаются с заглавной. `names` — имена и названия словаря семьи
 * (и автоматики тоже): их не опускаем, даже если расшифровка этой главы записала их со строчной.
 */
export function lowerDroppedPlaces(
  text: string,
  facts: readonly Pick<StoryFact, "type" | "value">[],
  source: string | null | undefined,
  reference: readonly string[] = [],
  names: readonly string[] = [],
): { text: string; fixed: string[] } {
  const dropped = droppedPlaces(facts, source, reference);
  if (!dropped.length) return { text, fixed: [] };
  return lowerCommonWords(text, source, [...reference, ...names], dropped);
}

/**
 * U3: факты главы после редактуры. «Амани Пак Ён Сук» → «Пак Ён Сук» (родство — в relation, если его не было);
 * место или человек, которых нет ни в справочнике, ни с заглавной в расшифровке, выпадают («Товарнике», «Рисе»).
 * Слово родства без имени («Амани») остаётся фактом: это мама без имени для древа, в словарь людей оно не идёт.
 */
export function cleanFacts<T extends Pick<StoryFact, "type" | "value" | "relation">>(facts: readonly T[], source: string | null | undefined, reference: readonly string[] = [], /** #800: люди словаря семьи (и записи автоматики) */ people: readonly string[] = []): T[] {
  const out: T[] = [];
  for (const f of facts ?? []) {
    if (f.type === "person") {
      const raw = clean(f.value ?? "");
      const [first, ...rest] = raw.split(" ");
      const kin = rest.length && first ? koryoKin(first) : null;
      const value = kin ? rest.join(" ") : raw;
      if (koryoKin(value)) {
        out.push(f);
        continue;
      }
      const names = splitNames(value).filter((n) => properPerson(n, source, reference, people));
      if (!names.length) continue;
      const relation = f.relation?.trim() || (kin ? KIN_RU[kin] : undefined);
      const whole = splitNames(value).length === names.length;
      out.push({ ...f, value: kin || !whole ? names.join(", ") : f.value, ...(relation ? { relation } : {}) });
      continue;
    }
    if (f.type === "place" && !splitNames(f.value ?? "").some((n) => properName(n, source, reference))) continue;
    out.push(f);
  }
  return out;
}

/** Что значит слово родства корё мар — relation факта. */
const KIN_RU: Record<string, string> = { омани: "мама", аппади: "отец", хальмони: "бабушка" };

/**
 * Сущности одной главы: люди и места из facts, слова корё мар из текста. Л6a (#1382, флаг book_any_lang): у истории на
 * языке рассказа русского текста нет — слова ищем в её оригинале (`own` — текст оригинала, `text_lang` — его язык; их
 * кладёт план движка, lib/pipeline/engine.ts nativePlan). Есть text_ru — как было.
 */
export function entitiesFromChapter(
  ch: { text_ru: string | null; facts: Pick<StoryFact, "type" | "value" | "relation">[]; text_lang?: string | null; own?: { text: string | null } | null },
  /** #418 (флаг spoken_mixed): слова пакетов kz / ua семьи — найденные в тексте идут в словарь как слова. Нет — как раньше. */
  packWords: readonly string[] = [],
  /**
   * U3: расшифровка главы (ответ + ответы на уточнения) — места и имена только с заглавной в ней или из справочника.
   * Нет — как раньше.
   */
  source?: string | null,
  /** #800: люди словаря семьи — имя, которое эта расшифровка записала со строчной, всё равно человек */
  people: readonly string[] = [],
): EntityDraft[] {
  const out: EntityDraft[] = [];
  const seen = new Set<string>();
  const add = (d: EntityDraft) => {
    const k = yo(d.name_ru);
    if (!k || seen.has(k)) return;
    seen.add(k);
    out.push(d);
  };
  for (const f of ch.facts ?? []) {
    if (f.type !== "person" && f.type !== "place") continue;
    const names = f.type === "person" ? factPeople(f) : splitNames(f.value ?? "");
    for (const n of names) {
      // U3: «Амани» — слово семьи «мама», не человек: в «Слова нашей семьи» написанием пакета («омани»)
      const kin = koryoKin(n);
      if (kin) {
        add({ kind: "word", name_ru: kin, description: null });
        continue;
      }
      if (!(f.type === "person" ? properPerson(n, source, [], people) : properName(n, source))) continue;
      add({ kind: f.type, name_ru: n, description: f.type === "person" && f.relation && names.length === 1 ? clean(f.relation).slice(0, 120) : null });
    }
  }
  const body = ch.text_ru ?? (ch.text_lang && ch.text_lang !== "ru" ? (ch.own?.text ?? null) : null);
  const text = yo(body ?? "");
  for (const w of GLOSSARY_KORYO) {
    if (KORYO_SKIP.has(w) || w.length < 4) continue;
    // основа + окончание: «кочжана», «пигоди», «чимчи»
    const re = new RegExp(`(^|[^а-яе])${yo(w).replace(/[-]/g, "\\-")}[а-я]{0,3}(?![а-я])`, "u");
    if (re.test(text)) add({ kind: "word", name_ru: w, description: null });
  }
  // U3: варианты слов родства («амани», «омони») — то же слово семьи
  const tokens = new Set(text.split(/[^а-яё]+/u));
  for (const [main, vars] of Object.entries(KORYO_KIN_VARIANTS)) if (vars.some((v) => tokens.has(v))) add({ kind: "word", name_ru: main, description: null });
  for (const w of wordsInText(body, packWords)) add({ kind: "word", name_ru: w, description: null });
  return out;
}

/** Та же запись словаря: совпадение без регистра и ё или то же имя в другом падеже («Лены» ↔ «Лена»). */
export function sameEntity(a: string, b: string): boolean {
  const x = yo(a);
  const y = yo(b);
  if (x === y) return true;
  if (x.includes(" ") || y.includes(" ")) return false;
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  if (s.length < 4 || l.length - s.length > 2) return false;
  let p = 0;
  while (p < s.length && s[p] === l[p]) p++;
  return p >= s.length - 1 && p >= l.length - 2;
}

export interface EntityChanges {
  inserts: Omit<FamilyEntity, "id" | "updated_at">[];
  updates: { id: string; patch: Partial<Pick<FamilyEntity, "story_ids" | "description" | "kind">> }[];
}

/** Слить сущности главы со словарём семьи. */
export function mergeEntities(
  existing: (Pick<FamilyEntity, "id" | "kind" | "name_ru" | "description" | "story_ids" | "source"> & { same_as?: string | null })[],
  drafts: EntityDraft[],
  familyId: string,
  storyId: string,
): EntityChanges {
  const inserts: EntityChanges["inserts"] = [];
  const updates = new Map<string, EntityChanges["updates"][number]["patch"]>();
  for (const d of drafts) {
    // главная запись раньше псевдонима; совпал псевдоним — глава уходит главной записи (#412)
    const found = existing.find((e) => !isAlias(e) && sameEntity(e.name_ru, d.name_ru)) ?? existing.find((e) => sameEntity(e.name_ru, d.name_ru)) ?? null;
    const hit = found && isAlias(found) ? canonicalEntity(existing, found) : found;
    if (!hit) {
      if (inserts.some((i) => sameEntity(i.name_ru, d.name_ru))) continue;
      inserts.push({ family_id: familyId, kind: d.kind, name_ru: d.name_ru, name_ko: null, description: d.description, story_ids: [storyId], source: "auto" });
      continue;
    }
    const patch = updates.get(hit.id) ?? {};
    const ids = patch.story_ids ?? hit.story_ids ?? [];
    if (!ids.includes(storyId)) patch.story_ids = [...ids, storyId];
    if (hit.source === "auto" && !hit.description && d.description) patch.description = d.description;
    if (Object.keys(patch).length) updates.set(hit.id, patch);
  }
  return { inserts, updates: [...updates].map(([id, patch]) => ({ id, patch })) };
}

/**
 * Порядок подсказок: правка семьи → чаще встречается → свежее. Имена — первыми в hints расшифровки.
 * #412: прежние написания (псевдонимы) — не подсказка: их нет в выдаче.
 */
export function rankEntities<T extends Pick<FamilyEntity, "source" | "story_ids" | "updated_at"> & { same_as?: string | null }>(list: T[]): T[] {
  return list.filter((e) => !isAlias(e)).sort(
    (a, b) =>
      Number(b.source === "family") - Number(a.source === "family") ||
      (b.story_ids?.length ?? 0) - (a.story_ids?.length ?? 0) ||
      (b.updated_at ?? "").localeCompare(a.updated_at ?? ""),
  );
}

/** Для редактуры: кто есть кто (до 60, коротко). */
export function entitiesForEdit(list: Pick<FamilyEntity, "kind" | "name_ru" | "description" | "source" | "story_ids" | "updated_at">[]) {
  return rankEntities(list)
    .slice(0, 60)
    .map((e) => ({ kind: e.kind, name: e.name_ru, ...(e.description ? { about: e.description.slice(0, 80) } : {}) }));
}

/** Для перевода: как писать по-корейски (только где написание известно). */
export function namesForTranslate(list: Pick<FamilyEntity, "name_ru" | "name_ko" | "source" | "story_ids" | "updated_at">[]) {
  // фамилия корё-сарам авто-записи — по глоссарию (Ким → 김; и у записей до фикса — при чтении), правка семьи — как есть
  return rankEntities(list)
    .filter((e) => e.name_ko?.trim())
    .slice(0, 60)
    .map((e) => ({ ru: e.name_ru, ko: entityKo(e)! }));
}
