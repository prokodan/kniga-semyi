// #677 M2: источник главы из всех рассказов рассказчика.
// Глава X = свои истории минус унесённые куски + чужие куски о X (по порядку пунктов костяка — orderStories,
// questionId куска — вопрос его пункта), у каждого чужого куска — ссылка на исходный рассказ (SourceStory.from).
// Чистая функция без базы и ИИ: её зовут сервер (job.ts) и eval — одна и та же раскладка (2C-4: у всех семей).
import type { LifeBlock } from "@/lib/types";
import { cutStory, answersWithout, factPlaces, mergeSpans, sentencesOf, spansOf, textOnly, textWithout, type StoryCut, type Touched } from "./fragments";
import { SPINE, spineOrder } from "@/content/questions/spine";
import { tokens } from "./metrics";
import { OPENING_ITEMS, spineItemOf, type SourceStory } from "./source";
import { standaloneCut, toldBirthYear } from "./standalone";
import { blockOfItem, SELF_ITEMS, subjectOf } from "./subject";

export interface TellerStory extends SourceStory {
  /** раздел, где рассказ записан */
  block: LifeBlock;
  /** разметка рассказа и его уточнений (stories.touched, #677 A) */
  touched: Touched[];
}

export interface MovedPiece {
  storyId: string;
  /** откуда (для чужого куска) или куда (для унесённого) */
  block: LifeBlock;
  items: string[];
  /** номера предложений текста истории */
  sentences: number[];
  /**
   * #677 C.5: куски ответов рассказчика (номер ответа: 0 — основной, дальше — уточнения по порядку; позиции в тексте
   * ответа) — по ним шаг align находит секунды куска в аудио. Только у пришедших в главу.
   */
  spans?: { index: number; from: number; to: number }[];
}

export interface ChapterPieces {
  stories: SourceStory[];
  /** куски этой главы, унесённые в другие главы */
  out: MovedPiece[];
  /** чужие куски, пришедшие в эту главу */
  in: MovedPiece[];
  /** куски, которые остались на месте, — с причиной (истории этой главы) */
  kept: { storyId: string; item: string; reason: string }[];
}

export interface TellerOptions {
  /** вопрос банка по id — текст вопроса для куска в чужой главе */
  question: (questionId: string) => string;
  /** язык оригинала раздела (#495): кусок переносится только между главами одного языка */
  originOf?: (block: LifeBlock) => string;
  /**
   * Чат Q1 (#1084, флаг assembler_q1): раздел — по субъекту истории. Кусок о родственнике не уходит в пункт о самом
   * рассказчике (SELF_ITEMS: профессия, школа, путь…), а рассказ о родственнике, записанный на такой вопрос, уходит целиком
   * в пункт этого родственника («Папа» — «Корни», «Муж или жена» — «Любовь и семья»). Нет поля — как было.
   */
  q1?: boolean;
  /**
   * В1b (#1493, флаг book_editions): глава версии из нескольких разделов — раздел → «голова» главы (edition.ts headOf).
   * Рассказы и куски разделов одной главы — в одной главе: между ними ничего не переносится. Нет поля — как было.
   */
  fold?: (block: LifeBlock) => LifeBlock;
  /** #2012: год рождения рассказчика — событие до него не ставим в главу как его воспоминание */
  birthYear?: number | null;
  /**
   * #2012: рассказы, чьи куски уже стоят в собранных главах по прежнему правилу, — их раскладка не меняется, пока книгу не
   * пересоберут по списку (layout.ts): готовая глава сама не пересобирается, а кусок не теряется и не повторяется.
   */
  placed?: ReadonlySet<string>;
}

/** Причина в kept: кусок о родственнике, а пункт — о самом рассказчике (#1084). */
export const NOT_NARRATOR = "кусок о родственнике, а пункт — о самом рассказчике: раздел по субъекту истории (#1084)";

/**
 * Q1 (#1084): рассказ о родственнике, записанный на вопрос о самом рассказчике, — куда он идёт целиком: пункт и раздел
 * родственника. null — остаётся на месте (рассказ о себе или неясно, у него есть куски, или раздел на другом языке).
 */
export function rehomeOf(s: TellerStory, cut: StoryCut | undefined, o: Pick<TellerOptions, "originOf" | "q1">): { block: LifeBlock; item: string } | null {
  // #2012: куски нашлись, но остались дома — рассказ о разном: целиком его тоже не уносим
  if (!o.q1 || cut?.fragments.length || cut?.held) return null;
  const own = spineItemOf(s.questionId, s.block);
  if (!own || !SELF_ITEMS.has(own.id)) return null;
  const who = subjectOf(s.text, 2);
  if (who.kind !== "kin" || !who.item) return null;
  const block = blockOfItem(who.item);
  if (!block || block === s.block) return null;
  const origin = o.originOf ?? (() => "ru");
  if (origin(block) !== origin(s.block)) return null;
  return { block, item: who.item };
}

