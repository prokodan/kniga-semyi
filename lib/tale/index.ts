import "server-only";
// Сказка для внуков (I8): готовые главы семьи → ai.run("tale") → ai.run("illustrate") × 3–4 в одном стиле.
// Строка в extras (type = 'tale'): data = { title, pages[{ text, illustrationPrompt }], … }.
// Картинки — bucket illustrations: <familyId>/<extraId>/p<i>-<время>.<ext>. Каждая страница пишет свой файл,
// поэтому параллельные картинки не перетирают друг друга в jsonb. Без Supabase — память процесса (data:-ссылки).
// #466 (флаги little_story / tales_v2): общая база сказок v2 — внуки из древа, только имена, «бабушка / дедушка» по полу,
// финал можно выключить, карточка внешности героев в каждом промпте картинки, текст на всех языках книги (картинки общие),
// PDF со сказочными шрифтами (lib/book/pdf/tale*.tsx). 2C-4: сказки 1.0 больше нет — база у обоих продуктов всегда.
// Два продукта (TALES §3, #470 #474 #475): kind little — «История семьи для самых маленьких» (строка extras
// type = 'tale', та же, что у прежней сказки 1.0), kind tale2 — «Сказка 2.0» (флаг tales_v2; своя строка type = 'tale2',
// шаг tale_v2, ~10 страниц, мораль, обложка-иллюстрация, порог открытия). У обеих с флагом: явные поля входа (внуки, пол,
// финал, внешность), картинки — портрет на всю страницу (JPEG, качество medium — только у двух новых продуктов), общие для
// всех языков книги. #532: две страницы (/extras/<токен>/little-story и /tale2); «История» — подарок, когда книга записана
// целиком (lib/book/complete.ts); «Сказка 2.0» — пишется только после демо-покупки (до неё ни одного вызова ИИ); у обеих
// одна перегенерация «Написать заново» (текст + картинки, счётчик — tale_access), отдельного «Перерисовать» нет.
import { familySpeller, grandchildrenChanged, NO_SPELLING, spellStory, spellStoryText, spellTaleText, spellTaleView, type Speller } from "@/lib/spelling";
import { FIXTURE_STORAGE_PREFIX } from "@/fixtures/sample/family";
import { FIXTURE_TALE_ART } from "@/fixtures/sample/tale-art";
import { portraitArt, TALE_COVER_PORTRAIT } from "@/fixtures/tale/art-portrait";
import { ai, AiUnavailableError } from "@/lib/ai";
import { completionLeftText, sectionName } from "@/lib/book/complete";
import type { Locale } from "@/lib/i18n/locales";
import { translate, type Key, type Vars } from "@/lib/i18n/translate";
import { loadBookCompletion } from "@/lib/book/complete-db";
import { TALE2_EXTRA_KZT } from "@/lib/payments";
import { BUCKETS } from "@/lib/db";
import { taleDb } from "@/lib/db/tale";
import { bookRepoOrNull } from "@/lib/db/book";
import { withNativeTexts } from "@/lib/book/texts";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { getBytes } from "@/lib/db/storage";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { narratorGender, type NarratorGender } from "@/lib/book/narrator";
import { flagFor } from "@/lib/source-flag";
import { type SourceCtx } from "@/lib/source-rules";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { bookLangFlags } from "@/lib/pipeline/book-langs";
import { loadTree } from "@/lib/tree";
import { isTranslatePair, translateInput } from "@/lib/ai/types";
import type { BookLang, Extra, Family, Story, Storyteller } from "@/lib/types";
import { knownWords, neutralizeChildName } from "./address";
import { dropFinaleLang, knownWordsAny, neutralizeChildNameLang } from "./lang-checks";

/** Л11b (#1439): финал выключен — снять его на языке сказки (ru — dropFinale как раньше). */
const dropFinaleFor = (text: string, lang: BookLang) => (lang === "ru" ? dropFinale(text) : dropFinaleLang(text, lang));
import {
  appearanceCard,
  castCard,
  dropFinale,
  elderWord,
  familyLooks,
  firstName,
  grandchildIds,
  grandchildrenFromTree,
  joinNames,
  namesOnly,
  pickGrandchildren,
  taleStorytellerName,
  taleThreshold,
  withAppearance,
  withFamilyGrandchildren,
  type TaleGrandchild,
  type TaleHero,
} from "./base";
import { buyTale2, getTaleAccess, grantTaleAccess, isStageFamily, refundTaleRewrite, TALE_REWRITES, tale2Paid, taleExtraPaid, spendTaleRewrite } from "./access";
import { loadPriceBook, paymentsV2, serverPayments } from "@/lib/payments/server";
import { fixMixedScript, latinPrompt } from "./clean";
import { moralOf } from "./didactic";
import { pdfFriendly } from "./image";
import { cleanChildName, isTaleStory, pickTale2Stories, pickTaleStories, taleInputStories } from "./pick";
import {
  betterPlan,
  checkText,
  needsPlanRetry,
  planAttempt,
  planForText,
  planStories,
  storedPlan,
  taleV2Input,
  type PlanAttempt,
  type StoredPlan,
  type StoredTextCheck,
  type TextViolation,
} from "./plan";
import {
  TALE2_MAX_PAGES,
  TALE2_MIN_SECTIONS,
  TALE2_MIN_STORIES,
  TALE2_PAGES,
  TALE_COVER_PAGE,
  TALE_MAX_PAGES,
  TALE_MIN_STORIES,
  TALE_STYLE,
  TALE_STYLE_PORTRAIT,
  type TaleAccessView,
  type TaleBaseView,
  type TaleFontSet,
  type TaleKind,
  type TaleText,
  type TaleLang,
  type TaleThreshold,
  thresholdVars,
  type TaleView,
} from "./types";

export * from "./types";

/** Сказка «пишется» дольше — функция (лимит Vercel 60 с) точно упала, разрешаем начать заново. */
const WRITING_STALE_MS = 75 * 1000;
/**
 * #614: «Сказка 2.0» — задание из шагов, каждый в своей функции (лимит 60 с): план → (повтор плана) → текст. Шаг зовёт
 * роутер с таким сроком: маршруты tale_plan / tale_v2 дают 35 с на попытку — если Flash не успел, Flash-Lite ещё ответит.
 */
const TALE2_STEP_DEADLINE_MS = 50 * 1000;
/** Шаг «выполняется» дольше — функцию убили: шаг можно начать снова */
const TALE2_STEP_STALE_MS = 70 * 1000;
/** Один и тот же шаг начинали столько раз и не закончили — сказка «не получилась» (попытка возвращается) */
const TALE2_STEP_TRIES = 3;
/**
 * #651: сервер подхватывает задание, если следующий шаг ждёт запуска дольше этого срока — страницу закрыли (открытая
 * страница шлёт следующий write сразу после ответа на предыдущий). Раньше не вмешиваемся: шаги ведёт страница.
 */
export const TALE2_SERVER_GRACE_MS = 30 * 1000;
const IMAGE_URL_TTL = 60 * 60;

export interface TalePage {
  text: string;
  illustrationPrompt: string;
}

export interface TaleData {
  title: string | null;
  childName: string | null;
  storytellerName: string | null;
  style: string;
  storyIds: string[];
  pages: TalePage[];
  error: string | null;
  /** #466: настройки общей базы; нет — строка старой сказки 1.0 (в проде таких нет, читаем без ошибки) */
  base?: TaleBaseData;
  /** #466: текст на других языках книги — та же сказка, картинки общие (язык оригинала — title / pages выше) */
  texts?: Partial<Record<BookLang, TaleText>>;
  /** Л9b (#1431): язык оригинала (title / pages); нет — ru, как у всех сказок до Л9b */
  lang?: BookLang;
  /** #475: картинки этой сказки — портрет на всю страницу (нет — квадрат 1.0) */
  portrait?: boolean;
  /** «Сказка 2.0»: мораль одной фразой */
  moral?: string | null;
  /** «Сказка 2.0»: своя картинка обложки */
  cover?: { illustrationPrompt: string } | null;
  /** «Сказка 2.0»: герои (кого напоминают и как выглядят) */
  heroes?: TaleHero[];
  /** #614: план, по которому написана сказка, и результат проверки кода — видит только команда (/admin/tales) */
  plan?: StoredPlan;
  /** #614: проверка текста кодом (числа из жизни, даты, настоящие имена и места, трудные темы) — видит только команда */
  textCheck?: StoredTextCheck;
  /** #614: задание «Сказки 2.0» по шагам — только пока сказка пишется (status = writing) */
  job?: Tale2Job;
}

/** #614: текст сказки после подстраховок кода (только имена, финал, кириллица) и его нарушения — черновик до повтора */
interface Tale2Draft {
  title: string;
  moral: string;
  coverPrompt: string;
  pages: TalePage[];
  violations: TextViolation[];
}

/** #614: явные поля входа сказки (#470) — считаются один раз, на первом шаге задания */
interface TaleExplicit {
  storytellerName: string;
  grandchildren: string[];
  gender: NarratorGender;
  finale: boolean;
  appearance: string;
}

/**
 * #614: задание «Сказки 2.0». Каждый шаг — отдельный запрос action write (страница шлёт его, пока view.resume): шаг
 * сохраняет результат в строке сказки, следующий запрос продолжает с него. Функцию убили посреди шага — через
 * TALE2_STEP_STALE_MS шаг начинается снова (ответ модели, если она успела, уже в ai_cache).
 */
export interface Tale2Job {
  /** Какой шаг делать: план, повтор плана с замечанием проверки кода, текст по плану, повтор текста с замечанием */
  next: "plan" | "plan_retry" | "text" | "text_retry";
  /** Первый текст, в котором проверка кода нашла нарушения, — шаг text_retry правит его */
  draft?: Tale2Draft;
  /** Шаг выполняется с этого времени (ISO); null — ждёт запуска */
  runningSince: string | null;
  /** Сколько раз этот шаг начинали */
  tries: number;
  /** «Написать заново»: план и текст — мимо кэша */
  noCache: boolean;
  /** Списана перегенерация — не вышло, возвращаем */
  charged: boolean;
  /** У строки были картинки прошлой сказки — убрать, когда новая написана */
  clean: boolean;
  /** Попытки плана с результатом проверки кода */
  attempts: PlanAttempt[];
  /** Истории входа плана (код, id, заголовок, раздел) — /admin/tales показывает опоры, пока сказка ещё пишется */
  stories?: StoredPlan["stories"];
  /** Прошлая готовая сказка: новая не вышла — возвращаем её как была */
  restore: TaleData | null;
  explicit: TaleExplicit;
  fullNames: string[];
  people: Parameters<typeof castCard>[1];
}

