// Волна 3a (docs/v2/BOOK_ASSEMBLER.md §3.7, флаг book_assembler): сверка противоречий между главами — КОДОМ, по facts
// историй (без ИИ). Один человек или одно событие — разные годы или места: в «Корнях» «родилась» — 1949, в «Юности» —
// 1948. Сами ничего НЕ правим: семья видит «Проверьте: …» со ссылками на обе истории (там она и правит историю), команда —
// список в /admin/chapters. Блок «Решения» — волна 3e.
// Что считаем одним событием (лучше пропустить спорное, чем тревожить семью зря):
//   • факт date / event: то же действие («родилась», «свадьба», «переселение в Казахстан») — совпадают значимые слова,
//     и люди в факте те же (или их нет в обоих: «родилась» рассказчика ≠ «родился Ербол»);
//   • факт person с годом: то же имя, годы расходятся на 1–2 (больше — скорее всего два разных события жизни человека).
// Год: у одного события два разных года. Место: то же событие, год совпадает или не назван, а места разные.
// Сверяем истории РАЗНЫХ разделов (внутри главы противоречия видит оценщик связности). Чистые функции.
import { BLOCKS } from "@/content/questions/blocks";
import type { LifeBlock, StoryFact } from "@/lib/types";
import { fold, tokens } from "../assemble/metrics";
import { isKinWord, sameName } from "../assemble/source";

export interface ConflictStory {
  id: string;
  block: LifeBlock | null;
  title: string | null;
  facts: StoryFact[];
}

export interface ConflictSide {
  storyId: string;
  block: LifeBlock;
  /** Название раздела: «Корни» */
  chapter: string;
  /** Заголовок истории */
  title: string;
  /** Как сказано в факте: «родилась весной 1949 года» */
  said: string;
  /** Год или место, которые расходятся */
  value: string;
}

export interface FactConflict {
  kind: "year" | "place";
  /** О чём: «родилась», «Ербол» */
  subject: string;
  a: ConflictSide;
  b: ConflictSide;
}

/** События, которые в жизни одного человека бывают один раз: одного совпавшего слова достаточно. */
const ONCE = ["родил", "рожде", "свадь", "пожен", "женил", "замуж", "умер", "умерл", "погиб", "похор", "пересе", "депорт"];
/** Слова факта, по которым событие не узнать. */
const WEAK = new Set(["году", "года", "годы", "годах", "лет", "весно", "летом", "осень", "зимой", "тогда", "после", "когда", "было", "была", "были", "очень", "перва", "первы", "перво"]);
const plausible = (y: unknown): y is number => typeof y === "number" && Number.isInteger(y) && y >= 1800 && y <= 2100;
const blockTitle = (b: LifeBlock) => BLOCKS.find((x) => x.id === b)?.ru ?? b;

interface Parsed {
  story: ConflictStory & { block: LifeBlock };
  fact: StoryFact;
  /** Значимые слова действия (основы по 5 букв), без людей, мест и годов */
  action: Set<string>;
  people: string[];
  places: string[];
  year: number | null;
}

function parse(story: ConflictStory & { block: LifeBlock }, fact: StoryFact, placeStems: Set<string>): Parsed {
  const words = fact.value.match(/[\p{L}]+(?:-[\p{L}]+)?/gu) ?? [];
  const action = new Set<string>();
  const people: string[] = [];
  const places: string[] = [];
  words.forEach((w, i) => {
    const t = fold(w);
    const stem = t.slice(0, 5);
    if (placeStems.has(stem)) places.push(t);
    else if (isKinWord(w) || (i > 0 && /^\p{Lu}/u.test(w))) people.push(t);
    else if (t.length >= 4 && !WEAK.has(stem)) action.add(stem);
  });
  return { story, fact, action, people, places, year: plausible(fact.year) ? fact.year : null };
}

const shared = <T>(a: Iterable<T>, b: Set<T>) => [...a].filter((x) => b.has(x)).length;
const samePeople = (a: string[], b: string[]) => (a.length === 0 && b.length === 0) || a.some((x) => b.some((y) => sameName(x, y)));
const samePlace = (a: string[], b: string[]) => a.some((x) => b.some((y) => sameName(x, y) || x.slice(0, 5) === y.slice(0, 5)));