/** Куски всех рассказов рассказчика — один раз на раскладку. */
export function tellerCuts(all: readonly TellerStory[], o: Pick<TellerOptions, "originOf" | "q1" | "birthYear" | "placed"> = {}): Map<string, StoryCut> {
  const origin = o.originOf ?? (() => "ru");
  // #735 (решение Данила 03.12): раздел без своих рассказов кусок принимает — глава из одних кусков: рассказанное о
  // разделе не теряется, даже если интервью его пропустило (пункты закрыты разметкой). Не переносим только между
  // главами с разным языком оригинала (#495).
  const canMove = (from: LifeBlock) => (to: LifeBlock) => origin(to) === origin(from) || `глава раздела «${to}» собирается из оригинала на другом языке — кусок остаётся`;
  const out = new Map<string, StoryCut>();
  const birthYear = o.birthYear ?? toldBirthYear(all.filter((s) => OPENING_ITEMS.includes(spineItemOf(s.questionId, s.block)?.id ?? "")).map((s) => s.text));
  const cues = all.flatMap((s) => s.touched.filter((t) => t.cue.trim()).map(({ item, cue }) => ({ item, cue })));
  for (const s of all) {
    if (!s.touched.length && !s.followups.some((f) => f.excursion_item)) continue;
    const cut = cutStory({ block: s.block, questionId: s.questionId, text: s.text, answers: s.answers, touched: s.touched, followups: s.followups, cues }, canMove(s.block));
    const located = o.q1 ? keepKinPieces(s.text, cut) : cut;
    // #2012: уносим только понятное без соседей; рассказ, уже разложенный по собранным главам, — как стоит
    out.set(s.id, o.placed?.has(s.id) ? located : standaloneCut(s.text, located, { block: s.block, birthYear, lang: origin(s.block) }));
  }
  return out;
}

/** Q1 (#1084): кусок о родственнике, отмеченный пунктом о самом рассказчике, остаётся в своей главе. */
function keepKinPieces(text: string, cut: StoryCut): StoryCut {
  const keep = cut.fragments.filter((f) => SELF_ITEMS.has(f.item) && subjectOf(textOnly(text, new Set(f.sentences)), 1).kind === "kin");
  if (!keep.length) return cut;
  return { fragments: cut.fragments.filter((f) => !keep.includes(f)), kept: [...cut.kept, ...keep.map((f) => ({ item: f.item, reason: NOT_NARRATOR }))] };
}

const SPINE_ITEM_QUESTION = (item: string): string | null => SPINE.find((i) => i.id === item)?.questions[0] ?? null;

/** Цитата истории остаётся у той части, где её слова (иначе эпиграф главы повторил бы унесённое). */
function quoteFits(quote: string, text: string): boolean {
  const q = tokens(quote).filter((t) => t.length >= 3);
  if (!q.length) return false;
  const have = new Set(tokens(text).map((t) => t.slice(0, 5)));
  return q.filter((t) => have.has(t.slice(0, 5))).length / q.length >= 0.8;
}

