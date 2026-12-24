// #572 вариант Б — что входит в студийную библиотеку: все фразы, которые интервью говорит одинаково для всех семей.
// Вопросы банка (v1 и v2, все культурные пакеты, по-русски), фразы-мостики движка, переходы между разделами, бережные
// приписки костяка и стандартные переспросы. Фразы с вплетёнными именами и местами, уточнения модели — живой синтез (Г).
// Л3c (решение Данила 17.12): библиотека на пяти языках — у kk, ko, en, uk те же вопросы банка и фразы каталога
// (lib/interview/phrases) на своём языке; язык попадает в библиотеку, когда в реестре у его слоя «вопросы» есть голос.
// ТР4: шестой — tr (те же части, что у en / uk), в самом конце списка: порядок прежних клипов не меняется.
import { CULTURE_PACKS, packQuestionText, resolveBank } from "@/content/packs";
import { BLOCKS } from "@/content/questions/blocks";
import { bankFor, SPINE } from "@/content/questions/spine";
import { GAP_PHRASES, YEAR_ASK } from "@/lib/interview/gaps";
import { blockResume, blockTransition } from "@/lib/interview/policy";
import { CONFIRM_TAIL } from "@/lib/interview/names";
import { GENDER_TEXTS, nameAskText, RECIPE_FOLLOWUP } from "@/lib/interview/spine";
import { LIFE_BLOCKS } from "@/lib/types";
import { hasVoice } from "@/lib/i18n/languages";
import { fixedTexts, group, phrase, PHRASE_LANGS, templatePatterns, type PhraseDef, type PhraseLang } from "@/lib/interview/phrases";
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { introTexts } from "@/lib/audiobook/intro";
import { ruRule } from "./pronounce";
import { normalizeText, splitSentences, textKey } from "./text";

export type LibraryKind = "question" | "bridge" | "reask" | "gentle" | "filler" | "ack" | "neutral";

/** Языки библиотеки, кроме русского: текст идёт в синтез как есть (без русских правил произношения). */
export type LibraryLang = Exclude<PhraseLang, "ru">;

export interface LibraryText {
  key: string;
  text: string;
  kind: LibraryKind;
  /** id вопроса банка / имя фразы — для админки */
  ref: string;
  /**
   * Фраза не по-русски: kk (рассказчик «По-казахски», флаг spoken_kk) и, с Л3c, ko / en / uk (с ТР4 — tr) — языки, у которых в реестре
   * включён голос. Синтез — без замены казахских букв и без русских форм произношения.
   */
  lang?: LibraryLang;
}

/** Разрешение не отвечать по-казахски — дословно из вычитанного носителем текста hardship-04 (каталог фраз: gentle:skip, kk). */
export const KK_SKIP = phrase("gentle:skip", "kk");
/** В тексте вопроса разрешение уже есть — приписку не добавляем. */
const KK_PERMITS = /жауап бермеу|өткізіп жібер|Бөліскіңіз келген/u;
const GENTLE_IDS: ReadonlySet<string> = new Set(SPINE.filter((i) => i.gentle).flatMap((i) => i.questions));

/** Что звучит по-казахски на вопрос банка: текст kk; у бережного вопроса без разрешения в тексте — ещё KK_SKIP. */
export function kkSpeech(id: string, kk: string): string {
  return GENTLE_IDS.has(id) && !KK_PERMITS.test(kk) ? `${kk.trim()} ${KK_SKIP}` : kk.trim();
}

/** Казахские тексты вопросов банка: костяк и слой kz. */
export function kkBankQuestions(): { id: string; kk: string }[] {
  return [["general"], ["general", "kz"]].flatMap((packs) =>
    bankFor(packs, "ru", { bookAssembler: true }).flatMap((q) => (q.kk?.trim() ? [{ id: q.id, kk: q.kk.trim() }] : [])),
  );
}

const ru = (prefix: string) => group(prefix).map((p) => p.text.ru);

/**
 * Неизменные фразы движка интервью (lib/interview/engine.ts → PHRASES). Л1a: тексты — в каталоге фраз
 * (lib/interview/phrases, id `engine:<имя>`), движок и библиотека берут их оттуда.
 */
export const ENGINE_PHRASES: Readonly<Record<string, string>> = Object.fromEntries(
  ["greeting", "welcomeBack", "refused", "skip", "later", "saved", "pause", "finished"].map((name) => [name, phrase(`engine:${name}`, "ru")]),
);

