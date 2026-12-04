// #677 M2 (флаг multi_topic вместе с book_assembler): источник главы из всех рассказов рассказчика.
// Глава X = свои истории минус унесённые куски + чужие куски о X (по порядку пунктов костяка — orderStories,
// questionId куска — вопрос его пункта), у каждого чужого куска — ссылка на исходный рассказ (SourceStory.from).
// Чистая функция без базы и ИИ: её зовут сервер (job.ts) и eval — одна и та же раскладка. Без флага её не зовут:
// источник главы — свои истории раздела, как было (тест job.test.ts «без multi_topic — байт в байт»).
import type { LifeBlock } from "@/lib/types";
import { cutStory, answersWithout, factPlaces, mergeSpans, sentencesOf, spansOf, textOnly, textWithout, type StoryCut, type Touched } from "./fragments";
import { spineOrder } from "@/content/questions/spine";
import { tokens } from "./metrics";
import type { SourceStory } from "./source";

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
}

/** Куски всех рассказов рассказчика — один раз на раскладку. */
export function tellerCuts(all: readonly TellerStory[], o: Pick<TellerOptions, "originOf"> = {}): Map<string, StoryCut> {
  const origin = o.originOf ?? (() => "ru");
  // #735 (решение Данила 03.12): раздел без своих рассказов кусок принимает — глава из одних кусков: рассказанное о
  // разделе не теряется, даже если интервью его пропустило (пункты закрыты разметкой). Не переносим только между
  // главами с разным языком оригинала (#495).
  const canMove = (from: LifeBlock) => (to: LifeBlock) => origin(to) === origin(from) || `глава раздела «${to}» собирается из оригинала на другом языке — кусок остаётся`;
  const out = new Map<string, StoryCut>();
  const cues = all.flatMap((s) => s.touched.filter((t) => t.cue.trim()).map(({ item, cue }) => ({ item, cue })));
  for (const s of all) {
    if (!s.touched.length && !s.followups.some((f) => f.excursion_item)) continue;
    out.set(s.id, cutStory({ block: s.block, questionId: s.questionId, text: s.text, answers: s.answers, touched: s.touched, followups: s.followups, cues }, canMove(s.block)));
  }
  return out;
}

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

  for (const s of all) {
    const cut = cuts.get(s.id);
    if (s.block === block) {
      for (const k of cut?.kept ?? []) kept.push({ storyId: s.id, ...k });
      const frags = cut?.fragments ?? [];
      if (!frags.length) {
        stories.push(plain(s));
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
        ...plain(s),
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
    into.push({ storyId: s.id, block: s.block, items, sentences: [...take].sort((x, y) => x - y), spans });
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
      from: { block: s.block, items, level: mine.some((f) => f.level === "full") ? "full" : "partial" },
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
  const blocks = [...new Set([...all.map((s) => s.block), ...[...cuts.values()].flatMap((c) => c.fragments.map((f) => f.block))])];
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
