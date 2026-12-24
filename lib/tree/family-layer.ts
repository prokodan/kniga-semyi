import "server-only";
// Р3а (флаг family_tree, docs/v3/ROD.md §3.2): слой «семья» на сервере — чьи книги собирать, автосвязь, ответы владельца.
//
//   familyLayer(me, книга, {viewer, opened}) — одно древо из всех книг владельца (экран «Семья», Р3в);
//   familyLinks(me)                          — «Как связаны»: книги, связанные люди, вопросы, люди для выбора руками;
//   answerSamePerson(me, a, b, да / нет)     — «Да, один» / «Нет, разные» и связь руками;
//   separatePerson(me, человек)              — «Разъединить»;
//   linkNewBook(me, …)                       — правило А: книгу начали кнопкой «Записать историю …» на древе.
//   familyLayerByLink(ссылка, opts)          — то же по ссылке семьи: участник — по роли, рассказчик — если владелец включил (Р3б);
//   narratorTree(me, книга) / setNarratorTree — переключатель владельца «показывать рассказчику древо семьи» (Р3б).
//
// КТО ВИДИТ (ROD.md §4, Р3б; право — tree_family в lib/authz):
//   владелец            — все свои книги;
//   соавтор и читатель  — люди тех книг этого владельца, куда они приглашены; остальные — одним числом (elsewhere), без имён;
//   рассказчик по ссылке — ничего; владелец включил переключатель у этой книги — древо из всех его книг, без текстов и историй;
//   остальные           — null: ни имён, ни числа.
// Семья — книги ОДНОГО владельца: книга, которую соавтор или рассказчик начал сам, — уже другая семья (у неё другой владелец).
// Связывать людей может только владелец: familyLinks, answerSamePerson, separatePerson, linkNewBook читают ownBooks().
// Проверка — здесь, а не на странице: прямой запрос получает то же самое.
import { can, type FamilyRole } from "@/lib/authz";
import { treeFamilyActor } from "@/lib/authz/server";
import { authService, currentAccount } from "@/lib/auth/server";
import type { MyFamily } from "@/lib/auth/store";
import { linkStore, type LinkRow, type LinkStore } from "@/lib/db/links";
import { flag } from "@/lib/flags";
import { loadSpellings } from "@/lib/spelling/store";
import { loadTree } from "./index";
import { assembleFamily, bookPeople, layerBook, linkedPeople, onlyBooks, samePerson, settle, type FamilyLayer, type LayerBook, type PersonRef, type PersonSide, type SamePersonQuestion } from "./layers";
import type { LayoutOptions } from "./layout";
import { matchNames, scoreMatch, YEAR_FAR } from "./match";

/** Сколько книг владельца собираем в одно древо: открытая и самые новые. Больше — в skipped */
export const FAMILY_BOOKS_MAX = 20;