/**
 * #593 фразы-ожидания: звучат, только если живой синтез (мостик модели, вопрос с именем, уточнение) не готов к моменту,
 * когда пора говорить, — вместо тишины. Короткие, нейтральные, без «спасибо» (его часто говорит мостик), голосом
 * интервьюера (женский род). Подряд одна и та же не звучит (speak.ts). Тексты на всех языках — каталог, `filler:N`.
 */
export const FILLERS: readonly string[] = ru("filler");

/**
 * U2 (флаг voice_sync) фразы-ожидания одной очереди звука: короткие (≤ 1,5 с — до трёх слов), тёплые, без «спасибо»
 * (его скажет мостик) и без обещания вопроса (экран может смениться и без мостика). За одно ожидание — не больше двух,
 * две одинаковые подряд и одна и та же в соседних ожиданиях не звучат (speak.ts → voice-sync.ts). Пул 15–18 фраз.
 * Синтез — маршрут tts, как у всей библиотеки (Actions → voice-library: новые фразы без дублей). Каталог — `wait:N`.
 */
export const SYNC_FILLERS: readonly string[] = ru("wait");

/**
 * #593 (поправка Данила) отклики: звучат сразу, как рассказчик закончил ответ (нажал «Отправить»), — пока идут
 * расшифровка и next_question. Около секунды, без вопроса; подряд один и тот же не звучит (speak.ts → speakAck). Каталог — `ack:N`.
 */
export const ACKS: readonly string[] = ru("ack");

/**
 * #593 нейтральные мостики: живой мостик модели не успел за 8 с — вместо него звучит один из этих, затем вопрос.
 * Не совпадают с мостиком заглушки ИИ (mock), чтобы e2e проверял живой. Каталог — `neutral:N`.
 */
export const NEUTRAL_BRIDGES: readonly string[] = ru("neutral");

/**
 * Л1a: языки, на которых фразы движка уже озвучиваются клипами библиотеки, — у которых слой «вопросы» реестра языков
 * (lib/i18n/languages.ts) ссылается на файл голоса lib/voice/* (kk — lib/voice/kk.ts; ko, en, uk — с Л3c, tr — с ТР4,
 * этот файл). ru — своя часть библиотеки, как до Л1a. Решение «есть голос» — hasVoice реестра (его же читает оплата).
 */
export function voicedLangs(): LibraryLang[] {
  return PHRASE_LANGS.filter((l): l is LibraryLang => l !== "ru" && hasVoice(l));
}

/**
 * ТР4: языки, получившие голос после аудиокниги (А1), — их клипы идут в самом конце библиотеки, после заставок глав,
 * чтобы порядок прежних клипов не менялся. Новый язык с голосом — сюда же (в конец).
 */
const LATE_VOICED: readonly LibraryLang[] = ["tr"];

/** Наборы пакетов, чьи вопросы звучат на языке: костяк и слой культуры этого языка (и слои, где у вопроса есть текст языка). */
const BANK_PACKS: Record<LibraryLang, string[][]> = {
  kk: [["general"], ["general", "kz"]],
  ko: [["general"], ["general", "koryo"]],
  // Л4c (#1343): и слой kz — казахская семья с рассказом по-английски / по-украински
  en: [["general"], ["general", "ua"], ["general", "koryo"], ["general", "kz"]],
  uk: [["general"], ["general", "ua"], ["general", "kz"]],
  // ТР2 (#1540): тексты tr есть у костяка и всех слоёв; ТР4 — голос (клипы библиотеки), как en / uk
  tr: [["general"], ["general", "koryo"], ["general", "kz"], ["general", "ua"]],
};

/**
 * Л3c: тексты вопросов банка на языке (костяк v2 и слои) — что озвучить клипом. Текст — как его покажет экран
 * (packQuestionText: reword слоя заменяет текст костяка целиком; нет текста языка — вопроса нет).
 */
export function bankQuestionsIn(lang: LibraryLang): { id: string; text: string }[] {
  if (lang === "kk") return kkBankQuestions().map((q) => ({ id: q.id, text: q.kk }));
  return BANK_PACKS[lang].flatMap((packs) =>
    bankFor(packs, "ru", { bookAssembler: true }).flatMap((q) => {
      const text = packQuestionText(packs, q.id, lang)?.trim();
      return text ? [{ id: q.id, text }] : [];
    }),
  );
}

/** ref клипа фразы каталога на языке: `kk:filler:1` (по-русски ref — прежний, без префикса языка). */
const catalogRef = (lang: PhraseLang, p: PhraseDef) => `${lang}:${p.id}`;

