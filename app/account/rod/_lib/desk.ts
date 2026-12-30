import "server-only";
// Р5г (флаг rod_v1, docs/v3/ROD.md §6, §8): что показать владельцу о Роде его книги в кабинете — «Кто из ваших — …?», «Это один
// человек?», подсказки, «просит убрать его», пауза. Имена чужих людей — только из rodFaces: те же, что на древе. Чужие книги читаем,
// только когда есть о чём спросить; одно не прочиталось — остальное всё равно на экране.
import { notFound } from "next/navigation";
import { bookHrefs } from "@/lib/account/family-tree";
import { ownBooks, peopleOf } from "@/lib/account/rod-books";
import { anchorQuestion, pendingPairs, rodScene, rodTitles } from "@/lib/account/rod-view";
import { requireAccount } from "@/lib/auth/server";
import type { T } from "@/lib/i18n/translate";
import { hintService } from "@/lib/rod/hints";
import { personRequests, type OwnerRequest } from "@/lib/rod/requests";
import type { RodActor, RodService, RodSnapshot } from "@/lib/rod/service";
import { narratorsWho } from "@/lib/rod/state";
import { isPersonId } from "@/lib/tree/family-layer";
import type { PersonSide } from "@/lib/tree/layers";
import { rodLineOf } from "@/lib/tree/rod-layer";
import { enterFamilyRegion } from "@/lib/voices/server";
import { rodScreens, said } from "./server";

export const soft = async <R>(what: string, p: () => Promise<R> | undefined, otherwise: R): Promise<R> => {
  try {
    return (await p()) ?? otherwise;
  } catch (e) {
    console.warn(`[rod] ${what} — ${said(e)}`);
    return otherwise;
  }
};

export const idOf = (v: string | undefined): string | null => (isPersonId(v) ? v.toLowerCase() : null);
/** Человек своей книги строкой: имя и годы */
export const nameLine = (p: Pick<PersonSide, "name" | "years">) => [p.name, p.years].filter(Boolean).join(", ");

/** Своя книга для экрана: вход, владелец, регион. Чужая, выдуманная и выключенный флаг — одинаково «нет такой страницы». */
export async function bookOf(book: string | undefined, here: string) {
  const s = await rodScreens();
  if (!s) notFound();
  const id = idOf(book);
  const me = await requireAccount(id ? here : "/account/rod");
  const books = await ownBooks(me);
  const mine = books.find((b) => b.family_id === id);
  if (!mine) notFound();
  await enterFamilyRegion(mine.family_id);
  return { s, me, books, book: mine, by: { accountId: me.accountId, familyId: mine.family_id } satisfies RodActor };
}

const own = (r: RodSnapshot) => r.members.find((m) => m.family_id === r.me.family_id);
/** Через кого книга в этом Роде: общий предок, а не назван — свои люди, соединённые с роднёй */
const through = (r: RodSnapshot) => [...(own(r)?.anchors ?? []), ...(own(r)?.joined ?? [])];
/** «Род по линии: …» для каждого Рода книги */
export const titlesOf = (rods: readonly RodSnapshot[], people: readonly PersonSide[], t: T) =>
  rodTitles(
    rods.map((r) => ({ rodId: r.rodId, anchors: through(r) })),
    (id) => people.find((p) => p.personId === id)?.name,
    t,
  );

/** §8.7: книга входит во второй Род — в каких нынешних она сузится до линии предка и сколько людей там скроется (null — не посчитали). */
export async function narrowing(s: RodService, familyId: string): Promise<{ rods: RodSnapshot[]; lost: Record<string, number | null> }> {
  const rods = await s.forBook(familyId);
  const wide = rods.filter((r) => r.me.mode === "all");
  return { rods, lost: Object.fromEntries(await Promise.all(wide.map(async (r) => [r.rodId, (await soft("линия предка не посчиталась", () => rodLineOf(familyId, own(r)?.anchors ?? [], narratorsWho(r.claims, r.rodId, familyId), own(r)?.joined), null))?.outside ?? null] as const))) }; // i18n-ok
}

