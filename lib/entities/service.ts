// Словарь имён семьи (#104): правка, добавление, объединение записей и замена написания во всех главах.
// Без сервера и базы — хранилище и перевод передаются снаружи (index.ts), тесты подставляют свои.
// #311: у книги RU + KZ (опция `kk`) — ещё казахское написание name_kk: правка семьи → перевод kk этих глав заново.
import type { StoryTextIn } from "@/lib/book/texts";
import { mentionsName, replaceName } from "@/lib/book/names";
import type { BookLang, FamilyEntity, FamilyEntityKind, StoryFact, StoryStatus } from "@/lib/types";
import { canonicalEntity, isAlias, sameSpelling } from "./alias";
import { glossaryKo, hangulizeName, plausibleKo } from "@/lib/pipeline/name-dict";
import { validKo } from "@/lib/pipeline/names";
import { mentionsRu, normName, renameFacts, replaceKo, replaceRu, type ReplaceOptions } from "./replace";
import { spellingEditOf } from "@/lib/spelling/apply";
import type { SpellingEdit } from "@/lib/spelling/match";

/** Глава семьи — то, что словарь читает и правит. Ответы на уточнения сюда не попадают. */
export interface ChapterText {
  id: string;
  status: StoryStatus;
  title: string | null;
  quote: string | null;
  text_ru: string | null;
  title_ko: string | null;
  quote_ko: string | null;
  text_ko: string | null;
  /** #441: факты главы — правка написания меняет имя и в них (иначе древо и шаг edit возвращают старое имя в словарь) */
  facts?: StoryFact[] | null;
  /**
   * Л5b (#1375, флаг book_any_lang): оригинал истории на языке рассказа (kk / ko / en / uk) — колонки text_ru / text_ko у
   * неё пусты, словарь правит этот текст по правилам его языка (lib/book/names.ts). Нет — история по-русски, как раньше.
   */
  original?: StoryTextIn | null;
}

export type ChapterPatch = Partial<Pick<ChapterText, "status" | "title" | "quote" | "text_ru" | "title_ko" | "quote_ko" | "text_ko">> & {
  error?: null;
  facts?: StoryFact[];
};

/** Запись словаря; name_kk — #298 (миграция 20261128140000), в FamilyEntity с #370 (#372). */
export type EntityRow = FamilyEntity;

export type NewEntity = Omit<EntityRow, "id" | "updated_at">;

export interface EntityRepo {
  list(familyId: string): Promise<EntityRow[]>;
  insert(row: NewEntity): Promise<EntityRow>;
  update(id: string, patch: Partial<NewEntity>): Promise<EntityRow>;
  remove(id: string): Promise<void>;
  /** Главы семьи (без ответов на уточнения и отказов) */
  chapters(familyId: string): Promise<ChapterText[]>;
  saveChapter(id: string, patch: ChapterPatch): Promise<void>;
}

export class EntityError extends Error {
  constructor(
    readonly code: "not_found" | "conflict" | "bad_request",
    message: string,
  ) {
    super(message);
    this.name = "EntityError";
  }
}

export interface EntityInput {
  kind?: FamilyEntityKind;
  name_ru?: string;
  name_ko?: string | null;
  /** #311: казахское написание — только у книги RU + KZ (опция kk), иначе не читается и не пишется */
  name_kk?: string | null;
  description?: string | null;
}

/** #311: книга семьи с казахским (RU + KZ, флаг lang_kk) — правится и name_kk. Без опции — как до #311. */
export interface EntityOptions {
  kk?: boolean;
  /**
   * U3 (флаг book_assembler): правка написания переписывает затронутые фразы с сохранением падежа: прежнее написание
   * в косвенном падеже («Посьета», «Товарнике») — не основа нового («Посьет»), и замена строки давала «из Посьет».
   * Без опции — замена как раньше.
   */
  inflect?: boolean;
  /**
   * Флаг name_spelling (чат U): правка написания не переписывает главы и не переводит их заново — сохраняется заменой
   * «было → стало» (deps.recordSpelling), показ глав, рассказов, PDF и сказок применяет её сам. Без опции — как раньше.
   */
  spelling?: boolean;
}