export interface TaleBaseData {
  /** Внуки, с которых семья сняла галочку (id людей древа); новые внуки отмечены сами */
  excluded: string[];
  /** Имена внуков, к которым обратилась сказка */
  grandchildren: string[];
  /** #474: те же внуки хангылем (name_ko древа; нет написания — null) — для корейского посвящения */
  grandchildrenKo?: (string | null)[];
  /** Р4а (флаг family_names): кто из grandchildren назван только в других книгах семьи. Тому, кому эти книги закрыты, их имён вне готовой сказки не показываем */
  elsewhere?: string[];
  /** Финал «эта девочка — твоя бабушка» (по умолчанию — да) */
  finale: boolean;
  gender: NarratorGender;
  /** Карточка внешности героев — в начале каждого промпта картинки */
  appearance: string;
}

export class TaleError extends Error {
  constructor(
    readonly code: "not_enough" | "busy" | "not_ready" | "bad_page" | "unavailable" | "bad_lang" | "off" | "locked" | "no_rewrites" | "no_redraw",
    message: string,
    /** Л11b (#1454): ключ словаря api.tale.* — ручка отвечает семье на языке интерфейса (apiT); message — русский, как раньше */
    readonly i18n?: { key: Key; vars?: Vars },
  ) {
    super(message);
    this.name = "TaleError";
  }
}

/** Л11b (#1454): ошибка сказки по ключу словаря; русский текст — тот же, что был литералом. */
const taleErr = (code: TaleError["code"], key: Key, vars?: Vars) => new TaleError(code, translate("ru", key, vars), { key, ...(vars ? { vars } : {}) });

// ---------------- главы семьи ----------------

type TaleFamily = Pick<Family, "id" | "name"> & Partial<Pick<Family, "labs" | "source" | "book_langs" | "culture_packs">>;
type TaleStoryteller = Pick<Storyteller, "name"> & Partial<Pick<Storyteller, "id" | "gender" | "entity_id">>;

interface TaleSource {
  family: TaleFamily | null;
  storyteller: TaleStoryteller | null;
  stories: Story[];
}

async function loadSource(familyId: string, spell: Speller = NO_SPELLING): Promise<TaleSource> {
  const db = taleDb();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const st = [...(store.storytellers?.values() ?? [])]
      .filter((s) => s.family_id === familyId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
    const stories = [...(store.stories?.values() ?? [])].filter((s) => s.family_id === familyId);
    const family = store.families?.get(familyId) ?? null;
    return spellSource(structuredClone({ family, storyteller: st ?? null, stories }), spell);
  }
  return nativeSource(spellSource(await db.loadSource(familyId), spell), spell);
}

/**
 * #2046: источник для текста НОВОЙ сказки — имена уже с правками семьи («было → стало», lib/spelling), как в книге. Только для
 * шагов, которые зовут ИИ: готовая сказка сюда не доходит, показ применяет правки сам (getTaleView). Правок нет — тот же
 * объект: вход шага и ключ ai_cache прежние.
 */
const loadSourceForWriting = async (familyId: string): Promise<TaleSource> => loadSource(familyId, await familySpeller({ familyId }));

function spellSource(src: TaleSource, spell: Speller): TaleSource {
  if (!spell.active) return src;
  return {
    ...src,
    storyteller: src.storyteller ? { ...src.storyteller, name: spell.text(src.storyteller.name, "ru") } : null,
    stories: src.stories.map((s) => spellStory(s, spell)),
  };
}

/**
 * Л6a (#1382, флаг book_any_lang): истории на языке рассказа (колонки text_ru пусты) — с текстом из story_texts: русский
 * перевод или оригинал (./native.ts). Без флага, без историй без текста или сбой чтения — источник как был.
 */
async function nativeSource(src: TaleSource, spell: Speller): Promise<TaleSource> {
  const empty = src.stories.filter((s) => !s.text_ru?.trim()).map((s) => s.id);
  const repo = bookRepoOrNull();
  if (!empty.length || !repo || !src.family || !flagFor("book_any_lang", flagCtx(src))) return src;
  try {
    return { ...src, stories: withNativeTexts(src.stories, (await repo.storyTexts(empty)).map((r) => spellStoryText(r, spell))) };
  } catch (e) {
    console.warn(`[tale] ${src.family.id.slice(0, 8)}: тексты на языке рассказа — ${e instanceof Error ? e.message : e}`);
    return src;
  }
}

// ---------------- #466 общая база сказок v2 ----------------

function flagCtx(src: TaleSource): SourceCtx {
  return { familyId: src.family?.id, labs: src.family?.labs ?? [], source: src.family?.source ?? "family" };
}

/**
 * Продукт доступен семье: «для самых маленьких» — всем (2C-4: сказки 1.0 больше нет), «Сказка 2.0» — по флагу tales_v2
 * (у киоска и центра закрыта правилом по источнику — lib/source-rules.ts, 2C-5).
 */
export function taleBaseOn(ctx: SourceCtx, kind: TaleKind = "little"): boolean {
  return kind === "tale2" ? flagFor("tales_v2", ctx) : true;
}

/** Шрифты PDF продукта (решение Данила 01.12): little → Pangolin + Gaegu, tale2 → Kurale + Gowun Batang. */
export function taleFontSets(ctx: SourceCtx, kind: TaleKind = "little"): TaleFontSet[] {
  return taleBaseOn(ctx, kind) ? [kind] : [];
}

/** Порог открытия «Сказки 2.0» по готовым историям семьи (TALES §4.3). */
function thresholdOf(src: TaleSource): TaleThreshold {
  return taleThreshold(src.stories.filter(isTaleStory), { sections: TALE2_MIN_SECTIONS, stories: TALE2_MIN_STORIES });
}

/** Ошибка базы с префиксом, как раньше («сказка: <текст>»). */
const fail = (what: string) => (e: unknown): never => {
  throw new Error(`${what}: ${e instanceof Error ? e.message : "ошибка базы"}`);
};

const EXTRA_TYPE: Record<TaleKind, string> = { little: "tale", tale2: "tale2" };

/** Л9b (#1431): языки, на которых сказка пишется сама (prompts/tale*.<lang>.md), а не переводом с русского. ТР3: + tr. */
export const TALE_WRITE_LANGS = ["kk", "en", "uk", "ko", "tr"] as const satisfies readonly BookLang[];

/**
 * На каком языке пишется сказка. Л11b (#1461, решение Данила 18.12): с флагом book_any_lang — всегда на ОСНОВНОМ языке
 * книги (первом): en | ru → по-английски, перевод на русский; uk | ru, kk | ru, ko | ru — так же. Книга с русским первым
 * (ru, ru | ko, ru | kk, ru | en…) и любая книга без флага — по-русски, тот же вход и ключ кэша, что раньше.
 */
export function taleWriteLang(src: TaleSource): BookLang {
  if (!src.family || !flagFor("book_any_lang", flagCtx(src))) return "ru";
  const main = effectiveBookLangs(src.family, bookLangFlags(flagCtx(src)))[0];
  if (!main || main === "ru" || !(TALE_WRITE_LANGS as readonly string[]).includes(main)) return "ru";
  return main;
}

/** Название, если модель его не дала, — на языке сказки (ru — «Сказка», как раньше). */
const TALE_TITLE: Record<BookLang, string> = { ru: "Сказка", kk: "Ертегі", en: "A Fairy Tale", uk: "Казка", ko: "동화", tr: "Masal" };

/** Язык оригинала готовой сказки: записан в строке (Л9b); нет — ru. */
const originOf = (data: Pick<TaleData, "lang"> | null | undefined): BookLang => data?.lang ?? "ru";

/**
 * Языки сказки: оригинал + языки книги, на которые есть перевод с него (картинки общие). Оригинал — русский; у книги без
 * русского (Л9b) — основной язык книги, без ru. `origin` — язык уже написанной сказки (переписали язык книги — переводим
 * с того, на чём она написана).
 */
export function taleLangs(src: TaleSource, origin: BookLang = taleWriteLang(src)): TaleLang[] {
  const fam = src.family;
  // Л8a (A-02): языки книги с book_any_lang — книга ru | en сказку на корейский не переводит (раньше видела «ru, ko»)
  const langs = effectiveBookLangs(fam, bookLangFlags(flagCtx(src)));
  if (origin !== "ru") {
    const own = [origin, ...langs.filter((l) => l !== origin && isTranslatePair(origin, l))];
    return own.filter((l, i, a): l is TaleLang => a.indexOf(l) === i);
  }
  // Л11b (#1461): с book_any_lang русская сказка переводится на любой язык книги (ru | en, ru | uk — версия на en / uk);
  // без флага — прежние языки сказки (ru, ko, kk)
  const any = Boolean(fam) && flagFor("book_any_lang", flagCtx(src));
  const out: TaleLang[] = ["ru", ...langs.filter((l): l is TaleLang => (any || l === "ko" || l === "kk") && l !== "ru" && isTranslatePair("ru", l))];
  return out.filter((l, i, a) => a.indexOf(l) === i);
}

async function entityGenderOf(familyId: string, entityId: string | null | undefined): Promise<NarratorGender> {
  const db = taleDb();
  if (!db || !entityId) return null;
  const g = await db.entityGender(familyId, entityId);
  return g === "f" || g === "m" ? g : null;
}

/** Пол рассказчика (#415 narratorGender): поле /start → человек древа → ответы → имя; не ясно — null. */
async function genderOf(familyId: string, src: TaleSource): Promise<NarratorGender> {
  const st = src.storyteller;
  return narratorGender({
    storyteller: st?.gender ?? null,
    entity: st?.gender ? null : await entityGenderOf(familyId, st?.entity_id),
    answers: src.stories.map((s) => s.text_ru),
    name: st?.name ?? null,
  });
}

/**
 * Р4а (флаг family_names): кто смотрит — ссылка семьи из запроса; вошедшего участника по ней узнаёт сервер. Нет ссылки (cron,
 * скрипты) — внуки только из этой книги.
 */
export interface TaleViewer {
  token?: string | null;
}

/** #1739, #1738 (флаг tale_names): имя, похожее на фамилию, — имя; посвящение готовой сказки — тем, кому её написали */
const fixedNames = (src: TaleSource) => flagFor("tale_names", flagCtx(src));

interface Grandchildren {
  list: TaleGrandchild[];
  fullNames: string[];
  /** Виден весь состав внуков: смотрит владелец и все его книги прочитались */
  whole: boolean;
}

/**
 * Внуки рассказчика. С флагом family_names к внукам этой книги добавляются внуки из слоя «семья» — ровно из тех книг, которые
 * открыты этому человеку (ROD.md §4: права проверяет familyLayerByLink). Слой не собрался или закрыт — внуки этой книги, как раньше.
 */