/** Бережная приписка пункта костяка — как gentlePhrase в lib/interview/spine.ts (с точкой в конце). */
const gentlePhrase = (g: string) => (/[.!?…]$/.test(g.trim()) ? g.trim() : `${g.trim()}.`);

let cached: LibraryText[] | null = null;

/** Все фразы библиотеки, без повторов (по нормализованному тексту), в стабильном порядке: вопросы → мостики → прочее. */
/** #776: новые короткие фразы-ожидания очереди звука (voice_sync) — в базе вид `filler`, отличаются только `ref = wait:N`. */
export const isSyncFiller = (t: { kind: string; ref: string }) => t.kind === "filler" && /^(?:[a-z]{2}:)?wait:\d+$/.test(t.ref); // Л1a: и `kk:wait:N`

/** #776: библиотека для /admin/voice — прежние фразы и отдельной группой новые фразы-ожидания (порядок внутри — как был). */
export function splitSyncFillers<T extends { kind: string; ref: string }>(items: readonly T[]): { main: T[]; sync: T[] } {
  return { main: items.filter((t) => !isSyncFiller(t)), sync: items.filter(isSyncFiller) };
}

/** А5: слои традиций, чьи вопросы озвучены после всего остального, — в конце списка, чтобы порядок прежних клипов не сдвинулся. */
const LATE_PACKS: readonly string[] = ["tr"];