/**
 * U3 (багфикс, без флага): семья поправила русское написание, а корейское не трогала — корейское посчитано от ошибочного
 * варианта («Подпосьет» → 퐛포시). Пересчитываем: топоним или фамилия глоссария — его написание (Посьет → 포시에트),
 * иначе прежнее, если оно похоже на новое имя, иначе транслитерация по правилам. null — оставить как есть.
 */
export function respell(nameRu: string, oldKo: string | null): string | null {
  const gl = glossaryKo(nameRu);
  if (gl) return gl === oldKo ? null : gl;
  if (!oldKo || plausibleKo(nameRu, oldKo)) return null;
  const own = validKo(hangulizeName(nameRu));
  return own && own !== oldKo ? own : null;
}

/** Что изменилось: главы с новым русским текстом ждут перевода; koFix — поправить KR после перевода. */
export interface EntityChange {
  entity: EntityRow | null;
  /** Главы, где поменялся русский текст (заголовок, цитата, текст) — им нужен новый перевод */
  retranslate: string[];
  /** Главы, где поправили только корейское написание (без перевода) */
  koOnly: string[];
  koFix: { from: string; to: string } | null;
  /** Флаг name_spelling: написание сохранено заменой при показе (главы не переписывались) */
  spelled?: boolean;
}

/** Главы, у которых ещё идёт расшифровка или редактура: их текст перезапишет конвейер, не трогаем. */
const BUSY: StoryStatus[] = ["uploaded", "transcribing", "editing", "skipped"];

const MAX = { name: 80, description: 200 };

function clean(s: string | null | undefined, max: number): string | null {
  const v = s == null ? "" : normName(s);
  if (v.length > max) throw new EntityError("bad_request", `Слишком длинно: до ${max} знаков`);
  return v || null;
}

/**
 * #138: у слов корё мар корейское написание — обычное слово (аппади → 아버지, кукси → 국수). Замена по всем главам
 * задела бы и «другого» отца, и цитаты. Поэтому у слов правка KR меняет только словарь: новое написание берёт
 * перевод следующих глав (namesForTranslate), уже готовые корейские тексты не трогаем.
 */
export const KO_REWRITE_KINDS: readonly FamilyEntityKind[] = ["person", "place"];

export function chapterMentions(ch: ChapterText, name: string): boolean {
  if ([ch.title, ch.quote, ch.text_ru].some((t) => mentionsRu(t, name))) return true;
  // Л6a (#1382): у истории на языке рассказа русских колонок нет — имя ищем в оригинале по правилам его языка
  const o = ch.original;
  return Boolean(o && [o.title, o.quote, o.text].some((t) => mentionsName(t, name, o.lang)));
}

export interface EntityServiceDeps {
  repo: EntityRepo;
  /** Отметить, что PDF книги устарел (книгу нужно пересобрать) */
  markBookOutdated(familyId: string): Promise<void>;
  /**
   * #311: удалить переводы главы без колонок (kk, origin ai) — их сделает заново шаг translate. Нужна только книге
   * с kk: триггер stories_stale_translations ловит лишь новый text_ru, а словарь меняет и заголовок / цитату.
   */
  dropTranslations?(storyId: string): Promise<void>;
  /** Флаг name_spelling: сохранить замену «было → стало» для показа (entity — чья правка). Нет — замен нет. */
  recordSpelling?(familyId: string, row: SpellingEdit & { entity_id: string | null; source: "names" | "tree" }): Promise<boolean>;
  /** Р5е (флаг rod_v1): запись from сейчас удалим, её человек — into. «Скрыт от Рода» и просьба «уберите меня» переходят к нему. Нет — ничего. */
  personMerged?(familyId: string, from: string, into: string): Promise<void>;
  /**
   * Л5b (#1375): новый оригинал истории на языке рассказа (правка семьи) — переводы ИИ заново, глава ждёт translate.
   * Нет / false — такие истории словарь не переписывает (как до Л5b).
   */
  saveOriginal?(storyId: string, lang: BookLang, t: { title: string | null; text: string | null; quote: string | null }): Promise<boolean>;
}

type Pair = { from: string; to: string } | null;