async function grandchildrenOf(familyId: string, src: TaleSource, token?: string | null): Promise<Grandchildren> {
  const own = await ownGrandchildren(familyId, src);
  if (!token || !flagFor("family_names", flagCtx(src))) return { ...own, whole: false };
  try {
    // лениво: слой читает вход (next/headers), а сказку зовут и фоновые задачи
    const { familyLayerByLink } = await import("@/lib/tree/family-layer");
    const layer = await familyLayerByLink(token, { viewer: src.storyteller?.id ?? null, opened: "all" });
    return layer ? { ...own, list: withFamilyGrandchildren(own.list, layer, fixedNames(src)), whole: layer.canLink && !layer.skipped.length } : { ...own, whole: false };
  } catch (e) {
    console.warn(`[tale] ${familyId}: слой «семья» не собрался — ${e instanceof Error ? e.message : e}`);
    return { ...own, whole: false };
  }
}

/** Внуки рассказчика из древа этой книги; сбой древа сказку не роняет — пусто (тогда, как в 1.0, можно вписать имя руками). */
async function ownGrandchildren(familyId: string, src: TaleSource): Promise<{ list: TaleGrandchild[]; fullNames: string[] }> {
  try {
    const { model } = await loadTree(familyId, { viewer: src.storyteller?.id ?? null });
    const list = grandchildrenFromTree(model, [], fixedNames(src));
    const byId = new Map([...model.nodes, ...model.hidden].map((n) => [n.id, n]));
    return { list, fullNames: list.map((g) => byId.get(g.id)?.realName ?? g.name) };
  } catch (e) {
    console.warn(`[tale] ${familyId}: древо не прочиталось — ${e instanceof Error ? e.message : e}`);
    return { list: [], fullNames: [] };
  }
}

// ---------------- #532 доступ: подарок, покупка, одна перегенерация ----------------

/** Картинки двух новых продуктов — качество medium (решение 01.12); у сказки 1.0 — глобальный OPENAI_IMAGE_QUALITY. */
export const TALE_IMAGE_QUALITY = "medium" as const;

interface AccessState {
  view: TaleAccessView;
  /** откуда открыть доступ при первой сказке (подарок / доп с книгой), если строки tale_access ещё нет */
  grantAs: "gift" | "order" | null;
}

/**
 * Доступ к продукту. little: строка tale_access, книга целиком, доп «Сказка для внуков» с книгой, уже написанная сказка
 * (её не отнимаем) или демо-семья сцены. tale2: только покупка.
 */
/**
 * Язык интерфейса запроса (cookie / Accept-Language, флаг i18n_v1). Вне запроса (cron, скрипты) или без флага — ru.
 * Модуль next/headers берём только здесь и лениво: сказку зовут и фоновые задачи.
 */
async function uiLocale(): Promise<Locale> {
  try {
    return await (await import("@/lib/i18n/server")).getLocale();
  } catch {
    return "ru";
  }
}

async function accessOf(familyId: string, src: TaleSource, kind: TaleKind, current: Extra | null): Promise<AccessState> {
  const [row, book] = await Promise.all([getTaleAccess(familyId, kind), loadBookCompletion(src.family ?? { id: familyId }, src.storyteller?.id ?? null)]);
  const stage = isStageFamily(familyId);
  // Л6a (#1363 / #1382): «осталось N тем…» — на языке интерфейса (ru — как было)
  const locale = await uiLocale();
  const bookView = {
    complete: book.complete,
    left: book.left,
    leftText: book.complete ? "" : completionLeftText(book, locale),
    sections: book.sections.map((x) => ({ ...x, name: sectionName(x, locale) })), // Л11b (#1453)
  };
  const rewritesLeft = stage ? null : (row?.rewrites_left ?? TALE_REWRITES);
  if (kind === "tale2") {
    // S1а (флаг payments_v2): открыта, если право tale2 действует (возврат закрывает); цена — из prices
    const open = await tale2Paid(familyId, Boolean(row));
    const priceKzt = paymentsV2() ? ((await loadPriceBook(serverPayments().store)).amounts["extra.tale2"] ?? TALE2_EXTRA_KZT) : TALE2_EXTRA_KZT;
    // #1901 (старый путь оплаты): доп «Сказка для внуков», оплаченный с книгой, — это она и есть: порог набран — открыта, нет — «оплачена, откроется, когда…»
    if (!open && !paymentsV2() && (await taleExtraPaid(familyId))) {
      const ready = thresholdOf(src).open;
      return { view: { open: ready, source: ready ? "order" : null, rewritesLeft, book: bookView, priceKzt, ...(ready ? {} : { paid: true as const }) }, grantAs: ready ? "order" : null };
    }
    return { view: { open, source: open && row ? row.source : null, rewritesLeft, book: bookView, priceKzt }, grantAs: null };
  }
  if (row) return { view: { open: true, source: row.source, rewritesLeft, book: bookView }, grantAs: null };
  const grantAs = book.complete || stage || current?.status === "ready" ? "gift" : (await taleExtraPaid(familyId)) ? "order" : null;
  return { view: { open: grantAs !== null, source: grantAs, rewritesLeft, book: bookView }, grantAs };
}

// ---------------- строка extras и картинки ----------------

interface MemoryImage {
  url: string;
  /** картинка из готового набора (художник был недоступен) */
  fallback: boolean;
}
interface MemoryTale {
  extra: Extra;
  /** номер страницы → data:-ссылка */
  images: Map<number, MemoryImage>;
}
const g = globalThis as { __taleMemory?: Map<string, MemoryTale> };
const memory = () => (g.__taleMemory ??= new Map());

/** Ключ памяти процесса: у «Сказки 2.0» своя запись рядом с первой сказкой семьи */
const memKey = (familyId: string, kind: TaleKind) => (kind === "tale2" ? `${familyId}:tale2` : familyId);
const memOf = (extra: Extra) => memory().get(memKey(extra.family_id, extra.type === EXTRA_TYPE.tale2 ? "tale2" : "little"));

async function latestTale(familyId: string, kind: TaleKind = "little"): Promise<Extra | null> {
  const db = taleDb();
  if (!db) return structuredClone(memory().get(memKey(familyId, kind))?.extra ?? null);
  return db.latestExtra(familyId, EXTRA_TYPE[kind]).catch(fail("сказка"));
}

async function saveTale(familyId: string, current: Extra | null, patch: { status: string; data: TaleData }, kind: TaleKind = "little"): Promise<Extra> {
  const db = taleDb();
  if (!db) {
    const prev = memory().get(memKey(familyId, kind));
    // время записи — версия строки (как триггер extras_updated_at в базе): две записи в одну миллисекунду различимы
    const now = new Date(Math.max(Date.now(), prev ? Date.parse(prev.extra.updated_at) + 1 : 0)).toISOString();
    const extra: Extra = {
      id: current?.id ?? crypto.randomUUID(),
      family_id: familyId,
      type: EXTRA_TYPE[kind],
      created_at: current?.created_at ?? now,
      ...patch,
      data: { ...patch.data },
      updated_at: now,
    };
    memory().set(memKey(familyId, kind), { extra, images: prev?.images ?? new Map() });
    return structuredClone(extra);
  }
  return db.saveExtra(familyId, current, EXTRA_TYPE[kind], patch).catch(fail("запись сказки"));
}

/**
 * #651: запись «только если строку никто не менял» — лок шага по строке сказки. Шаги «Сказки 2.0» толкают и страница
 * (action write), и сервер (/api/cron/tale); оба читают строку и видят «шаг ждёт запуска». Шаг достаётся тому, чья запись
 * первой прошла условие updated_at = «каким я его прочитал» (в базе его меняет триггер extras_updated_at при каждой
 * записи, условие проверяется под блокировкой строки); второму — null: шаг уже взят, модель второй раз не зовём.
 * Тем же условием шаг сохраняет результат: строку успел забрать другой (шаг завис и его начали заново) — не перетираем.
 */
async function saveTaleIfSame(familyId: string, read: Extra, patch: { status: string; data: TaleData }, kind: TaleKind): Promise<Extra | null> {
  const db = taleDb();
  if (!db) {
    // память процесса: между проверкой и записью нет await — другой запрос вклиниться не может
    const prev = memory().get(memKey(familyId, kind));
    if (!prev || prev.extra.id !== read.id || prev.extra.updated_at !== read.updated_at) return null;
    return saveTale(familyId, read, patch, kind);
  }
  try {
    return await db.saveExtraIfSame(read, patch);
  } catch (e) {
    // условная запись не прошла из-за сбоя, а не из-за чужого шага: пишем как до #651 (без лока) — оплаченная сказка
    // важнее редкого двойного шага; база лежит целиком — saveTale бросит ту же ошибку
    console.error(`[tale] ${familyId}: запись с проверкой версии строки не прошла (${e instanceof Error ? e.message : e}) — пишем без проверки`);
    return saveTale(familyId, read, patch, kind);
  }
}

const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg" };
const folder = (extra: Extra) => `${extra.family_id}/${extra.id}`;
/** p<стр>-<время>.<ext>; «-set» — картинка из готового набора, когда художник недоступен. */
const PAGE_FILE = /^p(\d+)-(\d+)(-set)?\.[a-z]+$/;

interface PageFiles {
  latest: string;
  all: string[];
  fallback: boolean;
}

/** Файлы картинок сказки: номер страницы → самый свежий путь (и все пути страницы — чтобы чистить старые). */
async function listImages(extra: Extra): Promise<Map<number, PageFiles>> {
  const store = objectStoreOrNull();
  const out = new Map<number, PageFiles & { ts: number }>();
  if (!store) return out;
  const data = await store.list(BUCKETS.illustrations, folder(extra), { limit: 200 }).catch((e: unknown) => {
    throw new Error(`картинки сказки: ${e instanceof Error ? e.message : String(e)}`);
  });
  for (const f of data) {
    const m = PAGE_FILE.exec(f.name);
    if (!m) continue;
    const page = Number(m[1]);
    const ts = Number(m[2]);
    const path = `${folder(extra)}/${f.name}`;
    const fallback = Boolean(m[3]);
    const cur = out.get(page);
    if (!cur) out.set(page, { latest: path, all: [path], ts, fallback });
    else {
      cur.all.push(path);
      if (ts > cur.ts) Object.assign(cur, { latest: path, ts, fallback });
    }
  }
  return out;
}

type PageImage = { url: string; fallback: boolean } | null;

