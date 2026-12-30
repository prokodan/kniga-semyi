// Шаг 2: бережная редактура → text_ru, title, quote, facts.
// Вход — слова рассказчика: основной ответ + его ответы на уточнения (тексты наших уточнений не добавляем).
// #426: основной ответ + пары «уточнение → ответ» (lib/pipeline/edit-v2.ts, prompts/edit.v2.md) — единственный путь (2C-3).
// #98: сначала собираем источник главы — приклеиваем записи-уточнения, которые интервью не успело добавить,
// и убираем предложения, уже рассказанные в более ранней главе (одна история — одна глава).
import { spineItemsForQuestion } from "@/content/questions/spine";
import type { AiOutput } from "@/lib/ai/types";
import { LIFE_BLOCKS, type BookLang, type LifeBlock, type Story } from "@/lib/types";
import { editDamage } from "@/lib/book/assemble/source";
import { speakerText } from "@/lib/book/assemble/speech";
import { foreignScriptWords } from "@/lib/book/assemble/lang-rules";
import { dropUnclear, dropUnclearShort } from "../asr";
import { dropQuestionEcho, editInputV2, finishEditV2, ladderStory, splitNameLists, withAsrFix } from "../edit-v2";
import { cleanFacts, entitiesForEdit, lowerDroppedPlaces } from "../entities";
import { attachChildren, dropRepeats, fullSource, joinParts } from "../sources";
import type { StepFn } from "./context";
import { StepError, StepSkip } from "./context";

export function editSource(story: Pick<Story, "transcript" | "followups">): string {
  return fullSource(story);
}

export const edit: StepFn = async ({ story, ai, repo, bank, deadline }) => {
  const kids = repo.children ? await repo.children(story) : [];
  const { followups, added } = attachChildren(story.followups ?? [], kids);
  const parts = [story.transcript ?? "", ...followups.map((f) => f.answer)];
  if (!joinParts(parts)) throw new StepError("Нет текста для главы — расшифровка пустая");

  const earlier = repo.earlier ? await repo.earlier(story) : [];
  const deduped = dropRepeats(
    parts,
    earlier.map((e) => ({ id: e.id, source: fullSource(e) })),
  );
  const transcript = joinParts(deduped.parts);
  const keep = added ? { followups } : {};
  if (!transcript) {
    // Весь ответ — пересказ уже готовой главы: вторую копию не собираем, запись остаётся в базе.
    throw new StepSkip(`Повтор рассказа из другой главы (${deduped.repeatsOf.map((id) => id.slice(0, 8)).join(", ")}) — отдельная глава не нужна`, keep);
  }
  const block = (LIFE_BLOCKS as readonly string[]).includes(story.block ?? "") ? (story.block as LifeBlock) : null;
  const questionText = story.question_id ? (bank.get(story.question_id)?.ru ?? "") : "";
  const storytellerName = await repo.storytellerName(story.storyteller_id);
  const hints = repo.nameHints ? await repo.nameHints(story) : undefined;
  // #102: кто есть кто в прошлых главах (словарь семьи) — чтобы «армянского» снова стало «Олега»
  const family = repo.familyEntities ? await repo.familyEntities(story) : [];
  const entities = entitiesForEdit(family);
  const base = { storytellerName, questionText, block, ...(hints?.length ? { hints } : {}), ...(entities.length ? { entities } : {}) };
  // U3 (багфикс, без флага): имена и места — только с заглавной в расшифровке или из справочника (глоссарий, правка
  // семьи, имя рассказчика): «в товарняке» не становится местом «Товарнике», «на рисе» — «на Рисе». Ответ модели и кэш те же.
  const reference = [storytellerName, ...family.filter((e) => e.source === "family" && e.kind !== "word").map((e) => e.name_ru)];
  // #798: в тексте со строчной — только слово, убранное из мест этой главы; имена и названия словаря семьи (и записи
  // автоматики) и всё прочее, что редактор написал с заглавной («бабка Пелагея», «Первое мая»), не трогаем.
  const dictionary = family.filter((e) => e.kind !== "word").map((e) => e.name_ru);
  // #800: люди словаря семьи (и записи автоматики) — имя, которое расшифровка записала со строчной, из facts не выпадает
  const people = family.filter((e) => e.kind === "person").map((e) => e.name_ru);
  const tidy = <T extends { text_ru: string; facts: AiOutput<"edit">["facts"] }>(o: T): T => ({
    ...o,
    text_ru: lowerDroppedPlaces(o.text_ru, o.facts, transcript, reference, dictionary).text,
    facts: cleanFacts(o.facts, transcript, reference, people),
  });
  // #426 (docs/v2/BOOK_ASSEMBLER.md §3.3): пары «уточнение → ответ» → prompts/edit.v2.md; ответ модели правим без ИИ
  // словами рассказчика (родство, время, «[неразборчиво]», вопрос в тексте). 2C-3: единственный путь (edit v1 удалён).
  // #485: вопрос, который реально прозвучал (формулировка интервью по костяку); нет — вопрос банка
  const asked = story.question_text?.trim();
  const v2 = editInputV2(asked ? { ...base, questionText: asked } : base, deduped.parts, followups);
  // asr_v2: + asr_unsure (сомнительные места книжной расшифровки, #849; null — тогда []) → к prompts/edit.v2.md
  // дописывается prompts/edit.asr.md: очевидные ошибки распознавания редактор исправляет по смыслу.
  const input = withAsrFix(v2, story.asr_unsure);
  // Л4e (#1323, флаг book_any_lang): рассказ на языке рассказчика редактируем на нём же — вход с lang (prompts/edit.native.md)
  const lang = story.native_lang;
  const raw = await ai.run("edit", lang ? { ...input, lang } : input, { storyId: story.id, familyId: story.family_id, deadline });
  // #547: рассказ о предках (пункт костяка «Жеті ата») — цепочку раскладываем лесенкой и в тексте истории
  const ancestors = Boolean(story.question_id && spineItemsForQuestion(story.question_id).some((i) => /жеті ата|жети ата|колен/i.test(i.title)));
  if (lang) {
    if (!repo.saveText) throw new StepError(`Текст истории на языке рассказа (${lang}) здесь не сохранить`);
    const own = finishNative(raw, { lang: lang as Exclude<BookLang, "ru">, parts: deduped.parts, questions: followups.map((f) => f.question), people, ancestors });
    await repo.saveText(story, lang, { title: own.title, text: own.text, quote: own.quote }, { original: true });
    if (own.damage.length) console.info(`[pipeline] Л4e ${story.id.slice(0, 8)} ${lang}: текст редактора исказил слова рассказчика (${own.damage.join("; ")}) — история словами рассказчика`);
    // русского текста у такой истории нет: колонки text_ru / title / quote остаются пустыми (русский — переводом, если он в книге)
    return { ...keep, facts: cleanFacts(raw.facts, transcript, reference, people) };
  }
  const done = finishEditV2(raw, { source: transcript, questions: followups.map((f) => f.question), people, ancestors, allowed: [...(hints ?? []), ...family.map((e) => e.name_ru)] });
  const t = tidy({ text_ru: done.text_ru, facts: done.facts });
  return { ...keep, text_ru: t.text_ru, title: done.title, quote: done.quote, facts: t.facts };
};