export function libraryTexts(): LibraryText[] {
  if (cached) return cached;
  const out = new Map<string, LibraryText>();
  const add = (text: string, kind: LibraryKind, ref: string, lang?: LibraryLang) => {
    const t = normalizeText(text);
    if (!t) return;
    const key = textKey(t);
    if (!out.has(key)) out.set(key, { key, text: t, kind, ref, ...(lang ? { lang } : {}) });
  };
  const layers = Object.keys(CULTURE_PACKS).filter((l) => !LATE_PACKS.includes(l)); // порядок прежних клипов не меняется
  const combos: string[][] = [["general"], ...layers.map((l) => ["general", l])];
  for (const packs of combos) {
    for (const v2 of [true, false]) {
      let bank: { id: string; ru: string }[] = [];
      try {
        bank = v2 ? bankFor(packs, "ru", { bookAssembler: true }) : resolveBank(packs, "ru");
      } catch {
        continue; // слой без русского текста — не наш случай (интервью v2 — только по-русски)
      }
      for (const q of bank) add(q.ru, "question", q.id);
    }
  }
  for (const [name, text] of Object.entries(ENGINE_PHRASES)) add(text, "bridge", name);
  for (const b of LIFE_BLOCKS) add(blockTransition(b), "bridge", `transition:${b}`);
  for (const item of SPINE) if (item.gentle) add(gentlePhrase(item.gentle), "gentle", item.id);
  add(CONFIRM_TAIL, "reask", "confirm_tail");
  FILLERS.forEach((f, i) => add(f, "filler", `filler:${i + 1}`));
  SYNC_FILLERS.forEach((f, i) => add(f, "filler", `wait:${i + 1}`)); // U2 (флаг voice_sync)
  ACKS.forEach((f, i) => add(f, "ack", `ack:${i + 1}`));
  NEUTRAL_BRIDGES.forEach((f, i) => add(f, "neutral", `neutral:${i + 1}`));
  add(RECIPE_FOLLOWUP, "reask", "recipe");
  // #621: вопрос банка по полу рассказчика (м / ж / пол не указан) и переспрос имени близкого без домашнего слова.
  // Переспрос с домашним словом («Вы называли её апа, а как её звали по имени?») — живой синтез.
  for (const [id, v] of Object.entries(GENDER_TEXTS)) for (const g of ["m", "f", "n"] as const) add(v[g], "question", `${id}:${g}`);
  for (const item of ["R3", "R4", "L1"]) {
    for (const gender of ["m", "f", null] as const) {
      const ask = nameAskText(item, { gender });
      if (ask) add(ask, "reask", `name:${item}${gender ? `:${gender}` : ""}`);
    }
  }
  // #657: вопросы о годе, возврат к собранной главе (название главы — заголовок раздела, их восемь) и возврат в раздел
  for (const [item, y] of Object.entries(YEAR_ASK)) add(y.text, "reask", `year:${item}`);
  add(GAP_PHRASES.more, "bridge", "gap:more");
  for (const b of BLOCKS) {
    add(GAP_PHRASES.back(b.ru), "bridge", `gap:back:${b.id}`);
    add(GAP_PHRASES.detail(b.ru), "bridge", `gap:detail:${b.id}`);
  }
  for (const b of LIFE_BLOCKS) add(blockResume(b), "bridge", `resume:${b}`);
  // Д8b (флаг family_recipe_v2): блок «Рецепт семьи» — приглашение, вопросы, уточнения и мостики (одинаковы для всех семей)
  for (const [name, line] of Object.entries(RECIPE_PHRASES)) add(line.ru, "bridge", `recipe:${name}`);
  for (const q of Object.values(RECIPE_QUESTIONS)) add(q.text.ru, "question", `recipe-${q.item}`);
  for (const [name, line] of Object.entries(RECIPE_CLARIFY)) add(line.ru, "reask", `recipe:${name}`);
  // Д9: по-казахски — вопросы банка, приписка «можно пропустить» и блок «Рецепт семьи» (у прочих фраз kk-текстов нет)
  for (const q of kkBankQuestions()) add(q.kk, "question", `kk:${q.id}`, "kk");
  add(KK_SKIP, "gentle", "kk:skip", "kk");
  for (const q of Object.values(RECIPE_QUESTIONS)) add(q.text.kk, "question", `kk:recipe-${q.item}`, "kk");
  for (const [name, line] of Object.entries(RECIPE_PHRASES)) add(line.kk, "bridge", `kk:recipe:${name}`, "kk");
  for (const [name, line] of Object.entries(RECIPE_CLARIFY)) add(line.kk, "reask", `kk:recipe:${name}`, "kk");
  // Л1a (флаг interview_lang_full): фразы движка из каталога на языках с голосом — все, где нет подстановок
  // (подстановки — живой синтез). Новые клипы — только staging (workflow voice-library, target staging).
  // Л3c: то же для ko, en, uk — сначала казахский (порядок прежних клипов не меняется), затем по языку: вопросы банка,
  // блок «Рецепт семьи» (у ko тексты есть) и фразы каталога — отклики, ожидания, мостики, переспросы, приписки (#1319).
  const voiced = voicedLangs();
  const early = voiced.filter((l) => !LATE_VOICED.includes(l));
  /** Всё, что звучит на языке (кроме kk — своя часть выше): вопросы банка, «Рецепт семьи», фразы каталога без подстановок. */
  const addLang = (lang: Exclude<LibraryLang, "kk">) => {
    for (const q of bankQuestionsIn(lang)) add(q.text, "question", `${lang}:${q.id}`, lang);
    // Л5a (#1362): «Рецепт семьи» — и en / uk (тексты Л4b); ko — прежние ссылки `ko:recipe-…`; ТР4 — и tr (тексты ТР2)
    for (const q of Object.values(RECIPE_QUESTIONS)) add(q.text[lang], "question", `${lang}:recipe-${q.item}`, lang);
    for (const [name, line] of Object.entries(RECIPE_PHRASES)) add(line[lang], "bridge", `${lang}:recipe:${name}`, lang);
    for (const [name, line] of Object.entries(RECIPE_CLARIFY)) add(line[lang], "reask", `${lang}:recipe:${name}`, lang);
    for (const { def, text } of fixedTexts(lang)) add(text, def.kind as LibraryKind, catalogRef(lang, def), lang);
  };
  if (early.includes("kk")) for (const { def, text } of fixedTexts("kk")) add(text, def.kind as LibraryKind, catalogRef("kk", def), "kk"); // fixedTexts — без экранных (screen)
  for (const lang of early) if (lang !== "kk") addLang(lang);
  // А1 (#1519, флаг audiobook_v1): заставки глав аудиокниги — «Глава N.» и названия глав версий книги, по-русски и на языках
  // с голосом. В конце списка: порядок прежних клипов не меняется. Новые клипы — staging (workflow voice-library).
  for (const t of introTexts("ru")) add(t.text, "bridge", t.ref);
  for (const lang of early) for (const t of introTexts(lang)) add(t.text, "bridge", `${lang}:${t.ref}`, lang);
  // ТР4: языки с голосом после А1 (tr) — целиком в самом конце: вопросы банка, рецепт, фразы каталога, заставки глав
  for (const lang of voiced) {
    if (!LATE_VOICED.includes(lang) || lang === "kk") continue;
    addLang(lang);
    for (const t of introTexts(lang)) add(t.text, "bridge", `${lang}:${t.ref}`, lang);
  }
  // А5: слои после ТР4 (tr) — вопросы слоя на всех языках с голосом и по-русски, в самом конце
  for (const pack of LATE_PACKS) {
    const own = CULTURE_PACKS[pack]!.ops.flatMap((op) => (op.op === "add" ? [op.question.id] : op.op === "reword" ? [op.id] : []));
    for (const id of own) {
      const ru = packQuestionText([pack], id, "ru");
      if (ru) add(ru, "question", `${id}-${pack}`);
    }
    for (const lang of voiced) for (const id of own) add(packQuestionText([pack], id, lang) ?? "", "question", `${lang}:${id}-${pack}`, lang);
  }
  cached = [...out.values()];
  return cached;
}