/** Ссылки на картинки страниц; withCover — последним элементом ещё и обложка «Сказки 2.0» (или null). */
async function imageUrls(extra: Extra, count: number, withCover = false): Promise<PageImage[]> {
  const store = objectStoreOrNull();
  if (!store) {
    const images = memOf(extra)?.images;
    return [...Array.from({ length: count }, (_, i) => images?.get(i) ?? null), ...(withCover ? [images?.get(TALE_COVER_PAGE) ?? null] : [])];
  }
  const files = await listImages(extra);
  const pages = [...Array.from({ length: count }, (_, i) => files.get(i) ?? null), ...(withCover ? [files.get(TALE_COVER_PAGE) ?? null] : [])];
  const wanted = pages.flatMap((f) => (f ? [f.latest] : []));
  if (wanted.length === 0) return pages.map(() => null);
  const byPath = await store.signGetMany(BUCKETS.illustrations, wanted, IMAGE_URL_TTL).catch((e: unknown) => {
    throw new Error(`ссылки на картинки: ${e instanceof Error ? e.message : String(e)}`);
  });
  return pages.map((f) => {
    const url = f ? byPath.get(f.latest) : undefined;
    return f && url ? { url, fallback: f.fallback } : null;
  });
}

async function removeImages(extra: Extra, page?: number): Promise<void> {
  const store = objectStoreOrNull();
  if (!store) {
    const images = memOf(extra)?.images;
    if (page === undefined) images?.clear();
    else images?.delete(page);
    return;
  }
  const files = await listImages(extra);
  const paths = page === undefined ? [...files.values()].flatMap((f) => f.all) : (files.get(page)?.all ?? []);
  if (paths.length) await store.delete(BUCKETS.illustrations, paths).catch(() => 0); // сбой уборки не роняет (как раньше: ошибка Storage не бросалась)
}

async function storeImage(
  extra: Extra,
  page: number,
  img: { imageBase64: string; mimeType: string },
  fallback = false,
): Promise<string> {
  const mime = img.mimeType.split(";")[0]!.trim().toLowerCase();
  const ext = EXT[mime];
  if (!ext) throw new Error(`картинка: неизвестный формат ${mime}`);
  const store = objectStoreOrNull();
  if (!store) {
    const url = `data:${mime};base64,${img.imageBase64}`;
    const m = memOf(extra);
    if (!m) throw new Error("сказка не найдена");
    m.images.set(page, { url, fallback });
    return url;
  }
  const old = (await listImages(extra)).get(page)?.all ?? [];
  const path = `${folder(extra)}/p${page}-${Date.now()}${fallback ? "-set" : ""}.${ext}`;
  await store.put(BUCKETS.illustrations, path, Buffer.from(img.imageBase64, "base64"), { contentType: mime, upsert: true }).catch((e: unknown) => {
    throw new Error(`загрузка картинки: ${e instanceof Error ? e.message : String(e)}`);
  });
  if (old.length) await store.delete(BUCKETS.illustrations, old).catch(() => 0); // перегенерация — старую убираем
  return store.signGet(BUCKETS.illustrations, path, IMAGE_URL_TTL).catch((e: unknown) => {
    throw new Error(`ссылка на картинку: ${e instanceof Error ? e.message : String(e)}`);
  });
}

/**
 * Картинка из готового набора в том же стиле (TALE_STYLE), когда художник недоступен: «золотые» картинки
 * демо-семьи из хранилища (illustrations/_demo/tale/p<i>.*), иначе акварельные SVG из репозитория.
 * 2B: папка `_demo/` — общий набор, не семья: удаление старых демо (delete-families) её не трогает, запас работает и без них.
 * Пустого места на странице не бывает.
 */
async function fallbackArt(page: number, portrait = false, kind: TaleKind = "little"): Promise<{ imageBase64: string; mimeType: string }> {
  // #475: у портретных сказок — свой набор 1024×1536 из репозитория (fixtures/tale/art-portrait.ts), обложке — своя картинка
  if (portrait) {
    const svg = page === TALE_COVER_PAGE ? TALE_COVER_PORTRAIT : portraitArt(page, kind === "little");
    return { imageBase64: Buffer.from(svg).toString("base64"), mimeType: "image/svg+xml" };
  }
  const i = page % FIXTURE_TALE_ART.length;
  const store = objectStoreOrNull();
  if (store) {
    try {
      const dir = `${FIXTURE_STORAGE_PREFIX}/tale`;
      const data = await store.list(BUCKETS.illustrations, dir, { limit: 50 });
      const f = data.find((x) => !x.isFolder && x.name.replace(/\.[a-z0-9]+$/i, "") === `p${i}`);
      if (f) {
        const dl = await getBytes(store, BUCKETS.illustrations, `${dir}/${f.name}`);
        if (dl) {
          const mimeType = dl.contentType || (f.name.endsWith(".png") ? "image/png" : "image/jpeg");
          return { imageBase64: Buffer.from(dl.bytes).toString("base64"), mimeType };
        }
      }
    } catch (e) {
      console.error("[tale] набор картинок:", e instanceof Error ? e.message : e);
    }
  }
  return { imageBase64: Buffer.from(FIXTURE_TALE_ART[i]!).toString("base64"), mimeType: "image/svg+xml" };
}

// ---------------- публичное API ----------------

function dataOf(extra: Extra | null): TaleData | null {
  if (!extra) return null;
  const d = extra.data as Partial<TaleData>;
  return {
    title: d.title ?? null,
    childName: d.childName ?? null,
    storytellerName: d.storytellerName ?? null,
    style: d.style ?? TALE_STYLE,
    storyIds: d.storyIds ?? [],
    pages: Array.isArray(d.pages) ? d.pages : [],
    error: d.error ?? null,
    ...(d.base ? { base: d.base } : {}),
    ...(d.texts ? { texts: d.texts } : {}),
    ...(d.lang && d.lang !== "ru" ? { lang: d.lang } : {}),
    ...(d.portrait ? { portrait: true } : {}),
    ...(d.moral ? { moral: d.moral } : {}),
    ...(d.cover?.illustrationPrompt ? { cover: d.cover } : {}),
    ...(Array.isArray(d.heroes) && d.heroes.length ? { heroes: d.heroes } : {}),
    ...(d.plan?.plan ? { plan: d.plan } : {}),
    ...(d.textCheck ? { textCheck: d.textCheck } : {}),
    ...(d.job?.next ? { job: d.job } : {}),
  };
}

/** #614: что с шагом задания: running — выполняется (ждём), due — пора запускать (или шаг завис — запускаем снова). */
function jobState(job: Tale2Job): "running" | "due" {
  return job.runningSince && Date.now() - Date.parse(job.runningSince) <= TALE2_STEP_STALE_MS ? "running" : "due";
}

/** #466: что показать семье в блоке «Для кого сказка» и в выборе языка; база продукта выключена — null. */
async function baseView(familyId: string, src: TaleSource, data: TaleData | null, kind: TaleKind, token?: string | null): Promise<{ view: TaleBaseView; whole: boolean; renamed: Map<string, string> } | null> {
  const ctx = flagCtx(src);
  if (!taleBaseOn(ctx, kind)) return null;
  const [{ list, whole }, gender] = await Promise.all([grandchildrenOf(familyId, src, token), genderOf(familyId, src)]);
  const picked = new Set(pickGrandchildren(list, data?.base?.excluded));
  const origin = data?.title && data.pages.length ? originOf(data) : taleWriteLang(src);
  const langs = taleLangs(src, origin);
  const texts: Partial<Record<BookLang, TaleText>> = {};
  if (data?.title && data.pages.length) texts[origin] = { title: data.title, pages: data.pages.map((p) => p.text), ...(data.moral ? { moral: data.moral } : {}) };
  for (const l of langs) if (l !== origin && data?.texts?.[l]) texts[l] = data.texts[l];
  const view: TaleBaseView = {
    grandchildren: list.map((g) => ({ id: g.id, name: g.name, checked: picked.has(g), nameKo: g.nameKo, ...(g.elsewhere ? { elsewhere: true as const } : {}) })),
    finale: data?.base?.finale ?? true,
    elder: elderWord(gender),
    langs,
    texts,
    fonts: taleFontSets(ctx, kind),
  };
  // #1739: прежнее имя внука → нынешнее; у двух внуков-тёзок по фамилии в сказке был только первый
  const renamed = new Map([...picked].flatMap((g) => (g.wasName ? [[g.wasName, g.name] as const] : [])).reverse());
  return { view, whole, renamed };
}

/** Р4а: посвящение на экране готовой сказки — кому её написали (как в PDF), а не нынешний состав внуков. Сказка без списка — внуки этой книги. */
function writtenFor(base: TaleBaseData | undefined, view: TaleBaseView, spell: Speller): NonNullable<TaleView["dedication"]> {
  if (!Array.isArray(base?.grandchildren)) return view.grandchildren.filter((g) => g.checked && !g.elsewhere).map((g) => ({ name: g.name, nameKo: g.nameKo ?? null }));
  return base.grandchildren.map((n, i) => ({ name: spell.text(n, "ru"), nameKo: spell.text(base.grandchildrenKo?.[i]?.trim() || null, "ko") }));
}

const isStale = (extra: Extra) => Date.now() - Date.parse(extra.updated_at) > WRITING_STALE_MS;

/**
 * #1797: какие сказки у книги уже написаны — кабинет предупреждает о них перед удалением книги (в архив сказка не входит).
 * Выключенный продукт не называем: его страница и PDF закрыты.
 */
export async function writtenTales(familyId: string): Promise<TaleKind[]> {
  const [little, tale2] = await Promise.all([latestTale(familyId, "little"), latestTale(familyId, "tale2")]);
  const out: TaleKind[] = little?.status === "ready" ? ["little"] : [];
  if (tale2?.status === "ready" && taleBaseOn(flagCtx(await loadSource(familyId)), "tale2")) out.push("tale2");
  return out;
}

