// Шаг 3: перевод главы на корейский → text_ko, title_ko, quote_ko (в базе — ещё и story_texts lang=ko, зеркалом).
// #230: шаг вызывается с парой языков (translateInput). #231: языки — по families.book_langs (флаг lang_kk): ru → ko и / или ru → kk.
import { translateInput } from "@/lib/ai/types";
import { fixCyrillic } from "../cyrillic";
import { namesForTranslate } from "../entities";
import { finishKk, learnSpellingsKk, namesForTranslateKk, requiredSpellingsKk } from "../kk";
import { kkLogLines, translateKk } from "../kk-translate";
import { fixKoOut, retryKoIfFlagged } from "../ko-guard";
import { dictNameNote, enforceDictNames, guardSpelling } from "../name-dict";
import { applySpellings, learnSpellings, requiredSpellings } from "../names";
import { textHash } from "@/lib/book/texts";
import type { BookLang } from "@/lib/types";
import type { PipelinePatch } from "../repo";
import type { StepContext, StepFn } from "./context";
import { StepError } from "./context";

/**
 * #231: переводы по языкам книги. pending_langs (план движка) — каких переводов ещё нет; не задан — ko, как до #231.
 * ko — в колонки text_ko / title_ko / quote_ko (патч), остальные (kk) — строкой story_texts через repo.saveText.
 */
export const translate: StepFn = async (ctx) => {
  const { story } = ctx;
  // Л4e (#1323): история на языке рассказа — каждый язык книги одним переводом с оригинала, русский — только если он в книге
  if (story.text_lang && story.text_lang !== "ru") return fromOriginal(ctx, story.text_lang);
  if (!story.text_ru) throw new StepError("Нет русского текста для перевода");
  let patch: PipelinePatch = {};
  for (const lang of story.pending_langs ?? ["ko"]) {
    if (lang === "ko") patch = { ...patch, ...(await toKorean(ctx)) };
    else if (lang !== "ru") await toOther(ctx, lang);
  }
  return patch;
};

/** #231: перевод главы ru → lang (сейчас kk) — промпт prompts/translate.<lang>.md, текст — в story_texts. */
async function toOther(ctx: StepContext, lang: Exclude<BookLang, "ru" | "ko">): Promise<void> {
  const { story, ai, repo, deadline } = ctx;
  if (!repo.saveText) throw new StepError(`Перевод на «${lang}» здесь не сохранить`);
  if (lang === "kk") return toKazakh(ctx);
  const out = await ai.run(
    "translate",
    translateInput("ru", lang, { text_ru: story.text_ru!, title: story.title ?? "", quote: story.quote ?? "" }),
    { storyId: story.id, familyId: story.family_id, deadline },
  );
  await repo.saveText(story, lang, { title: out.title_ko, text: out.text_ko, quote: out.quote_ko });
}

/**
 * #298: ru → kk с теми же защитами, что у ko (сюда доходит только семья с флагом lang_kk): словарь семьи во входе
 * (names, казахское написание — family_entities.name_kk), после перевода — алфавит, обращение к внукам и одно
 * написание имён (lib/pipeline/kk.ts), новые имена главы запоминаются (первая глава задаёт написание для книги).
 * #313 #315: русские служебные слова — по-казахски без ИИ; что не исправить — один повтор с retry_note (kk-translate.ts).
 */
async function toKazakh({ story, ai, repo, deadline }: StepContext): Promise<void> {
  const entities = repo.familyEntities ? await repo.familyEntities(story).catch(() => []) : [];
  // #313: один повтор с замечанием, если после исправлений без ИИ остались хангыль / латиница / русские слова (#315)
  const t = await translateKk(
    (input) => ai.run("translate", input, { storyId: story.id, familyId: story.family_id, deadline }),
    { text_ru: story.text_ru!, title: story.title ?? "", quote: story.quote ?? "" },
    namesForTranslateKk(entities),
    requiredSpellingsKk(entities),
  );
  let res = t.res;
  // Словарь — помощник: его сбой главу не роняет. Соседняя глава могла успеть раньше — приводим к её варианту.
  if (repo.saveSpellingsKk && repo.familyEntities) {
    try {
      const learn = learnSpellingsKk(entities, res.out.text_ko, story.id);
      if (learn.length) {
        await repo.saveSpellingsKk(story, learn);
        const again = finishKk(res.out, story.text_ru!, requiredSpellingsKk(await repo.familyEntities(story)));
        res = { ...again, fixed: [...res.fixed, ...again.fixed] };
      }
    } catch (e) {
      console.warn(`[pipeline] написание имён kk ${story.id.slice(0, 8)}:`, (e as Error).message);
    }
  }
  const lines = kkLogLines(story.id.slice(0, 8), { res, retry: t.retry });
  for (const l of lines.info) console.info(l);
  for (const l of lines.warn) console.warn(l);
  await repo.saveText!(story, "kk", { title: res.out.title_ko, text: res.out.text_ko, quote: res.out.quote_ko });
}

