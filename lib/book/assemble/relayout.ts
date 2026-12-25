import "server-only";
// #2012: пересборка готовых книг по списку. Книги, собранные до правила «кусок понятен без соседей», стоят как стояли
// (layout.ts) — сами они не пересобираются (решение Данила 25.12). Здесь — план «было — стало» по выбранной семье и
// запуск, который нажимает человек на /admin/chapters/relayout. План ничего не пишет и ИИ не зовёт: «стало» — это
// рассказы, из которых соберётся глава; сам связный текст модель напишет после запуска.
//
// Запуск: у всех глав рассказчика снимаем закрепление (scores.fragments.old), у изменившихся — ставим «собирается» и
// обнуляем хэш, дальше обычный шаг сборки (fire.ts → runChapterUnit; не дошёл — подхватит таймер). Пока глава собирается,
// семья видит рассказы. Правки семьи (book_chapters.manual) не трогаем: они накладываются на новый текст с пометкой.
// Назад — тот же запуск с to: "old": куски вернутся туда, где стояли.
import type { BookRepo } from "@/lib/db/book";
import { LIFE_BLOCKS, type BookChapter, type LifeBlock } from "@/lib/types";
import type { fireChapter } from "./fire";
import { sentencesOf } from "./fragments";
import { loadSource, type ChapterKey } from "./job";
import { LAYOUT_RULE, placedStories, type StoredFragments } from "./layout";
import { mainRowOf, readManual } from "./manual";
import { orderStories, sourceHash, sourceTitle, type SourceStory } from "./source";

/** new — правило #2012; old — раскладка, как до него. */
export type RelayoutTo = "new" | "old";

export interface RelayoutMove {
  text: string;
  /** глава, куда кусок уходит (gone) или откуда приходит (came) */
  chapter: string;
}

export interface RelayoutChapter {
  key: ChapterKey;
  title: string;
  /** рассказы главы подряд: было и стало */
  was: string;
  now: string;
  gone: RelayoutMove[];
  came: RelayoutMove[];
  /** текст главы, который семья видит сейчас; null — рассказами */
  shown: string | null;
  /** абзацев, исправленных семьёй руками (на всех языках) */
  edits: number;
}

export interface RelayoutPlan {
  familyId: string;
  storytellerId: string;
  /** собранных глав у рассказчика */
  chapters: number;
  /** рассказов, закреплённых за прежней раскладкой */
  pinned: number;
  /** глава сейчас собирается: пока не закончит, пересборку не запускаем — шаг сборки записал бы прежнюю раскладку */
  busy: boolean;
  /** главы, которые изменятся */
  changed: RelayoutChapter[];
}

const BUSY: readonly BookChapter["status"][] = ["assembling", "checking", "translating"];

interface Laid {
  title: string;
  hash: string;
  stories: SourceStory[];
}

const laid = async (repo: BookRepo, key: ChapterKey, placed?: ReadonlySet<string> | "all"): Promise<Laid | null> => {
  const l = await loadSource(repo, key, placed === undefined ? {} : { placed });
  if (!l || l.group.head !== key.block) return null;
  return { title: sourceTitle(l.src), hash: sourceHash(l.src), stories: orderStories(l.src.stories, l.src.birthYear) };
};

const textOf = (l: Laid) => l.stories.map((s) => s.text.trim()).filter(Boolean).join("\n\n");

/** «рассказ + предложение» → глава, где оно стоит. */
function places(all: ReadonlyMap<LifeBlock, Laid>): Map<string, LifeBlock> {
  const out = new Map<string, LifeBlock>();
  for (const [block, l] of all) for (const s of l.stories) for (const x of sentencesOf(s.text)) out.set(`${s.id}|${x}`, block);
  return out;
}

/** Предложения главы a, которых нет в главе b, — подряд идущие одним куском, с главой из other. */
function moves(a: Laid, b: Laid, other: ReadonlyMap<string, LifeBlock>, titleOf: (b: LifeBlock) => string): RelayoutMove[] {
  const out: RelayoutMove[] = [];
  for (const s of a.stories) {
    const has = new Set(b.stories.filter((x) => x.id === s.id).flatMap((x) => sentencesOf(x.text)));
    let run: RelayoutMove | null = null;
    for (const x of sentencesOf(s.text)) {
      const at = has.has(x) ? undefined : other.get(`${s.id}|${x}`);
      if (!at) {
        run = null;
        continue;
      }
      const chapter = titleOf(at);
      if (run && run.chapter === chapter) run.text += ` ${x}`;
      else out.push((run = { text: x, chapter }));
    }
  }
  return out;
}

