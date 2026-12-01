// #447 (сборщик книги 2.0, docs/v2/BOOK_ASSEMBLER.md §3.4, §3.8, флаг book_assembler): из чего собирается глава.
// Глава = раздел карты жизни одного рассказчика. Здесь — только чистые функции (без базы и без модели): порядок
// историй по костяку (spineOrder), вход шага ИИ assemble, хэш источников, слова семьи, люди главы, пробелы (пустые must).
// Их вызывают и сервер (lib/book/assemble/job.ts), и eval (eval/assembler.ts) — одна и та же сборка.
import { KORYO_GLOSSARY } from "@/content/packs/koryo/glossary";
import { KZ_GLOSSARY } from "@/content/packs/kz/glossary";
import { BLOCKS } from "@/content/questions/blocks";
import { captionFor, spineFor, spineItemsForQuestion, spineOrder, type SpineItem } from "@/content/questions/spine";
import type { AiInput } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";
import { factPeople } from "@/lib/pipeline/entities";
import type { FamilyEntity, LifeBlock, StoryFact } from "@/lib/types";
import { tokens } from "./metrics";

/** Версия правил сборки: меняется, когда код собирает главу иначе при тех же историях (входит в хэш источников). */
export const ASSEMBLE_VERSION = 1;

export interface SourceStory {
  /** stories.id */
  id: string;
  questionId: string | null;
  /** Текст вопроса интервью */
  question: string;
  title: string;
  /** Готовый текст истории (после edit v2) */
  text: string;
  quote: string;
  facts: StoryFact[];
  /** Слова рассказчика: основной ответ, потом ответы на уточнения — эталон «Голоса» */
  answers: string[];
  /** Уточнения «вопрос → ответ» — их видит оценщик связности (как судья в #463) */
  followups: { question: string; answer: string }[];
  createdAt: string;
}

export interface ChapterSource {
  block: LifeBlock;
  storytellerName: string;
  /** narratorGender() — lib/book/narrator.ts */
  gender: "f" | "m" | null;
  /** Культурные пакеты семьи (костяк: must / nice, пакетные пункты) */
  packs: readonly string[];
  stories: SourceStory[];
  /** Словарь семьи (family_entities) — люди и слова; может быть пуст */
  entities: Pick<FamilyEntity, "kind" | "name_ru" | "description">[];
}

export const chapterTitle = (block: LifeBlock) => BLOCKS.find((b) => b.id === block)?.ru ?? block;

/** Порядок историй главы: по костяку (spineOrder), внутри пункта и вне костяка — по времени записи. */
export function orderStories<T extends Pick<SourceStory, "questionId" | "createdAt" | "id">>(stories: readonly T[]): T[] {
  return [...stories].sort(
    (a, b) => spineOrder(a.questionId) - spineOrder(b.questionId) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
  );
}

/** Пункт костяка истории (первый по порядку главы) — для подзаголовка и для поля item во входе модели. */
export function spineItemOf(questionId: string | null, block: LifeBlock): SpineItem | null {
  if (!questionId) return null;
  const items = spineItemsForQuestion(questionId).filter((i) => i.block === block);
  return items[0] ?? null;
}

/** Короткие номера историй для модели: s1, s2… в порядке главы. */
export function shortIds(ordered: readonly Pick<SourceStory, "id">[]): Map<string, string> {
  return new Map(ordered.map((s, i) => [s.id, `s${i + 1}`]));
}

// ---------------- слова семьи ----------------

/** Домашние слова родства: по ним выравниваем называния и берём подпись «Апа» / «Көке» вместо «Мама» / «Папа». */
export const HOME_WORDS = {
  mother: ["апа", "апам", "омани", "мамо", "ана", "анам", "ене"],
  father: ["көке", "көкем", "аппади", "әке", "әкем", "тато"],
  grandmother: ["әже", "әжем", "хальмони", "бабуся", "бабуня"],
  grandfather: ["ата", "атам", "харабади", "харабоджи", "дідусь"],
  other: ["нағашы", "нағашым", "інім", "сіңлім", "қарындасым", "ағай", "аға", "апай", "тәте", "жеңге", "мадабай", "мадами", "адибай", "немере", "немерелер", "шөбере"],
} as const;

const KIN_WORDS: readonly string[] = Object.values(HOME_WORDS).flat();

const stripStar = (s: string) => s.replace(/\*$/, "");
const hasNonRussian = (s: string) => /[әғқңөұүһіїєґ]/i.test(s);

/**
 * Слова, которые в главе должны остаться как в историях (§3.5 «Слова семьи»): слова родства рассказчика, корё мар
 * (глоссарий koryo, раздел koryo), казахские слова (родство и быт глоссария kz — их казахское написание) и слова
 * словаря семьи. Всё — в нижнем регистре.
 */