export async function getTaleView(familyId: string, kind: TaleKind = "little", { token }: TaleViewer = {}): Promise<TaleView> {
  const [extra, src] = await Promise.all([latestTale(familyId, kind), loadSource(familyId)]);
  const ctx = flagCtx(src);
  // чат U (флаг name_spelling): правки имён семьи — при показе сказки; без флага — как есть (NO_SPELLING)
  const spell = await familySpeller(ctx);
  if (kind === "tale2" && !taleBaseOn(ctx, "tale2")) throw taleErr("off", "api.tale.off");
  const storiesReady = src.stories.filter(isTaleStory).length;
  const access = (await accessOf(familyId, src, kind, extra)).view;
  const common = {
    kind,
    ...(kind === "tale2" ? { threshold: thresholdOf(src) } : {}),
    access,
  };
  const data = dataOf(extra);
  if (!extra || !data) {
    const base = (await baseView(familyId, src, null, kind, token))?.view;
    return spellTaleView<TaleView>({
      ...common,
      status: "none",
      title: null,
      childName: null,
      storytellerName: src.storyteller?.name ?? null,
      pages: [],
      illustrated: 0,
      storiesReady,
      error: null,
      updatedAt: null,
      ...(base ? { base } : {}),
    }, spell);
  }
  // #614: «Сказка 2.0» с заданием по шагам не «зависает» по времени: ждёт следующего шага (resume) или выполняет его
  const job = extra.status === "writing" ? (data.job ?? null) : null;
  const stale = extra.status === "writing" && !job && isStale(extra);
  const status = stale ? "failed" : extra.status === "ready" || extra.status === "writing" || extra.status === "failed" ? extra.status : "failed";
  const withCover = Boolean(data.cover);
  const images = status === "ready" ? await imageUrls(extra, data.pages.length, withCover) : [];
  const coverImage = withCover ? (images[data.pages.length] ?? null) : null;
  const pages =
    status === "ready"
      ? data.pages.map((p, i) => ({ text: p.text, image: images[i]?.url ?? null, imageError: null, fallback: images[i]?.fallback ?? false }))
      : [];
  const seen = await baseView(familyId, src, status === "ready" ? data : { ...data, title: null, pages: [] }, kind, token);
  const base = seen?.view;
  // Р4а: внука из книги, закрытой этому человеку, в его списке нет — это не «состав изменился»
  const elsewhere = new Set(seen?.whole ? [] : (data.base?.elsewhere ?? []));
  const current = base?.grandchildren.filter((g) => g.checked).map((g) => g.name) ?? [];
  // чат U: после написания в древе добавили / убрали внука — подсказка «написать заново» (переименование — не перемена)
  const regrown =
    status === "ready" && base && Array.isArray(data.base?.grandchildren)
      ? grandchildrenChanged(
          data.base.grandchildren
            .map((n) => ({ n, now: current.includes(n) ? n : (seen?.renamed.get(n) ?? n) }))
            .filter((x) => !elsewhere.has(x.n) || current.includes(x.now))
            .map((x) => x.now),
          current,
          spell,
        )
      : false;
  return spellTaleView<TaleView>({
    ...common,
    ...(regrown ? { grandchildrenChanged: true } : {}),
    ...(status === "ready" && base && (flagFor("family_names", ctx) || fixedNames(src)) ? { dedication: writtenFor(data.base, base, spell) } : {}),
    ...(data.portrait ? { portrait: true } : {}),
    ...(job ? { stage: job.next === "plan" || job.next === "plan_retry" ? ("plot" as const) : ("text" as const), resume: jobState(job) === "due" } : {}),
    ...(status === "ready" && data.moral ? { moral: data.moral } : {}),
    ...(status === "ready" && withCover ? { cover: { text: "", image: coverImage?.url ?? null, imageError: null, fallback: coverImage?.fallback ?? false } } : {}),
    status,
    title: data.title,
    // Р4а: сказки ещё нет, а в обращении имена из других книг — их могли закрыть от этого человека
    childName: status !== "ready" && data.base?.elsewhere?.length ? null : data.childName,
    storytellerName: data.storytellerName ?? src.storyteller?.name ?? null,
    pages,
    illustrated: images.slice(0, data.pages.length).filter(Boolean).length,
    storiesReady,
    error: stale ? "Сказка не дописалась — попробуйте ещё раз" : data.error,
    updatedAt: extra.updated_at,
    ...(base ? { base } : {}),
  }, spell);
}

export interface WriteTaleOptions extends TaleViewer {
  /** Какой продукт пишем: little — «История для самых маленьких» (по умолчанию) или tale2 («Сказка 2.0») */
  kind?: TaleKind;
  childName?: unknown;
  again?: boolean;
  /** #466: id внуков древа, с которых семья сняла галочку (undefined — как в прошлый раз, по умолчанию все отмечены) */
  excluded?: string[];
  /** #466: финал «эта девочка — твоя бабушка» (undefined — как в прошлый раз, по умолчанию включён) */
  finale?: boolean;
}

/**
 * #532: купить «Сказку 2.0» (демо-оплата, lib/payments). Только с флагом tales_v2 и после порога материала.
 * Ни одного вызова ИИ: сказку пишет следующий запрос (action write) — страница шлёт его сразу после покупки.
 */
export async function buyTale(familyId: string, viewer: TaleViewer = {}, expectKzt?: number, origin?: string): Promise<TaleView & { redirectUrl?: string }> {
  const src = await loadSource(familyId);
  if (!taleBaseOn(flagCtx(src), "tale2")) throw taleErr("off", "api.tale.off");
  const t = thresholdOf(src);
  if (!t.open) throw taleErr("not_enough", "api.tale.threshold", thresholdVars(t));
  const { redirectUrl } = await buyTale2(familyId, expectKzt, origin && viewer.token ? { origin, token: viewer.token } : null);
  const view = await getTaleView(familyId, "tale2", viewer);
  return redirectUrl ? { ...view, redirectUrl } : view;
}

/** «Сказка откроется, когда…» — что сказать семье, пока порог «Сказки 2.0» не набран. */
export function thresholdMessage(t: TaleThreshold): string {
  return translate("ru", "api.tale.threshold", thresholdVars(t));
}
/** Написать текст сказки (шаг tale / tale_v2). again — новая версия мимо кэша, старые картинки удаляются. */
export async function writeTale(familyId: string, opts: WriteTaleOptions = {}): Promise<TaleView> {
  const kind = opts.kind ?? "little";
  const [current, src] = await Promise.all([latestTale(familyId, kind), loadSourceForWriting(familyId)]);
  if (!taleBaseOn(flagCtx(src), kind)) throw taleErr("off", "api.tale.off");
  // #614: «Сказка 2.0» пишется по шагам — этот запрос продолжает начатое задание (план готов → текст)
  const job = kind === "tale2" && current?.status === "writing" ? (dataOf(current)?.job ?? null) : null;
  if (job && current) {
    if (jobState(job) === "running") throw taleErr("busy", "api.tale.busy");
    await tale2Step(familyId, current, src);
    return getTaleView(familyId, kind, opts);
  }
  if (current?.status === "writing" && !isStale(current)) throw taleErr("busy", "api.tale.busy");
  if (current?.status === "ready" && !opts.again) return getTaleView(familyId, kind, opts);

  if (kind === "tale2") {
    const t = thresholdOf(src);
    if (!t.open) throw taleErr("not_enough", "api.tale.threshold", thresholdVars(t));
  }
  // #532: доступ и перегенерация проверяются ДО любого вызова ИИ: «Сказка 2.0» — только после покупки, «История» — подарок
  let charged = false;
  const acc = await accessOf(familyId, src, kind, current);
  if (!acc.view.open) {
    throw kind === "tale2" ? taleErr("locked", "api.tale.buyFirst") : taleErr("locked", "api.tale.giftLocked", { left: acc.view.book.leftText });
  }
  if (acc.grantAs) await grantTaleAccess(familyId, kind, acc.grantAs);
  const rewrite = opts.again && current?.status === "ready" && (dataOf(current)?.pages.length ?? 0) > 0;
  if (rewrite) {
    if (!(await spendTaleRewrite(familyId, kind))) throw taleErr("no_rewrites", "api.tale.noRewrites");
    charged = true;
  }
  const stories = kind === "tale2" ? pickTale2Stories(src.stories) : pickTaleStories(src.stories);
  if (stories.length < TALE_MIN_STORIES) {
    if (charged) await refundTaleRewrite(familyId, kind);
    const need = TALE_MIN_STORIES - stories.length;
    throw need === 1 ? taleErr("not_enough", "api.tale.needOne", { min: TALE_MIN_STORIES }) : taleErr("not_enough", "api.tale.needMany", { min: TALE_MIN_STORIES, need });
  }
  const prev = dataOf(current);
  let childName = opts.childName === undefined ? (prev?.childName ?? null) : cleanChildName(opts.childName);
  // Р4а: прошлое обращение собрано и из других книг — вписанным руками именем оно не становится (внуков этот человек может не видеть)
  if (prev?.base?.elsewhere?.length && childName && [prev.childName, cleanChildName(prev.childName)].includes(childName)) childName = null;
  const storytellerName = src.storyteller?.name ?? "дедушка";
  // Л9b (#1431): книга без русского — сказка на основном языке книги; иначе ru (вход и кэш прежние)
  const lang = taleWriteLang(src);

  // #466 / #470: общая база продукта — внуки из древа, пол, финал, внешность (явные поля входа)
  const [gk, gender] = await Promise.all([grandchildrenOf(familyId, src, opts.token), genderOf(familyId, src)]);
  const fixed = fixedNames(src);
  const known = new Set(gk.list.flatMap(grandchildIds));
  const off = (opts.excluded ?? prev?.base?.excluded ?? []).filter((id) => known.has(id));
  const chosen = pickGrandchildren(gk.list, off);
  const excluded = flagFor("family_names", flagCtx(src)) ? keptExcluded(gk.list, chosen, prev?.base?.excluded ?? [], known) : off;
  const elsewhere = chosen.filter((g) => g.elsewhere).map((g) => g.name);
  // внуки из древа — обращение ко всем отмеченным; в древе никого (или сняли все) — имя, вписанное руками
  if (chosen.length) childName = joinNames(chosen.map((g) => g.name));
  else if (gk.list.length) childName = null;
  const names = chosen.length ? chosen.map((g) => g.name) : childName ? [firstName(childName, fixed) || childName] : [];
  const people: Parameters<typeof castCard>[1] = { storytellerName, gender, packs: src.family?.culture_packs ?? null, grandchildren: chosen, ...(fixed ? { fixedNames: true } : {}) };
  const taleBase: TaleBaseData = {
    excluded,
    grandchildren: chosen.map((g) => g.name),
    grandchildrenKo: chosen.map((g) => g.nameKo),
    ...(elsewhere.length ? { elsewhere } : {}),
    finale: opts.finale ?? prev?.base?.finale ?? true,
    gender,
    appearance: appearanceCard(people),
  };
  /** #470: явные поля входа — внуки, пол, финал, внешность */
  const explicit: TaleExplicit = {
    storytellerName: firstName(storytellerName, fixed) || taleStorytellerName(storytellerName, gender, fixed),
    grandchildren: names,
    gender,
    finale: taleBase.finale,
    appearance: familyLooks(people.packs, storytellerName),
  };
  const fullNames = [storytellerName, ...gk.fullNames];

  const base: TaleData = {
    title: null,
    childName,
    storytellerName,
    // #475: картинки — портрет на всю страницу
    style: TALE_STYLE_PORTRAIT,
    storyIds: stories.map((s) => s.id),
    pages: [],
    error: null,
    base: taleBase,
    texts: {},
    portrait: true,
    ...(lang !== "ru" ? { lang } : {}),
  };

  // Прошлую готовую сказку не стираем, пока новая не написана: не вышло — возвращаем её как была.
  const restore = current?.status === "ready" && prev && prev.pages.length > 0 ? { ...prev, error: null } : null;

  if (kind === "tale2") {
    // #614 «Сказка 2.0», вариант Б: задание из шагов — план (tale_plan) → проверка кодом → (один повтор плана) → текст
    // (tale_v2 строго по плану). Этот запрос делает первый шаг; следующие — следующими запросами action write.
    const first: Tale2Job = {
      next: "plan",
      runningSince: null,
      tries: 0,
      noCache: Boolean(opts.again),
      charged,
      clean: Boolean(current),
      attempts: [],
      restore,
      explicit,
      fullNames,
      people,
    };
    const started = await saveTale(familyId, current, { status: "writing", data: { ...base, job: first } }, kind);
    await tale2Step(familyId, started, src);
    return getTaleView(familyId, kind, opts);
  }

  let extra = await saveTale(familyId, current, { status: "writing", data: base }, kind);

  try {
    // «История для самых маленьких» (явные поля, prompts/tale.md + tale.little.md)
    const input = { ...explicit, stories: taleInputStories(stories), ...(lang !== "ru" ? { lang } : {}) };
    const tale = await ai.run("tale", input, { noCache: Boolean(opts.again), familyId });
    let title = tale.title.trim() || TALE_TITLE[lang];
    let pages: TalePage[] = tale.pages
      .filter((p) => p.text.trim())
      .slice(0, TALE_MAX_PAGES)
      .map((p) => ({ text: p.text.trim(), illustrationPrompt: p.illustrationPrompt.trim() || p.text.trim() }));
    if (pages.length === 0) throw new Error("в сказке нет страниц");
    const last = pages.length - 1;
    if (explicit.grandchildren.length === 0 && lang === "ru") {
      // Имени внука не дали — модель не должна его придумывать (#44): нейтральное обращение «дружок».
      const known = knownWords(storytellerName, ...stories.flatMap((s) => [s.title, s.text_ru]));
      title = neutralizeChildName(title, known);
      pages = pages.map((p, i) => ({ ...p, text: neutralizeChildName(p.text, known, { vocative: i === last }) }));
    } else if (explicit.grandchildren.length === 0 && lang !== "ru") {
      // Л11b (#1439): сказка не по-русски — обращение по выдуманному имени на последней странице → нейтральное на языке сказки
      const known = knownWordsAny(storytellerName, title, ...stories.flatMap((s) => [s.title, s.text_ru]));
      pages = pages.map((p, i) => (i !== last ? p : { ...p, text: neutralizeChildNameLang(p.text, known, lang) }));
    }
    // #466: только имена (подстраховка, если модель вставила отчество / фамилию) и финал по выбору семьи
    // #523: латинская буква-двойник в русском слове («мечтa») → кириллица; промпт картинки — только латиницей
    title = fixMixedScript(namesOnly(title, fullNames, fixed));
    pages = pages.map((p, i) => {
      const text = fixMixedScript(namesOnly(p.text, fullNames, fixed));
      return { text: !taleBase.finale && i === last ? dropFinaleFor(text, lang) : text, illustrationPrompt: latinPrompt(p.illustrationPrompt, []) };
    });
    if (current) await removeImages(extra).catch((err) => console.error("[tale] старые картинки:", err instanceof Error ? err.message : err));
    extra = await saveTale(familyId, extra, { status: "ready", data: { ...base, title, pages } }, kind);
  } catch (e) {
    const failed = taleFailure(e);
    // «Написать заново» не получилось — попытка не сгорает, прежняя сказка на месте
    if (charged) await refundTaleRewrite(familyId, kind);
    if (restore) await saveTale(familyId, extra, { status: "ready", data: restore }, kind);
    else await saveTale(familyId, extra, { status: "failed", data: { ...base, error: failed.message } }, kind);
    throw failed;
  }
  return getTaleView(familyId, kind, opts);
}

