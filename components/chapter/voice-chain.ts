// #516: голоса главы — рассказы подряд, у каждого рассказа несколько записей (основной ответ + уточнения).
// Чистые функции: какие записи у какого рассказа, какой рассказ звучит, куда ведут «назад» / «дальше».

/** Рассказ в общей цепочке записей: первая запись и сколько их. */
export interface StorySpan {
  from: number;
  count: number;
}

/** Рассказы по числу записей у каждого (рассказы без записей в цепочку не попадают — их не передавать). */
export function storySpans(counts: number[]): StorySpan[] {
  const out: StorySpan[] = [];
  let from = 0;
  for (const c of counts) {
    if (c <= 0) continue;
    out.push({ from, count: c });
    from += c;
  }
  return out;
}

/** Номер рассказа (0…), которому принадлежит запись `part`. */
export function storyOfPart(spans: StorySpan[], part: number): number {
  for (let i = spans.length - 1; i >= 0; i--) if (part >= spans[i]!.from) return i;
  return 0;
}

/** Секунды от начала рассказа `story` до записи `part` и смещения `offset` в ней. */
export function secondsIntoStory(spans: StorySpan[], durations: number[], part: number, offset: number): number {
  const s = spans[storyOfPart(spans, part)];
  if (!s) return offset;
  let acc = 0;
  for (let i = s.from; i < part; i++) acc += durations[i] ?? 0;
  return acc + offset;
}

/** «Назад», как в обычном плеере: дальше 3 секунд от начала рассказа — в его начало, иначе — в предыдущий рассказ. */
export function prevStory(current: number, intoStory: number): number {
  if (intoStory > 3 || current === 0) return current;
  return current - 1;
}

/** Доли длительности рассказов (для полосы прогресса главы); длительность неизвестна — поровну. */
export function storyShares(spans: StorySpan[], durations: number[]): number[] {
  const lens = spans.map((s) => durations.slice(s.from, s.from + s.count).reduce((a, b) => a + (b || 0), 0));
  const total = lens.reduce((a, b) => a + b, 0);
  if (!total || lens.some((l) => !l)) return spans.map(() => 1 / (spans.length || 1));
  return lens.map((l) => l / total);
}