export interface RodDesk {
  rodId: string;
  title: string;
  /** Семей вместе со своей */
  families: number;
  paused: boolean;
  /** Родня назвала общего предка, а свой человек к нему не прикреплён */
  ask: boolean;
  pairs: { id: string; mine: string; other: string }[];
  /** «Это один человек?» — спрашивает программа (#1804). По одному и когда других вопросов нет */
  same: { own: string; of: string; person: string; mine: string; other: string } | null;
}
export interface HintDesk {
  id: string;
  personId: string;
  /** null — человека в древе уже нет */
  about: string | null;
  text: string | null;
  family: string;
  from: string;
}
export interface BookDesk {
  rods: RodDesk[];
  hints: HintDesk[];
  blocked: { family: string; from: string }[];
  tasks: (OwnerRequest & { about: string | null })[];
  /** Книгу перевезли, Род остался в прежнем регионе (§9.3) */
  away: boolean;
  /** Личная ссылка на древо своей книги */
  tree: string | null;
}

export async function deskOf(s: RodService, me: Parameters<typeof bookHrefs>[0] & { accountId: string }, book: { family_id: string }, t: T): Promise<BookDesk> {
  const by = { accountId: me.accountId, familyId: book.family_id };
  const [rods, hints, blocked, tasks, away, hrefs] = await Promise.all([
    s.forBook(by.familyId),
    soft("подсказки не прочитались", () => hintService()?.list(by), []), // i18n-ok
    soft("отключённые подсказки не прочитались", () => hintService()?.blocked(by), []), // i18n-ok
    soft("просьбы не прочитались", () => personRequests()?.list(by), []), // i18n-ok
    soft("прежний Род не прочитался", () => s.pausedElsewhere(by.familyId), []), // i18n-ok
    soft("ссылка на древо не нашлась", () => bookHrefs(me, [by.familyId]), {} as Awaited<ReturnType<typeof bookHrefs>>), // i18n-ok
  ]);
  const people = rods.length || hints.length || tasks.length ? await soft("древо не собралось", () => peopleOf(book), []) : []; // i18n-ok
  const about = (id: string | null) => {
    const p = people.find((x) => x.personId === id);
    return p ? nameLine(p) : null;
  };
  const titles = titlesOf(rods, people, t);
  const captions: Record<string, string> = {};
  const desks: RodDesk[] = [];
  for (const r of rods) {
    const talk = hints.length + blocked.length > 0;
    const asked = r.me.state === "active" && (await soft("общий предок не прочитался", () => s.anchorAsked(by, r.rodId), null)); // i18n-ok
    const scene = talk || asked || (r.me.state === "active" && r.members.length > 1) ? await soft("древо Рода не собралось", () => rodScene(r, t), null) : null; // i18n-ok
    for (const [f, c] of Object.entries(scene?.captions ?? {})) captions[f] ??= c;
    const ask = Boolean(asked && scene && (await soft("общий предок не прочитался", () => anchorQuestion(s, by, r, scene.faces), null))); // i18n-ok
    const pairs = scene ? pendingPairs(r, scene.faces).map((p) => ({ id: p.id, mine: about(p.mine) ?? "—", other: nameLine(p.other) })) : [];
    const alike = scene && !ask && !pairs.length ? (await soft("похожие люди не нашлись", () => scene.faces.same(), []))[0] : undefined; // i18n-ok
    desks.push({
      rodId: r.rodId,
      title: titles[r.rodId]!,
      families: new Set(r.members.flatMap((m) => m.owner ?? [])).size,
      paused: r.me.state !== "active",
      ask,
      pairs,
      same: alike ? { own: alike.mine.personId, of: alike.other.familyId, person: alike.other.personId, mine: about(alike.mine.personId) ?? nameLine(alike.mine), other: nameLine(alike.other) } : null,
    });
  }
  const from = (f: string) => captions[f] ?? t("rt.family.other");
  return {
    rods: desks,
    hints: hints.map((h) => ({ id: h.id, personId: h.personId, about: about(h.personId), text: h.text, family: h.fromFamily, from: from(h.fromFamily) })),
    blocked: blocked.map((f) => ({ family: f, from: from(f) })),
    tasks: tasks.map((r) => ({ ...r, about: about(r.personId) })),
    away: away.length > 0,
    tree: hrefs[by.familyId]?.tree ?? null,
  };
}