/**
 * Р4а: какие галочки сняты — снятые сейчас (все id человека) и прежние у тех, кого пишущий не видит: книга ему закрыта, но
 * владелец этого внука уже убрал, и вернуться сам он не должен.
 */
function keptExcluded(all: readonly TaleGrandchild[], chosen: readonly TaleGrandchild[], before: readonly string[], known: ReadonlySet<string>): string[] {
  return [...new Set([...all.filter((g) => !chosen.includes(g)).flatMap(grandchildIds), ...before.filter((id) => !known.has(id))])];
}

/** Что сказать семье, когда текст сказки не получился. Полная причина (модели и ответы) — в логах Vercel и в /admin/ai (ai_usage). */
function taleFailure(e: unknown): TaleError {
  const unavailable = e instanceof AiUnavailableError;
  console.error("[tale] текст:", e instanceof Error ? e.message : e);
  return unavailable ? taleErr("unavailable", "api.tale.aiBusy") : taleErr("not_ready", "api.tale.failed");
}

/**
 * #614: один шаг задания «Сказки 2.0» (в своей функции, лимит 60 с; модель — ≤ 35 с на попытку):
 *   plan        — план (шаг ИИ tale_plan) и проверка кодом (lib/tale/plan.ts → checkPlan);
 *   plan_retry  — проверка нашла нарушения: один повтор плана с замечаниями;
 *   text        — текст строго по лучшему из планов (tale_v2, план во входе); план не прошёл проверку и после повтора —
 *                 сказка всё равно пишется (покупку не блокируем), в /admin/tales — пометка. Текст тоже проверяет код
 *                 (checkText: числа из жизни, даты, настоящие имена и места, трудные темы);
 *   text_retry  — в тексте нашлись нарушения: один повтор с замечаниями, семье уходит текст с меньшим числом нарушений.
 * Результат шага — в строке сказки (data.job); не вышло — попытка «Написать заново» возвращается, прежняя сказка на месте.
 */
async function tale2Step(familyId: string, row: Extra, src: TaleSource): Promise<void> {
  const kind: TaleKind = "tale2";
  const saved = dataOf(row);
  const job = saved?.job;
  if (!saved || !job) return;
  const { job: _job, ...base } = saved;
  void _job;
  const startedAt = Date.now();
  const running: Tale2Job = { ...job, runningSince: new Date(startedAt).toISOString(), tries: job.tries + 1 };
  // #651: лок по строке — шаг берёт тот, чья запись «выполняется» прошла первой; страница и сервер один шаг дважды не делают
  const claimed = await saveTaleIfSame(familyId, row, { status: "writing", data: { ...base, job: running } }, kind);
  if (!claimed) throw taleErr("busy", "api.tale.busy");
  const extra = claimed;
  /** Записать итог шага, если строка всё ещё наша (её не забрал другой запуск зависшего шага) */
  const finish = async (patch: { status: string; data: TaleData }): Promise<boolean> => {
    const saved = await saveTaleIfSame(familyId, extra, patch, kind);
    if (!saved) console.warn(`[tale] ${familyId}: шаг «${job.next}» — строку сказки уже изменил другой запуск, результат не пишем`);
    return Boolean(saved);
  };
  try {
    if (job.tries >= TALE2_STEP_TRIES) throw new Error(`шаг «${job.next}» не завершился за ${job.tries} попытки`);
    // истории задания — те же, что выбраны на первом шаге (по id, в том же порядке жизни)
    const byId = new Map(src.stories.map((s) => [s.id, s]));
    const stories = base.storyIds.flatMap((id) => (byId.get(id) && isTaleStory(byId.get(id)!) ? [byId.get(id)!] : []));
    if (stories.length < TALE_MIN_STORIES) throw new Error("истории сказки больше не готовы");
    const forPlan = planStories(stories);
    const run = { noCache: job.noCache, familyId, deadline: startedAt + TALE2_STEP_DEADLINE_MS };
    // Л9b (#1431): язык сказки записан в строке на первом шаге (книга без русского); нет — ru, вход и кэш прежние
    const lang = originOf(base);

    if (job.next === "plan" || job.next === "plan_retry") {
      const prev = job.next === "plan_retry" ? job.attempts[0] : undefined;
      const attempt = await planAttempt(ai, forPlan, { gender: job.explicit.gender, pages: TALE2_PAGES, ...(prev ? { prev } : {}), ...(lang !== "ru" ? { lang } : {}) }, run);
      const attempts = [...job.attempts, attempt];
      const retry = needsPlanRetry(attempts);
      if (!retry && !betterPlan(attempts)) throw new Error("план сказки не получился: нет цели или шагов");
      if (!attempt.check.ok) console.warn(`[tale] ${familyId}: план, попытка ${attempts.length} — ${attempt.check.violations.map((v) => v.code).join(", ")}`);
      await finish({ status: "writing", data: { ...base, job: { ...job, attempts, stories: forPlan.map((p) => ({ id: p.id, storyId: p.storyId, title: p.title, block: p.block })), next: retry ? "plan_retry" : "text", runningSince: null, tries: 0 } } });
      return;
    }

    const plan = storedPlan(job.attempts, forPlan);
    if (!plan) throw new Error("плана сказки нет");
    const texts = new Map(forPlan.map((p, i) => [p.id, stories[i]!.text_ru ?? ""]));
    const forText = planForText(plan.plan, forPlan, texts);
    const prior = job.next === "text_retry" ? job.draft : undefined;
    const tale = await ai.run("tale_v2", taleV2Input(job.explicit, forText, prior ? { pages: prior.pages.map((p) => p.text), violations: prior.violations } : undefined, lang), run);
    // герои — из плана: одни и те же на всех страницах, внешность не меняется (#614)
    const heroes: TaleHero[] = forText.plan.heroes.filter((h) => h.name);
    const title = fixMixedScript(namesOnly(tale.title.trim() || TALE_TITLE[lang], job.fullNames, job.people.fixedNames));
    // #523: промпт картинки — только латиницей (русские имена героев → их внешность из look)
    let pages: TalePage[] = tale.pages
      .filter((p) => p.text.trim())
      .slice(0, TALE2_MAX_PAGES)
      .map((p) => ({ text: p.text.trim(), illustrationPrompt: latinPrompt(p.illustrationPrompt.trim() || "a gentle fairy-tale scene", heroes) }));
    if (pages.length === 0) throw new Error("в сказке нет страниц");
    const last = pages.length - 1;
    const storytellerName = base.storytellerName ?? job.explicit.storytellerName;
    if (job.explicit.grandchildren.length === 0 && lang === "ru") {
      // Имени внука не дали — модель не должна его придумывать (#44). Герои носят прозвища («Журавлёнок, послушай…») —
      // их знаем и проверяем только последнюю страницу.
      const known = knownWords(storytellerName, ...stories.flatMap((s) => [s.title, s.text_ru]), ...heroes.map((h) => h.name), title);
      pages = pages.map((p, i) => (i !== last ? p : { ...p, text: neutralizeChildName(p.text, known, { vocative: true }) }));
    } else if (job.explicit.grandchildren.length === 0 && lang !== "ru") {
      // Л11b (#1439): то же на языке сказки — нейтральное обращение её языком
      const known = knownWordsAny(storytellerName, ...stories.flatMap((s) => [s.title, s.text_ru]), ...heroes.map((h) => h.name), title);
      pages = pages.map((p, i) => (i !== last ? p : { ...p, text: neutralizeChildNameLang(p.text, known, lang) }));
    }
    // #466: только имена и финал по выбору семьи; #523: латинская буква-двойник в русском слове → кириллица
    pages = pages.map((p, i) => {
      const text = fixMixedScript(namesOnly(p.text, job.fullNames, job.people.fixedNames));
      return { ...p, text: !job.explicit.finale && i === last ? dropFinaleFor(text, lang) : text };
    });
    // #614: текст проверяет код — числа из жизни, даты, настоящие имена и места, трудные темы. Нарушение — один повтор
    // текста с замечанием (следующим шагом задания); после повтора семье уходит текст с меньшим числом нарушений.
    const violations = checkText(
      pages.map((p) => p.text),
      { stories: stories.map((st) => ({ title: st.title ?? "", text_ru: st.text_ru ?? "" })), title, heroes, allowed: [storytellerName, job.explicit.storytellerName, ...job.explicit.grandchildren], ...(lang !== "ru" ? { lang } : {}) },
    );
    const current: Tale2Draft = { title, moral: tale.moral.trim(), coverPrompt: tale.coverPrompt.trim(), pages, violations };
    if (!prior && violations.length) {
      console.warn(`[tale] ${familyId}: текст, нарушения — ${violations.map((v) => `${v.code} стр. ${v.page}`).join(", ")}`);
      await finish({ status: "writing", data: { ...base, job: { ...job, next: "text_retry", draft: current, runningSince: null, tries: 0 } } });
      return;
    }
    const best = prior && prior.violations.length < violations.length ? prior : current;
    const heroLook = heroes.find((h) => h.look)?.look ?? "the main character of the fairy tale";
    const data: TaleData = {
      ...base,
      title: best.title,
      pages: best.pages,
      moral: fixMixedScript(namesOnly((lang === "ru" ? moralOf(best.moral || plan.plan.moral, best.pages.map((p) => p.text)) : best.moral || plan.plan.moral).trim(), job.fullNames, job.people.fixedNames)) || null,
      heroes,
      cover: { illustrationPrompt: latinPrompt(best.coverPrompt || `${heroLook} in a wide landscape; portrait cover: the top third is calm open sky for the title`, heroes) },
      // карточка героев — в начало каждой картинки (один герой одинаков на всех страницах)
      ...(base.base ? { base: { ...base.base, appearance: castCard(heroes, job.people) } } : {}),
      plan,
      textCheck: { violations: best.violations, retried: Boolean(prior), first: prior ? prior.violations.length : violations.length },
    };
    // картинки прошлой сказки убираем до записи «готова» (после неё страница сразу просит новые) и только если строка ещё
    // наша: иначе этот же шаг уже закончил другой запуск и картинки в папке — уже новой сказки
    if (job.clean && (await latestTale(familyId, kind))?.updated_at === extra.updated_at) {
      await removeImages(extra).catch((err) => console.error("[tale] старые картинки:", err instanceof Error ? err.message : err));
    }
    await finish({ status: "ready", data });
  } catch (e) {
    const failed = taleFailure(e);
    // попытку возвращаем один раз — тот запуск, чья запись «не получилась» прошла
    const mine = await finish(job.restore ? { status: "ready", data: job.restore } : { status: "failed", data: { ...base, error: failed.message } });
    if (mine && job.charged) await refundTaleRewrite(familyId, kind);
    throw failed;
  }
}