/**
 * Л4e: ответ редактора на языке рассказа → текст истории. Правила без ИИ, написанные для русского текста (родство,
 * время словами, годы — finishEditV2), сюда не идут: только «[неразборчиво]», эхо вопроса, перечень имён и лесенка.
 * Редактор исказил слова рассказчика (числа, родство, слова семьи, имена, другое письмо, пропавший ответ — editDamage,
 * то же правило, что у сборки главы Л4a) — текст истории = слова рассказчика: каждый ответ своим абзацем. Заголовок и
 * яркая фраза — от редактора, если в них нет слов другим письмом; иначе пусто.
 */
export function finishNative(
  out: AiOutput<"edit">,
  ctx: { lang: Exclude<BookLang, "ru">; parts: string[]; questions: string[]; people?: readonly string[]; ancestors?: boolean },
): { text: string; title: string | null; quote: string | null; damage: string[] } {
  const answers = ctx.parts.map((p) => p.trim()).filter(Boolean);
  const said = answers.join("\n");
  const u = dropUnclear(out.text_ru);
  const e = dropQuestionEcho(u.text, ctx.questions, said);
  const n = splitNameLists(e.text || u.text, out.facts, ctx.people);
  const l = ladderStory(n.text, out.facts, ctx.people, ctx.ancestors);
  const damage = editDamage({ text: l.text, answers }, ctx.lang);
  const clean = (x: string | null) => (x && !foreignScriptWords(said, x).length ? x.trim() || null : null);
  if (!damage.length && l.text.trim()) return { text: l.text, title: clean(dropUnclearShort(out.title, "title")), quote: clean(dropUnclearShort(out.quote, "quote")), damage };
  // Л5b (#1373): слова рассказчика — после лёгкой чистки паразитов и повторов (без ИИ, lib/book/assemble/speech.ts)
  return { text: speakerText(answers, ctx.lang), title: clean(dropUnclearShort(out.title, "title")), quote: null, damage: damage.length ? damage : ["пустой текст"] };
}
