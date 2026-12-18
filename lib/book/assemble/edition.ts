// В1b (#1493, флаг book_editions): сборщик и книга по профилю версии (content/editions.ts, В1a). Чистые функции, без базы.
//
// Глава книги по профилю = один или несколько разделов карты жизни. Строки book_chapters остаются по разделам: глава из
// нескольких разделов (Короткая: «Детство и юность», «Работа и семья», «Что пережили и что храним») собирается ОДНИМ
// заходом в строку своего первого раздела («головы»), из рассказов всех своих разделов — хронология и связки внутри неё
// общие (orderStories по годам, костяк — вторым ключом). Остальные разделы такой главы своих строк не получают.
//
//   • Нет версии (семья до флага, флаг выключен) и Стандарт / Полная (глава = раздел) — группа из одного раздела: источник,
//     хэш и вход ИИ те же байт в байт, пересборки нет.
//   • Апгрейд Короткая → Стандарт: у «головы» источник становится уже (только её раздел) — хэш другой, глава пересобирается;
//     у разделов, которые были в составе, — первая сборка. «Корни» и «Слова внукам» не меняются — ни одного вызова ИИ.
//     Ручные правки семьи (Л2b-1) объединённой главы раскладываются по новым главам (splitManual): абзац помнит свой раздел
//     (scores.edition.paras при сборке), правка уходит в главу своего раздела и сверяется там по хэшу абзаца, как обычно.
import { EDITION_PROFILES, profileOf, type Edition, type EditionChapter, type EditionProfile, type EditionText } from "@/content/editions";
import { LIFE_BLOCKS, type BookLang, type LifeBlock } from "@/lib/types";
import type { ManualEdit } from "./manual";

export type { Edition, EditionProfile };

/** Состав главы для сборки: «голова» (строка book_chapters) и разделы главы по порядку; title — у глав из нескольких разделов. */
export interface AssemblyGroup {
  head: LifeBlock;
  blocks: LifeBlock[];
  /** Название главы профиля на языках интерфейса — только у главы из нескольких разделов (у остальных — название раздела) */
  title?: EditionText;
}

const single = (block: LifeBlock): AssemblyGroup => ({ head: block, blocks: [block] });

/** Глава профиля, в которую входит раздел; профиля нет (legacy) — раздел сам по себе. */
export function groupOf(profile: EditionProfile | null | undefined, block: LifeBlock): AssemblyGroup {
  const c = profile?.chapters.find((x) => x.blocks.includes(block));
  if (!c || c.blocks.length < 2) return single(block);
  return { head: c.blocks[0]!, blocks: [...c.blocks], title: c.title };
}

/** Раздел входит в главу другого раздела (не «голова»): своей строки главы у него нет, его рассказы — в главе «головы». */
export const isFolded = (profile: EditionProfile | null | undefined, block: LifeBlock): boolean => groupOf(profile, block).head !== block;

/** «Голова» главы раздела — строка book_chapters, куда собирается глава. */
export const headOf = (profile: EditionProfile | null | undefined, block: LifeBlock): LifeBlock => groupOf(profile, block).head;

/** Главы книги по порядку (legacy — восемь разделов). */
export function bookGroups(profile: EditionProfile | null | undefined): AssemblyGroup[] {
  if (!profile) return LIFE_BLOCKS.map(single);
  return profile.chapters.map((c: EditionChapter) => (c.blocks.length > 1 ? { head: c.blocks[0]!, blocks: [...c.blocks], title: c.title } : single(c.blocks[0]!)));
}

/** Сколько глав в книге версии: Короткая — 5, Стандарт и Полная — 8; без версии — 8 (как сейчас). */
export const chapterCount = (profile: EditionProfile | null | undefined): number => bookGroups(profile).length;

/** Названия глав из нескольких разделов по «голове» — для PDF и страницы книги. Нет таких глав — пусто (книга как сейчас). */
export function mergedTitles(profile: EditionProfile | null | undefined): Partial<Record<LifeBlock, EditionText>> {
  const out: Partial<Record<LifeBlock, EditionText>> = {};
  for (const g of bookGroups(profile)) if (g.title) out[g.head] = g.title;
  return out;
}

/** Название главы на языке книги; не объединённая — null (берётся название раздела, как сейчас). */
export function mergedTitle(profile: EditionProfile | null | undefined, block: LifeBlock, lang: BookLang): string | null {
  const g = groupOf(profile, block);
  return g.title && g.head === block ? g.title[lang] : null;
}