async function toKorean({ story, ai, repo, deadline }: StepContext): Promise<PipelinePatch> {
  if (!story.text_ru) throw new StepError("Нет русского текста для перевода");
  // #102: корейское написание имён и мест из словаря семьи (только где оно есть) — одно во всей книге
  const entities = repo.familyEntities ? await repo.familyEntities(story) : [];
  const names = namesForTranslate(entities);
  const base = { text_ru: story.text_ru, title: story.title ?? "", quote: story.quote ?? "", ...(names.length ? { names } : {}) };
  let raw = await ai.run("translate", translateInput("ru", "ko", base), { storyId: story.id, familyId: story.family_id, deadline });
  // #468: годы и старшинство братьев / сестёр в корейском не искажаются. Первая попытка — тот же вход и ключ кэша, что
  // всегда; если год потерял цифры («в 1952 году» → 1년에) или младший брат стал 오빠 — один повтор с замечанием
  // (prompts/translate.retry.md), потом исправления без ИИ. 2C-3: у всех (флаг book_assembler не читаем).
  const ruAll = `${story.title ?? ""}\n${story.text_ru}\n${story.quote ?? ""}`;
  {
    // #529: имена — по словарю семьи. Что код не может заменить однозначно (имени нет, вариантов несколько) — в то же
    // замечание того же одного повтора, что годы и старшинство (#468).
    const required = requiredSpellings(entities);
    const nameCheck = (o: typeof raw) => {
      const open = enforceDictNames(ruAll, applySpellings(o, required).out, required).open;
      return { note: dictNameNote(open), count: open.length };
    };
    const r = await retryKoIfFlagged(
      { text: story.text_ru, title: story.title ?? "", quote: story.quote ?? "" },
      raw,
      [...required, ...names],
      (note) => ai.run("translate", translateInput("ru", "ko", { ...base, retry_note: note }), { storyId: story.id, familyId: story.family_id, deadline }),
      nameCheck,
    );
    raw = r.out;
    if (r.retried) console.info(`[pipeline] #468 #529 ${story.id.slice(0, 8)}: ${[...r.flags.map((f) => f.rule), ...(nameCheck(raw).count ? ["name:dict"] : [])].join(", ") || "name:dict"} → повтор, осталось ${r.left}${r.error ? ` (${r.error})` : ""}`);
  }
  // #124: переводчик всё же написал имя по-своему — его вариант меняем на словарный (правка семьи важнее)
  let { out, fixed } = applySpellings(raw, requiredSpellings(entities));
  // #121: имена этой главы без написания в словаре — запоминаем, как их написал переводчик (первая глава задаёт
  // написание для всей книги). Соседняя глава могла успеть раньше — тогда приводим эту главу к её варианту.
  // Словарь — помощник: его сбой главу не роняет.
  if (repo.saveSpellings && repo.familyEntities) {
    try {
      // #529: написание, потерявшее слог («Гешка» → 겐시), в словарь не идёт — вместо него транслитерация по правилам
      const learn = learnSpellings(entities, raw.names, story.id, guardSpelling);
      if (learn.length) {
        await repo.saveSpellings(story, learn);
        const again = applySpellings(out, requiredSpellings(await repo.familyEntities(story)));
        out = again.out;
        fixed = [...fixed, ...again.fixed];
      }
    } catch (e) {
      console.warn(`[pipeline] написание имён ${story.id.slice(0, 8)}:`, (e as Error).message);
    }
  }
  if (fixed.length) console.info(`[pipeline] имена ${story.id.slice(0, 8)}: ${fixed.map((f) => `${f.from} → ${f.to}`).join(", ")}`);
  // #163: кириллицы в корейском быть не должно — словарное написание или транслитерация хангылем
  const cyr = fixCyrillic(out, requiredSpellings(repo.familyEntities ? await repo.familyEntities(story).catch(() => entities) : entities));
  out = cyr.out;
  if (cyr.fixed.length) console.info(`[pipeline] кириллица в KR ${story.id.slice(0, 8)}: ${cyr.fixed.map((f) => `${f.from} → ${f.to}`).join(", ")}`);
  {
    // #468: что осталось после повтора и однозначно — словами оригинала (обрезанный год, старшинство рядом с именем, 아버들)
    const fx = fixKoOut({ text: story.text_ru, title: story.title ?? "", quote: story.quote ?? "" }, out, [...requiredSpellings(entities), ...(out.names ?? []), ...names]);
    out = fx.out;
    if (fx.fixed.length) console.info(`[pipeline] #468 без ИИ ${story.id.slice(0, 8)}: ${fx.fixed.map((f) => `${f.from} → ${f.to}`).join(", ")}`);
    // #529: итоговая сверка имён со словарём (с написаниями, которые эта история только что задала)
    const dn = enforceDictNames(ruAll, out, requiredSpellings(repo.familyEntities ? await repo.familyEntities(story).catch(() => entities) : entities));
    out = dn.out;
    if (dn.fixed.length) console.info(`[pipeline] #529 имена по словарю ${story.id.slice(0, 8)}: ${dn.fixed.map((f) => `${f.from} → ${f.to}`).join(", ")}`);
    if (dn.open.length) console.warn(`[pipeline] #529 ${story.id.slice(0, 8)}: имя не по словарю семьи — ${dn.open.map((i) => `${i.ru} (${i.ko})`).join(", ")}`);
  }
  return { text_ko: out.text_ko, title_ko: out.title_ko, quote_ko: out.quote_ko };
}