/** Источник главы block из всех готовых рассказов рассказчика (основных, без уточнений-записей). */
export function chapterPieces(block: LifeBlock, all: readonly TellerStory[], o: TellerOptions, cuts: Map<string, StoryCut> = tellerCuts(all, o)): ChapterPieces {
  const stories: SourceStory[] = [];
  const out: MovedPiece[] = [];
  const into: MovedPiece[] = [];
  const kept: ChapterPieces["kept"] = [];
  const plain = ({ block: _b, touched: _t, ...rest }: TellerStory): SourceStory => (void _b, void _t, rest);
  // В1b: раздел → глава версии (без поля — сам раздел, всё как было)
  const fold = o.fold ?? ((b: LifeBlock) => b);

  for (const s0 of all) {
    const own = fold(s0.block);
    const s: TellerStory = own === s0.block ? s0 : { ...s0, block: own };
    const raw = cuts.get(s.id);
    // В1b: кусок в раздел той же главы версии — не перенос, он и так в главе
    const cut = raw && o.fold ? { ...raw, fragments: raw.fragments.filter((f) => fold(f.block) !== own).map((f) => ({ ...f, block: fold(f.block) })) } : raw;
    const rehome = rehomeOf(s0, raw, o);
    const away = rehome && fold(rehome.block) !== own ? { ...rehome, block: fold(rehome.block) } : null;
    if (away && s.block === block) {
      out.push({ storyId: s.id, block: away.block, items: [away.item], sentences: sentencesOf(s.text).map((_, i) => i) });
      continue;
    }
    if (away && away.block === block) {
      // Q1 (#1084): рассказ о родственнике целиком — как чужой кусок о его пункте (ссылка на исходный рассказ, весь голос)
      const qid = SPINE_ITEM_QUESTION(away.item);
      into.push({ storyId: s.id, block: s0.block, items: [away.item], sentences: sentencesOf(s.text).map((_, i) => i), spans: s.answers.map((a, index) => ({ index, from: 0, to: a.length })) });
      stories.push({
        id: s.id,
        questionId: qid,
        question: qid ? o.question(qid) : s.question,
        title: s.title,
        text: s.text,
        quote: s.quote,
        facts: s.facts,
        answers: s.answers,
        followups: [],
        createdAt: s.createdAt,
        from: { block: s0.block, items: [away.item], level: "full" },
      });
      continue;
    }
    if (s.block === block) {
      for (const k of cut?.kept ?? []) kept.push({ storyId: s.id, ...k });
      const frags = cut?.fragments ?? [];
      if (!frags.length) {
        stories.push(plain(s0));
        continue;
      }
      const drop = new Set(frags.flatMap((f) => f.sentences));
      const text = textWithout(s.text, drop);
      const moved = frags.map((f) => textOnly(s.text, new Set(f.sentences)));
      for (const b of [...new Set(frags.map((f) => f.block))]) {
        const mine = frags.filter((f) => f.block === b);
        out.push({ storyId: s.id, block: b, items: [...new Set(mine.map((f) => f.item))], sentences: [...new Set(mine.flatMap((f) => f.sentences))].sort((x, y) => x - y) });
      }
      stories.push({
        ...plain(s0),
        text,
        quote: s.quote && !quoteFits(s.quote, text) ? "" : s.quote,
        answers: answersWithout(s.answers, frags.flatMap(spansOf)).filter(Boolean),
        // факт уходит вместе с куском, где он звучит; звучит и здесь или нигде — остаётся здесь
        facts: s.facts.filter((f) => {
          const at = factPlaces(f, [text, ...moved]);
          return !at.length || at.includes(0);
        }),
      });
      continue;
    }
    const mine = (cut?.fragments ?? []).filter((f) => f.block === block);
    if (!mine.length) continue;
    const take = new Set(mine.flatMap((f) => f.sentences));
    const text = textOnly(s.text, take);
    // те же правила факта, что у исходной главы: кусок берёт факт, если факт звучит в нём (по году, иначе по имени)
    const rest = textWithout(s.text, new Set((cut?.fragments ?? []).flatMap((f) => f.sentences)));
    const others = (cut?.fragments ?? []).filter((f) => f.block !== block).map((f) => textOnly(s.text, new Set(f.sentences)));
    const lead = [...mine].sort((a, b) => spineOrder(a.questionId) - spineOrder(b.questionId))[0]!;
    const pieces = mergeSpans(mine.flatMap(spansOf), s.answers);
    const items = [...new Set(mine.map((f) => f.item))];
    const spans = pieces.map(({ index, from, to }) => ({ index, from, to }));
    into.push({ storyId: s.id, block: s0.block, items, sentences: [...take].sort((x, y) => x - y), spans });
    stories.push({
      id: s.id,
      questionId: lead.questionId,
      question: o.question(lead.questionId),
      title: "",
      text,
      quote: s.quote && quoteFits(s.quote, text) ? s.quote : "",
      facts: s.facts.filter((f) => factPlaces(f, [text, rest, ...others]).includes(0)),
      answers: pieces.map((a) => a.text).filter(Boolean),
      followups: [],
      createdAt: s.createdAt,
      from: { block: s0.block, items, level: mine.some((f) => f.level === "full") ? "full" : "partial" },
    });
  }
  return { stories, out, in: into, kept };
}

/**
 * Инвариант #677 C.3 для eval и тестов: каждое предложение каждого рассказа — ровно в одной главе. Возвращает
 * предложения, которых нет ни в одной главе (lost), и которые стоят в двух и больше (dup), — по рассказам.
 */
export function sentenceLedger(all: readonly TellerStory[], o: TellerOptions): { lost: string[]; dup: string[] } {
  const cuts = tellerCuts(all, o);
  // #735: считаем и разделы без своих рассказов — кусок, ушедший в главу из одних кусков, не потеря
  const rehomed = all.map((s) => rehomeOf(s, cuts.get(s.id), o)?.block).filter((b): b is LifeBlock => Boolean(b));
  const blocks = [...new Set([...all.map((s) => s.block), ...[...cuts.values()].flatMap((c) => c.fragments.map((f) => f.block)), ...rehomed])];
  const count = new Map<string, number>();
  for (const b of blocks) {
    for (const s of chapterPieces(b, all, o, cuts).stories) for (const x of sentencesOf(s.text)) count.set(`${s.id}\u0000${x}`, (count.get(`${s.id}\u0000${x}`) ?? 0) + 1);
  }
  const lost: string[] = [];
  const dup: string[] = [];
  for (const s of all) {
    const seen = new Map<string, number>();
    for (const x of sentencesOf(s.text)) seen.set(x, (seen.get(x) ?? 0) + 1);
    for (const [x, n] of seen) {
      const got = count.get(`${s.id}\u0000${x}`) ?? 0;
      if (got < n) lost.push(x);
      if (got > n) dup.push(x);
    }
  }
  return { lost, dup };
}