export function familyVocabulary(src: Pick<ChapterSource, "entities">): string[] {
  const out = new Set<string>(KIN_WORDS);
  for (const t of KORYO_GLOSSARY) if (t.section === "koryo") for (const r of t.ru) out.add(stripStar(r).toLowerCase());
  for (const t of KZ_GLOSSARY) if ((t.section === "kinship" || t.section === "life") && hasNonRussian(t.kk)) out.add(t.kk.toLowerCase());
  for (const e of src.entities) if (e.kind === "word") out.add(e.name_ru.trim().toLowerCase());
  return [...out].filter((w) => w.length >= 3);
}

const lowerTokens = (s: string) => (s.toLowerCase().match(/[\p{L}]+/gu) ?? []) as string[];

/** Основа слова семьи: первые 4 буквы (падежи «апа / апе / апам»), короткие — целиком. */
const stemOf = (w: string) => (w.length <= 4 ? w.slice(0, 3) : w.slice(0, 4));

/** Слова семьи, которые звучат в тексте: основа → как написано (первое вхождение). Многословные («саман үй») — по каждому слову. */
export function familyWordsIn(text: string, vocabulary: readonly string[]): Map<string, string> {
  const vocab = new Map<string, string>();
  for (const v of vocabulary) for (const w of lowerTokens(v)) if (w.length >= 3) vocab.set(stemOf(w), w);
  const found = new Map<string, string>();
  for (const t of lowerTokens(text)) {
    const k = stemOf(t);
    const v = vocab.get(k);
    // слово текста начинается со слова словаря или наоборот («апам» ↔ «апа»), и не длиннее его на окончание
    if (v && !found.has(k) && (t.startsWith(v.slice(0, Math.min(v.length, t.length))) || v.startsWith(t)) && t.length <= v.length + 4) found.set(k, t);
  }
  return found;
}

// ---------------- люди ----------------

const NOT_PEOPLE = new Set(["я", "мы", "семья", "родители", "дети", "внуки"]);

/**
 * Роли, которыми рассказчик называет людей без имени («апа», «көке», «хальмони», «мама»): для правила «≤ 2 новых людей
 * в абзаце» это тоже люди — «Хальмони, харабоджи, родители, потом Валера и Нина» — перечень. Словосочетания — раньше слов.
 */
const ROLE_WORDS: readonly string[] = [
  "нағашы ата", "нағашы апа", "нағашы әже",
  ...HOME_WORDS.mother, ...HOME_WORDS.father, ...HOME_WORDS.grandmother, ...HOME_WORDS.grandfather,
  "мама", "папа", "отец", "мать", "бабушка", "дедушка", "дед", "муж", "жена",
];
const ROLE_BASE: Record<string, string> = { апам: "апа", көкем: "көке", анам: "ана", әкем: "әке", әжем: "әже", атам: "ата", дед: "дедушка", мать: "мама", отец: "папа" };

/**
 * Люди главы для правила «≤ 2 новых людей в абзаце»: люди словаря семьи и facts историй + роли без имени. Один человек —
 * варианты имени (полное имя и его первое слово: «Ахмет Жақсыбекұлы» → ещё «Ахмет») и роль, если она стоит рядом с
 * именем («әже Бибігүл» — один человек, а не два). Роль без имени рядом — отдельный человек.
 */
export function peopleOf(src: Pick<ChapterSource, "stories" | "entities">): string[][] {
  const byKey = new Map<string, string[]>();
  const add = (raw: string) => {
    const name = raw.trim().replace(/\s+/g, " ");
    // «Мама», «Бабушка», «Ұлжан-ене» → имя без роли: роль считается отдельно (ниже), иначе один человек стал бы двумя
    const isRole = (w: string) => KIN_WORDS.includes(w) || ROLE_WORDS.includes(w) || /^(мам|пап|бабушк|дедушк|мать|матер|отец|отц|муж|жен[аеуы]$)/.test(w);
    const parts = name
      .split(/[\s]+/)
      .map((p) => p.split("-").filter((x) => !isRole(x.toLowerCase())).join("-"))
      .filter((p) => /^\p{Lu}/u.test(p) && !isRole(p.toLowerCase()));
    if (!parts.length || NOT_PEOPLE.has(name.toLowerCase())) return;
    const key = tokens(parts[0]!)[0];
    if (!key || key.length < 3) return;
    const aliases = byKey.get(key) ?? [];
    for (const a of [parts.join(" "), parts[0]!]) if (!aliases.includes(a)) aliases.push(a);
    byKey.set(key, aliases);
  };
  for (const e of src.entities) if (e.kind === "person") add(e.name_ru);
  for (const s of src.stories) for (const f of s.facts) for (const p of factPeople(f)) add(p);

  // роли: рядом с именем — тот же человек; иначе — свой
  // «его отец Жақсыбек», «её мать» — родство другого человека, а не роль в рассказе
  const text = src.stories.map((s) => s.text).join("\n").replace(/(?<![\p{L}])(его|её|ее|их|чей|чья)\s+(отец|отца|мать|дед|муж|жена|бабушка|дедушка|мама|папа)(?![\p{L}])/giu, "$1");
  const lower = text.toLowerCase();
  const taken = new Set<string>();
  for (const role of ROLE_WORDS) {
    const base = role.split(" ").map((w) => ROLE_BASE[w] ?? w).join(" ");
    if (taken.has(base)) continue;
    const re = new RegExp(`(?<![\\p{L}])${role.replace(/ /g, "\\s+")}(?![\\p{L}])`, "u");
    if (!re.test(lower)) continue;
    // «ата» внутри «нағашы ата» — не отдельная роль
    if (!role.includes(" ") && [...taken].some((t) => t.includes(" ") && t.split(" ").includes(base)) && !new RegExp(`(?<!нағашы\\s)(?<![\\p{L}])${role}(?![\\p{L}])`, "u").test(lower)) continue;
    taken.add(base);
    // роль рядом с именем известного человека: «әже Бибігүл», «Әже Бибігүл» (первая буква — любая), «Ұлжан-ене»
    const anyCase = role.replace(/ /g, "\\s+").replace(/^\p{L}/u, (c) => `[${c}${c.toUpperCase()}]`);
    const after = new RegExp(`${role.includes(" ") ? "" : "(?<![Нн]ағашы\\s)"}(?<![\\p{L}])${anyCase}\\s+(\\p{Lu}[\\p{L}-]+)`, "gu");
    const before = new RegExp(`(\\p{Lu}[\\p{L}]+)-${role}(?![\\p{L}])`, "gu");
    const key = [...text.matchAll(after), ...text.matchAll(before)].map((m) => tokens(m[1]!)[0]).find((k) => k && byKey.has(k));
    const owner = key ? byKey.get(key) : undefined;
    if (owner) {
      if (!owner.includes(base)) owner.push(base);
    } else byKey.set(`role:${base}`, [base]);
  }
  return [...byKey.values()];
}