/** Л5b: какие написания словаря ищем в оригинале на этом языке (kk — казахское, ko — корейское, всем — основное). */
function nativePairs(lang: BookLang, ru: Pair, ko: Pair, kk: Pair): { from: string; to: string }[] {
  const out: { from: string; to: string }[] = [];
  if (lang === "kk" && kk) out.push(kk);
  if (lang === "ko" && ko) out.push(ko);
  if (ru) out.push(ru);
  return out;
}

export function createEntityService({ repo, markBookOutdated, dropTranslations, recordSpelling, saveOriginal, personMerged }: EntityServiceDeps) {
  async function find(familyId: string, id: string): Promise<{ all: EntityRow[]; entity: EntityRow }> {
    const all = await repo.list(familyId);
    const entity = all.find((e) => e.id === id);
    if (!entity) throw new EntityError("not_found", "Такой записи в словаре нет — обновите страницу");
    return { all, entity };
  }

  /**
   * Имя свободно? Псевдоним этой же записи (#412: семья возвращает прежнее написание) — свободно, его вернём
   * вызывающему, чтобы удалить; псевдоним другой записи — «это прежнее написание …».
   */
  function assertFree(all: EntityRow[], name: string, except: string[] = []): EntityRow | null {
    const clash = all.find((e) => !except.includes(e.id) && e.name_ru.toLowerCase() === name.toLowerCase());
    if (!clash) return null;
    if (isAlias(clash)) {
      const main = canonicalEntity(all, clash);
      if (except.includes(main.id)) return clash;
      throw new EntityError("conflict", `«${clash.name_ru}» — прежнее написание «${main.name_ru}». Исправьте ту запись`);
    }
    throw new EntityError("conflict", `«${clash.name_ru}» уже есть в словаре — объедините записи`);
  }

  /**
   * #412: прежнее написание остаётся скрытым псевдонимом главной записи (same_as) — новые извлечения того же человека
   * (древо из facts, шаг edit при пересборке) сливаются в главную запись, а не возвращаются строкой. Тот же регистр / ё —
   * не нужен. Сбой (уникальность имени) правку не роняет.
   */
  async function keepAlias(main: EntityRow, old: Pick<EntityRow, "name_ru">) {
    if (sameSpelling(old.name_ru, main.name_ru)) return;
    try {
      await repo.insert({
        family_id: main.family_id,
        kind: main.kind,
        name_ru: old.name_ru,
        name_ko: null,
        description: null,
        story_ids: [],
        source: "auto",
        same_as: main.id,
      });
    } catch (e) {
      console.warn(`[entities] прежнее написание «${old.name_ru}»:`, (e as Error).message);
    }
  }

  /**
   * Заменить написание во всех главах: RU from → to (затем новый перевод), KR koFrom → koTo в главах,
   * где русский не менялся. Возвращает id глав для перевода и только-KR.
   * #441: то же русское написание меняется и в facts главы — той же записью; поменялись только facts — перевод, статус
   * главы и книга не трогаются (на экране и в PDF facts не видны, их читают древо и словарь).
   */
  async function rewrite(
    familyId: string,
    ru: { from: string; to: string } | null,
    ko: { from: string; to: string } | null,
    how: ReplaceOptions = {},
    kk: Pair = null,
  ): Promise<{ retranslate: string[]; koOnly: string[]; mentioned: string[] }> {
    const retranslate: string[] = [];
    const koOnly: string[] = [];
    const mentioned: string[] = [];
    for (const ch of await repo.chapters(familyId)) {
      if (BUSY.includes(ch.status)) continue;
      if (ch.original) {
        // Л5b (#1375): история на языке рассказа — имя во всех формах по правилам её языка, затем переводы заново
        if (await rewriteNative(ch, ch.original, nativePairs(ch.original.lang, ru, ko, kk), ru, how)) retranslate.push(ch.id);
        if (ru && [ch.original.title, ch.original.quote, ch.original.text].some((t) => mentionsName(t, ru.to, ch.original!.lang))) mentioned.push(ch.id);
        continue;
      }
      const after = { title: ch.title, quote: ch.quote, text_ru: ch.text_ru };
      let changed = 0;
      if (ru) {
        for (const k of ["title", "quote", "text_ru"] as const) {
          const r = replaceRu(after[k], ru.from, ru.to, how);
          if (r.count > 0) {
            after[k] = r.text;
            changed += r.count;
          }
        }
      }
      const renamed = ru ? renameFacts(ch.facts, ru.from, ru.to, how) : null;
      const facts = renamed && renamed.count > 0 ? { facts: renamed.facts } : null;
      let factsSaved = false;
      if (changed > 0) {
        // Русский поменялся → старый перевод неверен: очищаем KR, следующий шаг по данным — translate (как в правке главы).
        await repo.saveChapter(ch.id, { ...after, ...facts, title_ko: null, quote_ko: null, text_ko: null, status: "translating", error: null });
        factsSaved = true;
        retranslate.push(ch.id);
      } else if (ko) {
        const kr = { title_ko: ch.title_ko, quote_ko: ch.quote_ko, text_ko: ch.text_ko };
        let n = 0;
        for (const k of ["title_ko", "quote_ko", "text_ko"] as const) {
          const r = replaceKo(kr[k], ko.from, ko.to);
          if (r.count > 0) {
            kr[k] = r.text;
            n += r.count;
          }
        }
        if (n > 0) {
          await repo.saveChapter(ch.id, { ...kr, ...facts });
          factsSaved = true;
          koOnly.push(ch.id);
        }
      }
      // #441: в тексте главы старого написания уже нет (правка до #441), а в facts осталось — меняем только facts
      if (facts && !factsSaved) await repo.saveChapter(ch.id, facts);
      if (ru && chapterMentions({ ...ch, ...after }, ru.to)) mentioned.push(ch.id);
    }
    if (retranslate.length + koOnly.length > 0) await markBookOutdated(familyId);
    return { retranslate, koOnly, mentioned };
  }

  /** Л5b: заменить написания в оригинале истории на языке рассказа; true — текст поменялся (глава ждёт перевода). */
  async function rewriteNative(ch: ChapterText, orig: StoryTextIn, pairs: readonly { from: string; to: string }[], ru: Pair, how: ReplaceOptions): Promise<boolean> {
    const after = { title: orig.title, quote: orig.quote, text: orig.text };
    let n = 0;
    for (const p of pairs) {
      for (const k of ["title", "quote", "text"] as const) {
        const r = replaceName(after[k], p.from, p.to, orig.lang);
        if (r.count > 0) {
          after[k] = r.text;
          n += r.count;
        }
      }
    }
    const renamed = ru ? renameFacts(ch.facts, ru.from, ru.to, how) : null;
    if (renamed && renamed.count > 0) await repo.saveChapter(ch.id, { facts: renamed.facts });
    if (n === 0 || !saveOriginal) return false;
    return saveOriginal(ch.id, orig.lang, after);
  }

  /** #311: переводы kk этих глав устарели — удалить (переведёт заново шаг translate). Сбой — не страшно. */
  async function dropKk(ids: readonly string[]) {
    if (!dropTranslations) return;
    for (const id of ids) {
      try {
        await dropTranslations(id);
      } catch (e) {
        console.warn(`[entities] перевод kk ${id.slice(0, 8)}:`, (e as Error).message);
      }
    }
  }

  /**
   * #311: семья поправила казахское написание человека / места → главы с этим именем (кроме уже ушедших на перевод)
   * переводим на казахский заново: старый перевод удаляем, глава ждёт шага translate (вход — словарь, правка семьи первая).
   */
  async function redoKk(familyId: string, nameRu: string, skip: readonly string[]): Promise<string[]> {
    const ids: string[] = [];
    for (const ch of await repo.chapters(familyId)) {
      if (BUSY.includes(ch.status) || skip.includes(ch.id) || !ch.text_ru || !chapterMentions(ch, nameRu)) continue;
      ids.push(ch.id);
    }
    await dropKk(ids);
    for (const id of ids) await repo.saveChapter(id, { status: "translating", error: null });
    if (ids.length > 0) await markBookOutdated(familyId);
    return ids;
  }

  /**
   * Флаг name_spelling: правка без переписывания глав — замены при показе. Главы, где прежнее написание встречается,
   * только читаем (story_ids записи). Казахское написание (#311) — такая же замена кириллицей (её применяет и текст kk).
   */
  async function spell(
    familyId: string,
    entityId: string,
    kind: FamilyEntityKind,
    before: { name_ru: string; name_ko: string | null; name_kk?: string | null },
    after: { name_ru: string; name_ko: string | null; name_kk?: string | null },
  ): Promise<{ mentioned: string[]; recorded: boolean }> {
    const edits: SpellingEdit[] = [];
    const main = spellingEditOf(kind, before, after);
    if (main) edits.push(main);
    if (before.name_kk && after.name_kk && KO_REWRITE_KINDS.includes(kind)) {
      const kk = spellingEditOf(kind, { name_ru: before.name_kk }, { name_ru: after.name_kk });
      if (kk?.from_ru && kk.to_ru && kk.from_ru !== main?.from_ru) edits.push({ from_ru: kk.from_ru, to_ru: kk.to_ru });
    }
    let recorded = false;
    for (const e of edits) if (await recordSpelling?.(familyId, { ...e, entity_id: entityId, source: "names" })) recorded = true;
    // Л6a (#1382): прежнее казахское и корейское написание ищем и в оригиналах на языке рассказа
    const froms = [main?.from_ru, ...edits.slice(1).map((e) => e.from_ru), main?.from_ko].filter((x): x is string => Boolean(x));
    if (!main?.from_ru && !froms.length) return { mentioned: [], recorded };
    const native = (ch: ChapterText, f: string) => f !== main?.from_ru && Boolean(ch.original && [ch.original.title, ch.original.quote, ch.original.text].some((t) => mentionsName(t, f, ch.original!.lang)));
    const mentioned = (await repo.chapters(familyId))
      .filter((ch) => !BUSY.includes(ch.status) && froms.some((f) => (f === main?.from_ru ? chapterMentions(ch, f) : native(ch, f))))
      .map((ch) => ch.id);
    return { mentioned, recorded };
  }

  return {
    /** Словарь семьи: группы по видам, внутри — по алфавиту. */
    async list(familyId: string): Promise<EntityRow[]> {
      const order: Record<FamilyEntityKind, number> = { person: 0, place: 1, word: 2 };
      // #412: прежние написания (псевдонимы) семья не видит — они только для автоматики
      return (await repo.list(familyId)).filter((e) => !isAlias(e)).sort((a, b) => order[a.kind] - order[b.kind] || a.name_ru.localeCompare(b.name_ru, "ru"));
    },

    async chapters(familyId: string): Promise<ChapterText[]> {
      return repo.chapters(familyId);
    },

    /** Добавить вручную. Главы, где имя уже встречается, находятся сами. */
    async add(familyId: string, input: EntityInput, opts: EntityOptions = {}): Promise<EntityChange> {
      const name_ru = clean(input.name_ru, MAX.name);
      if (!name_ru) throw new EntityError("bad_request", "Впишите, как это пишется по-русски");
      const all = await repo.list(familyId);
      if (assertFree(all, name_ru)) throw new EntityError("conflict", `«${name_ru}» уже есть в словаре`);
      const chapters = await repo.chapters(familyId);
      const entity = await repo.insert({
        family_id: familyId,
        kind: input.kind ?? "person",
        name_ru,
        name_ko: clean(input.name_ko, MAX.name),
        ...(opts.kk && input.name_kk !== undefined ? { name_kk: clean(input.name_kk, MAX.name) } : {}),
        description: clean(input.description, MAX.description),
        story_ids: chapters.filter((c) => chapterMentions(c, name_ru)).map((c) => c.id),
        source: "family",
      });
      return { entity, retranslate: [], koOnly: [], koFix: null };
    },

    /**
     * Правка записи: новое написание RU — замена во всех главах и новый перевод этих глав;
     * новое KR — замена в корейском тексте (и после перевода). Запись становится source='family'.
     */
    async edit(familyId: string, id: string, input: EntityInput, opts: EntityOptions = {}): Promise<EntityChange> {
      const { all, entity } = await find(familyId, id);
      if (isAlias(entity)) throw new EntityError("not_found", "Такой записи в словаре нет — обновите страницу");
      const name_ru = input.name_ru === undefined ? entity.name_ru : clean(input.name_ru, MAX.name);
      if (!name_ru) throw new EntityError("bad_request", "Впишите, как это пишется по-русски");
      let name_ko = input.name_ko === undefined ? entity.name_ko : clean(input.name_ko, MAX.name);
      // U3: русское поправили, корейское семья не меняла (не прислала или прислала прежнее) и раньше не правила (запись
      // автоматики: написание выучено переводом от прежнего варианта) — пересчитать от нового
      if (name_ru !== entity.name_ru && name_ko === entity.name_ko && entity.source !== "family" && KO_REWRITE_KINDS.includes(input.kind ?? entity.kind)) {
        name_ko = respell(name_ru, entity.name_ko) ?? name_ko;
      }
      const description = input.description === undefined ? entity.description : clean(input.description, MAX.description);
      // #412: вернули прежнее написание — его псевдоним больше не нужен (и мешал бы уникальности имени)
      const back = name_ru.toLowerCase() !== entity.name_ru.toLowerCase() ? assertFree(all, name_ru, [id]) : null;
      if (back) {
        await personMerged?.(familyId, back.id, id);
        await repo.remove(back.id);
      }

      const ru = name_ru !== entity.name_ru ? { from: entity.name_ru, to: name_ru } : null;
      const koText = KO_REWRITE_KINDS.includes(input.kind ?? entity.kind) && KO_REWRITE_KINDS.includes(entity.kind);
      const ko = koText && entity.name_ko && name_ko && entity.name_ko !== name_ko ? { from: entity.name_ko, to: name_ko } : null;

      if (opts.spelling) {
        // флаг name_spelling: главы не переписываем и не переводим — замена при показе
        const name_kk = opts.kk ? (input.name_kk === undefined ? (entity.name_kk ?? null) : clean(input.name_kk, MAX.name)) : undefined;
        const kind = input.kind ?? entity.kind;
        const { mentioned, recorded } = await spell(familyId, id, kind, entity, { name_ru, name_ko, ...(name_kk !== undefined ? { name_kk } : {}) });
        const updated = await repo.update(id, {
          kind,
          name_ru,
          name_ko,
          ...(opts.kk && input.name_kk !== undefined ? { name_kk } : {}),
          description,
          source: "family",
          story_ids: [...new Set([...entity.story_ids, ...mentioned])],
        });
        if (ru) await keepAlias(updated, entity);
        return { entity: updated, retranslate: [], koOnly: [], koFix: null, ...(recorded ? { spelled: true } : {}) };
      }

      // Л5b (#1375): казахское написание — и в оригиналах историй на казахском (у книги с kk)
      const kkNew = opts.kk && input.name_kk !== undefined ? clean(input.name_kk, MAX.name) : null;
      const kkPair = kkNew && entity.name_kk && kkNew !== entity.name_kk && KO_REWRITE_KINDS.includes(input.kind ?? entity.kind) ? { from: entity.name_kk, to: kkNew } : null;
      const { retranslate, koOnly, mentioned } = await rewrite(familyId, ru, ko, { inflect: Boolean(opts.inflect) }, kkPair);

      // #311: книга RU + KZ — казахское написание (только люди и места: их берёт вход перевода kk)
      const kkPatch: Partial<NewEntity> = {};
      if (opts.kk) {
        await dropKk(retranslate);
        const name_kk = input.name_kk === undefined ? (entity.name_kk ?? null) : clean(input.name_kk, MAX.name);
        if (input.name_kk !== undefined) kkPatch.name_kk = name_kk;
        if (name_kk && name_kk !== (entity.name_kk ?? null) && KO_REWRITE_KINDS.includes(input.kind ?? entity.kind)) {
          retranslate.push(...(await redoKk(familyId, name_ru, retranslate)));
        }
      }

      const updated = await repo.update(id, {
        kind: input.kind ?? entity.kind,
        name_ru,
        name_ko,
        ...kkPatch,
        description,
        source: "family",
        story_ids: [...new Set([...entity.story_ids, ...mentioned])],
      });
      if (ru) await keepAlias(updated, entity);
      return { entity: updated, retranslate, koOnly, koFix: ko };
    },

    /**
     * #414 п. 6 (флаг family_review): «Имя верное» — семья подтвердила запись без правки. Та же метка, что у правки
     * (source='family', «✓ проверено семьёй»): автоматика её больше не меняет, перевод берёт её первой. Главы не трогаем.
     */
    async confirm(familyId: string, id: string): Promise<EntityRow> {
      const { entity } = await find(familyId, id);
      if (isAlias(entity)) throw new EntityError("not_found", "Такой записи в словаре нет — обновите страницу");
      if (entity.source === "family") return entity;
      return repo.update(id, { source: "family" });
    },

    /** Объединить: from — лишняя запись («Вова»), into — остаётся («Володя»). */
    async merge(familyId: string, fromId: string, intoId: string, opts: EntityOptions = {}): Promise<EntityChange> {
      if (fromId === intoId) throw new EntityError("bad_request", "Выберите другую запись");
      const { all, entity: from } = await find(familyId, fromId);
      const into = all.find((e) => e.id === intoId);
      if (!into || isAlias(into) || isAlias(from)) throw new EntityError("not_found", "Такой записи в словаре нет — обновите страницу");

      const ru = from.name_ru !== into.name_ru ? { from: from.name_ru, to: into.name_ru } : null;
      const koTo = into.name_ko ?? from.name_ko;
      const koText = KO_REWRITE_KINDS.includes(from.kind) && KO_REWRITE_KINDS.includes(into.kind);
      const ko = koText && from.name_ko && koTo && from.name_ko !== koTo ? { from: from.name_ko, to: koTo } : null;
      // флаг name_spelling: «Это тот же…» — замена при показе, главы не переписываем и не переводим
      const layer = opts.spelling ? await spell(familyId, into.id, into.kind, from, { name_ru: into.name_ru, name_ko: koTo }) : null;
      const spelled = Boolean(layer?.recorded);
      const { retranslate, koOnly, mentioned } = layer ? { retranslate: [] as string[], koOnly: [] as string[], mentioned: layer.mentioned } : await rewrite(familyId, ru, ko, { inflect: Boolean(opts.inflect) });
      if (opts.kk) await dropKk(retranslate); // #311: перевод kk этих глав — заново

      // #412: «Вова» → «Володя» — «Вова» остаётся псевдонимом «Володи» (same_as, без глав): новые «Вовы» из глав сольются
      // в «Володю». Тот же регистр («Вова» = «вова») — удаляем, как раньше: сначала, чтобы уникальность имени не мешала.
      const alias = !sameSpelling(from.name_ru, into.name_ru);
      if (alias) {
        await repo.update(from.id, { same_as: into.id, source: "auto", story_ids: [], description: null, name_ko: null, ...(opts.kk ? { name_kk: null } : {}) });
      } else {
        await personMerged?.(familyId, from.id, into.id);
        await repo.remove(from.id);
      }
      const entity = await repo.update(into.id, {
        name_ko: koTo,
        ...(opts.kk ? { name_kk: into.name_kk ?? from.name_kk ?? null } : {}),
        description: into.description ?? from.description,
        source: "family",
        story_ids: [...new Set([...into.story_ids, ...from.story_ids, ...mentioned])],
      });
      if (layer) return { entity, retranslate, koOnly, koFix: null, ...(spelled ? { spelled: true } : {}) };
      return { entity, retranslate, koOnly, koFix: ko };
    },

    /**
     * После перевода главы поправить корейское написание (переводчик мог снова написать старое).
     * Вызывается для каждой главы из retranslate, когда её перевод готов.
     */
    async fixKorean(familyId: string, storyId: string, koFix: { from: string; to: string }): Promise<boolean> {
      const ch = (await repo.chapters(familyId)).find((c) => c.id === storyId);
      if (!ch) return false;
      const kr = { title_ko: ch.title_ko, quote_ko: ch.quote_ko, text_ko: ch.text_ko };
      let n = 0;
      for (const k of ["title_ko", "quote_ko", "text_ko"] as const) {
        const r = replaceKo(kr[k], koFix.from, koFix.to);
        if (r.count > 0) {
          kr[k] = r.text;
          n += r.count;
        }
      }
      if (n > 0) await repo.saveChapter(storyId, kr);
      return n > 0;
    },
  };
}

export type EntityService = ReturnType<typeof createEntityService>;