const FOUR_DIGIT_YEAR = /(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g;
const yearsOf = (s: string) => new Set([...s.matchAll(FOUR_DIGIT_YEAR)].map((m) => m[1]!));

/**
 * Л4e: перевод истории с оригинала на языке рассказа (`from`) на каждый язык плана — translate(from, to) Л2b-1: промпт
 * языка назначения + translate.pair.md для пар не из «родных». Годы цифрами оригинала должны остаться в переводе — иначе
 * один повтор с замечанием; в корейском — без кириллицы (написание словаря семьи или хангыль, #163). Правки семьи на
 * языке перевода (origin family) план не включает — их ИИ не перетирает (#1322). Строки — в story_texts с хэшем оригинала.
 */
async function fromOriginal(ctx: StepContext, from: BookLang): Promise<PipelinePatch> {
  const { story, ai, repo, deadline } = ctx;
  const own = story.own;
  if (!own?.text?.trim()) throw new StepError(`Нет текста истории на языке рассказа (${from}) для перевода`);
  if (!repo.saveText) throw new StepError("Перевод здесь не сохранить");
  const entities = repo.familyEntities ? await repo.familyEntities(story).catch(() => []) : [];
  const source = { text_ru: own.text, title: own.title ?? "", quote: own.quote ?? "" };
  const want = yearsOf(`${source.title}\n${source.text_ru}`);
  const opts = { storyId: story.id, familyId: story.family_id, deadline };
  for (const to of story.pending_langs ?? []) {
    if (to === from || story.kept_langs?.includes(to)) continue;
    const names = to === "ko" ? namesForTranslate(entities) : [];
    const base = { ...source, ...(names.length ? { names } : {}) };
    let out = await ai.run("translate", translateInput(from, to, base), opts);
    const lost = (o: typeof out) => [...want].filter((y) => !yearsOf(`${o.title_ko}\n${o.text_ko}`).has(y));
    if (lost(out).length) {
      const note = `В прошлой попытке перевода пропали годы оригинала: ${lost(out).slice(0, 6).join(", ")}. Переведи заново целиком, каждый год — теми же цифрами.`;
      const again = await ai.run("translate", translateInput(from, to, { ...base, retry_note: note }), opts);
      if (lost(again).length <= lost(out).length) out = again;
    }
    if (to === "ko") out = fixCyrillic(out, requiredSpellings(entities)).out;
    await repo.saveText(story, to, { title: out.title_ko || null, text: out.text_ko, quote: out.quote_ko || null }, { sourceHash: textHash(own.text) });
  }
  return {};
}