/** Раздел истории в книге версии: раздел, вошедший в главу другого раздела, печатается в главе «головы». */
export function foldBlock<T extends { block: LifeBlock | null }>(profile: EditionProfile | null | undefined, story: T): T {
  if (!profile || !story.block) return story;
  const head = headOf(profile, story.block);
  return head === story.block ? story : { ...story, block: head };
}

// ── отметка состава в строке главы ──

/** scores.edition главной строки главы из нескольких разделов: её разделы и раздел каждого абзаца (для splitManual). */
export interface StoredEdition {
  blocks: LifeBlock[];
  /** Раздел каждого абзаца текста главы (по chapterParas) — по рассказу, из которого абзац */
  paras: LifeBlock[];
}

export function readStoredEdition(scores: unknown): StoredEdition | null {
  const e = (scores as { edition?: Partial<StoredEdition> } | null)?.edition;
  if (!e || !Array.isArray(e.blocks) || !Array.isArray(e.paras)) return null;
  const ok = (x: unknown): x is LifeBlock => typeof x === "string" && (LIFE_BLOCKS as readonly string[]).includes(x);
  if (!e.blocks.every(ok) || !e.paras.every(ok)) return null;
  return { blocks: [...e.blocks], paras: [...e.paras] };
}

/**
 * Раздел каждого абзаца главы: по первому рассказу абзаца (его раздел — storyBlock), без рассказа — раздел предыдущего
 * абзаца (первый — «голова»).
 */
export function paragraphBlocks(paragraphs: readonly { stories: readonly string[] }[], storyBlock: ReadonlyMap<string, LifeBlock>, head: LifeBlock): LifeBlock[] {
  const out: LifeBlock[] = [];
  for (const p of paragraphs) {
    const b = p.stories.map((id) => storyBlock.get(id)).find((x): x is LifeBlock => Boolean(x));
    out.push(b ?? out.at(-1) ?? head);
  }
  return out;
}

/**
 * Глава собрана по другому составу разделов, чем сейчас требует версия (апгрейд разделил объединённую главу): показывать её
 * нельзя — в ней чужие рассказы; читатель видит рассказы, пока сборщик не пересоберёт. Строка без отметки — глава одного
 * раздела (как всегда): годна, если и сейчас глава — один раздел.
 */
export function rowFitsGroup(scores: unknown, group: Pick<AssemblyGroup, "blocks">): boolean {
  const stored = readStoredEdition(scores)?.blocks ?? null;
  if (!stored) return group.blocks.length === 1;
  return stored.length === group.blocks.length && stored.every((b, i) => b === group.blocks[i]);
}

/**
 * Апгрейд разделил главу: правки семьи строки «головы» (по одному языку) — по главам их разделов. Номер абзаца — среди
 * абзацев своего раздела в прежней главе; хэш абзаца оригинала остаётся прежним: новая сборка того же рассказа обычно
 * меняет абзац — правка встанет на своё место по номеру с флажком «проверьте» (manual.ts placeOf), не потеряется.
 * Нет отметки состава (paras) — всё остаётся у «головы».
 */
export function splitManual(edits: readonly ManualEdit[], paras: readonly LifeBlock[] | null | undefined, head: LifeBlock): Map<LifeBlock, ManualEdit[]> {
  const out = new Map<LifeBlock, ManualEdit[]>();
  const push = (b: LifeBlock, e: ManualEdit) => out.set(b, [...(out.get(b) ?? []), e]);
  if (!paras?.length) {
    if (edits.length) out.set(head, [...edits]);
    return out;
  }
  for (const e of edits) {
    const block = paras[Math.min(e.paragraph, paras.length - 1)] ?? head;
    const paragraph = paras.slice(0, e.paragraph).filter((b) => b === block).length;
    push(block, { ...e, paragraph });
  }
  return out;
}

// ── пороги и допы по версии ──

// Порог «мало для главы» (#530, thinChapter) и длина главы (§3.5) считаются по главе профиля целиком: у главы из двух
// разделов — по рассказам обоих (в «русских словах», Л11b — ruWords по языку оригинала). Сами числа ОТК прежние; плотнее
// для Короткой — В2c (lib/otk, по eval). Проверки фактов не зависят от версии вовсе.

/** Допы уровня книги версии (content/editions.ts extras); без версии — все, как сейчас. */
export function extrasOf(edition: Edition | null | undefined): { tree: boolean; nakaz: boolean; words: boolean; recipe: boolean; decisions: boolean } {
  const p = profileOf(edition);
  if (!p) return { tree: true, nakaz: true, words: true, recipe: true, decisions: true };
  const has = (x: (typeof p.extras)[number]) => p.extras.includes(x);
  return { tree: has("tree"), nakaz: has("nakaz"), words: has("family_words"), recipe: has("recipe"), decisions: has("decisions") };
}

