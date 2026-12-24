// #492: симулятор в режиме «полная книга» (#599: по три вопроса на раздел, сначала обязательные пункты костяка) —
// три числа ворот чата F: повторов вопросов, покрытие обязательных пунктов и «пробелов закрыто N из M».
//   npm run sim -- --persona pak --full-book
// «Собранная глава» в симуляторе — раздел, который интервью уже закрыло: пробелы считает та же функция, что у сборщика
// (lib/book/assemble/source.ts chapterGaps), по рассказам на эту минуту. Сборщик настоящих глав здесь не вызывается.
import { normalizePacks, PACK_SUFFIX } from "@/content/packs";
import { chapterGaps } from "@/lib/book/assemble/source";
import type { QuestionBank } from "@/lib/interview/bank";
import { GAPS_PER_SESSION, gapKey, isHeavyItem, type ChapterGapsRow } from "@/lib/interview/gaps";
import { isBlockDone, type SessionState } from "@/lib/interview/policy";
import type { MemoryInterviewRepo } from "@/lib/interview/repo";
import { mustItems } from "@/lib/interview/spine";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type Story } from "@/lib/types";

export interface FullBookStats {
  /** Вопрос, заданный второй раз: тот же текст или вопрос, который уже был закрыт (не пробел и не отложенное уточнение) */
  repeats: { questionId: string; text: string; why: string }[];
  must: { total: number; covered: number; missing: { item: string; title: string; why: string }[] };
  gaps: {
    /** Пробелы, которые «сборщик» записал за прогон (ключи «R4:empty») и уточнения имени / года, которые задал движок */
    found: string[];
    asked: string[];
    closed: string[];
    /** Найденные, но не спрошенные — и почему */
    left: { key: string; why: string }[];
  };
}

const live = (s: Story) => !s.parent_story_id && s.status !== "skipped" && s.status !== "failed";
const packsOf = (packs: readonly string[] | null | undefined) => normalizePacks(packs?.length ? packs : DEFAULT_CULTURE_PACKS);

/** Что записал бы сборщик: пробелы разделов, которые интервью уже закрыло и где есть хотя бы один рассказ. */
export function simChapters(o: { repo: MemoryInterviewRepo; storytellerId: string; bank: QuestionBank; packs: readonly string[] | null | undefined; gender: "f" | "m" | null }): ChapterGapsRow[] {
  const session = [...o.repo.sessions.values()].filter((s) => s.storyteller_id === o.storytellerId).at(-1);
  const state = (session?.state ?? {}) as SessionState;
  const stories = [...o.repo.stories.values()].filter((s) => s.storyteller_id === o.storytellerId && live(s));
  return LIFE_BLOCKS.filter((block) => isBlockDone(o.bank, state, block) && stories.some((s) => s.block === block)).map((block) => ({
    block,
    gaps: chapterGaps({ block, packs: packsOf(o.packs), gender: o.gender, stories: stories.filter((s) => s.block === block).map((s) => ({ questionId: s.question_id })) } as never),
  }));
}

const norm = (t: string) => t.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d]+/gu, " ").trim();

/** Счётчик повторов: вызывается на каждый основной вопрос агента (до того, как он прозвучал). */
export function repeatCheck() {
  const seen = new Map<string, string>();
  const repeats: FullBookStats["repeats"] = [];
  return {
    repeats,
    /** `closed` — вопрос уже был закрыт в состоянии сессии; `detail` — это пробел или отложенное уточнение (не повтор по id) */
    ask(q: { id: string; ru: string }, o: { closed: boolean; detail: boolean }) {
      const key = norm(q.ru);
      if (seen.has(key)) repeats.push({ questionId: q.id, text: q.ru, why: `тот же текст, что у ${seen.get(key)}` });
      else if (o.closed && !o.detail) repeats.push({ questionId: q.id, text: q.ru, why: "вопрос уже был закрыт" });
      seen.set(key, q.id);
    },
  };
}

