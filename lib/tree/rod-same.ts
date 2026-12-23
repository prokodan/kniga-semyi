// #1804 (флаг rod_v1, docs/v3/ROD.md §3.3 «Рост вширь»): кого программа сама предлагает соединить между книгами Рода — «Это один человек?».
// Чистая функция без базы и ИИ. Правило то же, что у слоя «семья» (layers.ts, questionsOf).
//
// Все книги, и своя тоже, приходят сюда глазами Рода (projectBook): спрашиваем только о тех, кого обе семьи и так видят. Скрытые убраны
// до счёта — ни сами они, ни связи через них на вопрос не влияют, поэтому вопрос не выдаёт, что они есть (#1683, #1799).
import type { RodLink } from "@/lib/types";
import { faceOf, Kinship, People, questionsOf, sideOf, type LayerBook, type Member, type PersonSide } from "./layers";
import type { RodBook } from "./project";
import { linkRow } from "./rod-tree";

export interface RodSame {
  /** Свой человек */
  mine: PersonSide;
  /** Человек из книги другой семьи */
  other: PersonSide;
}

/** Книга без скрытых. Пол — только тот, что виден: у ребёнка его нет. */
const visible = (b: RodBook): LayerBook => ({ ...b, members: new Map([...b.members].flatMap(([id, m]) => (b.masked.has(id) ? [] : [[id, { ...m, gender: m.node.gender }] as const]))) });

/** own — книги того же владельца: о них спрашивает «Как связаны», здесь второй стороной они не бывают. */
export function rodSame(home: RodBook, guests: readonly RodBook[], links: readonly RodLink[], own: ReadonlySet<string>): RodSame[] {
  const books = [home, ...guests].map(visible);
  const people = new People(books, links.flatMap(linkRow));
  const canon = new Map(books.map((b) => [b.familyId, b.canon]));
  const key = (family: string, person: string) => `${family} ${canon.get(family)?.(person) ?? person}`;
  // уже спросили и ждём ответа (или скрепка на паузе) — второй раз не спрашиваем
  const waiting = links.filter((l) => l.state === "pending" || l.state === "paused").map((l) => [key(l.family_a, l.person_a), key(l.family_b, l.person_b)] as const);
  const has = (g: readonly Member[], k: string) => g.some((m) => `${m.familyId} ${m.id}` === k);
  const mineOf = (g: readonly Member[]) => g.find((m) => m.familyId === home.familyId);
  const theirs = (g: readonly Member[]) => g.filter((m) => m.familyId !== home.familyId && !own.has(m.familyId));
  const fits = (a: readonly Member[], b: readonly Member[]) =>
    Boolean(mineOf(a) ? theirs(b).length : mineOf(b) && theirs(a).length) && !waiting.some(([x, y]) => (has(a, x) && has(b, y)) || (has(a, y) && has(b, x)));
  return questionsOf(books, people, new Kinship(books, people), fits).map((q) => {
    const [a, b] = [people.of(q.a.personId), people.of(q.b.personId)];
    const [me, it] = mineOf(a) ? [a, b] : [b, a];
    return { mine: sideOf(mineOf(me)!), other: sideOf(faceOf(theirs(it))) };
  });
}