/** Есть ли у версии главы из нескольких разделов (только тогда книге нужно что-то менять в составе). */
export const hasMerged = (profile: EditionProfile | null | undefined): boolean => Boolean(profile?.chapters.some((c) => c.blocks.length > 1));

/** Для тестов и eval: профиль по версии (тот же, что content/editions.ts). */
export const profileFor = (edition: Edition | null | undefined): EditionProfile | null => (edition ? EDITION_PROFILES[edition] : null);

/**
 * Строки главы раздела-«головы» (все языки) собраны тем составом разделов, что требует версия: у главы из нескольких разделов
 * отметку состава несёт главная строка (у переводов её нет); у главы одного раздела — ни одна строка не собрана главой из
 * нескольких разделов.
 */
function rowsFit(rows: readonly { scores?: unknown }[], group: Pick<AssemblyGroup, "blocks">): boolean {
  const marks = rows.map((r) => readStoredEdition(r.scores)).filter((m): m is StoredEdition => Boolean(m));
  const same = (m: StoredEdition) => m.blocks.length === group.blocks.length && m.blocks.every((b, i) => b === group.blocks[i]);
  return group.blocks.length > 1 ? marks.some(same) : !marks.some((m) => m.blocks.length > 1);
}

/**
 * Главы, собранные по другому составу разделов, чем требует версия сейчас (оплата версии или апгрейда), — «головы» на
 * пересборку. rows — строки глав рассказчика всех языков (раздел и scores). Нет версии — пусто (у семей без версии ничего не
 * меняется).
 *   • глава версии из нескольких разделов: строки «головы» есть, а ни одна не собрана этим составом — собрать;
 *   • глава одного раздела: строка «головы» собрана главой из нескольких разделов (апгрейд разделил главу) — собрать заново
 *     (её заход разложит правки семьи и разбудит вышедшие разделы).
 */
export function staleHeads(rows: readonly { block: LifeBlock; scores?: unknown }[], profile: EditionProfile | null | undefined): LifeBlock[] {
  if (!profile) return [];
  return bookGroups(profile)
    .filter((g) => {
      const mine = rows.filter((r) => r.block === g.head);
      return mine.length > 0 && !rowsFit(mine, g);
    })
    .map((g) => g.head);
}

/**
 * Строки глав для книги версии: без разделов, вошедших в главу другого раздела, и без глав, собранных другим составом (апгрейд
 * ещё не пересобрал главу; глава из нескольких разделов ещё не собрана) — такой раздел печатается рассказами, ни один рассказ
 * не теряется. Нет версии — строки как есть (байт в байт).
 */
export function editionRows<R extends { storyteller_id: string; block: LifeBlock; scores?: unknown }>(rows: readonly R[], profile: EditionProfile | null | undefined): R[] {
  if (!profile) return [...rows];
  const fits = new Map<string, boolean>();
  const fit = (r: R) => {
    const k = `${r.storyteller_id}|${r.block}`;
    if (!fits.has(k)) {
      const g = groupOf(profile, r.block);
      fits.set(k, g.head === r.block && rowsFit(rows.filter((x) => x.storyteller_id === r.storyteller_id && x.block === r.block), g));
    }
    return fits.get(k)!;
  };
  return rows.filter(fit);
}

/**
 * Уровень книги версии: в Короткой нет «Слов нашей семьи», «Рецепта» и «Решений» (content/editions.ts extras).
 * В3a (решение Данила 18.12, вечер): «Неясные места» Короткой скрыты от семьи, но видны админам — `admin: true` их оставляет
 * (/admin/chapters); остальное, что скрыто версией, скрыто и там.
 */
export function editionLevel<L extends { conflicts: unknown[]; words: { words: unknown[]; missing: unknown[] }; behest: unknown[]; behestLines: unknown[]; recipes: unknown[]; profile: unknown[]; unclear: unknown[] }>(
  level: L,
  edition: Edition | null | undefined,
  opts: { admin?: boolean } = {},
): L {
  const x = extrasOf(edition);
  return {
    ...level,
    ...(x.words ? {} : { words: { ...level.words, words: [], missing: [] } }),
    ...(x.nakaz ? {} : { behest: [], behestLines: [] }),
    ...(x.recipe ? {} : { recipes: [] }),
    ...(x.decisions ? {} : { conflicts: [], profile: [], ...(opts.admin ? {} : { unclear: [] }) }),
  };
}