// ---------------- #651 сервер дописывает сказку без открытой страницы ----------------

export interface Tale2Continue {
  /** Шаг, который сделал этот вызов (null — не делал: нечего, рано или шаг уже взят) */
  step: Tale2Job["next"] | null;
  /** Что со сказкой после вызова: none — задания нет (готова, не начата, не получилась) */
  status: "writing" | "ready" | "failed" | "none" | "off";
  /** Следующий шаг ждёт запуска — цепочка зовёт себя ещё раз */
  more: boolean;
  /** Почему шаг не сделан */
  skipped?: "busy" | "grace";
}

/** Шаг ждёт запуска достаточно долго, чтобы считать, что страницу закрыли (или шаг завис: функцию убили) */
function serverDue(row: Extra, job: Tale2Job): boolean {
  return jobState(job) === "due" && Date.now() - Date.parse(row.updated_at) >= TALE2_SERVER_GRACE_MS;
}

/**
 * #651: семьи, чья оплаченная «Сказка 2.0» остановилась между шагами задания: страницу закрыли, следующий шаг ждёт дольше
 * TALE2_SERVER_GRACE_MS (или шаг завис). Их подхватывает таймер конвейера (/api/cron/kick → /api/cron/tale).
 */
export async function dueTales2(limit = 20): Promise<string[]> {
  const db = taleDb();
  const rows: Extra[] = db
    ? await db.extrasByStatus(EXTRA_TYPE.tale2, "writing").catch(fail("сказки"))
    : [...memory().values()].map((m) => m.extra).filter((e) => e.type === EXTRA_TYPE.tale2 && e.status === "writing");
  const due = rows.filter((e) => {
    const job = dataOf(e)?.job;
    return job ? serverDue(e, job) : false;
  });
  return [...new Set(due.map((e) => e.family_id))].slice(0, limit);
}

/**
 * #651: один шаг задания «Сказки 2.0» от имени сервера — без открытой страницы (/api/cron/tale). Тот же tale2Step и тот же
 * лок по строке, что у запроса страницы: шаг уже взят — не делаем. first — подхват таймером: только если шаг ждёт дольше
 * TALE2_SERVER_GRACE_MS (страница, если она открыта, толкает шаги сама); дальше по цепочке — сразу. Сбой шага сюда не
 * летит: сказка уже отмечена «не получилась» (или возвращена прежняя), попытка возвращена — как у запроса страницы.
 */
export async function continueTale2(familyId: string, opts: { first?: boolean } = {}): Promise<Tale2Continue> {
  const kind: TaleKind = "tale2";
  const [row, src] = await Promise.all([latestTale(familyId, kind), loadSourceForWriting(familyId)]);
  if (!taleBaseOn(flagCtx(src), kind)) return { step: null, status: "off", more: false };
  const job = row?.status === "writing" ? (dataOf(row)?.job ?? null) : null;
  if (!row || !job) return { step: null, status: row?.status === "ready" || row?.status === "failed" ? row.status : "none", more: false };
  if (jobState(job) === "running") return { step: null, status: "writing", more: false, skipped: "busy" };
  if (opts.first && !serverDue(row, job)) return { step: null, status: "writing", more: false, skipped: "grace" };
  try {
    await tale2Step(familyId, row, src);
  } catch (e) {
    if (e instanceof TaleError && e.code === "busy") return { step: null, status: "writing", more: false, skipped: "busy" };
    if (!(e instanceof TaleError)) throw e;
  }
  const after = await latestTale(familyId, kind);
  const next = after?.status === "writing" ? (dataOf(after)?.job ?? null) : null;
  const status = after?.status === "ready" || after?.status === "failed" || after?.status === "writing" ? after.status : "none";
  return { step: job.next, status, more: Boolean(next && jobState(next) === "due") };
}

/**
 * #614: все шаги задания подряд, пока сказка не готова (тесты, сид демо, createTale): то же, что делает страница, когда
 * шлёт action write, пока view.resume. В продукте шаги идут отдельными запросами — каждый в своей функции.
 */
export async function writeTaleSteps(familyId: string, opts: WriteTaleOptions = {}): Promise<TaleView> {
  let view = await writeTale(familyId, opts);
  for (let i = 0; i < 5 && view.status === "writing" && view.resume; i++) view = await writeTale(familyId, { kind: opts.kind, token: opts.token });
  return view;
}

export interface IllustrateResult {
  page: number;
  image: string;
  /** картинка из готового набора: художник был недоступен */
  fallback: boolean;
  /** что сказать семье, если нарисовать не вышло */
  notice: string | null;
}

const FALLBACK_NOTICE = "Художник сейчас занят — пока поставили картинку из нашего набора. Позже можно нарисовать свою.";

/**
 * Нарисовать картинку страницы (шаг illustrate, общий стиль). regenerate — мимо кэша, старая заменяется.
 * Художник недоступен (ошибка, таймаут, «остывает») — пустого места нет: остаётся прежняя картинка или
 * ставится картинка из набора в том же стиле. fallback — сразу из набора (страница не дождалась ответа сервера).
 * page = TALE_COVER_PAGE — обложка «Сказки 2.0» (своя картинка: главный герой и его мир, верх — под название).
 */
