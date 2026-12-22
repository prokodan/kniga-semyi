import "server-only";
// Р3а (флаг family_tree, docs/v3/ROD.md §3.2): слой «семья» на сервере — чьи книги собирать, автосвязь, ответы владельца.
//
//   familyLayer(me, книга, {viewer, opened}) — одно древо из всех книг владельца (экран «Семья», Р3в);
//   familyLinks(me)                          — «Как связаны»: книги, связанные люди, вопросы, люди для выбора руками;
//   answerSamePerson(me, a, b, да / нет)     — «Да, один» / «Нет, разные» и связь руками;
//   separatePerson(me, человек)              — «Разъединить»;
//   linkNewBook(me, …)                       — правило А: книгу начали кнопкой «Записать историю …» на древе.
//
// КТО ВИДИТ: только владелец открытой книги, и только книги, где он сам владелец. Соавтору, читателю, рассказчику по ссылке и
// без входа — null: ни имён, ни числа людей. Вход для Р3б — ownBooks(): она одна решает, какие книги можно собрать этому
// человеку; права для соавтора и читателя (часть книг, остальное — числом) добавляются в ней и в lib/authz, не в сборке.
// Проверка — здесь, а не на странице: прямой запрос получает то же самое.
import { can, type FamilyRole } from "@/lib/authz";
import type { MyFamily } from "@/lib/auth/store";
import { linkStore, type LinkRow, type LinkStore } from "@/lib/db/links";
import { flag } from "@/lib/flags";
import { loadSpellings } from "@/lib/spelling/store";
import { loadTree } from "./index";
import { assembleFamily, bookPeople, layerBook, linkedPeople, samePerson, settle, type FamilyLayer, type LayerBook, type PersonRef, type PersonSide, type SamePersonQuestion } from "./layers";
import type { LayoutOptions } from "./layout";
import { matchNames, scoreMatch, YEAR_FAR } from "./match";

/** Сколько книг владельца собираем в одно древо: открытая и самые новые. Больше — в skipped */
export const FAMILY_BOOKS_MAX = 20;