/** Кто смотрит: ответ requireAccount() / currentAccount(). */
export interface LayerViewer {
  accountId: string;
  service: {
    myFamilies(accountId: string): Promise<MyFamily[]>;
    /** Р3б: id владельца книги. Нет метода — соавтору и читателю слой не отдаём */
    bookOwner?(familyId: string): Promise<string | null>;
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isPersonId = (v: string | null | undefined): v is string => Boolean(v && UUID.test(v));

/** Действие «только владелец»: роль сравнивает lib/authz, не мы. */
const isOwner = (accountId: string, familyId: string, role: FamilyRole) => can({ kind: "member", familyId, role, accountId, fresh: false }, { action: "settings", family: { id: familyId } }) === "ok";
/** Участнику с этой ролью можно показать людей этой книги в древе семьи */
const mayTree = (accountId: string, familyId: string, role: FamilyRole) => can({ kind: "member", familyId, role, accountId, fresh: false }, { action: "tree_family", family: { id: familyId } }) === "ok";

/** Книги семьи: все, где этот аккаунт владелец. Новые сверху. */
async function ownBooks(me: LayerViewer): Promise<MyFamily[]> {
  return (await me.service.myFamilies(me.accountId)).filter((f) => isOwner(me.accountId, f.family_id, f.role)).sort((x, y) => y.created_at.localeCompare(x.created_at) || (x.family_id < y.family_id ? -1 : 1));
}

const said = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** write: людям древа нужны постоянные id — ровно то же записывает открытие «Древо семьи» этой книги. */
async function readBook(familyId: string, viewer?: string | null, write = true): Promise<LayerBook> {
  const [{ source }, spellings] = await Promise.all([loadTree(familyId, { write }), loadSpellings(familyId)]);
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
  const { books, skipped } = await readBooks([...mine.filter((f) => f.family_id === open), ...mine.filter((f) => f.family_id !== open)], open, viewer);
  const { auto, links, questions } = settle(books, await store.among(books.map((b) => b.familyId)));
  // не записалось — слой всё равно верный: в следующий раз правило сработает снова
  for (const [a, b] of auto) await store.addAuto(a, b, me.accountId).catch((e: unknown) => console.warn(`[family-tree] автосвязь не записана — ${said(e)}`));
  return { store, mine, books, links, questions, skipped };
}

/** Прочитать книги (не больше FAMILY_BOOKS_MAX, в порядке wanted). closed — эти книги зрителю закрыты: ничего в них не дописываем. */
async function readBooks(wanted: readonly MyFamily[], open: string | null, viewer?: string | null, closed: (id: string) => boolean = () => false) {
  const skipped = wanted.slice(FAMILY_BOOKS_MAX).map((f) => f.family_id);
  const books = (
    await Promise.all(
      wanted.slice(0, FAMILY_BOOKS_MAX).map(async ({ family_id: id }) => {
        try {
          return await readBook(id, id === open ? viewer : null, !closed(id));
        } catch (e) {
          if (id === open) throw e;
          console.warn(`[family-tree] ${id.slice(0, 8)}: книга не прочиталась — ${said(e)}`);
          skipped.push(id);
          return null;
        }
      }),
    )
  ).filter((b): b is LayerBook => b !== null);
  return { books, skipped };
}

export interface FamilyLayerView extends FamilyLayer {
  /** Название книги по id — для «есть книга», «из книги …». Только открытые зрителю книги */
  bookNames: Record<string, string>;
  /** Вопросов «Это один человек?» — позвать в «Как связаны». Не владельцу — 0 */
  questions: number;
  skipped: string[];
  /** Р3б: «Ещё N человек — в других книгах семьи», куда зритель не приглашён. Владельцу и рассказчику — 0 */
  elsewhere: number;
  /** Р3б: связывать и разъединять людей может только владелец — остальным кнопок не показываем */
  canLink: boolean;
}

export interface FamilyLayerOptions {
  viewer?: string | null;
  opened?: readonly string[] | "all";
  layout?: LayoutOptions;
}

/**
 * Слой «семья» открытой книги для вошедшего участника. null — флаг выключен, человек не участник этой книги, у книги нет
 * владельца или нет хранилища скрепок.
 */
export async function familyLayer(me: LayerViewer | null, openFamilyId: string, opts: FamilyLayerOptions = {}): Promise<FamilyLayerView | null> {
  if (!me || !flag("family_tree")) return null;
  const role = (await me.service.myFamilies(me.accountId)).find((f) => f.family_id === openFamilyId)?.role;
  if (!role || !mayTree(me.accountId, openFamilyId, role)) return null;
  if (!isOwner(me.accountId, openFamilyId, role)) return invitedLayer(me, openFamilyId, opts);
  const f = await readFamily(me, openFamilyId, opts.viewer);
  const layer = f && assembleFamily(f.books, f.links, { openFamilyId, ...opts });
  if (!f || !layer) return null;
  return { ...layer, bookNames: namesOf(f.mine), questions: f.questions.length, skipped: f.skipped, elsewhere: 0, canLink: true };
}

const namesOf = (list: readonly MyFamily[]) => Object.fromEntries(list.map((m) => [m.family_id, m.name]));

interface OwnersFamily {
  /** Книги владельца: открытая, доступные зрителю, остальные */
  family: MyFamily[];
  books: LayerBook[];
  links: LinkRow[];
  skipped: string[];
}

/** Все книги владельца этой книги — глазами не владельца: в базу скрепок ничего не пишем, в закрытые книги — тоже. */
async function ownersFamily(service: LayerViewer["service"], open: string, viewer: string | null | undefined, visible: (id: string) => boolean): Promise<OwnersFamily | null> {
  const store = linkStore();
  const owner = store && (await service.bookOwner?.(open));
  if (!store || !owner) return null;
  const all = await ownBooks({ accountId: owner, service });
  if (!all.some((f) => f.family_id === open)) return null;
  const rank = (f: MyFamily) => (f.family_id === open ? 0 : visible(f.family_id) ? 1 : 2);
  const family = [...all].sort((x, y) => rank(x) - rank(y)); // сверх предела — сначала закрытые
  const { books, skipped } = await readBooks(family, open, viewer, (id) => !visible(id));
  return { family, books, links: settle(books, await store.among(books.map((b) => b.familyId))).links, skipped };
}

/** Соавтор и читатель: книги этого владельца, куда они приглашены; из остальных — только число людей. */
async function invitedLayer(me: LayerViewer, openFamilyId: string, opts: FamilyLayerOptions): Promise<FamilyLayerView | null> {
  const invited = new Set((await me.service.myFamilies(me.accountId)).filter((f) => mayTree(me.accountId, f.family_id, f.role)).map((f) => f.family_id));
  const visible = (id: string) => invited.has(id);
  const f = await ownersFamily(me.service, openFamilyId, opts.viewer, visible);
  if (!f) return null;
  const part = onlyBooks(f.books, f.links, invited);
  const layer = assembleFamily(part.books, part.links, { openFamilyId, ...opts });
  if (!layer) return null;
  return { ...layer, bookNames: namesOf(f.family.filter((b) => visible(b.family_id))), questions: 0, skipped: f.skipped.filter(visible), elsewhere: part.elsewhere, canLink: false };
}

/**
 * Р3б: слой по ссылке семьи (страница древа книги). Вошёл участник — его слой по роли, как familyLayer. Рассказчик — только если
 * владелец включил переключатель у этой книги: люди из всех его книг, но без «Кто он» и без историй из других книг. Иначе — null.
 */
export async function familyLayerByLink(token: string | null | undefined, opts: FamilyLayerOptions = {}): Promise<FamilyLayerView | null> {
  const who = await treeFamilyActor(token);
  if (!who) return null;
  if (who.actor.kind === "member") return familyLayer(await currentAccount(), who.familyId, opts);
  const auth = authService();
  if (who.actor.kind !== "link" || !auth.ok) return null;
  const open = who.familyId;
  const f = await ownersFamily(auth.service, open, opts.viewer, () => true);
  const layer = f && assembleFamily(f.books, f.links, { openFamilyId: open, ...opts });
  if (!f || !layer) return null;
  const cards = Object.fromEntries(
    Object.entries(layer.cards).map(([id, c]) => [id, { ...c, about: [], books: c.books.map((b) => (b.familyId === open ? b : { ...b, storyIds: [] })) }]),
  );
  const named = new Set(Object.values(cards).flatMap((c) => c.books.map((b) => b.familyId)));
  // книги, до которых не дойти или которые не прочитались, рассказчику не называем: разбирать их — дело владельца
  return { ...layer, cards, apart: [], bookNames: namesOf(f.family.filter((b) => named.has(b.family_id))), questions: 0, skipped: [], elsewhere: 0, canLink: false };
}

/** Включён ли у книги показ древа семьи рассказчику. null — спрашивает не владелец, флаг выключен или негде хранить. */
export async function narratorTree(me: LayerViewer | null, familyId: string): Promise<boolean | null> {
  const store = await switchStore(me, familyId);
  return store && (await store.narratorTreeBy(familyId)) === me!.accountId;
}

/** «Показывать рассказчику древо семьи»: только владелец этой книги. false — не записано. */
export async function setNarratorTree(me: LayerViewer | null, familyId: string, on: boolean): Promise<boolean> {
  const store = await switchStore(me, familyId);
  return store ? store.setNarratorTree(familyId, on ? me!.accountId : null) : false;
}

async function switchStore(me: LayerViewer | null, familyId: string): Promise<LinkStore | null> {
  if (!me || !flag("family_tree") || !(await ownBooks(me)).some((f) => f.family_id === familyId)) return null;
  return linkStore();
}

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
  const name = namesOf(f.mine);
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
