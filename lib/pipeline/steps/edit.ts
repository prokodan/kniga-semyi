// Шаг 2: бережная редактура → text_ru, title, quote, facts.
// Вход — слова рассказчика: основной ответ + его ответы на уточнения (тексты наших уточнений не добавляем).
// #426 (флаг book_assembler): основной ответ + пары «уточнение → ответ» (lib/pipeline/edit-v2.ts, prompts/edit.v2.md).
// #98: сначала собираем источник главы — приклеиваем записи-уточнения, которые интервью не успело добавить,
// и убираем предложения, уже рассказанные в более ранней главе (одна история — одна глава).
import { spineItemsForQuestion } from "@/content/questions/spine";
import type { AiOutput } from "@/lib/ai/types";
import { LIFE_BLOCKS, type LifeBlock, type Story } from "@/lib/types";
import { dropUnclear, dropUnclearShort } from "../asr";
import { editInputV2, finishEditV2, withAsrFix } from "../edit-v2";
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
  const tidy = <T extends { text_ru: string; facts: AiOutput<"edit">["facts"] }>(o: T): T => ({
    ...o,
    text_ru: lowerDroppedPlaces(o.text_ru, o.facts, transcript, reference, dictionary).text,
    facts: cleanFacts(o.facts, transcript, reference),
  });
  // #426 (флаг book_assembler, docs/v2/BOOK_ASSEMBLER.md §3.3): пары «уточнение → ответ» → prompts/edit.v2.md; ответ
  // модели правим без ИИ словами рассказчика (родство, время, «[неразборчиво]», вопрос в тексте). Флаг выключен —
  // ветка ниже не меняется: вход, prompts/edit.md и ключ ai_cache как до #426 (тест edit-v2.test.ts).
  if (repo.bookAssembler && (await repo.bookAssembler(story).catch(() => false))) {
    // #485: вопрос, который реально прозвучал (формулировка интервью по костяку); нет — вопрос банка, как раньше
    const asked = story.question_text?.trim();
    const v2 = editInputV2(asked ? { ...base, questionText: asked } : base, deduped.parts, followups);
    // Флаг asr_v2: + asr_unsure (сомнительные места книжной расшифровки, чат A; колонки может ещё не быть — тогда []) →
    // к prompts/edit.v2.md дописывается prompts/edit.asr.md: очевидные ошибки распознавания редактор исправляет по смыслу.
    // Флаг выключен — вход, промпт и ключ ai_cache edit v2 прежние (тест edit-asr.test.ts).
    const asrFix = Boolean(repo.asrV2 && (await repo.asrV2(story).catch(() => false)));
    const input = asrFix ? withAsrFix(v2, (story as { asr_unsure?: unknown }).asr_unsure) : v2;
    const raw = await ai.run("edit", input, { storyId: story.id, familyId: story.family_id, deadline });
    const people = family.filter((e) => e.kind === "person").map((e) => e.name_ru);
    // #547: рассказ о предках (пункт костяка «Жеті ата») — цепочку раскладываем лесенкой и в тексте истории
    const ancestors = Boolean(story.question_id && spineItemsForQuestion(story.question_id).some((i) => /жеті ата|жети ата|колен/i.test(i.title)));
    const done = finishEditV2(raw, { source: transcript, questions: followups.map((f) => f.question), people, ancestors });
    const t = tidy({ text_ru: done.text_ru, facts: done.facts });
    return { ...keep, text_ru: t.text_ru, title: done.title, quote: done.quote, facts: t.facts };
  }
  const out = tidy(await ai.run("edit", { transcript, ...base }, { storyId: story.id, familyId: story.family_id, deadline }));
  // #418 (флаг spoken_mixed): «[неразборчиво]» в текст главы не попадает — предложение выпадает, слово не угадываем.
  // Ответ модели (и кэш) тот же; расшифровка с […] остаётся в stories.transcript. Флаг выключен — как раньше.
  if (repo.mixedPacks && (await repo.mixedPacks(story).catch(() => null)) !== null) {
    return {
      ...keep,
      text_ru: dropUnclear(out.text_ru).text,
      title: dropUnclearShort(out.title, "title") ?? out.title,
      quote: dropUnclearShort(out.quote, "quote"),
      facts: out.facts,
    };
  }
  return { ...keep, text_ru: out.text_ru, title: out.title, quote: out.quote, facts: out.facts };
};