/** Кто смотрит: ответ requireAccount() / currentAccount(). */
export interface LayerViewer {
  accountId: string;
  service: { myFamilies(accountId: string): Promise<MyFamily[]> };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isPersonId = (v: string | null | undefined): v is string => Boolean(v && UUID.test(v));

/** Действие «только владелец»: роль сравнивает lib/authz, не мы. */
const isOwner = (accountId: string, familyId: string, role: FamilyRole) => can({ kind: "member", familyId, role, accountId, fresh: false }, { action: "settings", family: { id: familyId } }) === "ok";

/** Книги, которые этому человеку можно собрать в одно древо. Сейчас — только свои (владелец). Новые сверху. */
async function ownBooks(me: LayerViewer): Promise<MyFamily[]> {
  return (await me.service.myFamilies(me.accountId)).filter((f) => isOwner(me.accountId, f.family_id, f.role)).sort((x, y) => y.created_at.localeCompare(x.created_at) || (x.family_id < y.family_id ? -1 : 1));
}

const said = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** write: людям древа нужны постоянные id — ровно то же записывает открытие «Древо семьи» этой книги. */
async function readBook(familyId: string, viewer?: string | null): Promise<LayerBook> {
  const [{ source }, spellings] = await Promise.all([loadTree(familyId, { write: true }), loadSpellings(familyId)]);
  return layerBook(source, { spellings, ...(viewer ? { viewer } : {}) });
}

interface Family {
  store: LinkStore;
  mine: MyFamily[];
  books: LayerBook[];
  links: LinkRow[];
  questions: SamePersonQuestion[];
  /** Книги, которых в слое нет: не прочитались или сверх предела */
  skipped: string[];
}

async function readFamily(me: LayerViewer, open: string | null, viewer?: string | null): Promise<Family | null> {
  const store = flag("family_tree") ? linkStore() : null;
  if (!store) return null;
  const mine = await ownBooks(me);
  if (open && !mine.some((f) => f.family_id === open)) return null;
  const wanted = [...mine.filter((f) => f.family_id === open), ...mine.filter((f) => f.family_id !== open)];
  const skipped = wanted.slice(FAMILY_BOOKS_MAX).map((f) => f.family_id);
  const books = (
    await Promise.all(
      wanted.slice(0, FAMILY_BOOKS_MAX).map(async ({ family_id: id }) => {
        try {
          return await readBook(id, id === open ? viewer : null);
        } catch (e) {
          if (id === open) throw e;
          console.warn(`[family-tree] ${id.slice(0, 8)}: книга не прочиталась — ${said(e)}`);
          skipped.push(id);
          return null;
        }
      }),
    )
  ).filter((b): b is LayerBook => b !== null);
  const { auto, links, questions } = settle(books, await store.among(books.map((b) => b.familyId)));
  // не записалось — слой всё равно верный: в следующий раз правило сработает снова
  for (const [a, b] of auto) await store.addAuto(a, b, me.accountId).catch((e: unknown) => console.warn(`[family-tree] автосвязь не записана — ${said(e)}`));
  return { store, mine, books, links, questions, skipped };
}

export interface FamilyLayerView extends FamilyLayer {
  /** Название книги по id — для «есть книга», «из книги …» */
  bookNames: Record<string, string>;
  /** Вопросов «Это один человек?» — позвать в «Как связаны» */
  questions: number;
  skipped: string[];
}

/** Слой «семья» открытой книги. null — флаг выключен, человек не владелец этой книги или хранилища скрепок нет. */
export async function familyLayer(
  me: LayerViewer | null,
  openFamilyId: string,
  opts: { viewer?: string | null; opened?: readonly string[] | "all"; layout?: LayoutOptions } = {},
): Promise<FamilyLayerView | null> {
  const f = me ? await readFamily(me, openFamilyId, opts.viewer) : null;
  const layer = f && assembleFamily(f.books, f.links, { openFamilyId, ...opts });
  if (!f || !layer) return null;
  return { ...layer, bookNames: namesOf(f), questions: f.questions.length, skipped: f.skipped };
}

const namesOf = (f: Family) => Object.fromEntries(f.mine.map((m) => [m.family_id, m.name]));

export interface FamilyLinks {
  books: { familyId: string; name: string; people: PersonSide[] }[];
  /** Один человек в двух и более книгах */
  linked: PersonSide[][];
  questions: SamePersonQuestion[];
  /** Книги есть, а ни скрепок, ни вопросов нет — экран «Эти книги пока не связаны» */
  unlinked: boolean;
  skipped: string[];
}

/** «Как связаны» — только книги, где этот аккаунт владелец. */
export async function familyLinks(me: LayerViewer | null): Promise<FamilyLinks | null> {
  const f = me ? await readFamily(me, null) : null;
  if (!f) return null;
  const linked = linkedPeople(f.books, f.links);
  const name = namesOf(f);
  return {
    books: f.books.map((b) => ({ familyId: b.familyId, name: name[b.familyId] ?? "", people: bookPeople(b) })),
    linked,
    questions: f.questions,
    unlinked: f.books.length > 1 && !linked.length && !f.questions.length,
    skipped: f.skipped,
  };
}

/** forbidden — книга не этого владельца или человека в ней нет; conflict — это двое разных людей одной книги */
export type LinkAnswer = "ok" | "forbidden" | "conflict";

/** «Да, один» / «Нет, разные»; «да» — и связь руками, поверх прежнего отказа. */
export async function answerSamePerson(me: LayerViewer | null, a: PersonRef, b: PersonRef, same: boolean): Promise<LinkAnswer> {
  const f = me ? await readFamily(me, null) : null;
  if (!me || !f) return "forbidden";
  const [x, y] = [samePerson(f.books, f.links, a), samePerson(f.books, f.links, b)];
  if (!x.length || !y.length) return "forbidden";
  const joined = x.some((p) => p.personId === y[0]!.personId);
  if (same) {
    if (joined) return "ok";
    if (x.some((p) => y.some((q) => p.familyId === q.familyId))) return "conflict";
    // прежние «Нет, разные» между этими людьми снимаем: новое решение владельца важнее
    const pair = (l: LinkRow) => [x.find((p) => p.personId === l.person_a || p.personId === l.person_b), y.find((q) => q.personId === l.person_a || q.personId === l.person_b)] as const;
    for (const l of f.links.filter((l) => l.state === "rejected")) {
      const [p, q] = pair(l);
      if (p && q) await f.store.decide(p, q, "active", me.accountId);
    }
    await f.store.decide(own(f, a), own(f, b), "active", me.accountId);
    return "ok";
  }
  if (joined) return separatePerson(me, b);
  for (const p of x) for (const q of y) await f.store.decide(p, q, "rejected", me.accountId);
  return "ok";
}

/** Главная запись человека в его книге (существует — проверено samePerson) */
const own = (f: Family, p: PersonRef): PersonRef => ({ familyId: p.familyId, personId: f.books.find((b) => b.familyId === p.familyId)!.canon(p.personId) });

/** «Разъединить»: этот человек — отдельно, остальные книги остаются связаны между собой. Сама связь не вернётся. */
export async function separatePerson(me: LayerViewer | null, person: PersonRef): Promise<LinkAnswer> {
  const f = me ? await readFamily(me, null) : null;
  if (!me || !f) return "forbidden";
  const group = samePerson(f.books, f.links, person);
  if (!group.length) return "forbidden";
  const p = own(f, person);
  const rest = group.filter((x) => x.personId !== p.personId);
  // держались друг за друга только через него — связать напрямую, раньше чем снимем его скрепки
  for (const [i, x] of rest.entries()) if (i > 0) await f.store.decide(rest[i - 1]!, x, "active", me.accountId);
  for (const x of rest) await f.store.decide(p, x, "rejected", me.accountId);
  return "ok";
}

/**
 * Правило А: новую книгу начали с карточки человека на древе — «человек древа = рассказчик новой книги». Зовётся после того,
 * как у новой книги появился владелец. Адресу /start не верим: id человека мог прийти любой, поэтому обе книги ищем среди
 * книг ЭТОГО владельца. Человека там нет, или на /start вписали другого (имя, пол, годы) — без скрепки: связать можно руками.
 */
export async function linkNewBook(me: LayerViewer, i: { personId: string | null | undefined; familyId: string; storytellerId: string }): Promise<boolean> {
  if (!flag("family_tree") || !isPersonId(i.personId)) return false;
  const store = linkStore();
  if (!store) return false;
  const mine = await ownBooks(me);
  if (!mine.some((f) => f.family_id === i.familyId)) return false;
  const person = i.personId.toLowerCase();
  for (const { family_id: id } of mine.filter((f) => f.family_id !== i.familyId).slice(0, FAMILY_BOOKS_MAX)) {
    const book = await readBook(id).catch((e: unknown) => (console.warn(`[family-tree] ${id.slice(0, 8)}: книга не прочиталась — ${said(e)}`), null));
    const p = book?.members.get(book.canon(person));
    if (!book || !p) continue;
    const fresh = await readBook(i.familyId);
    const n = [...fresh.members.values()].find((m) => m.node.storytellerId === i.storytellerId);
    if (!n) return false;
    const score = scoreMatch(p, n);
    const named = p.node.kinOnly || matchNames(p, n, n.gender) !== null; // «мама» — имя вписали на /start
    if (!named || score.genderClash || (score.yearGap ?? 0) > YEAR_FAR) return false;
    return store.addAuto({ familyId: id, personId: p.id }, { familyId: i.familyId, personId: n.id }, me.accountId);
  }
  return false;
}