/** Ключи библиотеки — для разбиения текста на куски (lib/voice/text.ts → segmentText). */
export function libraryKeySet(): Set<string> {
  return new Set(libraryTexts().map((t) => t.key));
}

let nativeCached: Set<string> | null = null;

let nativeTemplates: RegExp[] | null = null;

/**
 * Текст библиотеки не по-русски (или предложение из него)? Л1a: или фраза каталога с подстановкой («Сіз оны апа деп…»).
 * Л3c: не только казахский — все языки с голосом (kk, ko, en, uk; ТР4 — tr): такой текст идёт в синтез как есть.
 */
export function isNativeLibraryText(text: string): boolean {
  nativeCached ??= new Set(libraryTexts().flatMap((t) => (t.lang ? [t.key, ...splitSentences(t.text).map(textKey)] : [])));
  if (nativeCached.has(textKey(text))) return true;
  nativeTemplates ??= voicedLangs().flatMap((l) => templatePatterns(l));
  const t = text.replace(/\s+/g, " ").trim();
  return nativeTemplates.some((r) => r.test(t));
}

let langCached: Map<string, LibraryLang> | null = null;
let langTemplates: { lang: LibraryLang; re: RegExp }[] | null = null;

/**
 * Г1: на каком языке фраза библиотеки (или предложение из неё, или фраза каталога с подстановкой) — для стиля синтеза на языке
 * фразы. Русская фраза библиотеки (и её предложения) — всегда null: русский путь (стиль и хэши клипов) не меняется.
 */
export function nativeLangOf(text: string): LibraryLang | null {
  if (!langCached) {
    const all = libraryTexts();
    const ruKeys = new Set(all.flatMap((t) => (t.lang ? [] : [t.key, ...splitSentences(t.text).map(textKey)])));
    langCached = new Map();
    for (const t of all) {
      if (!t.lang) continue;
      for (const k of [t.key, ...splitSentences(t.text).map(textKey)]) if (!ruKeys.has(k) && !langCached.has(k)) langCached.set(k, t.lang);
    }
  }
  const hit = langCached.get(textKey(text));
  if (hit) return hit;
  langTemplates ??= voicedLangs().flatMap((lang) => templatePatterns(lang).map((re) => ({ lang, re })));
  const t = text.replace(/\s+/g, " ").trim();
  return langTemplates.find((x) => x.re.test(t))?.lang ?? null;
}

/** Прежнее имя (lib/voice/synth.ts): «текст на языке рассказа — как есть». */
export const isKkLibraryText = isNativeLibraryText;

/** Что отдать модели голоса: текст на языке рассказа — как есть, русский — с заменой казахских букв (ruRule). */
export function librarySynthText(text: string): string {
  return isNativeLibraryText(text) ? text : ruRule(text);
}

/** Сколько фраз библиотеки на каждом языке (ru — без пометки языка) — для отчёта и /admin/voice. */
export function libraryCounts(): Record<PhraseLang, number> {
  const out: Record<PhraseLang, number> = { ru: 0, kk: 0, ko: 0, en: 0, uk: 0, tr: 0 };
  for (const t of libraryTexts()) out[t.lang ?? "ru"] += 1;
  return out;
}

/**
 * А5: фразы библиотеки по ref — «озвучить только новое»: ref целиком (`tr:hardship-06`) или хвост с дефисом (`-tr` — вопросы
 * слоя на всех языках, и по-русски). Остальные дубли запуск не видит: не перепроверяет и не переделывает.
 */
export function textsByRef(refs: readonly string[]): LibraryText[] {
  return libraryTexts().filter((t) => refs.some((r) => (r.startsWith("-") ? t.ref.endsWith(r) : t.ref === r)));
}