// ---------------- вход модели и хэш ----------------

export function assembleInput(src: ChapterSource, retryNote?: string): AiInput<"assemble"> {
  const ordered = orderStories(src.stories);
  const ids = shortIds(ordered);
  const all = ordered.map((s) => s.text).join("\n");
  const words = [...familyWordsIn(all, familyVocabulary(src)).values()].slice(0, 120);
  const people = peopleOf(src).map((a) => a.slice(0, 3).join(" / ")).slice(0, 80);
  return {
    storytellerName: src.storytellerName,
    gender: src.gender,
    block: src.block,
    chapterTitle: chapterTitle(src.block),
    stories: ordered.slice(0, 24).map((s) => {
      const item = spineItemOf(s.questionId, src.block);
      return {
        id: ids.get(s.id)!,
        ...(item ? { item: captionFor(item, src.gender) } : {}),
        question: s.question.slice(0, 400),
        title: s.title.slice(0, 300),
        text: s.text,
        quote: s.quote,
      };
    }),
    ...(words.length ? { familyWords: words } : {}),
    ...(people.length ? { people } : {}),
    ...(retryNote ? { retry_note: retryNote.slice(0, 1200) } : {}),
  };
}

/** Хэш источников главы: те же истории, тексты, костяк и правила → тот же хэш → главу не пересобираем. */
export function sourceHash(src: ChapterSource): string {
  const ordered = orderStories(src.stories);
  return sha256(
    stableStringify({
      v: ASSEMBLE_VERSION,
      block: src.block,
      gender: src.gender,
      name: src.storytellerName,
      packs: [...src.packs].sort(),
      stories: ordered.map((s) => ({ id: s.id, q: s.questionId, title: s.title, text: s.text, quote: s.quote, answers: s.answers, facts: s.facts })),
    }),
  );
}

// ---------------- пробелы ----------------

export interface ChapterGap {
  /** Пункт костяка: R3 */
  item: string;
  title: string;
  /** Вопросы банка, которые его закрывают */
  questions: string[];
}

/**
 * Пробелы главы (§3.4): must-пункты костяка семьи, на вопросы которых нет ни одной готовой истории. Пункты «только
 * мужчинам / женщинам» — по полу рассказчика (пол неизвестен — пункт не считаем пробелом). Уходят в book_chapters.gaps,
 * в /admin/chapters и в интервью (2c).
 */
export function chapterGaps(src: Pick<ChapterSource, "block" | "packs" | "stories" | "gender">): ChapterGap[] {
  const answered = new Set(src.stories.map((s) => (s.questionId ?? "").replace(/-(kz|koryo|ua)$/, "")).filter(Boolean));
  const raw = new Set(src.stories.map((s) => s.questionId ?? ""));
  return spineFor(src.packs, src.block)
    .filter((i) => i.level === "must")
    .filter((i) => !i.when?.gender || i.when.gender === src.gender)
    .filter((i) => !i.questions.some((q) => raw.has(q) || answered.has(q.replace(/-(kz|koryo|ua)$/, ""))))
    .map((i) => ({ item: i.id, title: i.title, questions: [...i.questions] }));
}