export async function illustratePage(
  familyId: string,
  page: number,
  opts: { regenerate?: boolean; fallback?: boolean; kind?: TaleKind } = {},
): Promise<IllustrateResult> {
  const kind = opts.kind ?? "little";
  const extra = await latestTale(familyId, kind);
  const data = dataOf(extra);
  if (!extra || !data || extra.status !== "ready") throw taleErr("not_ready", "api.tale.notReady");
  const isCover = page === TALE_COVER_PAGE && Boolean(data.cover);
  const p = isCover ? { illustrationPrompt: data.cover!.illustrationPrompt } : data.pages[page];
  if (!Number.isInteger(page) || !p) throw taleErr("bad_page", "api.tale.badPage");

  const urls = await imageUrls(extra, data.pages.length, Boolean(data.cover));
  const existing = (isCover ? urls[data.pages.length] : urls[page]) ?? null;
  if (existing && (!opts.regenerate || opts.fallback)) return { page, image: existing.url, fallback: existing.fallback, notice: null };
  // #532: у двух новых продуктов отдельного «Перерисовать» нет — только своя картинка вместо картинки из набора
  // (художник был занят) или картинка, которой нет. Новые картинки целиком — «Написать заново» (одна перегенерация).
  if (data.portrait && existing && !existing.fallback) throw taleErr("no_redraw", "api.tale.noRedraw");
  if (!opts.fallback) {
    try {
      // #466: карточка внешности героев — в каждом промпте (одна на сказку); сказка 1.0 — промпт и вход как были.
      // #475: с флагом — портрет на всю страницу (size), перед сохранением — в формат, который встроится в PDF.
      // #523: промпт только латиницей (сказки, написанные до правки, — тоже); #532: качество medium — только новые продукты
      const prompt = data.portrait ? latinPrompt(p.illustrationPrompt, data.heroes ?? []) : p.illustrationPrompt;
      const img = await ai.run(
        "illustrate",
        { prompt: withAppearance(prompt, data.base?.appearance), style: data.style, ...(data.portrait ? { size: "portrait" as const, quality: TALE_IMAGE_QUALITY } : {}) },
        { noCache: Boolean(opts.regenerate), familyId },
      );
      return { page, image: await storeImage(extra, page, data.portrait ? await pdfFriendly(img) : img), fallback: false, notice: null };
    } catch (e) {
      // AiUnavailableError перечисляет модели и причины (403 «organization must be verified», 429, timeout…)
      console.error(`[tale] картинка ${page}:`, e instanceof Error ? e.message : e);
      if (existing) return { page, image: existing.url, fallback: existing.fallback, notice: "Художник сейчас занят — оставили прежнюю картинку. Попробуйте позже." };
    }
  }
  const image = await storeImage(extra, page, await fallbackArt(page, Boolean(data.portrait), kind), true);
  return { page, image, fallback: true, notice: FALLBACK_NOTICE };
}

// ---------------- #466 языки: та же сказка, картинки общие ----------------

const PARA = /\n\s*\n/;

/**
 * Сказка на языке книги (TALES §4.4): перевод через роутер (translate, промпт translate.<lang>.md, кэш ai_cache).
 * Одна страница = абзац: вся сказка одним вызовом; число абзацев не сошлось — по странице (дороже, но точно).
 * Мораль «Сказки 2.0» — последним абзацем того же вызова. Картинки не перерисовываются: на них нет текста.
 */
export async function translateTale(familyId: string, lang: BookLang, kind: TaleKind = "little"): Promise<TaleText> {
  const [extra, src] = await Promise.all([latestTale(familyId, kind), loadSource(familyId)]);
  if (!taleBaseOn(flagCtx(src), kind)) throw taleErr("bad_lang", "api.tale.langsOff");
  const data = dataOf(extra);
  if (!extra || !data || extra.status !== "ready" || !data.title) throw taleErr("not_ready", "api.tale.notReady");
  const moral = data.moral?.trim() || null;
  // Л9b (#1431): оригинал — язык, на котором сказка написана (ru или основной язык книги без русского); перевод — с него
  const origin = originOf(data);
  if (lang === origin) return { title: data.title, pages: data.pages.map((p) => p.text), ...(moral ? { moral } : {}) };
  if (!(taleLangs(src, origin) as readonly BookLang[]).includes(lang)) throw taleErr("bad_lang", "api.tale.noLang");
  const have = data.texts?.[lang];
  if (have && have.pages.length === data.pages.length && Boolean(have.moral) === Boolean(moral)) return have;

  const ru = [...data.pages.map((p) => p.text), ...(moral ? [moral] : [])];
  const run = (text: string, title: string) =>
    ai.run("translate", translateInput(origin, lang, { text_ru: text, title, quote: "" }), { familyId });
  let parts: string[];
  let title: string;
  try {
    const all = await run(ru.join("\n\n"), data.title);
    title = all.title_ko.trim() || data.title;
    parts = all.text_ko.split(PARA).map((x) => x.trim()).filter(Boolean);
    if (parts.length !== ru.length) {
      const each = await Promise.all(ru.map((p) => run(p, "")));
      parts = each.map((o, i) => o.text_ko.trim() || ru[i]!);
    }
  } catch (e) {
    console.error(`[tale] перевод ${lang}:`, e instanceof Error ? e.message : e);
    const unavailable = e instanceof AiUnavailableError;
    throw taleErr(unavailable ? "unavailable" : "not_ready", "api.tale.translateFailed");
  }
  const text: TaleText = { title, pages: parts.slice(0, data.pages.length), ...(moral ? { moral: parts[data.pages.length] ?? moral } : {}) };
  // свежая строка: параллельный перевод другого языка не должен потеряться
  const fresh = dataOf(await latestTale(familyId, kind));
  if (!fresh || fresh.title !== data.title) return text; // сказку переписали, пока переводили
  await saveTale(familyId, extra, { status: "ready", data: { ...fresh, texts: { ...(fresh.texts ?? {}), [lang]: text } } }, kind);
  return text;
}

// ---------------- #466 PDF ----------------

export interface TalePdfSource {
  kind: TaleKind;
  lang: BookLang;
  title: string;
  dedication: string[];
  pages: { text: string; image: { data: Buffer; mime: string } | null }[];
  /** «Сказка 2.0»: своя картинка обложки (нет — обложка берёт картинку первой страницы) */
  cover: { data: Buffer; mime: string } | null;
  /** «Сказка 2.0»: мораль на языке PDF */
  moral: string | null;
  fonts: TaleFontSet[];
}

type Bytes = { data: Buffer; mime: string } | null;

/** Картинки страниц байтами; withCover — последним элементом обложка «Сказки 2.0». */
async function imageBytes(extra: Extra, count: number, withCover = false): Promise<Bytes[]> {
  const numbers = [...Array.from({ length: count }, (_, i) => i), ...(withCover ? [TALE_COVER_PAGE] : [])];
  const store = objectStoreOrNull();
  if (!store) {
    const images = memOf(extra)?.images;
    return numbers.map((i) => {
      const m = /^data:([^;]+);base64,(.*)$/.exec(images?.get(i)?.url ?? "");
      return m ? { mime: m[1]!, data: Buffer.from(m[2]!, "base64") } : null;
    });
  }
  const files = await listImages(extra);
  return Promise.all(
    numbers.map(async (i) => {
      const f = files.get(i);
      if (!f) return null;
      const dl = await getBytes(store, BUCKETS.illustrations, f.latest).catch(() => null);
      if (!dl) return null;
      const ext = f.latest.split(".").pop() ?? "";
      const mime = dl.contentType || Object.entries(EXT).find(([, e]) => e === ext)?.[0] || "image/png";
      return { mime, data: Buffer.from(dl.bytes) };
    }),
  );
}

/**
 * Посвящение: имена внуков на языке PDF. #474: по-корейски — хангылем из name_ko древа (только имя); у кого написания
 * нет — кириллицей, как раньше.
 */
export function dedicationNames(base: Pick<TaleBaseData, "grandchildren" | "grandchildrenKo"> | undefined, lang: BookLang): string[] {
  const names = base?.grandchildren ?? [];
  if (lang !== "ko") return names;
  return names.map((n, i) => base?.grandchildrenKo?.[i]?.trim() || n);
}

/** Всё для PDF сказки на языке lang: текст (перевод — если ещё нет), картинки (общие), посвящение внукам. */
export async function taleForPdf(familyId: string, lang: BookLang, kind: TaleKind = "little"): Promise<TalePdfSource> {
  const src = await loadSource(familyId);
  const ctx = flagCtx(src);
  if (!taleBaseOn(ctx, kind)) throw taleErr("bad_lang", "api.tale.noPdf");
  const text = await translateTale(familyId, lang, kind);
  const extra = await latestTale(familyId, kind);
  const data = dataOf(extra)!;
  const withCover = Boolean(data.cover);
  const images = await imageBytes(extra!, data.pages.length, withCover);
  // чат U (флаг name_spelling): правки имён семьи — и в PDF сказки (текст и посвящение на языке PDF)
  const spell = await familySpeller(ctx);
  const t = spellTaleText(text, lang, spell);
  return {
    kind,
    lang,
    title: t.title,
    dedication: dedicationNames(data.base, lang).map((n) => spell.text(n, lang)),
    pages: t.pages.map((p, i) => ({ text: p, image: images[i] ?? null })),
    cover: withCover ? (images[data.pages.length] ?? null) : null,
    moral: t.moral ?? null,
    fonts: taleFontSets(ctx, kind),
  };
}

// ---------------- #614 план сказки для команды (/admin/tales) ----------------

export interface AdminTalePlan {
  familyId: string;
  status: string;
  title: string | null;
  updatedAt: string;
  /** План, по которому написана сказка (или лучший из готовых попыток, пока она пишется); null — плана ещё нет */
  plan: StoredPlan | null;
  /** Сказка пишется: какой шаг задания следующий */
  next: Tale2Job["next"] | null;
  /** Проверка текста кодом: нарушения ушедшего семье текста, был ли повтор */
  text: StoredTextCheck | null;
}

/**
 * Планы последних «Сказок 2.0» — только для команды (/admin/tales): цель, препятствия, шаги с историями-опорами и
 * результат проверки кода. Семье план не показываем: в TaleView его нет.
 */
export async function adminTalePlans(limit = 30): Promise<AdminTalePlan[]> {
  const db = taleDb();
  const rows: Extra[] = db
    ? await db.recentExtras(EXTRA_TYPE.tale2, limit).catch(fail("сказки"))
    : [...memory().values()].map((m) => m.extra).filter((e) => e.type === EXTRA_TYPE.tale2);
  return rows
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, limit)
    .map((e) => {
      const d = dataOf(e)!;
      const job = e.status === "writing" ? (d.job ?? null) : null;
      // пока сказка пишется — показываем то, что уже есть: лучший из готовых планов задания
      const pending = job?.attempts.length ? storedPlan(job.attempts, (job.stories ?? []).map((x) => ({ ...x, year: null, text_ru: "" }))) : null;
      return { familyId: e.family_id, status: e.status, title: d.title, updatedAt: e.updated_at, plan: job ? pending : (d.plan ?? null), next: job?.next ?? null, text: job ? null : (d.textCheck ?? null) };
    });
}

/** Вся сказка за один вызов: текст, затем все картинки параллельно. Неудачные картинки не роняют сказку. */
export async function createTale(familyId: string, opts: WriteTaleOptions = {}): Promise<TaleView> {
  const kind = opts.kind ?? "little";
  const view = await writeTaleSteps(familyId, opts);
  await Promise.allSettled([...view.pages.map((_, i) => i), ...(view.cover ? [TALE_COVER_PAGE] : [])].map((i) => illustratePage(familyId, i, { kind })));
  return getTaleView(familyId, kind, opts);
}