/** Итог прогона: покрытие обязательных пунктов и закрытые пробелы. */
export function fullBookStats(o: {
  repo: MemoryInterviewRepo;
  storytellerId: string;
  state: SessionState;
  packs: readonly string[] | null | undefined;
  /** Все пробелы, записанные «сборщиком» за прогон: пункт → раздел */
  reported: ReadonlyMap<string, string>;
  repeats: FullBookStats["repeats"];
}): FullBookStats {
  const packs = packsOf(o.packs);
  const spine = o.state.spine ?? {};
  const stories = [...o.repo.stories.values()].filter((s) => s.storyteller_id === o.storytellerId && live(s));
  const base = (id: string) => id.replace(PACK_SUFFIX, "");
  const told = (questions: readonly string[]) => stories.some((s) => s.question_id && (questions.includes(s.question_id) || questions.includes(base(s.question_id))));
  const skipped = new Set((o.state.skipped_question_ids ?? []).map(base));

  const items = mustItems(packs, spine);
  const missing = items.filter((i) => !told(i.questions)).map((i) => ({ item: i.id, title: i.title, why: skipped.has(i.questions[0]!) ? "рассказчик отказался" : "вопрос не задан" }));

  // 2C-2: в spine.asked и отметки #677 B7 («R3:told», «L1:deepen») — это не вопросы по пробелам, их не считаем
  const asked = (spine.asked ?? []).filter((k) => /:(empty|name|year)$/.test(k));
  const found = [...new Set([...[...o.reported.keys()].map((item) => gapKey(item, "empty")), ...asked])];
  const closed = found.filter((key) => {
    const [item, kind] = key.split(":") as [string, string];
    const it = items.find((i) => i.id === item);
    if (!it) return false;
    if (kind === "empty") return told(it.questions);
    if (!asked.includes(key)) return false;
    return kind === "name" ? Boolean(spine.slots?.[`${item}.name`]) : Object.keys(spine.slots ?? {}).some((k) => k.startsWith(`${item}.`) && /year|since/.test(k));
  });
  const left = found
    .filter((key) => !closed.includes(key))
    .map((key) => {
      const it = items.find((i) => i.id === key.split(":")[0]);
      const why = asked.includes(key)
        ? "спросили — рассказа нет (отказ или «позже»)"
        : !it
          ? "пункт не для этого рассказчика"
          : isHeavyItem(it)
            ? "тяжёлая тема — не спрашиваем"
            : (spine.gap_count ?? 0) >= GAPS_PER_SESSION
              ? `лимит ${GAPS_PER_SESSION} за сессию`
              : "не дошла очередь (глава собрана после последней границы раздела)";
      return { key, why };
    });
  return { repeats: o.repeats, must: { total: items.length, covered: items.length - missing.length, missing }, gaps: { found, asked, closed, left } };
}

/** Строка ворот: «повторов вопросов 0 · обязательные пункты 18 из 18 · пробелов закрыто 2 из 2». */
export function fullBookLine(s: FullBookStats): string {
  return `повторов вопросов ${s.repeats.length} · обязательные пункты ${s.must.covered} из ${s.must.total} · пробелов закрыто ${s.gaps.closed.length} из ${s.gaps.found.length}`;
}

export function fullBookReport(s: FullBookStats): string[] {
  const out = ["## Полная книга: ворота интервью (#492)", "", `- **${fullBookLine(s)}**`];
  for (const r of s.repeats) out.push(`- 🔴 повтор: ${r.questionId} — ${r.why}: «${r.text}»`);
  for (const m of s.must.missing) out.push(`- обязательный пункт без рассказа: ${m.item} «${m.title}» — ${m.why}`);
  if (s.gaps.asked.length) out.push(`- вопросы по пробелам: ${s.gaps.asked.join(", ")}`);
  for (const l of s.gaps.left) out.push(`- пробел не закрыт: ${l.key} — ${l.why}`);
  out.push("");
  return out;
}
