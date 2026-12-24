import "server-only";
// Р5г (флаг rod_v1, docs/v3/ROD.md §6, §9.1): что показать о Роде в кабинете и над древом. У Рода нет имени: каждая семья видит «Род по
// линии <свой общий предок>»; чужая семья подписана именами рассказчиков, если их видно, — названий чужих книг здесь нет. Имена чужих
// людей — только из rodFaces: ровно те, что показало бы древо.
import type { T } from "@/lib/i18n/translate";
import type { RodActor, RodService, RodSnapshot } from "@/lib/rod/service";
import { rodFaces, type RodFaces } from "@/lib/tree/rod-layer";
import type { PersonRef, PersonSide } from "@/lib/tree/layers";

/** «Род по линии: Иван Петрович»; предок не назван или имени нет — «Род 2». Имена — из своей книги. */
export function rodTitles(rods: readonly { rodId: string; anchors: readonly string[] }[], nameOf: (personId: string) => string | null | undefined, t: T): Record<string, string> {
  const used = new Map<string, number>();
  return Object.fromEntries(
    rods.map((r, i) => {
      const names = [...new Set(r.anchors.flatMap((id) => nameOf(id)?.trim() || []))].slice(0, 2);
      const title = names.length ? t("rt.line", { name: names.join(", ") }) : t("rt.nth", { n: i + 1 });
      const n = (used.get(title) ?? 0) + 1;
      used.set(title, n);
      return [r.rodId, n > 1 ? `${title} (${n})` : title];
    }),
  );
}

export interface FamilyGroup {
  mine: boolean;
  familyIds: readonly string[];
  narrators: readonly string[];
}
/** Подпись каждой книги Рода: «ваша семья», «семья: Мария Ивановна», а рассказчика не видно — «другая семья» (их несколько — с номером). */
export function familyCaptions(groups: readonly FamilyGroup[], t: T): Record<string, string> {
  const nameless = groups.filter((g) => !g.mine && !g.narrators.length);
  return Object.fromEntries(
    groups.flatMap((g) => {
      const name = g.mine ? t("rt.family.mine") : g.narrators.length ? t("rt.family", { name: g.narrators.join(", ") }) : nameless.length > 1 ? t("rt.family.n", { n: nameless.indexOf(g) + 1 }) : t("rt.family.other");
      return g.familyIds.map((id) => [id, name] as const);
    }),
  );
}

/** Семьи Рода: книги одного владельца вместе, своя первой */
export function rodGroups(rod: RodSnapshot, faces: RodFaces): FamilyGroup[] {
  const groups = new Map<string, string[]>();
  for (const m of rod.members) groups.set(m.owner ?? m.family_id, [...(groups.get(m.owner ?? m.family_id) ?? []), m.family_id]);
  return [...groups.values()]
    .map((familyIds) => ({ mine: familyIds.includes(rod.me.family_id), familyIds, narrators: [...new Set(faces.list.filter((p) => p.narrator && familyIds.includes(p.familyId)).map((p) => p.name))] }))
    .sort((x, y) => Number(y.mine) - Number(x.mine));
}

/** Кого исключить может этот владелец: первая книга семьи, за которую поручилась его книга (§8.5). Ещё раз решит сервис. */
export function excludable(rod: RodSnapshot, familyIds: readonly string[]): boolean {
  const owner = rod.members.find((m) => m.family_id === rod.me.family_id)?.owner;
  const at = (m: { joined_at: string | null; requested_at: string }) => m.joined_at ?? m.requested_at;
  const books = rod.members.filter((m) => familyIds.includes(m.family_id)).sort((a, b) => at(a).localeCompare(at(b)) || a.family_id.localeCompare(b.family_id));
  const sponsor = books[0]?.sponsor_family;
  if (!owner || !sponsor || books.some((b) => b.owner === owner)) return false;
  return rod.members.find((m) => m.family_id === sponsor)?.owner === owner;
}

const touches = (faces: RodFaces, to: PersonRef, family: string, person: string) => family === to.familyId && faces.of({ family, person })?.personId === to.personId;

/** Чем этот чужой человек уже связан с книгой: скрепка со своим человеком и слово родства. */
export function tiesOf(rod: RodSnapshot, faces: RodFaces, to: PersonRef) {
  const mine = rod.me.family_id;
  const links = rod.links.filter((l) => (l.state === "active" || l.state === "pending") && ((l.family_a === mine && touches(faces, to, l.family_b, l.person_b)) || (l.family_b === mine && touches(faces, to, l.family_a, l.person_a))));
  return {
    links: links.map((l) => ({ id: l.id, pending: l.state === "pending", mine: l.family_a === mine ? l.person_a : l.person_b, asked: l.proposed_family === mine })),
    claims: rod.claims.filter((c) => c.family_id === mine && touches(faces, to, c.target_family, c.target_person)),
  };
}

/** Первый экран после «Да, это наши» (§6): кого родня назвала общим предком, если своего человека к нему ещё не прикрепили. Не видно — не спрашиваем. */
export async function anchorQuestion(s: RodService, by: RodActor, rod: RodSnapshot, faces: RodFaces): Promise<PersonSide | null> {
  const asked = await s.anchorAsked(by, rod.rodId);
  const face = asked && faces.of(asked);
  if (!face) return null;
  const { links, claims } = tiesOf(rod, faces, face);
  return links.length || claims.length ? null : face;
}

/** «Это один человек?» — скрепки, которые предложила родня и ждёт ответа этой книги. */
export function pendingPairs(rod: RodSnapshot, faces: RodFaces): { id: string; mine: string; other: PersonSide }[] {
  const [mine, owner] = [rod.me.family_id, rod.members.find((m) => m.family_id === rod.me.family_id)?.owner];
  return rod.links.flatMap((l) => {
    if (l.state !== "pending" || (l.family_a !== mine && l.family_b !== mine) || rod.members.find((m) => m.family_id === l.proposed_family)?.owner === owner) return [];
    const [me, it] = l.family_a === mine ? [l.person_a, { family: l.family_b, person: l.person_b }] : [l.person_b, { family: l.family_a, person: l.person_a }];
    const other = faces.of(it);
    return other ? [{ id: l.id, mine: me, other }] : [];
  });
}

/** Всё о Роде книги разом — для экранов кабинета */
export async function rodScene(rod: RodSnapshot, t: T): Promise<{ faces: RodFaces; groups: FamilyGroup[]; captions: Record<string, string> }> {
  const faces = await rodFaces(rod.me.family_id, rod.rodId);
  const groups = rodGroups(rod, faces);
  return { faces, groups, captions: familyCaptions(groups, t) };
}

/** Слова для «Кем приходится вашему рассказчику?». Значения — по-русски, как их понимает древо; подпись — kinText. */
export const KIN_WORDS = ["мама", "папа", "бабушка", "дедушка", "прабабушка", "прадедушка", "сестра", "брат", "тётя", "дядя", "двоюродная сестра", "двоюродный брат", "дочь", "сын", "внучка", "внук", "жена", "муж", "племянница", "племянник", "родня"] as const; // i18n-ok