/** План по рассказчику: какие главы изменятся и что в них было и станет. Ничего не пишет, ИИ не зовёт. */
export async function planRelayout(repo: BookRepo, familyId: string, storytellerId: string, to: RelayoutTo = "new"): Promise<RelayoutPlan> {
  const rows = (await repo.chapterRows(familyId)).filter((r) => r.storyteller_id === storytellerId);
  const was = new Map<LifeBlock, Laid>();
  const now = new Map<LifeBlock, Laid>();
  const target = to === "old" ? ("all" as const) : new Set<string>();
  await Promise.all(
    LIFE_BLOCKS.map(async (block) => {
      const key = { familyId, storytellerId, block };
      const [a, b] = await Promise.all([laid(repo, key), laid(repo, key, target)]);
      if (a) was.set(block, a);
      if (b) now.set(block, b);
    }),
  );
  const titleOf = (b: LifeBlock) => was.get(b)?.title ?? now.get(b)?.title ?? b;
  const [wasAt, nowAt] = [places(was), places(now)];
  const changed: RelayoutChapter[] = [];
  let chapters = 0;
  for (const block of LIFE_BLOCKS) {
    const [a, b] = [was.get(block), now.get(block)];
    const mine = rows.filter((r) => r.block === block);
    if (mine.length) chapters++;
    if (!a || !b || a.hash === b.hash) continue;
    // главы, которой ещё нет, пересобирать нечего: она соберётся своим ходом. Кроме главы, которая появится только сейчас, —
    // из кусков (назад, к прежней раскладке): без неё кусок ушёл бы из своего рассказа и никуда не пришёл
    if (!mine.length && !(b.stories.length && !a.stories.length)) continue;
    const main = mainRowOf(mine);
    changed.push({
      key: { familyId, storytellerId, block },
      title: a.title,
      was: textOf(a),
      now: textOf(b),
      gone: moves(a, b, nowAt, titleOf),
      came: moves(b, a, wasAt, titleOf),
      shown: main?.status === "ready" && main.text?.trim() ? main.text : null,
      edits: Object.values(await repo.chapterManual({ familyId, storytellerId, block })).reduce<number>((n, m) => n + readManual(m).length, 0),
    });
  }
  return { familyId, storytellerId, chapters, pinned: placedStories(rows).size, busy: rows.some((r) => BUSY.includes(r.status)), changed };
}

/** Столько глав запускаем разом — как таймер за один заход (assemble-now.ts). */
const BATCH = 4;

/**
 * Пересобрать книгу рассказчика по новой (или прежней) раскладке. Сначала пометки на всех главах — раскладка у рассказчика
 * одна, иначе кусок оказался бы в двух главах, — потом сборка изменившихся. Возвращает, сколько глав запущено.
 */
export async function applyRelayout(
  repo: BookRepo,
  familyId: string,
  storytellerId: string,
  o: { to?: RelayoutTo; origin: string; secret: string; fire: typeof fireChapter },
): Promise<{ fired: number; busy?: true }> {
  const to = o.to ?? "new";
  const plan = await planRelayout(repo, familyId, storytellerId, to);
  if (plan.busy) return { fired: 0, busy: true };
  if (!plan.changed.length) return { fired: 0 };
  const rows = (await repo.chapterRows(familyId)).filter((r) => r.storyteller_id === storytellerId);
  const again = new Set(plan.changed.map((c) => c.key.block));
  const all = to === "old" ? (await repo.tellerStories(familyId, storytellerId)).filter((s) => !s.parent_story_id).map((s) => s.id) : [];
  const mains = LIFE_BLOCKS.map((b) => mainRowOf(rows.filter((r) => r.block === b))).filter((r): r is BookChapter => r !== null);
  for (const r of mains) {
    const scores = (r.scores ?? {}) as { fragments?: Partial<StoredFragments> };
    const f = scores.fragments;
    if (!f && !again.has(r.block)) continue;
    const fragments = { in: f?.in ?? [], out: f?.out ?? [], kept: f?.kept ?? [], rule: LAYOUT_RULE, ...(all.length ? { old: all } : {}) };
    await repo.upsertChapter({ familyId, storytellerId, block: r.block }, r.lang, {
      ...(again.has(r.block) ? { source_hash: "", status: "assembling" as const, attempts: 0 } : { source_hash: r.source_hash }),
      scores: { ...scores, fragments },
    });
  }
  for (const c of plan.changed) if (!rows.some((r) => r.block === c.key.block)) await repo.upsertChapter(c.key, "ru", { source_hash: "", status: "assembling", attempts: 0 });
  for (let i = 0; i < plan.changed.length; i += BATCH) await Promise.all(plan.changed.slice(i, i + BATCH).map((c) => o.fire(o.origin, o.secret, c.key)));
  return { fired: plan.changed.length };
}