/** Одно и то же событие: те же люди и то же действие (событие «раз в жизни» — по одному слову, остальные — по двум и ¾ слов). */
function sameEvent(a: Parsed, b: Parsed): boolean {
  if (!a.action.size || !b.action.size || !samePeople(a.people, b.people)) return false;
  const n = shared(a.action, b.action);
  if (!n) return false;
  if ([...a.action].some((x) => b.action.has(x) && ONCE.some((o) => x.startsWith(o.slice(0, 5))))) return true;
  return n >= 2 && n / Math.min(a.action.size, b.action.size) >= 0.75;
}

const side = (p: Parsed, value: string): ConflictSide => ({
  storyId: p.story.id,
  block: p.story.block,
  chapter: blockTitle(p.story.block),
  title: p.story.title?.trim() || blockTitle(p.story.block),
  said: p.fact.value.trim(),
  value,
});

/**
 * Противоречия между историями разных разделов. Каждая пара историй и предмет — один раз; порядок — по карте жизни.
 * Истории без раздела и факты без значения пропускаем.
 */
export function factConflicts(stories: readonly ConflictStory[], max = 20): FactConflict[] {
  const order = BLOCKS.map((b) => b.id);
  const own = stories.filter((s): s is ConflictStory & { block: LifeBlock } => !!s.block && order.includes(s.block));
  const placeStems = new Set<string>();
  for (const s of own) for (const f of s.facts ?? []) if (f.type === "place" && f.value) for (const t of tokens(f.value)) if (t.length >= 3) placeStems.add(t.slice(0, 5));
  const events: Parsed[] = [];
  const persons: Parsed[] = [];
  for (const s of own) {
    for (const f of s.facts ?? []) {
      if (!f?.value?.trim()) continue;
      if (f.type === "date" || f.type === "event") events.push(parse(s, f, placeStems));
      else if (f.type === "person" && plausible(f.year)) persons.push(parse(s, f, placeStems));
    }
  }
  const out: FactConflict[] = [];
  const seen = new Set<string>();
  const add = (kind: FactConflict["kind"], subject: string, a: Parsed, b: Parsed, va: string, vb: string) => {
    const [x, y, vx, vy] = order.indexOf(a.story.block) <= order.indexOf(b.story.block) ? [a, b, va, vb] : [b, a, vb, va];
    const key = `${kind}|${[x.story.id, y.story.id].join("|")}|${[vx, vy].join("|")}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ kind, subject, a: side(x, vx), b: side(y, vy) });
  };
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      const a = events[i]!;
      const b = events[j]!;
      if (a.story.id === b.story.id || a.story.block === b.story.block || !sameEvent(a, b)) continue;
      const subject = (a.fact.value.length <= b.fact.value.length ? a : b).fact.value.trim();
      if (a.year && b.year && a.year !== b.year) add("year", subject, a, b, String(a.year), String(b.year));
      else if ((!a.year || !b.year || a.year === b.year) && a.places.length && b.places.length && !samePlace(a.places, b.places))
        add("place", subject, a, b, placeOf(a), placeOf(b));
    }
  }
  for (let i = 0; i < persons.length; i++) {
    for (let j = i + 1; j < persons.length; j++) {
      const a = persons[i]!;
      const b = persons[j]!;
      if (a.story.id === b.story.id || a.story.block === b.story.block) continue;
      const na = tokens(a.fact.value)[0] ?? "";
      const nb = tokens(b.fact.value)[0] ?? "";
      const diff = Math.abs(a.year! - b.year!);
      if (na.length >= 3 && sameName(na, nb) && diff >= 1 && diff <= 2) add("year", a.fact.value.trim(), a, b, String(a.year), String(b.year));
    }
  }
  return out
    .sort((p, q) => order.indexOf(p.a.block) - order.indexOf(q.a.block) || order.indexOf(p.b.block) - order.indexOf(q.b.block))
    .slice(0, max);
}

/** Место так, как оно написано в факте («в Үштөбе» → «Үштөбе»). */
function placeOf(p: Parsed): string {
  const words = p.fact.value.match(/[\p{L}]+(?:-[\p{L}]+)?/gu) ?? [];
  return words.filter((w) => p.places.includes(fold(w))).join(" ") || p.places.join(" ");
}

/** Текст для семьи — тёплый, на «вы», без слова «ошибка»: что расходится и где посмотреть. */
export function conflictText(c: FactConflict): string {
  const what = c.kind === "year" ? `${c.a.value} год` : c.a.value;
  const other = c.kind === "year" ? `${c.b.value}` : c.b.value;
  return `«${c.subject}»: в главе «${c.a.chapter}» — ${what}, а в главе «${c.b.chapter}» — ${other}.`;
}
